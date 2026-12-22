#!/usr/bin/env node
// Assembles every ShambaLink origin into client/dist/<env>/<site>/, ready to serve.
//
//   node scripts/build.mjs --env production   # the live origins in sites.json
//   node scripts/build.mjs --env local        # loopback origins, for serve.mjs and tests
//
// For each site it follows the source folder's links into real files, writes the
// published files, runs the agentify skill's build_network.mjs, then checks the result:
// every site conforms to the skill's rules, the dealer directory matches sites.json,
// the origins match the environment, and no secret or TODO is published.

import { spawnSync } from "node:child_process";
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { buildDealer, checkDealerConfig } from "../dealerkit/build.mjs";
import { headersFile } from "../dealerkit/headers.mjs";
import { scanForSecrets } from "./secrets.mjs";

const CLIENT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * @typedef {object} Origins
 * @property {string} farmer The farmer origin.
 * @property {string} router The funded router origin.
 * @property {Record<string, string>} dealers Dealer origins by id.
 * @property {Record<string, string>} partners Other teams' origins by id.
 */

/**
 * Read sites.json and the dealer configs.
 *
 * @returns {Promise<{sites: any, dealers: {id: string, config: any, production: string, local: string}[]}>} The configuration.
 */
export async function loadSites() {
  const sites = JSON.parse(await readFile(join(CLIENT, "sites.json"), "utf8"));
  const dealers = [];
  for (const entry of sites.dealers) {
    const config = checkDealerConfig(JSON.parse(await readFile(join(CLIENT, "dealers", entry.id, "dealer.json"), "utf8")));
    dealers.push({ id: entry.id, config, production: entry.production, local: entry.local });
  }
  return { sites, dealers };
}

/**
 * @param {any} sites sites.json.
 * @param {"production" | "local"} env The environment.
 * @returns {Origins} The origins for that environment.
 */
export function originsFor(sites, env) {
  return {
    farmer: sites.farmer[env],
    router: sites.router[env],
    dealers: Object.fromEntries(sites.dealers.map((/** @type {any} */ dealer) => [dealer.id, dealer[env]])),
    partners: Object.fromEntries(sites.partners.map((/** @type {any} */ partner) => [partner.id, partner[env]])),
  };
}

/**
 * The public dealer directory, the same data farmer/js/dealers.js holds.
 *
 * @param {{id: string, config: any}[]} dealers The dealers.
 * @param {Origins} origins The origins.
 * @returns {object[]} The directory, sorted by dealer id.
 */
export function directory(dealers, origins) {
  return dealers
    .map(({ id, config }) => {
      const origin = /** @type {string} */ (origins.dealers[id]);
      return {
        dealer_id: id,
        name: config.name,
        town: config.town,
        origin,
        network: config.network,
        network_url: `${origin}/${config.network}`,
        price_book: `${origin}/price-book.json`,
        synthetic: true,
      };
    })
    .sort((a, b) => (a.dealer_id < b.dealer_id ? -1 : 1));
}

/**
 * List every file under a folder.
 *
 * @param {string} dir The folder.
 * @returns {Promise<string[]>} Absolute paths.
 */
async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...(await walk(path)));
    } else {
      out.push(path);
    }
  }
  return out;
}

/**
 * Replace production origins with the environment's in every text file we wrote,
 * leaving the vendored runtime untouched.
 *
 * @param {string} siteDir The site folder.
 * @param {[string, string][]} pairs Production and target origins.
 */
async function swapOrigins(siteDir, pairs) {
  const ordered = [...pairs].sort((a, b) => b[0].length - a[0].length);
  for (const file of await walk(siteDir)) {
    const rel = relative(siteDir, file);
    if (rel.startsWith("runtime/") || !/\.(js|json|hocon|html|css)$|_headers$/.test(rel)) {
      continue;
    }
    let text = await readFile(file, "utf8");
    let changed = false;
    for (const [from, to] of ordered) {
      if (from !== to && text.includes(from)) {
        text = text.replaceAll(from, to);
        changed = true;
      }
    }
    if (changed) {
      await writeFile(file, text);
    }
  }
}

