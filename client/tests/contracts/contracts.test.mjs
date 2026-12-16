// The published files and the data the sites exchange, checked against the contract
// schemas in docs/specs/001-shambalink/contracts/, on the production build.

import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test, { before } from "node:test";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { DealerStore } from "../../dealerkit/template/js/dealer-store.js";
import { computeQuote } from "../../shared/quote.js";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildAll } from "../../scripts/build.mjs";
import { MemoryStorage, NEED, NOW, TODAY, priceBook } from "../fixtures/data.mjs";

const CONTRACTS = new URL("../../../docs/specs/001-shambalink/contracts/", import.meta.url);
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
/** @type {Record<string, import("ajv").ValidateFunction>} */
const schemas = {};
/** @type {string} */
let dist;

before(async () => {
  for (const file of await readdir(CONTRACTS)) {
    if (file.endsWith(".schema.json")) {
      const schema = JSON.parse(await readFile(new URL(file, CONTRACTS), "utf8"));
      ajv.addSchema(schema);
      schemas[file.replace(".schema.json", "")] = ajv.getSchema(schema.$id);
    }
  }
  dist = (await buildAll("production", await mkdtemp(join(tmpdir(), "shambalink-test-")))).outRoot;
});

/**
 * @param {string} name A schema name.
 * @param {unknown} data The data.
 * @param {string} [ref] A $defs entry.
 */
function check(name, data, ref) {
  const validate = ref ? ajv.getSchema(`https://shambalink.codewitheugene.top/contracts/${name}.schema.json#/$defs/${ref}`) : schemas[name];
  assert.ok(validate, `schema ${name}`);
  const ok = validate(data);
  assert.ok(ok, `${name}${ref ? `#${ref}` : ""}: ${ajv.errorsText(validate.errors)}`);
}

const json = async (/** @type {string} */ path) => JSON.parse(await readFile(`${dist}/${path}`, "utf8"));

const SITES = [
  ["farmer", "shambalink"],
  ["kitale-agro", "kitale_agro"],
  ["eldoret-farm", "eldoret_farm_inputs"],
  ["molo-seed", "molo_seed_feed"],
];

test("every published manifest and network matches its contract", async () => {
  for (const [site, network] of SITES) {
    check("manifest", await json(`${site}/agent-manifest.json`));
    check("network", await json(`${site}/${network}.network.json`));
    const manifest = await json(`${site}/agent-manifest.json`);
    assert.equal(manifest.networks[0].name, network);
    assert.equal(manifest.networks[0].hocon, `./${network}.network.json`);
    const metadata = (await json(`${site}/${network}.network.json`)).metadata;
    assert.deepEqual(metadata.sample_queries, manifest.networks[0].sample_queries, `${site} sample queries match`);
  }
});

test("a hand broken manifest fails its contract", async () => {
  const manifest = await json("farmer/agent-manifest.json");
  const validate = schemas.manifest;
  for (const broken of [
    { ...manifest, peer_policy: { mode: "open" } },
    { ...manifest, llm_router: { ...manifest.llm_router, mock: true } },
    { ...manifest, deployment: { mode: "server" } },
    { ...manifest, allowed_peers: ["http://insecure.example"] },
  ]) {
    assert.equal(validate(broken), false);
  }
});

test("the price books, the directory, a quote, a reservation and a receipt match their contracts", async () => {
  for (const id of ["kitale-agro", "eldoret-farm", "molo-seed"]) {
    check("price-book", await json(`${id}/price-book.json`));
    check("quote", await computeQuote(priceBook(id), NEED, TODAY));
  }
  check("directory", await json("farmer/dealers.json"));
  const quote = await computeQuote(priceBook("eldoret-farm"), NEED, TODAY);
  const request = { quote_ref: quote.quote_ref, items: NEED.items, delivery_by: NEED.delivery_by, idempotency_key: "k-0123456789abcdef" };
  check("reservation", request, "request");
  const store = new DealerStore(priceBook("eldoret-farm"), new MemoryStorage(), () => NOW);
  const receipt = await store.reserve(request, { name: "Wanjiru Kamau", phone: "0712345678", town: "Eldoret" });
  check("reservation", receipt, "receipt");
  check(
    "reservation",
    await store.checkReservation({ ...request, idempotency_key: "k-1111111111111111", quote_ref: "q-000000000000" }),
    "error",
  );
});

test("public files are served with CORS, the worker CSP is set and the bridge is never frame blocked", async () => {
  for (const [site, network] of SITES) {
    const headers = await readFile(`${dist}/${site}/_headers`, "utf8");
    for (const file of [
      "/agent-manifest.json",
      `/${network}.network.json`,
      "/links.json",
      "/agent-mcp.json",
      "/.well-known/nsdeploy.json",
      "/.well-known/nsdeploy-agent.json",
    ]) {
      assert.match(headers, new RegExp(`^${file.replace(/[./]/g, "\\$&")}\\n {2}Access-Control-Allow-Origin: \\*`, "m"), `${site} ${file}`);
    }
    assert.match(
      headers,
      /^\/runtime\/sandbox-worker\.js\n {2}Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'$/m,
    );
    const bridgeRule = headers.split("\n\n").find((block) => block.startsWith("/bridge/*"));
    assert.ok(bridgeRule && !/frame-ancestors|X-Frame-Options/i.test(bridgeRule), `${site} bridge framing`);
    assert.match(headers, /require-trusted-types-for 'script'/);
  }
  assert.match(await readFile(`${dist}/eldoret-farm/_headers`, "utf8"), /^\/price-book\.json\n {2}Access-Control-Allow-Origin: \*/m);
  assert.match(
    await readFile(`${dist}/farmer/_headers`, "utf8"),
    /frame-src 'self' https:\/\/kitale\.shambalink\.codewitheugene\.top https:\/\/eldoret\.shambalink\.codewitheugene\.top https:\/\/molo\.shambalink\.codewitheugene\.top/,
  );
});

test("the build writes the generated files the spec requires on every origin", async () => {
  for (const [site, network] of SITES) {
    for (const file of [
      "index.html",
      "agent-manifest.json",
      `${network}.network.json`,
      "links.json",
      "agent-mcp.json",
      ".well-known/nsdeploy.json",
      ".well-known/nsdeploy-agent.json",
      "bridge/action-bridge.html",
      "bridge/agent-manifest.json",
      "bridge/bridge-actions.js",
      "runtime/index.js",
      "runtime/sandbox-worker.js",
      "site.js",
      "site-actions.js",
      "_headers",
    ]) {
      await readFile(`${dist}/${site}/${file}`);
    }
    const bridge = await json(`${site}/bridge/agent-manifest.json`);
    assert.equal(bridge.actions.module, "./bridge-actions.js", site);
  }
});

test("the runtime in every published site is byte for byte the vendored runtime", async () => {
  const source = new URL("../../../docs/reference/agentic-web/skills/agentify-website/runtime/", import.meta.url);
  const files = (await readdir(source, { recursive: true, withFileTypes: true })).filter((entry) => entry.isFile());
  assert.ok(files.length > 20);
  for (const [site] of SITES) {
    for (const entry of files) {
      const rel = `${entry.parentPath.slice(source.pathname.length)}${entry.parentPath.endsWith("/") ? "" : "/"}${entry.name}`.replace(
        /^\//,
        "",
      );
      const original = await readFile(new URL(rel, source));
      const copy = await readFile(`${dist}/${site}/runtime/${rel}`);
      assert.ok(original.equals(copy), `${site}/runtime/${rel} differs`);
    }
  }
});
