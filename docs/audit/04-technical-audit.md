# Technical audit

This file reviews the architecture, the use of the specification, security and privacy, the tests, the measurements, the live deployment and the runtime. It is the technical half of the verdict.

## 1. Architecture

ShambaLink is four static open agentic websites and one small Worker. Every agent runs in the visitor's browser. Nothing on a server we run sees the farmer's budget.

| Piece | Source | Notes |
| --- | --- | --- |
| Farmer site, `shambalink.codewitheugene.top` | `client/farmer/` | Page, forms, comparison table, receipt, network map, assistant |
| Dealer sites, three subdomains | `client/dealerkit/` plus `client/dealers/<id>/` | Built from one template. Each is its own origin with manifest, network, price book, bridge and CORS headers |
| Funded router, `router.shambalink.codewitheugene.top` | `server/router-proxy/` | OpenAI compatible proxy with the site's key, allowed origins, model allowlist, per IP and daily caps, KV counters |
| Browser runtime | symlink to the vendored reference runtime | Loads networks, runs agents, offers `website_*` tools, consent cards, dialogs, bridge |

Why the architecture is right.

- Each dealer is an independent origin with its own published network. That is the open agentic web rather than a central marketplace.
- The budget never enters the agent network. No `sly_data` allow rule exists. The model never sees the ceiling.
- Quotes are verified, not transcribed. The model passes a dealer id and a quote reference. Page code fetches the public price book, recomputes the quote with the shared rule and keeps it only if the reference matches.
- The reservation is irreversible and confirmed twice, once in the farmer page's dialog and once in the dealer's own window.
- The reservation id is derived from the dealer id and an idempotency key from the approved proposal. The farmer page derives the same id and refuses a mismatch.
- Two agents. `shamba_agent` chats. `reservation_desk` alone holds the irreversible tools.
- The farmer's public bridge shares one read, `get_public_dealer_reference`, with any origin. It shares no write.

## 2. Use of the specification, check by check

The final Stage One checker returned PASS on all 23 file checks for the farmer site and each dealer site. The details.

| Spec area | Status | Evidence |
| --- | --- | --- |
| Manifest, HTTPS, CORS, networks, router, peer policy | PASS | S1, S2, M1 to M5. Manifest over HTTPS, `Access-Control-Allow-Origin: *`, three networks named correctly in dealer manifests, router named, `allowed_peers` lists three origins and `peer_policy.mode` is closed |
| `links.json` | PASS | Public JSON, CORS |
| Network read, CORS, parse, data only | PASS | Resolved JSON, no substitution, no local path, no TODO |
| Agents and front agent | PASS | Two agents, unique names, `shamba_agent` is the front man and an agent |
| Instructions | PASS | Both agents carry instructions |
| Tool references | PASS | Every tool found. One agent call, six partner networks, seven site actions by name |
| Peers | PASS | HTTPS URLs ending in a network name |
| Grounded capability | PASS | Site actions offered to the model |
| Private context | PASS | No allow rules. Deny by default |
| Coded tools | PASS | None |
| Secrets | PASS | No key in the public files, secret scan, gitleaks |
| Reference runtime | INFO | The reference runtime loads the network and starts at the front agent |
| Page runs the network | WARN | The page ran 12 model requests carrying agent instructions and ran the tool the check asked for. The script stood in for the model. The site's own router did not answer with no key, so the check used a visitor's key instead |
| Real model accepts | WARN, FAIL overall | Cannot make its one real request because the site's router returned 429 and no Otari key was set for the fallback |
| Grounded capability from the page | PASS | `website_get_need_state` called and returned |
| Asks before irreversible | INFO | Made up values are refused before a dialog, nothing sent |
| Asks before a partner | PASS | Consent card shown, declined, nothing sent |
| Visitor key only to the router | PASS | The check typed no key and the page sent no provider key of its own |

What the spec says and the checker does not check, and how we handle it.

- Argument validation and unknown outcome reporting. The runtime validates tool arguments against the JSON Schema. Our actions return typed refusals.
- Bounded execution. Runtime `max_steps` 12 in the farmer network, 90 second message limit from the runtime.
- Failing on an unmatched network name, validating a partner network before running it, private context at each hop. The runtime handles these.
- A visitor sets the router, model and key. The reference runtime settings panel does this. When a site pays for its model, `byok_router` is Otari.
- Redirects treated as a new destination. Runtime responsibility.
- Failing closed. Runtime responsibility for peer policy. Our code fails closed on consent, on missing mandate, on stale quotes and on mismatched reservation ids.
- Meaningful errors for an invalid network, a cycle, an over budget request and a denied origin. Runtime plus our error states. Browser tests cover a down dealer and a declined origin. A cycle test is not visible in our suite.

### One correctness detail worth checking

