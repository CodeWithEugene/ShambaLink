// Writes a static site's _headers file: CORS on the public agent files, the worker CSP
// the agentify runtime needs, no frame blocking on bridge/, and a strict policy on pages.
// Cloudflare, Netlify and the local server in client/scripts/serve.mjs all read it.

/** The policy the runtime's sandbox worker must have, from the agentify skill. */
export const WORKER_CSP = "default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'";

/**
 * @param {object} options What the site serves.
 * @param {string} options.network The network name.
 * @param {string[]} options.publicJson Other public JSON files that any site may read, such as price-book.json.
 * @param {string[]} options.frameOrigins Origins this site's page may frame, its partners' bridges.
 * @param {boolean} options.local True for a loopback build, which may talk to http origins.
 * @returns {string} The _headers file.
 */
export function headersFile({ network, publicJson, frameOrigins, local }) {
  const publicFiles = [
    "/agent-manifest.json",
    `/${network}.network.json`,
    "/links.json",
    "/agent-mcp.json",
    "/.well-known/nsdeploy.json",
    "/.well-known/nsdeploy-agent.json",
    ...publicJson.map((file) => `/${file}`),
  ];
  const connect = local ? "'self' https: http://127.0.0.1:* http://localhost:*" : "'self' https:";
  const frames = ["'self'", ...frameOrigins].join(" ");
  const page = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    `connect-src ${connect}`,
    `frame-src ${frames}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "require-trusted-types-for 'script'",
    "trusted-types agentify-website",
  ].join("; ");
  const lines = [];
  for (const file of publicFiles) {
    lines.push(file, "  Access-Control-Allow-Origin: *", "  Cache-Control: public, max-age=60", "");
  }
  // no-transform keeps the host from adding its own analytics script to the page.
  for (const page of ["/", "/bridge/action-bridge", "/bridge/action-bridge.html"]) {
    lines.push(page, "  Cache-Control: public, max-age=0, must-revalidate, no-transform", "");
  }
  lines.push("/runtime/sandbox-worker.js", `  Content-Security-Policy: ${WORKER_CSP}`, "");
  lines.push(
    "/*",
    "  X-Content-Type-Options: nosniff",
    "  Referrer-Policy: strict-origin-when-cross-origin",
    "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()",
    "",
  );
  for (const path of ["/", "/index.html"]) {
    lines.push(path, `  Content-Security-Policy: ${page}; frame-ancestors 'none'`, "");
  }
  lines.push("/bridge/*", `  Content-Security-Policy: ${page}`, "");
  return lines.join("\n");
}
