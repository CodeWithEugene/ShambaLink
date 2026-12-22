# ShambaLink test plan

**Input** `spec.md` acceptance criteria AC-01 to AC-34, `AGENTS.md` section 5.

Every criterion maps to a test that exists and passes, or says plainly why it is pending. Paths are under `client/tests/` unless they say otherwise. Run them all with `pnpm run gates -- --e2e` in `client/`.

## Acceptance Criterion Map

| Criterion | Test | Status |
| --- | --- | --- |
| AC-01 manifest over HTTPS with CORS | `contracts/contracts.test.mjs` "public files are served with CORS", draft Stage One check S1, S2, M2 on production | Pass |
| AC-02 network resolved data only | `contracts` "every published manifest and network matches its contract", `integration/runtime.test.mjs` "the farmer network is valid", check N4 | Pass |
| AC-03 manifest names network, front agent, file | `contracts` same test, check M3 and N6 | Pass |
| AC-04 every tool resolves | `integration` "the farmer network is valid", check N8 | Pass |
| AC-05 grounded capability offered | `integration` "a quote turn runs through the runtime", check N10 and P3 | Pass |
| AC-06 model request carries agent instructions | check P1, `integration` call budget diagnostic | Pass |
| AC-07 first model request within 15 seconds | `e2e/quality.spec.mjs` "on a throttled mobile network", assistant ready in 4.8 s under Slow 4G | Pass |
| AC-08 budget absent from every model and dealer request | `privacy/privacy.test.mjs` property over budgets, `integration` quote turn, `e2e/flow.spec.mjs` happy path request log | Pass |
| AC-09 form saves the budget, the model learns only that one exists | `unit/farmer-page.test.mjs` "the budget is saved privately", `e2e` "the assistant cannot say the budget" | Pass |
| AC-10 consent card before each dealer contact, naming origin, purpose, request | `e2e` happy path card text, check P5 | Pass |
| AC-11 declined consent sends nothing | `e2e` "a declined dealer is never contacted", `unit` "recordQuotes refuses dealers the farmer declined" | Pass |
| AC-12 two or more quotes with source and total | `e2e` happy path table rows | Pass |
| AC-13 comparator deterministic, ranked, tie broken, pure | `property/comparer.property.test.mjs`, `unit/quote.test.mjs` award tests | Pass |
| AC-14 no quote fits, no budget in chat | `e2e` "a budget below every quote", `unit` model safe award, `property` budget independence | Pass |
| AC-15 a need change makes old quotes stale and unawardable, a budget change withdraws an approval | `unit` "changing the need makes old quotes stale", "approval is idempotent, a budget change withdraws it", `e2e` "changing the need" | Pass |
| AC-16 dialog shows dealer, items, total, delivery, cancel sends nothing | `integration` dialog content, `e2e` "cancelling the approval sends nothing" | Pass |
| AC-17 the dealer's own window asks before writing | `e2e` happy path popup, "cancelling in the dealer's window reserves nothing" | Pass |
| AC-18 receipt with reservation id, dealer, items, total, quote reference | `e2e` happy path receipt, `contracts` receipt schema, `unit` recordReceipt | Pass |
| AC-19 repeat returns the same receipt, stock once | `unit/dealer-store.test.mjs` "repeats safely", "stock reserved in this browser is counted" | Pass |
| AC-20 a changed price is refused | `security` "a dealer that raises its price after quoting is caught", `unit` dealer store `QUOTE_STALE` | Pass |
| AC-21 keyless mode, labelled as paid by the site | `e2e` "when the free allowance is used up" checks the label, check M4 | Pass. Live use needs the router key |
| AC-22 limit reached offers BYOK | `e2e` same test, `server/router-proxy/test` limits | Pass |
| AC-23 visitor key only to the chosen router | `e2e` "a visitor's own key goes only to their provider", check P6 | Pass |
| AC-24 router keeps its key, rate limits, caps, logs no bodies | `server/router-proxy/test/proxy.test.ts`, 10 tests | Pass |
| AC-25 a down dealer is named and the round continues | `e2e` "a dealer that is down", `unit` price list failures | Pass |
| AC-26 irreversible asks first in page and dealer | `integration` hidden without a dialog, decline cancels, `e2e` both cancel paths | Pass |
| AC-27 no secret in public files | `security` secret scan of tracked and built files, gitleaks, check F1 | Pass |
| AC-28 phone layout, two languages, no console errors | `e2e` phone layout, Kiswahili tests, console error check after every flow test | Pass |
| AC-29 automated accessibility and keyboard | `e2e` axe WCAG 2.2 AA on every page, dialog, window and state, keyboard test, hover contrast test | Pass. A manual screen reader pass is still to do |
| AC-30 small model 8 of 10, frontier 10 of 10 | `docs/measurements.md` | Partly. `claude-haiku-5-5` 10 of 10 and `claude-sonnet-5-6` 10 of 10. No open weight model has been run |
| AC-31 performance budgets | `e2e` throttled load and page weight tests | Pass |
| AC-32 DealerKit builds a conforming site, check_partner passes | every build, `e2e` "another site can call ShambaLink and each dealer" | Pass |
| AC-33 another origin reaches the public read, not the mandate | `integration` bridge test, `e2e` check_partner from an unknown origin | Pass |
| AC-34 draft Stage One check has no FAIL | `docs/conformance.md` | Every rule passes. Overall pass waits on the router key |

## Concurrency Checklist

| Race case | Applies | How it is handled and tested |
| --- | --- | --- |
| Duplicate action call with the same id | Yes | Approval and reservation are idempotent by derived key, `unit` farmer page and dealer store tests |
| Out of order stream chunks | Yes, in the runtime | The runtime assembles tool calls by id and index. Our code receives whole results |
| Retry after a timeout where the first succeeded | Yes | The same key returns the same reservation, `unit` dealer store |
| Two tabs with different mandates | No conflict | Each tab has its own `sessionStorage`, so mandates never share state |
| Stale read between quote and reservation | Yes | Reference check at recording and in the dealer's window, `security` and `unit` tests |
| Cancel while a turn is in flight | Yes | The runtime owns turn cancel. Nothing irreversible runs without the dialog |
| Double click on submit | Yes | The dialog is modal, the window ignores a second submit while done, keys are idempotent |
| Consent card and dialog racing | Yes | The runtime shows them one at a time |
| Dealer window closed before the write finishes | Yes | The runtime reports unknown, the desk does not retry, the dealer keeps no partial record |
| Partial write across two systems | Yes | A reservation without a recorded receipt can be recorded later with the same id, since the id is derivable |
| Step or 90 second limit mid turn | Yes | Recorded quotes persist in the page, so the next turn starts from them |
| Second consent card for the same dealer | Yes | Allow once asks again, Always allow does not, runtime behaviour |
| Backpressure on a slow stream | Runtime | No queue of our own |
| Rust async cancellation, graceful shutdown, queues | No | No Rust, no service of our own besides a stateless Worker |

## Floors

- Line and branch coverage on logic modules, 99.7 and 96.4 percent, gated at 90 and 85 by `pnpm run test:coverage`.
- No test depends on the wall clock, the network or ordering. Model calls use the scripted model in `tests/fixtures/scripted-guide.mjs` or `ScriptedModel`. Property tests that could hit a date or hash by chance use a fixed seed.
- Mutation testing is not set up for JavaScript yet. Recorded in `docs/measurements.md`.