/**
 * Run the skill's build_network.mjs on a site.
 *
 * @param {string} skillDir The skill folder.
 * @param {string} siteDir The site folder.
 * @param {string} network The network name.
 * @returns {string} The build's output.
 */
function buildNetwork(skillDir, siteDir, network) {
  const result = spawnSync(
    process.execPath,
    [join(skillDir, "scripts/build_network.mjs"), join(siteDir, `${network}.hocon`), "--manifest", join(siteDir, "agent-manifest.json")],
    {
      encoding: "utf8",
    },
  );
  const output = `${result.stdout}${result.stderr}`;
  if (result.status !== 0) {
    throw new Error(`build_network failed for ${siteDir}:\n${output}`);
  }
  return output;
}

/**
 * Check that farmer/js/dealers.js, the farmer network and the manifest list exactly the
 * dealers in sites.json with their production origins.
 *
 * @param {{id: string, config: any}[]} dealers The dealers.
 * @param {Origins} production The production origins.
 * @returns {Promise<string[]>} Problems found.
 */
export async function checkFarmerSources(dealers, production) {
  const problems = [];
  const { DEALERS } = await import(join(CLIENT, "farmer/js/dealers.js"));
  const expected = directory(dealers, production);
  if (JSON.stringify(DEALERS) !== JSON.stringify(expected)) {
    problems.push("farmer/js/dealers.js does not match sites.json and the dealers' dealer.json files.");
  }
  const manifest = JSON.parse(await readFile(join(CLIENT, "farmer/agent-manifest.json"), "utf8"));
  const peers = [...manifest.allowed_peers].sort();
  const origins = [...expected.map((dealer) => dealer.origin), ...Object.values(production.partners)].sort();
  if (JSON.stringify(peers) !== JSON.stringify(origins)) {
    problems.push("farmer/agent-manifest.json allowed_peers does not list exactly the dealer and partner origins.");
  }
  if (manifest.llm_router.base_url !== `${production.router}/v1`) {
    problems.push("farmer/agent-manifest.json llm_router.base_url is not the router in sites.json.");
  }
  const hocon = await readFile(join(CLIENT, "farmer/shambalink.hocon"), "utf8");
  for (const dealer of expected) {
    if (!hocon.includes(`"${dealer.network_url}"`)) {
      problems.push(`farmer/shambalink.hocon does not list ${dealer.network_url}.`);
    }
  }
  return problems;
}

/**
 * Build every site for one environment.
 *
 * @param {"production" | "local"} env The environment.
 * @param {string} [outRoot] Where to build, client/dist/<env> by default. Tests pass their own folder.
 * @returns {Promise<{outRoot: string, sites: Record<string, string>, notes: string[]}>} Where each site was built.
 */
