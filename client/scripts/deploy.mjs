#!/usr/bin/env node
// Deploys every ShambaLink origin to Cloudflare: each static site is a Worker serving
// static assets on its own custom domain, with its _headers file. Run only with a human
// go ahead.
//
//   node scripts/deploy.mjs                 # build for production, then deploy all four sites
//   node scripts/deploy.mjs --only farmer   # one site
//   node scripts/deploy.mjs --dry-run       # write the Wrangler configs and stop
//
// The funded router is deployed separately from server/router-proxy.

import { spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { buildAll, loadSites } from "./build.mjs";

const CLIENT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const { values } = parseArgs({ options: { only: { type: "string" }, "dry-run": { type: "boolean", default: false } } });
const { sites, dealers } = await loadSites();
const built = await buildAll("production");
const targets = [
  { id: "farmer", origin: sites.farmer.production },
  ...dealers.map((dealer) => ({ id: dealer.id, origin: dealer.production })),
].filter((target) => !values.only || values.only.split(",").includes(target.id));

for (const target of targets) {
  const host = new URL(target.origin).host;
  const configDir = join(CLIENT, "dist", "deploy", target.id);
  await mkdir(configDir, { recursive: true });
  const config = {
    name: `shambalink-${target.id}`,
    // Pinned, so a sign in to another account fails instead of deploying there.
    account_id: sites.cloudflare_account,
    compatibility_date: "2026-12-01",
    workers_dev: false,
    routes: [{ pattern: host, custom_domain: true }],
    assets: {
      directory: built.sites[target.id],
      html_handling: "auto-trailing-slash",
      not_found_handling: "none",
    },
  };
  const configPath = join(configDir, "wrangler.json");
  await writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`);
  await writeFile(join(/** @type {string} */ (built.sites[target.id]), ".assetsignore"), "_headers.bak\n");
  console.log(`${target.id}: ${target.origin} from ${built.sites[target.id]}`);
  if (values["dry-run"]) {
    continue;
  }
  const result = spawnSync("pnpm", ["dlx", "wrangler@4", "deploy", "--config", configPath], { stdio: "inherit", cwd: configDir });
  if (result.status !== 0) {
    console.error(`Deploy failed for ${target.id}.`);
    process.exit(1);
  }
}
