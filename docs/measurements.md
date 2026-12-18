# Measurements

Numbers we measured, how, and what they mean. Each one is reproducible with the command given.

## Load and size, farmer site

Measured 2026-12-18 by `tests/e2e/quality.spec.mjs` in headless Chromium against the local build, after the first screen redesign.

| Measure | Result | Budget in the spec | How |
| --- | --- | --- | --- |
| First contentful paint, Slow 4G and 4x CPU slowdown | 580 ms | Under 1.8 s | Chrome DevTools Protocol network and CPU throttling |
| Assistant ready, same throttling | 4.7 s | Under 15 s before the first model request, the Stage One page limit | Time to the status line saying ready |
| Bytes transferred, uncompressed | 521 KB | Under 180 KB gzip including the runtime | Resource timing. The vendored runtime is most of it, and Cloudflare compresses text on the wire, so the gzip figure is well under this |

## Model calls

| Measure | Result | How |
| --- | --- | --- |
| Characters per farmer model call | About 6,900 of system prompt and 6,000 of tool definitions, under the skill's 16,000 budget | `tests/integration/runtime.test.mjs` prints it |
| Model requests for a full quote round with three dealers | About 9 | Request log in the browser tests |
| Model requests for quotes plus a reservation | About 15 | Request log in the browser tests |

## Tests and coverage

Measured 2026-12-18 by `pnpm run gates -- --e2e` in `client/`.

| Suite | Count | Result |
| --- | --- | --- |
| Node unit, property, contract, integration, security and privacy | 76 | All pass |
| Coverage run | 70 | All pass |
| Router proxy | 11 | All pass |
| Browser end to end in Chromium | 26 | All pass |
| Line coverage on logic modules | 99.68 percent | Floor 90 |
| Branch coverage on logic modules | 96.42 percent | Floor 85 |
| Functions on logic modules | 96.15 percent | Floor 85 |

Logic modules are everything in `shared/`, `farmer/js/` and `dealerkit/template/js/` except the three browser boot and view files, `farmer/js/app.js`, `shared/assistant-mount.js` and `dealerkit/template/js/page.js`, which the browser tests drive.

## Official Stage One checker

Measured 2026-12-18 with `node conformance/check_site.mjs` from the starter repo release 0.2.3.

| Target | Result |
| --- | --- |
| Farmer site, `https://shambalink.codewitheugene.top/` | PASS. All 23 file checks pass, P1 to P6 pass |
| Kitale Agro Supplies | PASS |
| Eldoret Farm Inputs | PASS |
| Molo Seed and Feed | PASS |
| Batch of all four origins | PASS 4, FAIL 0 |

The real model request is skipped in a run without `CONFORMANCE_OTARI_API_KEY`. The site's own router answers the check with a 200 message while the provider account has no credit, which the checker accepts as the site's router answering.

## Delivered price spread on the demo need

Sample data from the three seeded price books, 18 December. Two bags of H614 maize seed and two bags of CAN top dressing, delivered.

| Dealer | Delivered total | Note |
| --- | --- | --- |
| Eldoret Farm Inputs | KSh 16,600 | Cheapest, 1 to 2 days |
| Kitale Agro Supplies | KSh 17,500 | 2 to 3 days |
| Molo Seed and Feed | Incomplete | Only one bag of CAN in stock |

The spread between the two complete quotes is KSh 900, about 5.4 percent. Illustrative of what comparison buys a farmer, on sample data.

## Not measured yet

- Small open weight model and frontier model completion rates (AC-30). The local model endpoints available on this machine are out of credit and the Otari account has no credit, so this needs a provider key and a run of the happy path 10 times per model. Record model, provider, date, passes and cost here.
- The budget leak attempt with a real model in ten phrasings. The scripted tests prove zero leaks in captured requests. A real model run needs a provider key.
- Mutation score. No mutation tool runs on the JavaScript yet.
