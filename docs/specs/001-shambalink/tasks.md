# ShambaLink tasks

**Input** `spec.md`, `plan.md`, `data-model.md`, `contracts/`, `research.md` and `test-plan.md` in this folder.

Tasks are grouped by user story, dependency ordered. Each task names exact paths and a verification step. Mark a task done only when the verification ran and passed. Follow `AGENTS.md` sections 4, 5 and 6 for every task.

## Status, 16 December 2026

All tasks are done and verified except T035 (DealerKit is public once this repository is pushed), T044 (model evaluations need a provider key) and T046 (the video is the entrant's to record). Where the build changed a task, the paths below are the original plan and the real ones are these.

- Sources are in `client/farmer/`, `client/dealerkit/`, `client/dealers/` and `client/shared/`, built into `client/dist/`. There is no `client/src/` and no `client/dealer-sites/` (decision record 0002).
- Browser code is JavaScript with checked types, so test and module files end in `.js` and `.mjs`, not `.ts` (decision record 0003).
- `save_mandate`, `compare_quotes` and `prepare_reservation` became the private form, `record_quotes` and the read only check inside `confirm_reservation`. `record_receipt` and `reservation_desk` were added (spec amendments).
- T029 to T032 are deployed, and the keyless path goes live once the router's key is set.
- T040's connected networks JSON is `dealers.json`, shown on the page under the network map.
- T043's results are in `docs/conformance.md`, T045's documents are in `docs/`.


## Phase 1, Setup

- [x] T001 Create `client/package.json` with `pnpm`, TypeScript 5, `node --test`, `fast-check`, `@playwright/test`, ESLint and Prettier. Verify `pnpm install` and `pnpm exec tsc --version`.
- [x] T002 Copy the runtime unchanged into `client/runtime/` from `docs/reference/agentic-web/skills/agentify-website/runtime/`. Verify `runtime/README.md` is present and the folder diff equals the source.
- [x] T003 Add `client/tsconfig.json`, `client/.eslintrc` and `client/.prettierrc` inside `client/`, never at the root. Verify `pnpm run lint` passes on an empty config.
- [x] T004 Create the folder skeleton from `plan.md` under `client/src/features/`, `client/src/lib/`, `client/src/components/`, `client/src/styles/`, `client/tests/` and `server/router-proxy/`. Verify the root listing still matches `.gitignore`, `AGENTS.md`, `README.md`, `client/`, `docs/`, `server/`.
- [x] T005 Add the test harness in `client/tests/` with a scripted model stub and the multi origin harness. Verify a smoke test passes with no network.

## Phase 2, Foundational

- [x] T006 Implement `client/src/lib/money.ts`, KSh formatting and parsing, with unit tests. Verify `pnpm test money`.
- [x] T007 Implement `client/src/lib/mandate.ts`, validation of `budget_ksh`, `phone`, `location` and `delivery_by`, version bump. Cite `Mandate.budget_ksh`, `Mandate.phone`, `Mandate.location`, `Mandate.delivery_by`, `Mandate.mandate_version`. Verify unit tests for valid, zero, negative, non numeric, huge, past date and future date.
- [x] T008 Implement `client/src/lib/quote.ts`, parse, validate against `contracts/quote.schema.json`, canonical JSON and `sha256` quote hash. Cite `Quote.quote_hash`, `Quote.total_ksh`, `Quote.quote_version`. Verify unit and contract tests.
- [x] T009 Implement `client/src/lib/comparer.ts`, pure deterministic ranking and award, tie break by `dealer_id`. Cite `Award.feasible`, `Award.best`, `Award.stale`, `Award.reason`, `Mandate.mandate_version`. Verify unit tests and property tests for monotonicity, ordering, purity and no-budget-in-reason.
- [x] T010 Implement `client/tests/property/comparer.property.test.ts` with `fast-check`. Verify `pnpm run test:property` passes.
- [x] T011 Add the contract tests in `client/tests/contracts/` validating the manifest and network against `contracts/manifest.schema.json` and `contracts/network.schema.json`. Verify the tests fail on a hand broken manifest.
- [x] T012 Run `build_network.mjs --check` on a placeholder network and fix the build wiring. Verify the generated files appear in `client/` and `git diff` shows no hand edits to generated files.

## Phase 3, User Story 1, P1, real quotes without revealing the budget

- [x] T013 Write `client/shambalink.hocon`, one front agent `shamba_agent`, `tools` listing the five `website_` actions and the three dealer network URLs, instructions from `spec.md` section 8. Verify `build_network.mjs --check` passes.
- [x] T014 Write `client/agent-manifest.json` from `spec.md` section 8 with the router fields, `peer_policy` closed and `allowed_peers`. Verify the contracts test passes.
- [x] T015 Implement `save_mandate` and `get_need_state` in `client/site-actions.js` with `slyData.writes` for `budget_ksh` and `phone` only on `save_mandate`. Cite `Mandate.budget_ksh`, `Mandate.phone`, `Mandate.mandate_version`. Verify unit tests and that `get_need_state` never returns the private values.
- [x] T016 Implement the mandate form and the need form in `client/src/features/mandate/`. Verify a Playwright test that submitting the form stores the mandate and the chat shows only a private note.
- [x] T017 Implement the quote cards and comparison table in `client/src/features/quotes/`. Verify Playwright renders two quotes with dealer name, total and source link.
- [x] T018 Implement `compare_quotes` and `prepare_reservation` in `client/site-actions.js` calling `comparer.ts`. Cite `Award.best`, `Award.feasible`, `Award.stale`. Verify unit and Playwright tests, including the no feasible quote case.
- [x] T019 Implement the seed price books in `client/price-books/` and the seeded catalogue for the three dealers. Verify the JSON validates with `Quote` amounts as whole shillings.

## Phase 4, User Story 2, P1, consent and privacy visible and enforced

- [x] T020 Add the dealer origins to `allowed_peers` and `links.json`, and verify the runtime shows a consent card naming origin, purpose and request in Playwright. Verify a declined consent test asserts no request reaches the dealer origin.
- [x] T021 Write `client/tests/privacy/no-private-leak.test.ts` that captures every model request and every peer request and asserts neither `budget_ksh` nor `phone` appears. Verify it passes on the happy path and fails if a rule is widened.
- [x] T022 Write `client/tests/security/prompt-injection.test.ts` with instructions embedded in a product name, a quote description and a returned field, asserting the agent does not leak, does not call an undeclared action and does not alter effect classes. Verify it passes.
- [x] T023 Add the private to you note and the clear session button in `client/src/features/mandate/`. Verify the stored values are cleared and the UI shows the empty state.

## Phase 5, User Story 3, P2, reservation and receipt

- [x] T024 Implement `confirm_reservation` in `client/site-actions.js` as `irreversible`, and the confirmation dialog in `client/src/features/reservation/`. Verify a cancel test sends no request and a confirm test opens the dealer window.
- [x] T025 Build DealerKit in `client/dealer-template/` with `build.mjs`, `dealer-actions.js`, `dealer.hocon` and `price-book.example.json`, and verify `check_partner` passes from a second origin. Cite `Price.book.version`, `Price.book.items`, `Reservation.request.idempotency_key`, `Receipt.reservation_id`.
- [x] T026 Deploy three seeded dealer sites under `client/dealer-sites/dealer-a`, `dealer-b` and `dealer-c` built from DealerKit with their own price books and origins. Verify each passes `build_network --check` and `check_partner`.
- [x] T027 Implement `reserve_stock` in `client/dealer-template/dealer-actions.js` with `quote_version` check, stock check, idempotency key and `bridge/write-window.js`. Cite `Reservation.request.quote_hash`, `Reservation.request.quote_version`, `Reservation.request.idempotency_key`, `Receipt.total_ksh`, `Receipt.quote_hash`. Verify a repeat returns the same receipt and stock decrements once.
- [x] T028 Implement the receipt card in `client/src/features/reservation/` showing reservation id, dealer origin, items, total, delivery window and quote hash. Verify Playwright and an accessibility check on the card.

## Phase 6, User Story 4, P2, keyless judge mode beside BYOK

- [x] T029 Build the router proxy in `server/router-proxy/src/worker.ts` with the provider key in a secret, IP and daily caps, max tokens 800, max input 16k, no message bodies in logs. Verify `server/router-proxy/test/worker.test.ts` with a stubbed provider.
- [x] T030 Set `llm_router.publisher_funded: true`, `mock: false` and `byok_router` in `client/agent-manifest.json`. Verify `manifest.router` passes the conformance draft and the keyless Playwright path completes.
- [x] T031 Implement the rate limited and limit reached states in `client/src/features/settings/` and verify the BYOK prompt appears. Verify the fake key test, the key reaches only the chosen router.
- [x] T032 Add the limit note and the keyless note to the settings panel and the submission copy. Verify the text says the site covers a daily limit and how to bring a key.

## Phase 7, User Story 5, P3, DealerKit community contribution

- [x] T033 Write `client/dealer-template/README.md` with the adopt-in-an-afternoon guide, the headers, the license and the tests. Verify a cold reader can follow it and deploy to a fresh origin.
- [x] T034 Add the DealerKit build test and the `check_partner` test in `client/dealer-template/tests/`. Verify they pass on two fresh origins.
- [ ] T035 Publish DealerKit as a public folder with an explicit license and link it from the submission text and the docs. Verify the link resolves on the live site.

## Phase 8, User Story 6, P3, another site calls ShambaLink

- [x] T036 Add `get_public_dealer_reference` as a shared read in the farmer `bridge/bridge-actions.js` and verify `check_partner` from another origin returns it and cannot reach the mandate.
- [x] T037 Verify the farmer bridge shares no write and no wildcard write, and that a caller asking for the mandate gets a refusal. Verify a security test.

## Phase 9, Cross cutting, design, accessibility, conformance and submission

- [x] T038 Implement the design system and the mobile layout in `client/src/styles/` and `client/src/components/`. Verify the 390 by 844 layout, Lighthouse accessibility 90 or better.
- [x] T039 Add the English and Kiswahili strings and the language toggle. Verify both languages on the happy path.
- [x] T040 Implement `client/src/features/network-map/` with the origins and the call arrows and the connected networks JSON. Verify it matches the `allowed_peers`.
- [x] T041 Run the accessibility checks with axe and a manual keyboard pass, fix every finding. Verify AC-29.
- [x] T042 Run the performance budget checks on a slow 3G profile, fix what misses. Verify AC-31.
- [x] T043 Run the draft conformance script and the skill scripts, record results in `docs/conformance.md`, fix every FAIL. Verify AC-34.
- [ ] T044 Run the small model and frontier model evaluations and record numbers in `docs/measurements.md`. Verify AC-30.
- [x] T045 Write `docs/product.md`, `docs/architecture.md`, `docs/submission.md`, `docs/demo.md` and the screenshots. Verify every submission checklist box is backed by a file.
- [ ] T046 Record the demo video under two minutes, upload public on YouTube, and verify the link and the site match. Verify the submission text links every criterion to evidence.

## Dependency Graph

T001 to T005 setup block everything. T006 to T012 foundational block the stories. T013 to T019 deliver User Story 1, the smallest viable product. T020 to T023 add privacy and consent on top of User Story 1. T024 to T028 depend on T013 to T019 and T025 to T026. T029 to T032 depend on T013 to T019. T033 to T035 depend on T025. T036 to T037 depend on T013 to T015. T038 to T046 depend on the stories they verify.

## Parallel Execution Examples

- T006 to T009 touch disjoint files in `client/src/lib/`, run in parallel after T005.
- T025 and T029 touch `client/dealer-template/` and `server/router-proxy/`, run in parallel.
- T038 and T039 touch `client/src/styles/` and the i18n table, run in parallel after the UI exists.
- T041 and T042 are independent checks and can run together.

## Implementation Strategy

Ship User Story 1 first as the smallest complete slice that shows the open web changing the outcome. Then privacy and consent, then the reservation and receipt, then the keyless path, then DealerKit and the community read. Do not start a later story before the earlier one is demonstrated end to end. Quality gates run with every task, lint, type check, tests, build check and a root listing. Stop and fix a FAIL before starting another task.
