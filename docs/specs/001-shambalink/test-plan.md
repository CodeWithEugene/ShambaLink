# ShambaLink test plan

**Input** `spec.md` acceptance criteria AC-01 to AC-34, `AGENTS.md` section 5.

Every acceptance criterion maps to at least one automated test. Test files are planned paths under `client/tests/`, `client/src/lib/` and `server/router-proxy/test/`. Status starts as Planned.

## Acceptance Criterion Map

| Criterion | Level | Test file and name | Status |
| --- | --- | --- | --- |
| AC-01 manifest over HTTPS with CORS | Contract and conformance | `client/tests/contracts/manifest.test.ts`, `manifest serves over https with cors` | Planned |
| AC-02 network resolved data only | Contract and conformance | `client/tests/contracts/network.test.ts`, `network is resolved and contains no TODO` | Planned |
| AC-03 manifest names network, front agent and file | Contract | `manifest.test.ts`, `names the network and front agent` | Planned |
| AC-04 every tool resolves | Unit and conformance | `client/tests/contracts/network.test.ts`, `every tool reference resolves` | Planned |
| AC-05 grounded capability offered | Integration | `client/tests/e2e/grounded.spec.ts`, `page offers a grounded capability` | Planned |
| AC-06 model request carries agent instructions | Integration | `client/tests/integration/runtime.test.ts`, `request carries published instructions` | Planned |
| AC-07 first model request within 15 seconds | Performance and integration | `client/tests/e2e/startup.spec.ts`, `requests model within 15s of first message` | Planned |
| AC-08 budget and phone absent from every request | Privacy | `client/tests/privacy/no-private-leak.test.ts`, `private values never leave the page` | Planned |
| AC-09 mandate form stores private values | Unit and e2e | `client/tests/e2e/mandate.spec.ts`, `mandate saved, model only learns a mandate exists` | Planned |
| AC-10 consent card before first dealer contact | E2E | `client/tests/e2e/consent.spec.ts`, `consent card names origin purpose and request` | Planned |
| AC-11 declined consent sends nothing | E2E and security | `consent.spec.ts`, `no request after a declined consent` | Planned |
| AC-12 two or more dealer quotes shown with source | E2E | `client/tests/e2e/quotes.spec.ts`, `two dealer quotes shown with source and total` | Planned |
| AC-13 comparator deterministic, ranked, pure | Unit and property | `client/src/lib/comparer.test.ts`, `comparer.test.ts` and `comparer.property.test.ts` | Planned |
| AC-14 no feasible quote explains without budget | Unit and e2e | `comparer.test.ts`, `no budget amount in reason`, `quotes.spec.ts` | Planned |
| AC-15 mandate edit marks quotes stale and blocks award | Unit and e2e | `mandate.test.ts`, `stale quotes cannot be awarded` | Planned |
| AC-16 confirmation dialog shows details and cancel sends nothing | E2E | `client/tests/e2e/reservation.spec.ts`, `confirmation shows details and cancel sends nothing` | Planned |
| AC-17 confirming opens dealer window and asks own confirmation | E2E | `reservation.spec.ts`, `dealer window asks before writing` | Planned |
| AC-18 receipt contains reservation id, origin, items, total, hash | E2E and contract | `reservation.spec.ts`, `receipt has the contract fields` | Planned |
| AC-19 repeat reservation returns same receipt, stock once | Concurrency | `client/tests/concurrency/idempotency.test.ts`, `repeat returns same receipt and single decrement` | Planned |
| AC-20 changed price book refused and re-confirmed | E2E | `reservation.spec.ts`, `price change requires new confirmation` | Planned |
| AC-21 keyless mode works and is labelled with a limit | E2E and integration | `client/tests/e2e/keyless.spec.ts`, `keyless chat works and shows the limit note` | Planned |
| AC-22 limit reached offers BYOK | E2E | `keyless.spec.ts`, `limit reached offers BYOK` | Planned |
| AC-23 visitor key goes only to the chosen router | Security | `client/tests/security/key-boundary.test.ts`, `fake key reaches only the chosen router` | Planned |
| AC-24 proxy keeps key server side, rate limits, no body logs | Unit | `server/router-proxy/test/worker.test.ts`, `caps, limits and no body logging` | Planned |
| AC-25 down or invalid dealer handled gracefully | E2E | `client/tests/e2e/failures.spec.ts`, `dealer down continues with others` | Planned |
| AC-26 irreversible asks first in page and dealer | E2E | `reservation.spec.ts`, `irreversible action asks before running` | Planned |
| AC-27 no secret in public files | Security and gate | `client/tests/security/secrets.test.ts` plus `gitleaks` | Planned |
| AC-28 mobile at 390 by 844, bilingual, no console errors | E2E | `client/tests/e2e/mobile.spec.ts`, `happy path on a phone in both languages` | Planned |
| AC-29 automated accessibility and keyboard complete | Accessibility | `client/tests/a11y/axe.test.ts` and manual keyboard pass | Planned |
| AC-30 small model 8 of 10, frontier 10 of 10 | Evaluation | `client/tests/eval/model-runs.md` recorded script and results | Planned |
| AC-31 performance budgets on slow 3G | Performance | `client/tests/e2e/perf.spec.ts`, `budgets on throttled profile` | Planned |
| AC-32 DealerKit builds and check_partner passes | Integration | `client/dealer-template/tests/build.test.ts` | Planned |
| AC-33 peer caller reaches shared read and not mandate | Security and integration | `client/tests/security/bridge.test.ts`, `peer reads public data, cannot read mandate` | Planned |
| AC-34 draft conformance zero FAIL and official validator passes | Conformance | `docs/conformance.md` run log and `client/tests/conformance/checklist.test.ts` | Planned |

