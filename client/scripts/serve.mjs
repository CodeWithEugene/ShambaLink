#!/usr/bin/env node
// Serves the local build of every ShambaLink origin, each on its own port, with the
// exact headers its _headers file gives, as Cloudflare would. Also serves a funded
// router on the router's port:
//
//   node scripts/serve.mjs                 # the scripted test model, no key needed
//   node scripts/serve.mjs --model proxy   # the real router logic, with SHAMBALINK_PROVIDER_KEY
//
// Build first with: pnpm run build:local
// --log <file> writes one JSON line per request: site, path, Origin and, for the router,
// the full model request, so tests can check what left the browser.

import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import http from "node:http";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { decide, toSse } from "../../server/router-proxy/src/scripted-guide.mjs";

const CLIENT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".hocon": "text/plain; charset=utf-8",
};

/**
 * Parse a Netlify or Cloudflare _headers file.
 *
 * @param {string} text The file.
 * @returns {{pattern: string, headers: [string, string][]}[]} The rules, in order.
 */
export function parseHeaders(text) {
  const rules = [];
  let current = null;
  for (const line of text.split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) {
      continue;
    }
    if (!/^\s/.test(line)) {
      current = { pattern: line.trim(), headers: /** @type {[string, string][]} */ ([]) };
      rules.push(current);
    } else if (current) {
      const at = line.indexOf(":");
      current.headers.push([line.slice(0, at).trim(), line.slice(at + 1).trim()]);
    }
  }
  return rules;
}

/**
 * @param {string} pattern A _headers path pattern.
 * @param {string} path A URL path.
 * @returns {boolean} True when the pattern covers the path.
 */
export function matches(pattern, path) {
  if (pattern.endsWith("/*")) {
    return path.startsWith(pattern.slice(0, -1));
  }
  return pattern === path;
}

/**
 * Serve one site folder.
 *
 * @param {object} options Options.
 * @param {string} options.name The site name, for the log.
 * @param {string} options.dir The folder.
 * @param {string} options.host The address to bind.
 * @param {number} options.port The port.
 * @param {string | null} options.log The log file, or null.
 * @returns {Promise<http.Server>} The server.
 */
async function serveSite({ name, dir, host, port, log }) {
  const rules = parseHeaders(await readFile(join(dir, "_headers"), "utf8").catch(() => ""));
  const server = http.createServer(async (request, response) => {
    const url = new URL(request.url || "/", "http://local");
    let path = decodeURIComponent(url.pathname);
    if (log) {
      appendFileSync(
        log,
        `${JSON.stringify({ site: name, path, origin: request.headers.origin || null, auth: Boolean(request.headers.authorization) })}\n`,
      );
    }
    if (path.endsWith("/")) {
      path += "index.html";
    }
    const file = normalize(join(dir, path));
    if (!file.startsWith(dir + sep)) {
      response.writeHead(403).end();
      return;
    }
    try {
      const info = await stat(file);
      if (!info.isFile()) {
        throw new Error("not a file");
      }
    } catch {
      response.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
      return;
    }
    /** @type {Record<string, string>} */
    const headers = {
      "Content-Type": TYPES[/** @type {keyof typeof TYPES} */ (extname(file))] || "application/octet-stream",
      "Cache-Control": "no-store",
    };
    const urlPath = decodeURIComponent(url.pathname);
    for (const rule of rules) {
      if (matches(rule.pattern, urlPath) || (urlPath === "/" && rule.pattern === "/")) {
        for (const [key, value] of rule.headers) {
          if (key.toLowerCase() !== "cache-control") {
            headers[key] = value;
          }
        }
      }
    }
    response.writeHead(200, headers);
    response.end(await readFile(file));
  });
  await new Promise((done) => server.listen(port, host, () => done(null)));
  return server;
}

/**
 * Serve the funded router locally.
 *
 * @param {object} options Options.
 * @param {number} options.port The port.
 * @param {"fake" | "proxy"} options.model Which model answers.
 * @param {string[]} options.origins Allowed page origins.
 * @param {string | null} options.log The log file, or null.
 * @returns {Promise<http.Server>} The server.
 */
