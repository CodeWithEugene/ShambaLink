# Starter repo and toolchain

The starter repo is vendored at `docs/reference/agentic-web`. It was cloned from https://github.com/cognizant-ai-labs/agentic-web at commit `5aa9057` on 2026-12-16. The upstream repo is alive and changes daily, so check the online version before copying anything into `client/`.

## Repo facts, as of 16 December 2026

- License, Apache 2.0.
- Created 4 November 2026.
- 81 stars, 162 forks, 20 open issues and pull requests at any moment, with more than 240 pull requests merged or opened in total.
- Official releases, 0.1.0 on 12 November, 0.2.0 on 19 November, 0.2.1 on 19 November, 0.2.2 on 24 November 2026.
- Release 0.2.2 added the Otari OAuth connection and updated the README FAQ.
- Most pull requests are participants adding their site to `docs/agentic_websites.md`. Some are runtime fixes and security fixes.
- Open pull request 224 adds the draft Stage One conformance check. See `07-stage1-conformance.md`.
- Open issue 243 reports the hosted Neuro SAN Studio as down. Do not depend on it.
- Issue 192, fixed, reported that a visitor's API key could appear in the chat error and in `agent-trace.json`. The lesson still applies, assume errors and traces can leak and test for it.
- Pull requests 187, 188, 200 and 213 are open security or reliability fixes around redirects, cookies, timeouts and provider error messages. A sign the runtime is still hardening.

Sources, GitHub API for the repo, releases, issues and pull requests.

## What the repo contains

| Path | Purpose |
| --- | --- |
| `README.md` | Challenge overview, what an agentic website is, how to build one, testing scripts, definitions, FAQ |
| `docs/worldwide_agentic_web_mvp_spec.md` | The specification |
| `docs/quickstart.md` | Neuro SAN Studio to agentify skill walkthrough |
| `docs/agentic_websites.md` | The public directory of agentic websites, 166 rows on 16 December 2026. Adding a row is a pull request |
| `docs/providers/providers.md` | Provider setup, OpenAI, OpenRouter, Anthropic, LiteLLM, Ollama, Otari |
| `docs/providers/otari.md` | Otari hosted and self hosted setup, OAuth connect, regional keys |
| `skills/agentify-website/SKILL.md` | The main workflow to turn a website into an agentic website |
| `skills/agentify-website/references/` | `network_design.md`, `site_actions.md`, `linking.md`, `bundle_and_hosting.md`, `live_url_mode.md` |
| `skills/agentify-website/scripts/` | `build_network.mjs`, `serve_site.mjs`, `check_partner.mjs` |
| `skills/agentify-website/templates/` | Starter manifest, network, site.js, site-actions.js, assistant section and CSS, bridge templates, tests |
| `skills/agentify-website/runtime/` | The browser runtime, copied unchanged into each site |
| `examples/marrow_point_pizza/` | Plain pizza restaurant site |
| `examples/marrow_point_pizza_agentified/` | The same site with a full agent layer, actions, cart, order confirmation, partner links |
| `examples/guesthouse/` and `examples/guesthouse_agentified/` | A plain guesthouse booking site and its agentified version |
| `examples/harbor_tours/` and `examples/harbor_tours_agentified/` | A harbor tours site, with a bridge that shares reads and a write window |
| `tests/` | Tests for the skill scripts, linking and runtime |

## The agentify-website skill in one page

The skill turns a website into an open agentic website. It needs Node.js 22 or newer and a POSIX shell.

1. Inventory the site. Data, state, operations, what the site does not support, external services. Each operation gets an effect, `read`, `write` or `irreversible`.
2. Design the network. One front agent that lists all `website_*` tools. Add a specialist only for separate knowledge, a separate system, a separate workflow, or to keep irreversible actions away from the front agent. Each action becomes `website_<action>` in the tools list of every agent that may call it. No `demo_mode`. Facts only from tool results. A list of what the site cannot do. Shared rules in `commondefs.replacement_strings`.
3. Copy the site and the runtime. The runtime folder is copied unchanged. Never edit it.
4. Expose the site's operations. The page script exports a page object. The page's own buttons call the same methods. Each irreversible operation gets a read only check and a version or amount guard. Write `site-actions.js`.
5. Write the network and manifest. `<network>.hocon`, `agent-manifest.json`, `links.json`. Build with `build_network.mjs`.
6. Add the assistant section and boot the runtime from `site.js`.
7. Serve with `serve_site.mjs` and test with a key.
8. Link partner sites when asked.

Source, `docs/reference/agentic-web/skills/agentify-website/SKILL.md`.

## Output layout of an agentified site

