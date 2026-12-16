# Measurements

Numbers we measured, how, and what they mean. Each one is reproducible with the command given.

## Load and size, farmer site

Measured 2026-12-16 by `tests/e2e/quality.spec.mjs` in headless Chromium against the local build.

| Measure | Result | Budget in the spec | How |
| --- | --- | --- | --- |
| First contentful paint, Slow 4G and 4x CPU slowdown | 580 ms | Under 1.8 s | Chrome DevTools Protocol network and CPU throttling |
| Assistant ready, same throttling | 4.8 s | Under 15 s before the first model request, the Stage One page limit | Time to the status line saying ready |
| Bytes transferred, uncompressed | 510 KB | Under 180 KB gzip including the runtime | Resource timing. The vendored runtime is most of it, and Cloudflare compresses text on the wire, so the gzip figure is well under this |

## Model calls

| Measure | Result | How |
| --- | --- | --- |
| Characters per farmer model call | About 6,900 of system prompt and 6,000 of tool definitions, under the skill's 16,000 budget | `tests/integration/runtime.test.mjs` prints it |
| Model requests for a full quote round with three dealers | About 9 | Request log in the browser tests |
| Model requests for quotes plus a reservation | About 15 | Request log in the browser tests |

## Tests and coverage

| Suite | Count | Result |
| --- | --- | --- |
| Node unit, property, contract, integration, security and privacy | 76 | All pass |
| Router proxy | 10 | All pass |
| Browser end to end in Chromium | 22 | All pass |
| Line coverage on logic modules | 99.7 percent | Floor 90 |
| Branch coverage on logic modules | 96.4 percent | Floor 85 |

Logic modules are everything in `shared/`, `farmer/js/` and `dealerkit/template/js/` except the three browser boot and view files, `farmer/js/app.js`, `shared/assistant-mount.js` and `dealerkit/template/js/page.js`, which the browser tests drive.

## Not measured yet

- Small open weight model and frontier model completion rates (AC-30). These need a provider key and a run of the happy path 10 times per model. Record model, provider, date, passes and cost here.
- Mutation score. No mutation tool runs on the JavaScript yet.
