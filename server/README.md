# Server

Nothing here is needed to run the agent network, which runs in the visitor's browser. This folder holds the one service around the site.

## router-proxy, the publisher funded router

`router-proxy/` is a Cloudflare Worker at [router.shambalink.codewitheugene.top](https://router.shambalink.codewitheugene.top/health). The farmer site and the dealer sites name it as `llm_router.base_url` with `publisher_funded: true`, so a judge without a key can use ShambaLink. A visitor who adds their own key moves to Otari, and their key never reaches this router.

What it does, in `src/proxy.ts`.

- Accepts `POST /v1/chat/completions` in the OpenAI format from ShambaLink's own origins only, and answers the CORS preflight.
- Refuses any request that carries an `Authorization` header, so no visitor key passes through.
- Allows only the model the networks name, sets its own `max_tokens`, caps the request size, the message count and the tool count.
- Counts requests per hashed address and per site per day in Workers KV, and answers 429 with a plain message the chat shows as written when a limit is reached.
- Adds the provider key from a Worker secret and streams the provider's reply back unchanged.
- Logs one line per request with a hashed address, the path, the status, the model and the time taken. Never a message, a key or an address.

`src/worker.ts` is the thin Worker entry. Decision record [0004](../docs/decisions/0004-router-proxy-in-typescript.md) explains why this is TypeScript and not Rust.

## Commands

```bash
cd server/router-proxy && pnpm install && pnpm test
```

```bash
cd server/router-proxy && pnpm exec tsc --noEmit -p tsconfig.json
```

```bash
cd server/router-proxy && pnpm dlx wrangler@4 secret put PROVIDER_API_KEY
```

```bash
cd server/router-proxy && pnpm run deploy
```

The limits and the provider live in `wrangler.jsonc` under `vars`. The key is only ever a secret. Set a spending cap on the provider key itself too, because KV counters are approximate under bursts.

## Rust

No Rust crate ships yet. The Rust rules in `AGENTS.md` sections 6 and 7 apply the day a crate is added under `server/crates/`.
