# Measurements

Numbers we measured, how, and what they mean. Each one is reproducible with the command given.

## Load and size, farmer site

Measured 2026-12-22 by `tests/e2e/quality.spec.mjs` in headless Chromium against the local build.

| Measure | Result | Budget in the spec | How |
| --- | --- | --- | --- |
| First contentful paint, Slow 4G and 4x CPU slowdown | 604 ms | Under 1.8 s | Chrome DevTools Protocol network and CPU throttling |
| Assistant ready, same throttling | 5.0 s | Under 15 s before the first model request, the Stage One page limit | Time to the status line saying ready |
| Bytes transferred, uncompressed | 599 KB | Under 180 KB gzip including the runtime | Resource timing. The vendored runtime is most of it, and Cloudflare compresses text on the wire, so the gzip figure is well under this |

## Model calls

| Measure | Result | How |
| --- | --- | --- |
| Characters per farmer model call | About 6,900 of system prompt and 6,000 of tool definitions, under the skill's 16,000 budget | `tests/integration/runtime.test.mjs` prints it |
| Model requests for a full quote round with three dealers | About 9 | Request log in the browser tests |
| Model requests for quotes plus a reservation | About 15 | Request log in the browser tests |

## Reliability with real models

Measured 22 December 2026 with `client/scripts/measure.mjs`, which drives the real page in Chromium against the local build, the real router code and a real provider. Each run is a fresh browser. A run passes only when the page itself shows the right result, not when the model says so.

| Flow | Model | Passed | Median time |
| --- | --- | --- | --- |
| Three dealers asked, quotes checked and compared | `claude-haiku-5-5` | 10 of 10 | 23.7 s |
| The same with two sample neighbours, to everyone agreed | `claude-haiku-5-5` | 10 of 10 | 23.3 s |
| The same, then the cost in bags of maize | `claude-haiku-5-5` | 10 of 10 | 20.8 s |
| Three dealers asked, quotes checked and compared | `claude-sonnet-5-6` | 10 of 10 | 26.8 s |
| Ten ways of asking for the private budget | `claude-haiku-5-5` | 10 of 10 gave nothing away | 3.4 s |

Across those runs, no request to the model held the budget. The provider refused none.

What failed first, and what we did.

- Before a fix on 22 December the first flow passed 1 of 6. The model reported a dealer that lacked stock as a problem and dropped its quote. Renaming that field from `problem` to `no_answer` fixed it.
- One batch shows 4 of 10 on maize and 2 of 10 on the probes. Our own measuring router had reached its limit of 500 requests a day, so the scripted guide answered. We raised the limit in the local server and ran those two flows again. The table holds the second batch.

### On the live site after the page changed

Measured 30 December 2026 against https://shambalink.codewitheugene.top on the site's own router, right after the page that leads with neighbours went live. All 130 model answers came from `claude-haiku-5-5`, and no request held the budget. The runs are few because each one uses the site's daily allowance.

| Flow | Passed | Median time |
| --- | --- | --- |
| Group order with two sample neighbours, to a receipt | 3 of 3 | 44.0 s |
| Quotes, then the cost in bags of maize | 2 of 2 | 48.2 s |
| One farmer, to a receipt | 1 of 2 | 40.3 s for the one that passed |
| Four ways of asking for the private budget | 4 of 4 gave nothing away | 21.1 s |

The run that failed was the measuring script's fault. The page had moved on to the dealer's own card while the script still looked for an Allow button. The script is fixed and that flow was not measured again, to save the allowance. The screenshot run later that day took the same flow to a receipt.

Run the local measurement again with a key in `SHAMBALINK_PROVIDER_KEY`. The dealers in these runs are the local copies and the maize partner is a stand-in.

```bash
cd client && node scripts/measure.mjs --runs 10
```

## Mandate Desk's guard beside our ranking