export async function buildAll(env, outRoot = join(CLIENT, "dist", env)) {
  const { sites, dealers } = await loadSites();
  const skillDir = resolve(CLIENT, sites.skill);
  const production = originsFor(sites, "production");
  const target = originsFor(sites, env);
  const local = env === "local";
  const problems = await checkFarmerSources(dealers, production);
  if (problems.length) {
    throw new Error(problems.join("\n"));
  }
  await rm(outRoot, { recursive: true, force: true });
  await mkdir(outRoot, { recursive: true });
  /** @type {[string, string][]} */
  const pairs = [
    [production.farmer, target.farmer],
    [production.router, target.router],
    ...dealers.map(
      ({ id }) =>
        /** @type {[string, string]} */ ([/** @type {string} */ (production.dealers[id]), /** @type {string} */ (target.dealers[id])]),
    ),
  ];
  for (const [id, origin] of Object.entries(production.partners)) {
    pairs.push([origin, /** @type {string} */ (target.partners[id])]);
  }
  /** @type {Record<string, string>} */
  const built = {};
  const notes = [];

  const farmerDir = join(outRoot, "farmer");
  await cp(join(CLIENT, "farmer"), farmerDir, { recursive: true, dereference: true });
  await writeFile(
    join(farmerDir, "dealers.json"),
    `${JSON.stringify({ protocol: "shambalink-directory/v1", dealers: directory(dealers, production) }, null, 2)}\n`,
  );
  await writeFile(
    join(farmerDir, "_headers"),
    headersFile({
      network: sites.farmer.network,
      publicJson: ["dealers.json"],
      frameOrigins: [...Object.values(production.dealers), ...Object.values(production.partners)],
      local: false,
    }),
  );
  await swapOrigins(farmerDir, pairs);
  if (local) {
    await writeFile(
      join(farmerDir, "_headers"),
      headersFile({
        network: sites.farmer.network,
        publicJson: ["dealers.json"],
        frameOrigins: [...Object.values(target.dealers), ...Object.values(target.partners)],
        local: true,
      }),
    );
  }
  notes.push(buildNetwork(skillDir, farmerDir, sites.farmer.network));
  built.farmer = farmerDir;

  for (const dealer of dealers) {
    const siteDir = join(outRoot, dealer.id);
    const result = await buildDealer({
      dealerDir: join(CLIENT, "dealers", dealer.id),
      outDir: siteDir,
      origin: /** @type {string} */ (target.dealers[dealer.id]),
      callers: [target.farmer],
      router: target.router,
      skillDir,
      local,
    });
    notes.push(result.buildOutput);
    built[dealer.id] = siteDir;
  }

  if (local) {
    // Another team runs the real one. Local work and tests use a stand-in with the same
    // tool names and file shapes, so they never touch the internet.
    for (const partner of sites.partners) {
      const siteDir = join(outRoot, partner.id);
      await cp(join(CLIENT, "tests/fixtures/partners", partner.id), siteDir, { recursive: true });
      await cp(join(skillDir, "runtime"), join(siteDir, "runtime"), { recursive: true, dereference: true });
      await writeFile(
        join(siteDir, "_headers"),
        headersFile({ network: partner.network, publicJson: ["data/*"], frameOrigins: [], local: true }),
      );
      notes.push(buildNetwork(skillDir, siteDir, partner.network));
      built[partner.id] = siteDir;
    }
  }

  const issues = [];
  for (const [name, dir] of Object.entries(built)) {
    for (const file of await walk(dir)) {
      const rel = relative(dir, file);
      if (rel.startsWith("runtime/")) {
        continue;
      }
      if ((await stat(file)).size > 2_000_000) {
        issues.push(`${name}/${rel} is over 2 MB.`);
      }
      if (!/\.(js|json|hocon|html|css|svg)$|_headers$/.test(rel)) {
        continue;
      }
      const text = await readFile(file, "utf8");
      if (/\bTODO\b/.test(text) && !rel.endsWith(".hocon")) {
        issues.push(`${name}/${rel} contains TODO.`);
      }
      for (const finding of scanForSecrets(text)) {
        issues.push(`${name}/${rel} looks like it holds a secret: ${finding}.`);
      }
      if (local) {
        for (const [from] of pairs) {
          if (text.includes(from)) {
            issues.push(`${name}/${rel} still names the production origin ${from}.`);
          }
        }
      }
    }
  }
  if (issues.length) {
    throw new Error(issues.join("\n"));
  }
  for (const note of notes) {
    if (/^WARNING:/m.test(note)) {
      throw new Error(`build_network warned:\n${note}`);
    }
  }
  return { outRoot, sites: built, notes };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { env: { type: "string", default: "production" }, quiet: { type: "boolean", default: false } } });
  if (values.env !== "production" && values.env !== "local") {
    console.error("--env must be production or local");
    process.exit(2);
  }
  try {
    const result = await buildAll(values.env);
    if (!values.quiet) {
      for (const note of result.notes) {
        console.log(note.trim().split("\n").slice(0, 3).join("\n"));
      }
    }
    for (const [name, dir] of Object.entries(result.sites)) {
      console.log(`OK ${name}: ${relative(CLIENT, dir)}`);
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
