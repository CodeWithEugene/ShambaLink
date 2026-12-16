# Research and resolved decisions for ShambaLink

Phase 0 of `plan.md`. Each decision resolves a question that would otherwise be a NEEDS CLARIFICATION in the plan. Sources are in `docs/research/`.

## Decision 1, runtime

Use the reference browser runtime from `docs/reference/agentic-web/skills/agentify-website/runtime/` unchanged. It already supports site actions as `website_*` tools, effect classes, consent cards, confirmation dialogs, the peer bridge, private context allow rules, BYOK settings, a publisher funded default router, Trusted Types and a 90 second message limit. Writing a custom runtime would cost two weeks and add Stage One risk. Recorded reasoning, the organizers confirmed the reference runtime is one example and the hard requirement is spec compliance, so the reference runtime gives us the best compliance per unit of effort.

## Decision 2, network format and build

Author the network in HOCON (`shambalink.hocon`) and publish the resolved JSON `shambalink.network.json` built by `build_network.mjs`. The build also writes `agent-mcp.json`, the bridge and `.well-known/`. Never hand edit generated files. The skill build is stricter than Stage One in some places, accept its stricter rules because the build also keeps the runtime toolbox entries in sync.

## Decision 3, how the farmer reaches the dealers

Each dealer network URL goes in the farmer front agent's `tools`, and each dealer origin goes in `allowed_peers` with `peer_policy.mode` `closed`. The runtime shows one consent card per dealer origin before the first contact. This is the documented linking pattern and the one the Stage One page check exercises, with the consent card.

## Decision 4, how the reservation crosses origins

A read (`quote`) is shared through `bridge/bridge-actions.js` and runs in a hidden frame on the dealer origin. A write (`reserve_stock`) is marked `irreversible` and opens `bridge/write-window.js` in the dealer's own window, where the dealer's page asks its own confirmation. The spec's action bridge template has both. This keeps the write on the dealer's own page, satisfies `page.asks`, and lets the dealer use its own state and backend in a real deployment.

## Decision 5, private budget, amended after the build

The budget never enters the agent network. It is typed in a form and kept in page code and `sessionStorage`. No action returns it, no `sly_data` rule exists, and the model only learns whether each quote fits. The award runs in `website_record_quotes` from page state. See decision record 0005.

## Decision 6, keyless judge path

Publish `llm_router.base_url` as a Worker proxy on a separate origin with `publisher_funded: true`, `mock: false` and `byok_router` pointed at hosted Otari. The proxy holds the provider key in a secret and enforces an IP and daily cap. When a visitor sets a BYOK key, the runtime sends it only to `byok_router`, never to the proxy. Confirmed allowed by forum thread 46134 and GitHub discussion 191. This removes the first friction a judge meets.

## Decision 7, comparator as a pure module

The comparator is a pure TypeScript function in `client/src/lib/comparer.ts`, no IO, no framework, no randomness. Inputs are the quotes and the mandate, output is the ranking and the award. Tested with `fast-check` for monotonicity, ordering and feasibility. The build check and the conformance check treat `website_compare_quotes` as a grounded capability.

## Decision 8, seeded dealer origins

Three dealer sites built into `client/dist/` from one DealerKit template and `client/dealers/`, deployed to three separate origins, clearly labelled synthetic sample data. The organizers confirmed sample data and a mock up are fine and a real site is better, see the office hour Q&A. Honest labelling in the footer and the submission text. If time allows, invite a real dealer or a cooperative to publish a fourth origin.

## Decision 9, language and locale

English and Kiswahili, with KSh amounts and Kenyan phone formats. One i18n table, no i18n library, to keep the bundle small. Language toggle in the header, remembered in the session only.

## Decision 10, hosting

Cloudflare Pages for the farmer site and the dealer sites, each with a `_headers` file for CORS on the public agent files and the worker CSP on `runtime/sandbox-worker.js`. A Cloudflare Worker on a separate origin for the funded router. The host must not send `X-Frame-Options` or `frame-ancestors` on `bridge/`. Recorded as a decision, any equivalent host with `_headers` support works.

## Decision 11, testing stack

`node --test` for unit tests, `fast-check` for property tests, `@playwright/test` for browser end to end across multiple origins, `serve_site.mjs` for local serving with the right headers, `axe-core` for accessibility checks. Keep the dependency list small. No test depends on the wall clock, the network or the order of tests. Model calls in tests use a scripted model.

## Decision 12, no MCP in the first release

MCP descriptors are optional. The core conforms with site actions, peers and the bridge. MCP is a stretch task only if the core is done and polished. Recorded so the scope reads as a decision, not a gap.

## Decision 13, no Rust in the first release

The site is browser code and the router is a TypeScript Worker. No hot path needs Rust. See decision record 0004.

## Decision 14, verified quotes

Partner networks answer with text, so prices are never taken from it. The model passes a quote reference, and page code recomputes the quote from the dealer's public price book with the shared `shambalink-quote/v1` rule. See decision record 0005.

## Decision 15, two agents

`reservation_desk` holds the irreversible tools apart from the agent that chats, as the skill's network design advises for actions that cannot be undone and as MVP spec section 6 asks with its two agent network.

## Open questions deferred

- Whether a seeded multi origin submission counts as interop. Ask at the office hour on 17 December, does not block the build.
- Community contribution weighting. Ask at the office hour, does not block the build.
- Second submission. Decide on 2 January 2027, out of scope.
- Final official validator details. Run it when published, PR 224 is the current best signal.
