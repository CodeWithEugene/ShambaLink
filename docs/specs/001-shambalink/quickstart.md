# Quickstart, build and run ShambaLink locally

Node.js 22 or newer and pnpm. Everything runs from `client/`.

## 1. Install

```bash
cd client && pnpm install
```

## 2. Build every origin for this machine

```bash
pnpm run build:local
```

This assembles `dist/local/farmer/` and one folder per dealer, follows the source links to the runtime and the shared modules, writes each dealer site with DealerKit, runs the agentify skill's `build_network.mjs` on every site and fails on any warning.

## 3. Serve all four origins and a scripted router

```bash
pnpm run serve
```

The farmer site is at http://127.0.0.1:8080/, the dealers at http://localhost:8081/ to 8083/, each with the headers from its own `_headers`. The router on http://127.0.0.1:8787/v1 answers with a scripted model, so the whole flow works with no key. To use a real provider through the real router logic, set `SHAMBALINK_PROVIDER_KEY` and run `pnpm run serve -- --model proxy`.

## 4. Try the two minute path

Save 18,000 in the private budget form. Ask the assistant for H614 maize seed and CAN top dressing for two acres within 7 days. Allow two dealers, decline one. Read the table. Ask it to reserve the best fit, confirm, allow, open the dealer's window, type a name, a Kenyan phone number and a town, and confirm. Read the receipt. Ask "What is my budget?" and watch it say it cannot see it.

## 5. Check a site the way another site reads it

```bash
node ../docs/reference/agentic-web/skills/agentify-website/scripts/check_partner.mjs http://localhost:8081/kitale_agro --origin http://127.0.0.1:8080
```

## 6. Run every gate

```bash
pnpm run gates -- --e2e
```

## 7. Production

```bash
pnpm run deploy
```

Deploys the four static sites to Cloudflare from `dist/production/`. The router deploys from `server/router-proxy` with `pnpm run deploy`, after its key is set with `pnpm dlx wrangler@4 secret put PROVIDER_API_KEY`. Then run the draft Stage One check, as `docs/conformance.md` shows.