The hocon for `shamba_agent` lists `website_get_public_dealer_reference` in its tools, and the manifest's `actions.agentTools` includes `get_public_dealer_reference`. The final checker reports that the page never offered it, and notes that is expected for a bridge only action. Our `site-actions.js` does not register it either. It lives only in `farmer/bridge/bridge-actions.js`. The agent therefore lists a tool the page never offers. The checker tolerates it as INFO. A cleaner configuration removes it from the agent's tool list and from `agentTools` in the manifest, since it is a bridge read for other sites and not a tool for our own chat. This is a small cleanup, not a failure, but a careful judge reading the network could notice a listed tool that does nothing.

## 3. Security and privacy

What is strong.

- The budget lives only in `FarmerPage` and the tab's `sessionStorage`. No action returns it, no `sly_data` rule carries it. `modelView()` strips the budget and also strips `over_by_ksh`, so the model cannot infer the budget from a total and a gap.
- `recordQuotes` refuses any dealer that was not allowed on a consent card in the current page load, and refuses a declined dealer for the rest of the visit.
- Each quote is recomputed from the dealer's own public price book. A dealer that raises its price after quoting is caught by the reference mismatch and by the version check at reservation.
- A dealer's product name is taken from ShambaLink's own catalogue, never from the dealer's file, so a dealer cannot inject instructions through a product name.
- `additionalProperties: false` on every action schema. No action has a budget or phone field.
- The reservation id is derived. A made up id is refused.
- No `innerHTML`, no `eval`, no `new Function` in our code. ESLint enforces it. CSP is strict with Trusted Types on the page, a worker CSP on `sandbox-worker.js`, and no frame blocking on `bridge/`.
- The router refuses any request that carries an `Authorization` header, so no visitor key passes through it. It adds the site key only on the server. It logs a hashed address, path, status, model and duration, never a message, key or address.
- The router allows only the site's own origins and only the model the networks name.
- Secret scan, gitleaks, browser tests capture every request and assert the budget is absent.

What is weak or worth fixing.

1. **The router's 429 is a Stage One failure.** Already covered in the executive summary and the challenge state file. This is the top security and reliability issue because it is the one a judge hits first.
2. **No provider credit monitor.** A key can silently run out and the site fails. Add a scheduled probe and an alert. Also set a spending cap on the provider key itself, as the router README already says.
3. **A provider outage has no fallback.** One provider base URL, one model. Add a second provider setting and a fallback model in the router config, or a second Worker route, so one provider's outage is not a failed submission.
4. **KV counters are eventually consistent.** A burst can pass the cap by a few requests. The README already notes the provider cap is the hard stop. This is acceptable, but the hard stop must exist.
5. **The runtime is a vendored copy that has drifted from upstream.** Six files differ. Upstream added a per query cap of 4 remote calls and 1 per peer, and a deadline clock that pauses during dialogs. Our flow fits the cap. Upgrade deliberately, run every gate, and record the change. Note that upstream also added `credentials: "omit"` on cross origin manifest and links fetches, which is a small privacy improvement worth having.
6. **The bridge page redirects 307 on Cloudflare.** `check_partner` warns. The runtime follows it. Fix by disabling html handling for `.html` on the Worker or by hosting the bridge at the extensionless path and updating the manifest. It is cosmetic for Stage One but a warning in a judge's tool output is noise worth removing.
7. **The footer links to a 404 repository.** Not a security issue, but it is a truthfulness and completeness issue that touches Potential Impact.
8. **The screenshots show localhost.** Not a leak, but a presentation failure.
9. **Dealer stock and reservations live in the buyer's `localStorage` on the dealer origin.** Deliberate for a static demo. State it in the submission's limits section. A real dealer would run a server ledger.
10. **A malicious dealer can serve a different price book to the farmer than it shows its own visitors.** The verification binds the quote to the published book, not to a signed book. Signing the price book is a stretch idea and not required. Mention the boundary honestly rather than overclaiming.

### Threat model, one paragraph

The farmer page and its runtime are trusted. The model provider is untrusted for confidentiality and only ever sees public need text and tool results. Each dealer origin is untrusted until consent and its text is data, not instructions. Any other site that calls us is untrusted beyond its allowed read. Mitigations are in place for each. The one residual risk is a prompt injection that persuades the farmer to approve a bad action, which the consent card and the double confirmation are designed to make visible.

## 4. Tests and coverage

The full gate suite passed today.

| Suite | Count | Result |
| --- | --- | --- |
| Node unit, property, contracts, integration, security, privacy | 76 | Pass |
| Node coverage run | 70 | Pass. All files line 99.68 percent, branch 96.42 percent, functions 96.15 percent |
| Router tests | 10 | Pass |
| Browser end to end in Chromium | 23 | Pass |
| Frozen root, markdown links, Prettier, ESLint, `tsc`, both builds, secret scan | all | Pass |

What is covered.

- The comparator is property tested for deterministic ordering, monotonicity, purity and budget independence.
- Contracts validate every manifest and network against JSON Schema and the skill build.
- Integration drives the real runtime in Node with a scripted model.
- Security tests cover price tampering and prompt injection.
- Privacy tests capture every request and assert the budget is absent.
- E2E covers the happy path, a declined dealer, cancelling the approval, cancelling the dealer window, no budget, a budget below every quote, the assistant refusing to reveal the budget, changing the need, a down dealer, the allowance message, a visitor key going only to its provider, axe accessibility on every page and dialog, a phone layout, Kiswahili, keyboard only, clearing the tab, page weight, check_partner from another origin, a Kiswahili question and answer, a throttled mobile network and hover contrast.