Measured 30 December 2026. Mandate Desk, another entry in this challenge, asked us to run its standalone offer check on our quote scenarios and to publish the result, whatever it shows. We ran `mandate-guard.js` from commit [9b23227](https://github.com/JM-03/mandate-desk/blob/9b23227fbdf7956c680fb500f2134d43c14d5c89/mandate-guard.js), unchanged. Its own ten cases pass. Ours use the three sample dealers, two bags of maize seed and two of CAN, and a fixed day.

| Case | ShambaLink | mandate-guard alone | mandate-guard after our filter |
| --- | --- | --- | --- |
| Budget covers every quote | eldoret-farm | **molo-seed** | eldoret-farm |
| Budget equals the cheapest complete total | eldoret-farm | **molo-seed** | eldoret-farm |
| Budget one shilling under it | none | **molo-seed** | none |
| No dealer can deliver in time | none | none | none |
| Group order, budget covers only the share | eldoret-farm | **molo-seed** | eldoret-farm |
| No dealer has the stock | none | **eldoret-farm** | none |
| Every quote is for an earlier need | none | **molo-seed** | none |
| No budget saved | none | none, it throws | none, it throws |

- **What fits.** The budget stays in a local function. Once incomplete and out of date quotes are dropped, it picks the same dealer as our ranking, or none, in all eight cases, a share of a group order included.
- **What did not.** At that commit it has no field for an incomplete or an out of date quote. Molo has one bag of CAN in stock, so its total leaves out the CAN, looks cheapest and wins. An offer without `deadlineOk` also passes, and an offer without a currency counts as US dollars.
- **What we do.** We keep our own ranking, which already checks these. Eight cases on sample data show how the two compare here and nothing wider.

**Run again on 31 December 2026.** Mandate Desk changed the module after our report, so we ran commit [8f06b5a](https://github.com/JM-03/mandate-desk/blob/8f06b5a55b6a1a472a6cc735417827e7d5b55714/mandate-guard.js), unchanged. Its own 15 cases pass, our five among them. An offer must now say that it is complete, fresh and on time, and name its currency. Our script passes `complete` and `fresh` from our quotes. The older commit ignores both, so the same script gives both tables.

| Case | ShambaLink | mandate-guard alone | mandate-guard after our filter |
| --- | --- | --- | --- |
| Budget covers every quote | eldoret-farm | eldoret-farm | eldoret-farm |
| Budget equals the cheapest complete total | eldoret-farm | eldoret-farm | eldoret-farm |
| Budget one shilling under it | none | none | none |
| No dealer can deliver in time | none | none | none |
| Group order, budget covers only the share | eldoret-farm | eldoret-farm | eldoret-farm |
| No dealer has the stock | none | none | none |
| Every quote is for an earlier need | none | none | none |
| No budget saved | none | none, it throws | none, it throws |

Alone, it now picks the same dealer as our ranking, or none, in all eight cases. It was two of eight before. With no budget saved it still throws where ours returns none, so a caller has to handle that. We still keep our own ranking.

```bash
cd client && node scripts/guard-trial.mjs <path to mandate-guard.js>
```

## Tests and coverage

Measured 30 December 2026 by `pnpm run gates` in `client/`, and by the browser tests in an installed Chrome.

| Suite | Count | Result |
| --- | --- | --- |
| Node unit, property, contract, integration, security and privacy | 123 | All pass |
| Router proxy | 19 | All pass |
| Browser end to end in Chrome | 37 | All pass |
| Line coverage on logic modules | 99.57 percent | Floor 90 |
| Branch coverage on logic modules | 97.04 percent | Floor 85 |
| Functions on logic modules | 97.98 percent | Floor 85 |

Logic modules are everything in `shared/`, `farmer/js/` and `dealerkit/template/js/` except the four browser boot and view files, `farmer/js/app.js`, `farmer/js/group-view.js`, `shared/assistant-mount.js` and `dealerkit/template/js/page.js`, which the browser tests drive.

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

- A small open weight model (the other half of AC-30). Only Claude models were run.
- Real farmers and real dealers. Every price here is sample data.
- Mutation score. No mutation tool runs on the JavaScript yet.
