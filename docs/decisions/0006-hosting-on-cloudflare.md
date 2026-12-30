# 0006 Hosting on Cloudflare under shambalink.codewitheugene.top

## Context

The site needs four static origins and one Worker on HTTPS, with CORS on the public agent files, the worker CSP on `runtime/sandbox-worker.js` and no frame blocking on `bridge/`. The team already runs Cloudflare for `codewitheugene.top`, and wildcard DNS covers its subdomains.

## Decision

| Origin | Serves |
| --- | --- |
| `https://shambalink.codewitheugene.top` | The farmer site |
| `https://kitale.shambalink.codewitheugene.top` | Kitale Agro Supplies, seeded dealer |
| `https://eldoret.shambalink.codewitheugene.top` | Eldoret Farm Inputs, seeded dealer |
| `https://molo.shambalink.codewitheugene.top` | Molo Seed and Feed, seeded dealer |
| `https://router.shambalink.codewitheugene.top` | The publisher funded router Worker |

Each static origin is a Cloudflare Worker with static assets and a custom domain, deployed from `client/dist/<site>/` with a `_headers` file. The router is a plain Worker with a secret provider key and a KV namespace for daily counters.

## Consequences

- Deploys run from `client/scripts/deploy.mjs` with Wrangler through `pnpm dlx`, and only with a human go ahead.
- The provider key is set with `wrangler secret put` and is never in a file.
- On a machine signed in to another Cloudflare account, make a named profile with `pnpm dlx wrangler@4 auth create shambalink`, then run `pnpm dlx wrangler@4 auth activate shambalink` in `client/`. The pinned account id refuses a deploy to any other account.