```text
<out>/
  index.html                  existing page plus the assistant section
  styles.css                  existing styles plus assistant.css
  <page script>               existing page script exporting the page object
  site.js                     boots the assistant
  site-actions.js             registers the site actions
  <network>.hocon             source of truth for the network
  <network>.network.json      generated by build_network.mjs, never hand edit
  agent-manifest.json         public manifest
  links.json                  named peer links
  agent-mcp.json              generated from the manifest, never hand edit
  .well-known/                generated discovery files
  bridge/action-bridge.html   generated, loaded in a hidden frame by callers
  bridge/agent-manifest.json  generated, the bridge's own manifest
  bridge/bridge-actions.js    optional, the reads and writes shared with other sites
  bridge/write-window.js      optional, a shared write in this site's own window
  runtime/                    copied unchanged from the skill
  tests/                      site tests built from the templates
```

Source, `references/bundle_and_hosting.md`.

## The scripts

### build_network.mjs

Builds `<network>.hocon` into `<network>.network.json`, `agent-mcp.json`, the bridge files and the `.well-known` files. With `--check` it reports stale files and problems without writing.

```shell
node skills/agentify-website/scripts/build_network.mjs <network>.hocon   --manifest agent-manifest.json
node skills/agentify-website/scripts/build_network.mjs <network>.hocon   --manifest agent-manifest.json --check
```

It enforces the skill's own conventions, so it can flag things the spec allows. It is not the official Stage One check. For example, it rejects class tools even though the spec and Stage One accept them with a declared coded tool bundle.

### serve_site.mjs

Serves a site locally with the headers a real static host should send, including CORS on public agent files.

```shell
node skills/agentify-website/scripts/serve_site.mjs <site folder> --host 127.0.0.1 --port 8080
```

Options include `--open-as <host name>` and `--log <file>`.

### check_partner.mjs

Checks a live site the way a browser on another origin sees it. It verifies CORS, network parsing, validation and the action bridge, prints what the site's agents can reach, and says what to add to call it.

```shell
node skills/agentify-website/scripts/check_partner.mjs http://127.0.0.1:8080/<network>   --origin http://localhost:8081
```

Source, starter repo README and script sources.

## The runtime

The browser runtime in `skills/agentify-website/runtime/` is a copy of the nsdeploy runtime at commit `53a787c` from 11 November 2026, with edits.

What the edits add.

- A site action listed in `actions.agentTools` becomes a `website_<name>` tool for the agents that list it. Reads and undoable writes run at once. `irreversible` actions wait for the visitor to confirm. The model cannot change the effect marks.
- A partner network runs in the caller's browser, on the caller's model or the site's model, within the site's step limit. The partner cannot choose a more expensive model to inflate the visitor's bill.
- Consent cards, confirmation dialogs and link prompts are serialized and do not count against the message's 90 second limit.
- The runtime supports Trusted Types, an action bridge for peer calls, coded tools in a sandboxed Web Worker with a CSP, MCP tool calls, CRUSE forms and tables, BYOK settings, Otari OAuth and OpenRouter connect.
- Toolbox agents in the network file map `website_<name>` actions. Sites built with older runtimes can only call sites with the same runtime in some cases. Use the current runtime from the repo.

The runtime is an example, not part of the spec. A site may write its own. A site that edits the runtime should record the change and the reason in a decision record.

Sources, `runtime/README.md`, release notes, pull requests 195, 196, 197.

## The manifest fields the runtime reads

| Field | Purpose |
| --- | --- |
| `networks[].name`, `front_man`, `hocon` | The network identity, front agent and published network file |
| `networks[].description` | The first line of the chat's opening message until a key is set |
| `networks[].sample_queries` | Public metadata for people and other sites, not shown in the UI |
| `brand` | Name in the chat header |
| `theme.primary` | Sets `--ns-primary` |
| `llm_router.base_url`, `byok_router`, `mock`, `publisher_funded` | Default and BYOK routing. `publisher_funded: true` marks a site funded endpoint |
| `peer_policy`, `allowed_peers` | `"mode": "closed"` plus the origins this site may contact |
| `deployment.mode` | Must be `"static"` |
| `actions.version`, `module`, `bridge`, `agentTools` | The action registry and the `website_*` tools |
| `linking.exports[].aliases` | Names a peer may use instead of the exact URL |
| `linking.protocol`, `agent_mcp` | Discovery metadata, copied into `.well-known` by the build |
| `coded_tools.bundle` | Declares the coded tool bundle when the network uses one |

Source, `references/bundle_and_hosting.md`.

## Static hosting and headers

Any static host works. The host must send `Access-Control-Allow-Origin: *` on.

- `agent-manifest.json`
- `<network>.network.json`
- `links.json`
- `agent-mcp.json`
- the two `.well-known` discovery files

Do not add CORS to business endpoints. Serve `runtime/sandbox-worker.js` with.

```text
Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'
```