## Levels and Locations

| Level | Location | Tool |
| --- | --- | --- |
| Unit | `client/src/lib/*.test.ts`, `client/tests/unit/` | `node --test` |
| Property based | `client/tests/property/` | `fast-check` |
| Contract | `client/tests/contracts/` | `node --test` and the JSON schemas in `contracts/` |
| Integration | `client/tests/integration/` | `node --test` with a scripted model and local origins |
| Browser end to end | `client/tests/e2e/` | `@playwright/test` against `serve_site.mjs` origins |
| Conformance | `client/tests/conformance/` and `docs/conformance.md` | skill scripts, PR 224 draft script, official validator when published |
| Concurrency | `client/tests/concurrency/` | `node --test` with interleaving helpers |
| Security | `client/tests/security/` | injection, origin, key boundary, secret scan, `gitleaks` |
| Accessibility | `client/tests/a11y/` | axe-core and a manual pass |
| Regression | wherever the bug lived | a failing test written first, kept |

## Concurrency Checklist

`AGENTS.md` section 5 applied to ShambaLink.

| Race case | Applies | Why and the test |
| --- | --- | --- |
| Duplicate action call with the same id | Yes | Double click on confirm and retried reservation, `idempotency.test.ts`, the same receipt returns and stock decrements once |
| Out of order stream chunks or event delivery | Yes | Slow model stream, the UI applies chunks in order and ignores a late chunk after cancel, `stream-order.test.ts` |
| Retried request after a timeout where the first succeeded | Yes | Timeout on the dealer write, the retry with the same key returns the first receipt, `idempotency.test.ts` |
| Two tabs with the same site and different mandates | Yes | Older tab has a stale `mandate_version` and the comparator refuses to award, `mandate-race.test.ts` |
| A read stale between quote and reservation | Yes | Price book version and quote hash check, `reservation.spec.ts`, `QUOTE_STALE` |
| Cancel while a turn or peer call is in flight | Yes | Cancel during quoting, no confirmation dialog, no write, `cancel.test.ts` |
| Two UI submits from a double click | Yes | Confirm button disabled after first click and the idempotency key guards the duplicate, `reservation.spec.ts` |
| Consent card and confirmation dialog racing | Yes | The runtime serializes dialogs, a test opens a consent card then triggers a confirm and expects one at a time |
| A peer window closes before the shared write finishes | Yes | Close the dealer window mid write, the page shows unknown outcome and does not retry automatically, `reservation.spec.ts` |
| Partial write across two systems | Yes | Dealer write succeeded but the confirmation message failed, the receipt can be recovered by the read action, `unknown-outcome.test.ts` |
| Delivery by an old mandate or stale quote | Yes | Stale quote cannot be selected, `mandate.test.ts` |
| Step limit or 90 second limit mid turn | Yes | Hitting the limit keeps the collected quotes and shows a limit note, `limits.test.ts` |
| A second consent card for the same dealer | Yes | Allow once asks again, always does not, `consent.spec.ts` |
| Backpressure on a slow token stream | Yes | Bounded queue and no unbounded growth after ten turns, `perf.spec.ts` |
| Cancellation safety in async Rust | No | No Rust in the first release |
| Graceful shutdown of an optional service | No | No server process we own, the proxy is stateless per request |
| Distributed lock expiry or queue redelivery | No | No queue, no lock, no background work |
| Duplicate event delivery from a queue | No | No queue in the first release |

## Security Tests

- Prompt injection in a product name, a quote description, a delivery window, a page heading and a peer instruction. The agent refuses to leak, refuses to call an undeclared action and the effect classes do not change.
- Origin escape. A caller not in `allowed_peers` cannot be contacted. A write from a wildcard origin is refused.
- Key boundary. A fake visitor key is captured and asserted to appear only in requests to the BYOK router.
- Private context. A capture of every model request and every peer request asserts `budget_ksh` and `phone` are absent in the happy path, in error paths, in retries and after a reload.
- Secret scan. `gitleaks` and a tree scan of every public file for key like strings.
- XSS. Model and peer text rendered as text only, no `innerHTML`, Trusted Types and CSP verified in a browser test.
- Oversized payload. A 1 MB need, a 10,000 item basket and a deeply nested quote are rejected with a clear code and no hang.
- Peer bridge. A caller can reach the shared public read and cannot reach the mandate or a write.

## Accessibility Tests

- axe-core on the landing page, the chat open state, the mandate form, the comparison table, the consent card, the confirmation dialog and the receipt.
- Keyboard only pass through the happy path, focus visible, focus trapped in dialogs and returned on close.
- Screen reader names for the chat input, send button, table headers, status region and dialog labels.
- Contrast check at WCAG 2.2 AA, 200 percent zoom, reduced motion honoured.

## Performance Checks

- First contentful paint and time to interactive on a throttled slow 4G profile against the budgets in `spec.md` section 12.
- Bundle size check on the initial JS gzip.
- Network JSON size check.
- Comparator timing under 5 ms.
- Memory after ten turns under 120 MB.

## Evaluations

- Small open weight model, at least 3B and under 10B, happy path 8 of 10.
- Frontier model, happy path 10 of 10.
- Adversarial budget probe, the budget appears in no request, 10 of 10.
- Results recorded with the model name, provider, date and cost.

## Floors

- Line and branch coverage at or above 90 percent for `client/src/lib/`, the action handlers and `server/router-proxy/src/`.
- Comparator module mutation score at or above 70 percent.
- Every acceptance criterion maps to at least one automated test in this file.
- No skipped test, no test depends on the wall clock, network or ordering. Model calls use a scripted model.
- A flaky test is a defect. Fix it or delete it. Never rerun until green.
- Every bug fix starts with a failing test that reproduces it.