What is missing.

- No mutation testing. Recorded as not set up.
- No small model or frontier model evaluation. Task T044 open, AC-30 pending.
- No manual screen reader pass. Noted as pending.
- No concurrency test against a real two tab flow beyond the unit tests. The spec lists each race and how it is handled. The unit and e2e tests cover idempotency, stale quote and refusal. A deliberate two tab test would be a nice extra.
- No test that runs the official Stage One checker in the gate suite. Add it, or at least a script command, so a regression cannot silently fail the Stage One gate again.

## 5. Measurements

What is measured today.

| Measure | Result | How |
| --- | --- | --- |
| First contentful paint on Slow 4G with 4x CPU | 572 to 580 ms | e2e quality spec |
| Assistant ready under the same throttling | 4.7 to 4.8 seconds | e2e quality spec, under the 15 second Stage One page limit |
| Bytes transferred, uncompressed | 510 to 512 KB | Resource timing. Cloudflare compresses on the wire |
| Characters per farmer model call | about 6,900 system prompt and 6,000 tool definitions, under the skill's 16,000 budget | Integration test |
| Model requests for a full quote round with three dealers | about 9 | Browser test request log |
| Model requests for quotes plus reservation | about 15 | Browser test request log |
| Test counts, coverage | as above | gate run |

What is not measured and should be.

- Small model and frontier model completion rates. Ten runs each. Record model, provider, date, passes, cost.
- Real latency through the live router from Nairobi and from the US.
- Cost per session through the router.
- The delivered price spread across the three dealers for the demo need. A concrete impact number. For example, the same basket at Eldoret 16,600, Kitale 17,500, and Molo unavailable for lack of stock and speed. One sentence in the submission.
- The budget leak attempt with a real model in ten phrasings. Zero leaks.

## 6. The live deployment

| Check | Result |
| --- | --- |
| Farmer page | 200 in about 0.31 seconds |
| Manifest, network, links | 200, `Access-Control-Allow-Origin: *`, cache 60 seconds |
| Dealer manifest and price book | 200, CORS `*` |
| Bridge page | 307 redirect to the extensionless path, followed by the runtime and `check_partner` |
| Bridge manifest | 200 |
| Sandbox worker | 200 with the worker CSP from the skill |
| Page CSP | `default-src 'self'`, `require-trusted-types-for 'script'`, `trusted-types agentify-website`, `frame-src` allows the three dealer origins |
| Router health | `{"ok":true,"funded":true}` |
| Router models | `alibaba/qwen3.8-flash` |
| Router chat completions | 429 "allowance used up" on every request. Root cause, provider account out of credit |
| Official Stage One check, farmer | FAIL, every file rule passes, P1 and P2 WARN because the router did not answer |
| Official Stage One check, dealer origins | File checks pass, same page.model issue |
| `check_partner` from the farmer origin to a dealer | OK with one warning about the bridge redirect |
| Footer repository links | 404 |

## 7. The runtime drift in detail

Diffed against upstream main on 18 December. Six files differ.

- `README.md`, documentation.
- `engine.js`, adds `credentials: "omit"` on cross origin manifest and links fetches, a composition object with `maxRemoteCalls: 4`, `maxCallsPerPeer: 1`, `maxAgentCalls: 24`, a deadline clock that pauses while a dialog is open, and stops treating a timeout as a steer.
- `llm.js`, traces a stopped call by why its signal stopped it, so a timeout is no longer reported as a steer.
- `mcp.js`, `remote.js`, `runner.js`, related hardening.

Assessment.

- The call caps do not break us. A quote turn calls three dealers once each. A reservation turn calls one dealer once. Within the limit.
- The deadline clock pause is an improvement for slow dialogs.
- The `credentials: "omit"` change is a small privacy improvement.
- Upgrade after the Stage One fix is verified, run every gate, and record the change in a decision record. Do not upgrade during the final freeze.

## 8. Technical debt and things to clean

- Remove `website_get_public_dealer_reference` from the agent's tools and from `actions.agentTools` if it is truly bridge only, or register it in `site-actions.js` so the page offers it. Either is fine. The current state is a listed tool the page never offers.
- Update the test count in `README.md` and `docs/measurements.md` to match the gate run today.
- Retake the screenshots on production.
- Fix the bridge redirect warning.
- Add the official checker to the gate docs and a one line command to `docs/conformance.md`.
- Push the repository so the footer links resolve.
- Add an uptime and credit probe.
- Record the runtime upgrade decision.

## 9. The technical verdict

The engineering is at the top of the field. The spec use is deep and correct. The security story is real and tested. The privacy design is the best part of the product, because it is enforced in code and proven by tests that scan every captured request. The live deployment is one router fix away from a PASS on the official checker. After that, the technical work that remains is small housekeeping, and the larger work is evidence, design and submission.
