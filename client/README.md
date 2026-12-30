# Client

Everything the public sees. Four open agentic websites, the farmer's ShambaLink site and three seeded agro dealers, built from the source folders here into `dist/` and served on four origins.

| Origin                                                                                 | Source                                    | Served from                     |
| -------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------- |
| [shambalink.codewitheugene.top](https://shambalink.codewitheugene.top)                 | `farmer/`                                 | `dist/production/farmer/`       |
| [kitale.shambalink.codewitheugene.top](https://kitale.shambalink.codewitheugene.top)   | `dealerkit/` plus `dealers/kitale-agro/`  | `dist/production/kitale-agro/`  |
| [eldoret.shambalink.codewitheugene.top](https://eldoret.shambalink.codewitheugene.top) | `dealerkit/` plus `dealers/eldoret-farm/` | `dist/production/eldoret-farm/` |
| [molo.shambalink.codewitheugene.top](https://molo.shambalink.codewitheugene.top)       | `dealerkit/` plus `dealers/molo-seed/`    | `dist/production/molo-seed/`    |

## Layout

```
client/
|-- sites.json            the origins for production and for this machine
|-- shared/               pure modules every site uses, plus the base stylesheet and the assistant mount
|-- farmer/               the farmer site's source
|   |-- index.html, styles.css, site.js, site-actions.js
|   |-- shambalink.hocon  the agent network, two agents
|   |-- agent-manifest.json, links.json
|   |-- js/               the page object, the view, neighbour groups, maize prices, the dealer directory and the two languages
|   |-- bridge/           the public read shared with other sites
|   |-- lib -> ../shared and runtime -> the vendored runtime, as links
|-- dealerkit/            DealerKit, the reusable dealer template and its build
|-- dealers/<id>/         each seeded dealer's dealer.json and price-book.json, nothing else
|-- scripts/              build, serve, deploy, gates, measure, guard trial, secret scan
|-- tests/                unit, property, contracts, integration, security, privacy, e2e, fixtures
`-- dist/                 built sites, never committed
```

Decision records [0002](../docs/decisions/0002-client-layout-and-build.md) and [0003](../docs/decisions/0003-javascript-with-checked-types.md) explain this layout and why the browser code is JavaScript with checked types.

## Commands

Node.js 22 or newer and pnpm.

```bash
pnpm install
```

```bash
pnpm run build:local
```

```bash
pnpm run serve
```

`serve` starts all four sites on `127.0.0.1:8080` and `localhost:8081` to `8083`, and a stand-in for the maize price partner on `localhost:8084`, each with the headers its `_headers` file gives, and a local funded router on `127.0.0.1:8787` that answers with a scripted model, so the whole flow runs with no key. Open http://127.0.0.1:8080/. With `SHAMBALINK_PROVIDER_KEY` set, `pnpm run serve -- --model proxy` uses the real router logic and provider instead.

```bash
pnpm run gates -- --e2e
```

`gates` runs everything in order. That is the frozen root, Markdown links, format, lint, types, all Node tests, the coverage floor, both builds, the router's tests and types, gitleaks, and the browser tests.

```bash
pnpm run deploy
```

Deploys the four sites to Cloudflare. Only with a human go ahead.

## What the build checks

`scripts/build.mjs` stops on any of these. A dealer directory that differs from `sites.json`, a manifest whose peers or router differ from it, any warning or error from the agentify skill's `build_network.mjs`, a `TODO` in a published file, anything that looks like a key, and, in a local build, a production origin left behind.

## Rules for this folder

- Never edit `runtime/` or the files the build writes in `dist/`. Change the source and rebuild.
- No `innerHTML`, `eval` or `new Function` in our code. ESLint enforces it.
- The farmer's budget lives only in `FarmerPage` and the tab's `sessionStorage`. No action returns it and no test lets it through.