Do not send `X-Frame-Options` or `frame-ancestors` for `bridge/`, because callers load `bridge/action-bridge.html` in a hidden frame. If the site sends a CSP and calls partner sites, allow each partner origin in `connect-src` and `frame-src`.

On Netlify compatible hosts, use a `_headers` file at the site root. Cloudflare Pages supports `_headers` too. Vercel uses `vercel.json` headers. On Apache, use `.htaccess`. The skill reference has full examples.

HTTPS is required in production. The visitor's key is stored in the browser for the origin, and any script on the page can read it. Load no third party scripts. Send a restrictive CSP. The runtime works with Trusted Types.

Source, `references/bundle_and_hosting.md`, `Static hosting`.

## Paying for visitors' model calls, the keyless judge mode

By default each visitor pays with their own key. A site can pay instead, so visitors chat without a key. A static page cannot hide a key, so the site needs a small proxy on a server it controls, such as a Cloudflare Worker. The proxy holds the site's provider key. The site stays static, the proxy is a separate service.

Manifest settings.

```json
"llm_router": {
  "base_url": "https://<your proxy>/v1",
  "publisher_funded": true,
  "mock": false,
  "byok_router": "https://api.otari.ai/api/v1"
}
```

The runtime calls `base_url` with no key and the settings panel says the site covers the cost. When a visitor brings a key, the BYOK path must forward the visitor's key and never the publisher's key. Rate limit the proxy per IP and per day, cap the model cost, and show a clear message when the limit is hit. Test the proxy with a small model and with a larger one.

Sources, `references/bundle_and_hosting.md`, spec section 4, forum thread 46134, GitHub discussion 191.

## Providers

- Any OpenAI compatible provider that accepts browser calls. OpenAI, OpenRouter, hosted Otari, self hosted LiteLLM, Ollama.
- Hosted Otari at `https://api.otari.ai/api/v1`, or `https://eu.api.otari.ai/api/v1` for EU keys starting with `otk_v1_eu_`.
- The examples use hosted Otari with `alibaba/qwen3.8-flash`.
- `Connect with Otari` and `Connect with OpenRouter` let a visitor sign in and save a site scoped key, with no copy and paste. They need HTTPS or localhost.
- Some Otari hosted models fail on every request. Start with `alibaba/qwen3.8-flash`.
- Pick a model that makes tool calls. Test a small model and a frontier model.

Sources, `docs/providers/providers.md`, `docs/providers/otari.md`.

## Working with the repo, the practical commands

```shell
# Clone upstream beside the vendored copy to read the latest changes
git clone --depth 1 https://github.com/cognizant-ai-labs/agentic-web.git /tmp/agentic-web-latest

# Build a site's published files
node docs/reference/agentic-web/skills/agentify-website/scripts/build_network.mjs   <network>.hocon --manifest agent-manifest.json

# Check the published files
node docs/reference/agentic-web/skills/agentify-website/scripts/build_network.mjs   <network>.hocon --manifest agent-manifest.json --check

# Serve a site locally with CORS
node docs/reference/agentic-web/skills/agentify-website/scripts/serve_site.mjs   client --host 127.0.0.1 --port 8080

# Check a site the way another origin sees it
node docs/reference/agentic-web/skills/agentify-website/scripts/check_partner.mjs   http://127.0.0.1:8080/<network> --origin http://localhost:8081
```

Requirements, Node.js 22 or newer, a POSIX shell, Chrome or Chromium 120 or newer for the draft Stage One check.

## Hosting options

| Host | CORS headers | CSP for workers | Notes |
| --- | --- | --- | --- |
| Cloudflare Pages | `_headers` | `_headers` | Free, fast, custom domains, Workers for the keyless proxy |
| Netlify | `_headers` | `_headers` | Same pattern as the skill docs |
| Vercel | `vercel.json` | `vercel.json` | Serverless functions for the proxy |
| GitHub Pages | Not configurable | No | Cannot send the sandbox worker CSP, so coded tools fail there. Fine for a site without coded tools. |
| Apache or nginx | `.htaccess` or config | config | Works but more setup |

Do not use a GitHub Codespaces address or a temporary tunnel for the final submission. The Stage One draft warns or fails unstable addresses.

Sources, `references/bundle_and_hosting.md`, conformance README, `Which URL to give`.

## Community directories and registries worth listing in

- `docs/agentic_websites.md` in the starter repo, a pull request adding a row. This is the visible directory and many entrants do it.
- NANDA Index at https://nandaindex.org. Register the agent and consider a verification entry.
- Community directories built by other entrants, such as Agent Atlas, Gatehouse, Rayo, the Agent Phonebook and Holovessel's sky. Claiming listings is cheap and can create confirmed connections.
- Agent Phonebook claim file at `/.well-known/agent-phonebook.json`.
- The GitHub Discussions Show and tell category.

Listing is not required for Stage One, as far as public answers show. It is a free distribution and social proof lever.
