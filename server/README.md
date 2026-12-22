# Server

Nothing here is needed to run the agent network, which runs in the visitor's browser. This folder holds the one service around the site.

## router-proxy, the publisher funded router

`router-proxy/` is a Cloudflare Worker at [router.shambalink.codewitheugene.top](https://router.shambalink.codewitheugene.top/health). The farmer site and the dealer sites name it as `llm_router.base_url` with `publisher_funded: true`, so a judge without a key can use ShambaLink. A visitor who adds their own key moves to Otari, and their key never reaches this router. The provider is Anthropic, through its OpenAI compatible address. `PROVIDER_MODEL` in `wrangler.jsonc` is the model that answers, and the networks keep the name they publish.

What it does, in `src/proxy.ts`.

- Accepts `POST /v1/chat/completions` in the OpenAI format from ShambaLink's own origins only, and answers the CORS preflight.
- Refuses any request that carries an `Authorization` header, so no visitor key passes through.
- Allows only the model name the networks publish, sets its own `max_tokens`, caps the request size, the message count and the tool count.
- Counts requests per hashed address and per site per day in a Durable Object, which empties itself after two days. An address over its own limit does not use up the site's.
- Answers with the scripted guide in `src/scripted-guide.mjs` when a limit is reached, no key is set or the provider fails. The guide is fixed rules, says so in its reply, and can drive every flow to a receipt. Decision record [0008](../docs/decisions/0008-provider-and-scripted-guide.md) explains why.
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
cd server/router-proxy && pnpm dlx wrangler@4 secret put ANTHROPIC_API_KEY
```

```bash
cd server/router-proxy && pnpm run deploy
```

The secret is named after the provider. A change of provider gets a new secret name, so one provider's key is never sent to another.

The limits and the provider live in `wrangler.jsonc` under `vars`. The key is only ever a secret. Set a spending cap on the provider key itself too, as a hard stop that does not depend on our code.

## Rust

No Rust crate ships yet. The Rust rules in `AGENTS.md` sections 6 and 7 apply the day a crate is added under `server/crates/`.