async function serveRouter({ port, model, origins, log }) {
  /** @type {null | ((request: Request, env: any, deps: any, address: string) => Promise<Response>)} */
  let proxyHandle = null;
  if (model === "proxy") {
    ({ handle: proxyHandle } = await import("../../server/router-proxy/src/proxy.ts"));
  }
  const counts = new Map();
  const server = http.createServer(async (request, response) => {
    const chunks = [];
    for await (const chunk of request) {
      chunks.push(chunk);
    }
    const body = Buffer.concat(chunks).toString("utf8");
    const origin = request.headers.origin || "";
    if (log && request.method === "POST") {
      appendFileSync(
        log,
        `${JSON.stringify({ site: "router", path: request.url, origin, auth: Boolean(request.headers.authorization), body })}\n`,
      );
    }
    if (proxyHandle) {
      const env = {
        ANTHROPIC_API_KEY: process.env.SHAMBALINK_PROVIDER_KEY || "",
        PROVIDER_BASE_URL: process.env.SHAMBALINK_PROVIDER_URL || "https://api.anthropic.com/v1",
        PROVIDER_MODEL: process.env.SHAMBALINK_PROVIDER_MODEL || "claude-haiku-5-5",
        ALLOWED_ORIGINS: origins.join(","),
        ALLOWED_MODELS: process.env.SHAMBALINK_MODELS || "alibaba/qwen3.8-flash",
        DAILY_LIMIT_PER_IP: "5000",
        DAILY_LIMIT_TOTAL: "5000",
        MAX_TOKENS: "800",
        MAX_BODY_BYTES: "200000",
      };
      const reply = await proxyHandle(
        new Request(`http://127.0.0.1:${port}${request.url}`, {
          method: request.method,
          headers: /** @type {any} */ (request.headers),
          body: request.method === "POST" ? body : undefined,
        }),
        env,
        {
          fetch,
          store: { increment: async (/** @type {string} */ key) => counts.set(key, (counts.get(key) || 0) + 1).get(key) },
          now: () => new Date(),
          log: () => {},
        },
        "127.0.0.1",
      );
      response.writeHead(reply.status, Object.fromEntries(reply.headers));
      response.end(Buffer.from(await reply.arrayBuffer()));
      return;
    }
    const cors = origins.includes(origin)
      ? {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          Vary: "Origin",
        }
      : {};
    if (request.method === "OPTIONS") {
      response.writeHead(cors["Access-Control-Allow-Origin"] ? 204 : 403, cors).end();
      return;
    }
    if (request.method === "GET" && request.url === "/v1/models") {
      response
        .writeHead(200, { ...cors, "Content-Type": "application/json" })
        .end(JSON.stringify({ data: [{ id: "alibaba/qwen3.8-flash" }] }));
      return;
    }
    if (request.method !== "POST" || request.url !== "/v1/chat/completions" || !cors["Access-Control-Allow-Origin"]) {
      response.writeHead(404, { ...cors, "Content-Type": "text/plain" }).end("Not found");
      return;
    }
    let stream;
    try {
      const parsed = JSON.parse(body);
      stream = toSse(decide(parsed), parsed.model);
    } catch (error) {
      console.error("The scripted model failed", error);
      response.writeHead(500, { ...cors, "Content-Type": "text/plain" }).end("The scripted model failed.");
      return;
    }
    response.writeHead(200, { ...cors, "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
    response.end(stream);
  });
  await new Promise((done) => server.listen(port, "127.0.0.1", () => done(null)));
  return server;
}

/**
 * Start every local origin.
 *
 * @param {object} [options] Options.
 * @param {"fake" | "proxy"} [options.model] Which model answers.
 * @param {string | null} [options.log] The request log file.
 * @returns {Promise<{close: () => Promise<void>, origins: {farmer: string, router: string, dealers: Record<string, string>}}>} The running servers.
 */
export async function serveAll({ model = "fake", log = null } = {}) {
  const sites = JSON.parse(await readFile(join(CLIENT, "sites.json"), "utf8"));
  const dist = join(CLIENT, "dist", "local");
  if (log) {
    mkdirSync(dirname(log), { recursive: true });
    writeFileSync(log, "");
  }
  const servers = [];
  const farmer = new URL(sites.farmer.local);
  servers.push(await serveSite({ name: "farmer", dir: join(dist, "farmer"), host: "127.0.0.1", port: Number(farmer.port), log }));
  /** @type {Record<string, string>} */
  const dealers = {};
  for (const dealer of [...sites.dealers, ...sites.partners]) {
    const origin = new URL(dealer.local);
    servers.push(await serveSite({ name: dealer.id, dir: join(dist, dealer.id), host: "127.0.0.1", port: Number(origin.port), log }));
    try {
      servers.push(await serveSite({ name: dealer.id, dir: join(dist, dealer.id), host: "::1", port: Number(origin.port), log }));
    } catch {
      // No IPv6 loopback on this machine. localhost then resolves to 127.0.0.1.
    }
    dealers[dealer.id] = dealer.local;
  }
  const routerPort = Number(new URL(sites.router.local).port);
  servers.push(await serveRouter({ port: routerPort, model, origins: [sites.farmer.local, ...Object.values(dealers)], log }));
  return {
    origins: { farmer: sites.farmer.local, router: sites.router.local, dealers },
    close: async () => {
      await Promise.all(servers.map((server) => new Promise((done) => server.close(() => done(null)))));
    },
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { model: { type: "string", default: "fake" }, log: { type: "string" } } });
  const model = values.model === "proxy" ? "proxy" : "fake";
  if (model === "proxy" && !process.env.SHAMBALINK_PROVIDER_KEY) {
    console.error("Set SHAMBALINK_PROVIDER_KEY to use the real router logic, or leave out --model proxy for the scripted model.");
    process.exit(2);
  }
  const running = await serveAll({ model, log: values.log ? resolve(values.log) : null });
  console.log(`ShambaLink farmer site: ${running.origins.farmer}/`);
  for (const [id, origin] of Object.entries(running.origins.dealers)) {
    console.log(`Dealer ${id}: ${origin}/`);
  }
  console.log(`Router (${model === "fake" ? "scripted test model" : "real provider"}): ${running.origins.router}/v1`);
  console.log("Stop with Ctrl+C.");
}
