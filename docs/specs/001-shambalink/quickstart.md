# Quickstart, build and run ShambaLink locally

This is the path a contributor follows once `tasks.md` is implemented. Node.js 22 or newer.

## 1. Install

```shell
cd client
pnpm install
```

## 2. Copy the runtime once

The farmer site and each dealer site carry a copy of the runtime, unchanged.

```shell
cp -R ../docs/reference/agentic-web/skills/agentify-website/runtime client/runtime
```

The dealer template copies its own copy at build time.

## 3. Build the published files

```shell
cd client
node ../docs/reference/agentic-web/skills/agentify-website/scripts/build_network.mjs \
  shambalink.hocon --manifest agent-manifest.json
```

This writes `shambalink.network.json`, `agent-mcp.json`, `bridge/` and `.well-known/`. Re-run with `--check` to see stale files.

## 4. Serve the farmer site and two dealers on three origins

Use three terminals, each on its own host or port, with the skill server, which sends the CORS headers a real host sends.

```shell
node ../docs/reference/agentic-web/skills/agentify-website/scripts/serve_site.mjs \
  client --port 8080 --open-as 127.0.0.1
node ../docs/reference/agentic-web/skills/agentify-website/scripts/serve_site.mjs \
  client/dealer-sites/dealer-a --port 8081 --open-as localhost
node ../docs/reference/agentic-web/skills/agentify-website/scripts/serve_site.mjs \
  client/dealer-sites/dealer-b --port 8082 --open-as 127.0.0.1
```

Point the manifest `allowed_peers` and `links.json` at the local origins while developing, and switch to the production origins for deploy.

## 5. Check the dealer from another origin

```shell
node ../docs/reference/agentic-web/skills/agentify-website/scripts/check_partner.mjs \
  http://localhost:8081/dealer_a --origin http://127.0.0.1:8080
```

## 6. Test the funded router locally

```shell
cd server/router-proxy
pnpm install
pnpm exec wrangler dev --local
```

Set the provider key with `wrangler secret put PROVIDER_API_KEY` for a real deploy, never in a file. Point the manifest `llm_router.base_url` at the dev URL while testing.

## 7. Run the tests

```shell
cd client
pnpm test
pnpm run test:property
pnpm run test:contracts
pnpm run test:e2e
pnpm run test:a11y
pnpm run lint
pnpm exec tsc --noEmit
```

## 8. Run the conformance check

```shell
git clone --depth 1 https://github.com/cognizant-ai-labs/agentic-web.git /tmp/agentic-web-latest
node /tmp/agentic-web-latest/conformance/check_site.mjs http://127.0.0.1:8080/ --local-site --show-browser
```

The conformance script exists only on the PR 224 branch until the organizers merge it. Use the script path from the published repo when it lands. Until then use the checklist in `docs/research/07-stage1-conformance.md` and the skill scripts.

## 9. The two minute demo path

Open the farmer site, pick the suggested need, open the budget form and enter 18,000 KSh and a phone number. Watch the consent card, allow two dealers, read the comparison, accept the best, confirm, confirm in the dealer window, read the receipt. Ask the agent "what is my budget" and watch it decline to answer.

## 10. Deploy

Dealer sites first, then the farmer site, then the router proxy. Each host needs the headers from `references/bundle_and_hosting.md`, CORS `*` on the public agent files and the worker CSP on `runtime/sandbox-worker.js`. Run the conformance check against production.
