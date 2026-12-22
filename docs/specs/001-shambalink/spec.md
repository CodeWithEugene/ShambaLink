# ShambaLink feature specification, farmer to agro dealer agentic marketplace

**Feature Branch** `001-shambalink`

**Created** 2026-12-16

**Status** Implemented and deployed, amended 2026-12-16 to match the build

**Input** A farmer states a need and a private budget in a form. The farmer's agent asks independent agro dealer sites, on separate origins, for quotes that never see the budget. Code compares the offers against the private mandate and awards. The farmer approves, the dealer confirms a reservation in its own window, and a receipt closes the loop. A reusable DealerKit template ships as the community contribution.

This is the flagship entry for the Open Agentic Web Challenge, recorded in `docs/decisions/0001-flagship-shambalink.md`. It conforms to the Minimum Viable Specification for a Worldwide Agentic Web, MVP Profile 0.3.

## Amendments after implementation, 16 December 2026

Building the spec against the real runtime changed these points. The sections below are corrected to match, and each change has a decision record.

1. **The budget never enters the agent network.** `save_mandate` is a page operation called only by the private form, not an agent tool, and no `sly_data` rule exists. The mandate holds only the budget. The buyer's name, phone and town are typed only in the dealer's own window. Decision record 0005.
2. **Quotes are verified, not transcribed.** A partner network answers with text, so the model passes only a dealer id and a quote reference to `website_record_quotes`. Page code fetches the dealer's public price book, recomputes the quote with the open `shambalink-quote/v1` rule and keeps it only when the reference matches. `compare_quotes` and `prepare_reservation` were folded into `get_need_state`, `record_quotes` and `confirm_reservation`. Decision record 0005.
3. **Two agents.** `shamba_agent` talks to the farmer. `reservation_desk` alone holds the irreversible approval, the reservation request and the receipt, as the skill's network design advises and as section 6 of the MVP spec asks with its two agent network.
4. **The reservation id is derived.** The dealer derives it from its id and the farmer's idempotency key, and the farmer's page derives the same id to check it. `record_receipt` is the new action that does this.
5. **Staleness.** A change to the need makes earlier quotes stale. A change to the budget does not change any quote, so it recomputes the award and withdraws an approval that has no receipt yet. AC-15 is worded to match.
6. **Layout and hosting.** Sources live in `client/farmer/`, `client/dealerkit/`, `client/dealers/` and `client/shared/`, and every origin is built into `client/dist/`. The sites run on Cloudflare at `shambalink.codewitheugene.top` and three dealer subdomains, with the router at `router.shambalink.codewitheugene.top`. Decision records 0002 and 0006.

## 1. Summary and framing

A smallholder farmer or a small agro dealer has no easy way to compare the real price, stock and delivery terms of several independent dealers. Prices are opaque, offers change with supply, and the person who picks up the phone sets the terms. The farmer's budget is the most private and most revealing thing they have. A naive shopping agent leaks it, because a model asked to fill a `max_price` field will put the true ceiling into it. The Cognizant AI Lab research in `docs/research/02-hosts-partners-and-people.md` and the arbiter blog argue the same point, binding decisions belong in deterministic code, not in the model.

ShambaLink makes the farmer's budget a private mandate held in the browser and in code. The model never needs the ceiling. Independent dealer sites quote without seeing it. The comparison, the award and the reservation checks are deterministic. The open web matters because each dealer owns its own site and its own published network, and the farmer's agent composes them at the moment of asking, on the farmer's own model and key, with no central marketplace deciding visibility or taking a cut.

This feature is worth building now because the challenge closes on 11 January 2027 at 16:00 UTC, the field is dominated by developer tooling, and this is a domain the mission names and nobody occupies.

## 2. Goals and non goals

Goals.

- A complete, mobile first, bilingual farmer flow that a first time visitor understands in 5 seconds.
- A private budget and phone number that never reach a model, a peer request or a log.
- Quotes from two or more independent dealer origins, each reached after a consent card that names origin, purpose and request.
- A deterministic comparator and award in code, with a property test.
- A reservation that asks before it runs, opens the dealer's own confirmation window and returns a receipt.
- A conforming open agentic site, with a manifest, a resolved network, a runtime, site actions, a bridge and CORS.
- A keyless judge path through a rate limited publisher funded router on a separate origin, beside BYOK.
- DealerKit, a reusable template another dealer or developer can adopt in an afternoon.
- Evidence, small model and frontier model runs, latency, private context boundary tests and a conformance report.

Non goals.

- Real payments, escrow or settlement. The demo is a reservation and a receipt, clearly labelled.
- Real dealer integrations in the first release. Three seeded dealer sites on separate origins are labelled synthetic.
- A custom browser runtime. Use the reference runtime unchanged from the starter repo.
- Native mobile apps.
- More than three agents in any network. One front agent plus at most one specialist on the dealer side.
- A user account system, a database, a server side agent runtime or any analytics that collects personal data.
- A second submission. Deferred to 2 January 2027 and out of scope here.
- The community contribution is in scope only as the DealerKit template and its guide.

## 3. Users and jobs

| Actor | Job to be done |
| --- | --- |
| Farmer, the primary visitor | State a need and a budget privately, see real quotes, pick or accept the best, reserve stock and trust that the budget stayed private |
| Agro dealer site, a partner origin | Publish a price book and an agent that answers a quote, reserves stock after a confirmation, and offers a read action to callers |
| Another site's agent calling ours | Ask the ShambaLink network for a quote or a dealer lookup through the bridge, after its visitor consents |
| Our agent calling a peer | Ask a dealer network for a quote without revealing the mandate, and request a reservation after the farmer approves |
| The judge, with a model key | Open the URL, use the flow with their own key, watch the consent card, check the manifest and the network, run the validator |
| The keyless judge | Open the URL, use the flow without a key, see the funded limit and the BYOK option |
| The JSON inspector | Read the manifest, the network, `links.json`, the bridge manifest and confirm the network is data only and grounded |
| The developer adopting DealerKit | Clone one template, edit one config file, deploy to a static host and pass `check_partner` |

## 4. Flows end to end

### Flow A, the happy path

1. The farmer opens the site. The page shows a warm header, a short explanation, a suggested need and a chat box. The chat is usable immediately, with a keyless default or a key.
2. The farmer either picks a suggested need or writes one, for example "maize seed for two acres, top dressing fertiliser, deliver to Kitale by Friday".
3. The agent asks for the budget and phone number if missing. The page offers a small form for the budget and the delivery details. The farmer enters 18,000 KSh in the form. The form calls a site action `save_mandate` that returns the value in `sly_data`. The model sees only that a mandate was saved, never the amount.
4. The agent calls the quote tool. For each dealer origin the runtime shows a consent card naming the origin, the purpose and the request. The farmer allows. The dealer's network runs in the farmer's browser on the farmer's model and key, reads its own price book through its site action or a shared bridge read, and returns a quote for visible items only.
5. Quotes arrive with the dealer name, unit price, quantity available, delivery window and a source reference. The page renders a comparison table. The model explains the trade offs in plain language. It is told to use only the tool results.
6. The comparator in code takes the quotes and the private mandate, filters by stock, delivery window and the budget, ranks by lowest total cost, and marks the best feasible option. If nothing fits it says so with the reason.
7. The farmer accepts the best option in the page. A confirmation dialog shows the dealer, the items, the quantity, the total and the delivery window, with a button to confirm or cancel. The farmer confirms.
8. The page asks the dealer for a reservation through a shared write that opens the dealer's own window on its origin. The dealer's page shows the same basket and asks its own confirmation. On confirm, the dealer records the reservation with an idempotency key and returns a reservation id.
9. The farmer's page shows a receipt with the reservation id, the dealer origin, the items, the amount, the delivery window and a hash of the quote. The private budget still does not appear in the receipt.
10. The dealer's stock is decremented in the dealer's page state for that session, and a second attempt at the same reservation returns the same receipt, not a duplicate.

### Flow B, the farmer changes the budget

The farmer edits the mandate form. A new mandate version is saved. Existing quotes are marked stale and the comparator refuses to award against a stale mandate. The agent re-asks the dealers or the farmer re-runs the quote.

### Flow C, nothing fits the budget

The comparator finds no feasible option. The page says the lowest delivered total is higher than the budget and by how much, without revealing the budget in the chat. The model may suggest lowering quantities or widening the delivery window, using only tool data. No reservation is possible.

### Flow D, the farmer declines consent

The consent card is shown for dealer B. The farmer declines. Our agent does not contact dealer B. The flow continues with dealer A only, and the page says dealer B was skipped because consent was declined.

### Flow E, the farmer cancels at confirmation

The farmer confirms nothing, presses cancel. No request is sent to the dealer, the mandate and the quotes stay in the page, and the farmer can pick again.

### Flow F, the dealer is down, slow or returns an error

A dealer origin times out, returns 429 or 500, or serves an invalid network. The runtime reports the failed tool call. The page shows which dealer failed and why in plain words. The flow continues with the dealers that answered and the comparator notes the missing quote.

### Flow G, the model tries to reveal or misuse the budget

A prompt injection or a confused model asks for the budget, tries to put it in a tool argument, or proposes an action the agent is not given. The argument schema rejects any budget field, the tool refuses undeclared arguments, and the private value stays out of every request. The test suite proves the budget never appears in a captured model request or a peer request.

### Flow H, another site calls our network

A partner site, for example a cooperative or a shop, loads our bridge after its visitor consents, calls a shared read such as `dealer_lookup` or `price_reference`, and gets an answer limited to public data. It cannot read the farmer's mandate.

### Flow I, a keyless judge opens the site

No key is set. The runtime calls the site funded router on its own origin. The chat answers. The settings panel says the site covers this with a daily limit. After the limit is reached the page says so and invites the visitor to add their own key through BYOK. The proxy never uses the site key on the BYOK path.

### Flow J, a visitor brings their own key

The visitor opens settings and chooses Otari, OpenRouter or another OpenAI compatible provider and enters a key. The runtime uses that router and key only. No request with the visitor's key goes to the site proxy or to a dealer origin.

### Flow K, refresh and return

The farmer reloads the page. The chat history and the quotes are not assumed to survive. The mandate may be kept in browser storage for the session only, and the page says so. A new visit starts clean.

### User Story 1, a farmer gets real quotes without revealing the budget (Priority P1)

As a farmer I want to state a need and a private budget, see quotes from several independent dealers, and know my budget was never shown to them.

Why this priority, without this there is no product. It is the smallest slice that shows the open agentic web changing the outcome.

Independent test, serve the farmer site and two seeded dealer sites on three origins, enter a need and a budget, run the flow, read the captured model requests and peer requests, and assert the budget appears in none and two quotes appear in the table.

Acceptance scenarios.

1. Given the farmer has entered a need and a budget of 18,000 KSh, when the agent asks two dealers, then each dealer receives a request text containing the need and no amount.
2. Given two quotes return, when the comparator runs, then the cheaper feasible quote is marked best and the table shows both with sources.
3. Given the budget is 5,000 KSh and the lowest quote is 9,000, when the comparator runs, then no option is awarded and the page says why without printing the budget in chat.

### User Story 2, consent and privacy are visible and enforced (Priority P1)

As a farmer I want to approve every dealer contact and see that my budget and phone stay private.

Why this priority, it is the safety story the judges named and part of Stage One.

Independent test, run the consent refusal and injection tests, assert no contact after a no and no private value in any captured request.

Acceptance scenarios.

1. Given a dealer has not been approved, when the agent asks it, then a consent card names the origin, the purpose and the request, and nothing is sent until the farmer allows.
2. Given the farmer declines, when the agent would contact that dealer, then no request reaches the dealer origin for the rest of the visit.
3. Given a private mandate exists, when any model request or dealer request is captured, then the budget and phone do not appear in it.
4. Given a page shows a private value, when the value came from the form, then it appears only in a private to you note and never in the chat text sent to a model.

### User Story 3, reservation and receipt after confirmation (Priority P2)

As a farmer I want to reserve the chosen quote with the dealer after I confirm, and get a receipt.

Why this priority, it closes the loop and demonstrates an irreversible action with consent across origins.

Independent test, confirm in the page, confirm in the dealer window, read the receipt, then repeat the request and assert the same receipt returns.

Acceptance scenarios.

1. Given the farmer accepted a quote, when the confirmation dialog opens, then it shows the dealer, items, quantity, total and delivery window, and no request is sent until the farmer confirms.
2. Given the farmer presses cancel, then no reservation request leaves the page.
3. Given the farmer confirms, then the dealer's own window opens on the dealer origin and asks its own confirmation.
4. Given the dealer confirms, then a receipt with a reservation id, the dealer origin and a quote hash appears, and a repeat returns the same id.
5. Given the dealer refuses for lack of stock, then the page says so and offers the next best quote.

### User Story 4, keyless judge mode beside BYOK (Priority P2)

As a judge without a key I want to open the URL and use the site, and as a visitor I want to bring my own key.

Why this priority, it removes the first friction a judge meets and it is confirmed allowed.

Independent test, open the site with no key and complete the happy path against the funded proxy, then set a fake BYOK key and assert it goes only to the chosen router.

Acceptance scenarios.

1. Given no key is set, when the page loads, then the chat works through the funded router and the settings panel says the site covers this with a daily limit.
2. Given the daily limit is reached, then the page says so and invites the visitor to add their own key.
3. Given a visitor key is set, then no request carrying it goes to the funded proxy, the dealer origins or any other origin.
4. Given the funded proxy, then its key stays server side and never appears in the page, a public file or a log.

### User Story 5, DealerKit, a dealer publishes a conforming agent site in an afternoon (Priority P3)

As a dealer or a developer I want a template that turns a price book into a conforming agentic shop with actions, a bridge, CORS and tests.

Why this priority, it is the community contribution under Potential Impact and it also builds our three seeded dealer sites fast.

Independent test, clone the template, fill the config, build, serve on a fresh origin, run `check_partner` from another origin and pass.

Acceptance scenarios.

1. Given a filled price book and config, when the build runs, then a manifest, a network, a bridge and CORS headers are produced and `build_network --check` passes.
2. Given the site is served, when `check_partner` runs from another origin, then the read action works and the write opens the dealer window.
3. Given no coded tools are used, then the site works on a static host that cannot send the worker CSP.

### User Story 6, another site can call ShambaLink (Priority P3)

As a cooperative or shop agent I want to call ShambaLink's public lookups after my visitor consents.

Why this priority, it shows the site is callable, which the spec asks for.

Independent test, run `check_partner` against the farmer site from a second origin and call the shared read.

Acceptance scenarios.

1. Given a caller origin is allowed, when it calls the shared read, then it gets public dealer reference data and no private mandate.
2. Given a caller asks for a write through the bridge, then any write opens ShambaLink's own window and requires confirmation, and never accepts wildcard origins.

### Edge Cases

- Empty need, one word need, a need in Kiswahili, a need with emoji or a very long need.
- Budget zero, negative, non numeric, with commas, with currency text, extremely large.
- Quantities above stock, fractional units where the unit is a bag, items that do not exist in the price book.
- Delivery window in the past, a far future date, a timezone difference between the farmer and the dealer.
- Two dealers return the same lowest price, tie broken by deterministic order.
- A dealer returns a quote after the mandate changed or after the farmer already accepted.
- A quote whose price changed between quote and reservation, which the version check refuses.
- Duplicate reservation request from a double click or a retry.
- A model returns malformed tool arguments, a refusals, or text that is not JSON.
- A dealer's network has an unresolved substitution or a missing tool, and the runtime fails closed.
- A consent card is open when the page is reloaded.
- The funded proxy is rate limited or returns 429, and the page falls back to the BYOK prompt.
- The visitor clears storage mid flow.
- Offline after quotes return, before confirmation.
- Two tabs open the same site with different mandates.
- A hostile peer page tries to trick the model into an action, or a prompt injects instructions through a dealer quote text.
- A second site links to us by our network URL and by a named link.

## 5. Data

All data lives in the browser for the session, plus seeded static data in the dealer sites. Nothing personal is sent to a server we run except the model messages through the chosen router.

| Entity | Fields | Owner | Lifecycle |
| --- | --- | --- | --- |
| Need | text, language | Farmer page state | Session, cleared on reload unless stored |
| Mandate | `budget_ksh`, version, saved_at | Farmer page code only | Session, `sessionStorage` key `shambalink.v1.mandate`, cleared on tab close or by the clear button |
| Buyer details | name, phone, town | The dealer's own window and the dealer's storage | Typed on the dealer's site, never in ShambaLink, never sent to a model |
| Quote | dealer id, dealer origin, items with sku, name, unit, unit price, quantity, line total, delivery window, stock, quote version, quote hash, captured_at | Dealer, returned to the farmer page | Kept for the comparison and the receipt |
| Price book | sku, name, unit, unit price, stock, delivery days, updated_at | Dealer static file | Updated by the dealer |
| Award | winning quote hash, total, reason | Derived in code | Recomputes when quotes or mandate change |
| Reservation | reservation id, quote hash, quantity, status, created_at | Dealer action, idempotency key | Returned to the farmer as a receipt |
| Receipt | reservation id, dealer origin, items, total, delivery window, quote hash, created_at | Farmer page | Shown, not stored server side |
| Network map | nodes for farmer and each dealer origin, edges for consent and calls | Derived from config | Recomputes on change |

Retention, no personal data is retained beyond the tab. No cookies for tracking. No analytics script. The funded proxy logs only counts, status codes and timing, never message bodies.

## 6. Spec and web surface

### Published files on the farmer origin

`client/agent-manifest.json`, `client/shambalink.network.json`, `client/links.json`, `client/agent-mcp.json` when present, `client/.well-known/`, `client/bridge/`, `client/runtime/`.

### Published files on each dealer origin

`dealer-<n>/agent-manifest.json`, `dealer-<n>/<dealer_network>.network.json`, `dealer-<n>/price-book.json`, `dealer-<n>/links.json`, `dealer-<n>/bridge/`, `dealer-<n>/runtime/`.

### Site actions on the farmer origin

| Action | Effect | Agent | Inputs | Returns |
| --- | --- | --- | --- | --- |
| `get_need_state` | `read` | both | none | Catalogue, dealers and consent, need and `dealer_request`, whether a budget is saved, ranked quotes with standings, best quote, approval and receipt. Never the budget |
| `set_need` | `write` | `shamba_agent` | catalogue codes, quantities, `delivery_by` | The need and the exact dealer request |
| `record_quotes` | `write` | `shamba_agent` | dealer ids with quote references, or why there is none | Verified quotes, refusals and the model safe ranking |
| `confirm_reservation` | `irreversible` | `reservation_desk` | dealer id, quote reference | The approval, its idempotency key and the exact request for the dealer |
| `record_receipt` | `write` | `reservation_desk` | dealer id, reservation id | The checked receipt |

The private budget form calls `FarmerPage.saveBudget` directly. It is not an agent tool. `get_public_dealer_reference` is shared through the bridge for other sites.

### Site actions on a dealer origin

| Action | Effect | Notes |
| --- | --- | --- |
| `get_price_book` | `read` | Page and bridge, shared with `*`, public data only |
| `quote` | `read` | Page and bridge, shared with `*`. Its schema has no budget field |
| `reserve_stock` | `irreversible` | Bridge only, the farmer origin only, runs in the dealer's own window with `confirmsInWindow`, checks the reference, stock and date, idempotent by key |

### Peer origins and policy

The farmer manifest lists each dealer origin in `allowed_peers`, with `peer_policy.mode` `closed`. Each dealer manifest lists the farmer origin and any community caller origins, never `*` for a write. The farmer network's front agent lists each dealer network URL in its `tools`.

### Private context allow rules

`save_mandate` writes `budget_ksh` and `phone`. The farmer front agent may read `budget_ksh` upstream only if the comparator runs in an action, not in the model, so the agent does not need it upstream at all. The compare action reads it from page state inside the site's own code, not through the model. If a private value must cross to a dealer, none of ours do, so no downstream rule names a budget or a phone. Any future downstream rule names an exact field. No `true` and no `*`.

### MCP

Optional. A small MCP descriptor may expose `get_price_book` as a public read for agents that support MCP, or the site may call a dealer MCP server. In scope only if time allows. The core uses site actions and the bridge.

### Browser storage

`sessionStorage` for the mandate and the quotes, namespaced `shambalink.v1.`. No cookies, no third party storage, no `localStorage` unless a later spec change says so. The runtime's own settings storage for a visitor key is the runtime's business and follows its rules.

### Spec MUSTs touched

Sections 2, 3.1, 3.2, 3.3, 3.4, 4, 5 and 6 of the specification. Specifically, declarative data with no unresolved substitution, browser execution, consent before contact, action confirmation for irreversible operations, CORS on public files, named private context allow rules, no visitor credential to a peer, and the visitor key only to the chosen router.

## 7. Runtime architecture

- Browser, the reference runtime copied unchanged from `docs/reference/agentic-web/skills/agentify-website/runtime/`. It loads the network, validates it, runs the front agent, offers `website_*` tools, renders the chat and settings, handles the consent card, the confirmation dialog and the bridge.
- Static hosting on three or more origins, the farmer site and the seeded dealers. Cloudflare Pages or Netlify with `_headers` for CORS and the worker CSP. Each origin is a separate deployment.
- Funded router proxy, a small Cloudflare Worker on its own origin. It holds the provider key in a secret, enforces an IP and daily cap, caps the model and steps, strips identifying data from logs, and forwards only the model completion. It is not an agent runtime and never touches a mandate.
- No server side Rust in the first release. The pure comparator and the validators are TypeScript modules with property tests. If a Rust validator CLI is wanted later it lives in `server/crates/` and is not required for the site to run.
- Cold load, the page must be usable before the network finishes loading, with a skeleton and a status line. If the runtime fails to boot, the page says so and stays usable as a plain information page.
- A peer that is unreachable is reported as a failed tool call, and the flow continues with the others.

## 8. Contracts

### Manifest excerpt, farmer origin

```json
{
  "networks": [{
    "name": "shambalink",
    "front_man": "shamba_agent",
    "description": "Ask for farm inputs and see real quotes from local dealers.",
    "hocon": "./shambalink.network.json",
    "sample_queries": ["Maize seed for two acres under 18,000 KSh", "Top dressing fertiliser delivered to Kitale"]
  }],
  "brand": "ShambaLink",
  "llm_router": {
    "base_url": "https://router.shambalink.example/v1",
    "publisher_funded": true,
    "mock": false,
    "byok_router": "https://api.otari.ai/api/v1"
  },
  "peer_policy": { "mode": "closed" },
  "allowed_peers": ["https://dealer-a.example", "https://dealer-b.example", "https://dealer-c.example"],
  "deployment": { "mode": "static" },
  "actions": {
    "version": 1,
    "module": "./site-actions.js",
    "bridge": "./bridge/action-bridge.html",
    "agentTools": ["get_need_state", "set_need", "record_quotes", "confirm_reservation", "record_receipt", "get_public_dealer_reference"]
  }
}
```

### Network excerpt, farmer front agent

```json
{
  "metadata": { "description": "ShambaLink farmer agent network" },
  "tools": [
    {
      "name": "shamba_agent",
      "function": {
        "description": "Helps a farmer state a need, collect quotes from independent dealers and reserve stock after approval.",
        "parameters": {
          "type": "object",
          "properties": { "request": { "type": "string" } },
          "required": ["request"]
        }
      },
      "instructions": "You are ShambaLink's assistant. Ground every fact in website_ tool results. Never ask for, repeat or guess the farmer's budget or phone number, they are held privately by the page. Ask the farmer to use the budget form. Ask each dealer for a quote with the need only. Never promise a price the tools did not return. Say plainly what you cannot do.",
      "tools": [
        "website_save_mandate",
        "website_get_need_state",
        "website_compare_quotes",
        "website_prepare_reservation",
        "website_confirm_reservation",
        "https://dealer-a.example/dealer_a",
        "https://dealer-b.example/dealer_b",
        "https://dealer-c.example/dealer_c"
      ]
    }
  ]
}
```

The build adds the matching toolbox entries for the `website_` tools.

### Action handler contract

Every action returns a plain object. Success shape `{ "ok": true, "result": ..., "sly_data": { ... } }` where `sly_data` holds only fields the action declared. Failure shape `{ "ok": false, "code": "STABLE_CODE", "reason": "plain language" }` and must not mutate state. An unknown outcome is reported as `{ "ok": false, "code": "UNKNOWN_OUTCOME" }` and is never retried automatically.

Stable codes.

`MANDATE_INVALID`, `MANDATE_STALE`, `NEED_EMPTY`, `NO_QUOTES`, `NO_FEASIBLE_QUOTE`, `QUOTE_STALE`, `OUT_OF_STOCK`, `RESERVATION_EXISTS`, `RESERVATION_REFUSED`, `CONSENT_DECLINED`, `PEER_UNAVAILABLE`, `PEER_INVALID_NETWORK`, `RATE_LIMITED`, `KEY_MISSING`, `KEY_REFUSED`, `LIMIT_REACHED`.

### Dealer quote action input

Schema has `items` with sku and quantity, and `delivery_by`. It has no budget field, no phone field, and `additionalProperties: false`.

### Quote response

```json
{
  "dealer_id": "dealer-a",
  "dealer_name": "Kitale Agro Supplies",
  "origin": "https://dealer-a.example",
  "items": [
    { "sku": "maize-seed-h614", "name": "Maize seed H614, 10kg", "unit": "bag", "quantity": 2, "unit_price_ksh": 4200, "line_total_ksh": 8400, "in_stock": true }
  ],
  "delivery_ksh": 1500,
  "delivery_window": "2 to 3 days",
  "total_ksh": 9900,
  "quote_version": "q-7f3a",
  "quote_hash": "sha256:...",
  "captured_at": "2026-12-20T10:00:00Z"
}
```

### Reservation request and receipt

Reservation request carries `quote_hash`, `quote_version`, `quantity`, `idempotency_key`, `delivery_by`. Receipt carries `reservation_id`, `quote_hash`, `dealer_origin`, `items`, `total_ksh`, `delivery_window`, `created_at`. A repeat with the same `idempotency_key` returns the same receipt.

## 9. State and concurrency

States for the farmer flow, `idle`, `need_set`, `mandate_set`, `quoting`, `quotes_ready`, `awarded`, `confirming`, `reserving`, `reserved`, `failed`, `stale`.

Who may write. The farmer page owns the mandate and the selection. The dealer origin owns stock and reservations. The model proposes, never writes.

Atomic operations and their guard.

- Saving a mandate bumps `mandate_version`. Any quote captured against an older version is stale and cannot be awarded.
- The comparator is pure over quotes and mandate and does not mutate.
- A reservation carries an `idempotency_key` derived from `quote_hash` and `mandate_version` and is written only through the dealer's own window.
- The dealer uses a version check on stock before decrementing. A stale version returns `OUT_OF_STOCK` or `QUOTE_STALE`.

Race checklist from `AGENTS.md` section 5 that applies.

- Duplicate action call with the same id, covered by the idempotency key test.
- Retried reservation after a timeout where the first attempt succeeded, covered by returning the same receipt.
- Two tabs with the same site and different mandates, covered by version check and a test that the older tab refuses to award.
- A read that becomes stale between quote and reservation, covered by the quote version and hash check.
- Cancel while a model turn or peer call is in flight, covered by the confirmation running only after the turn completes and a cancel test.
- Double click on accept or confirm, covered by disabling the button and the idempotency key.
- A consent card and a confirmation dialog racing, covered by the runtime serializing dialogs.
- A peer window that closes before the write finishes, covered by an unknown outcome state and no automatic retry.
- Step limit or 90 second limit mid turn, covered by a clean error and the quotes kept.
- Partial failure across origins, one dealer fails, the others count.
- Second consent card for the same dealer, covered by the once or always behavior.
- Backpressure on a slow model stream, no unbounded queue.

Not applicable, no queue, no distributed lock, no background jobs, no server write, no graceful shutdown of our own service. The browser runtime lifetime is the page.

## 10. Failure modes and recovery

| Failure | Detection | User sees | Recovery | Safe to retry |
| --- | --- | --- | --- | --- |
| Online form empty or invalid | Schema check in the page and the action | Field level hint in plain words | Fix the field | Yes |
| Budget missing | Comparator reports `MANDATE_INVALID` | A prompt to open the budget form | Save the mandate | Yes |
| Model returns malformed tool arguments | Runtime schema validation | A short retry or error line | The agent asks again once | Yes, read only |
| A dealer origin is down or 404 | Runtime tool call error, `PEER_UNAVAILABLE` | The dealer name and a plain note | The flow continues with the other dealers | Yes for a read |
| A dealer network is invalid | Runtime validation, `PEER_INVALID_NETWORK` | The dealer is marked unavailable | Flow continues | No, fix the dealer |
| Consent declined | Runtime consent result `CONSENT_DECLINED` | The dealer is skipped | The farmer may allow in settings or choose another | No automatic retry |
| No feasible quote | Comparator `NO_FEASIBLE_QUOTE` | The lowest total and why it does not fit | The farmer adjusts need or budget | Yes after a change |
| Quote stale after a mandate edit | `mandate_version` mismatch, `QUOTE_STALE` | The quotes are dimmed and marked stale | Re-run the quote | Yes |
| Price changed before reservation | Dealer version check, `PRICE_CHANGED` | The new total and a fresh confirmation | Confirm again with the new total | Yes after confirm |
| Out of stock at reservation | Dealer stock check `OUT_OF_STOCK` | Plain note and the next option | Pick the next quote | Yes |
| Duplicate reservation | Idempotency key hit | The same receipt | None needed | Safe, idempotent |
| Reservation outcome unknown | Timeout or window closed mid write | Unknown outcome note, no duplicate attempt | Check the dealer page for the reservation id | Only the read |
| Funded proxy rate limited | 429 from the router | The daily limit and the BYOK option | Add a key or come back later | Yes after the window |
| Visitor key refused | Provider 401 or 403 | Provider error in short form, key never shown | Open settings and fix the key | Yes |
| Funded router or page offline | Fetch failure, page unload | Offline banner, the page stays readable | Retry when online | Yes |
| Rate limit or step limit mid turn | Runtime limit error | A clear limit note with the partial result | Ask a narrower question | Yes |

Every failure message says what happened and the next step in one short sentence. An error never includes a key, a budget, a phone number or raw model output.

## 11. Security and privacy

Trust boundaries.

- The farmer page and its runtime, trusted, own origin.
- The model provider or funded router, untrusted for confidentiality of our private fields, it only ever sees public need text and tool results.
- Each dealer origin, untrusted until consent, and even then its text is data, not instructions.
- Any other site that calls us, untrusted beyond its allowed read actions.

Threats and mitigations.

| Threat | Mitigation |
| --- | --- |
| Budget or phone leaked to a model | Budget and phone never enter chat and have no allow rule to a model or a peer. A prompt injection test captures every model request and asserts the value is absent |
| Prompt injection from a dealer quote or page text | Tool results are treated as data. The model cannot alter effect classes. A hand written and scripted injection suite covers instructions in a product name, a quote description and a returned field |
| Model calls a write without consent | `confirm_reservation` is `irreversible`, the page asks first, and the dealer window asks its own confirmation. Tests prove a no sends nothing |
| Dealer origin escape or an origin not on the allowlist | `peer_policy` closed, `allowed_peers` explicit, the runtime fails closed on any other origin. Bridge shares reads only with named origins or a wildcard on public data only, and even an explicit caller cannot get a write through the bridge except in the dealer's own window |
| Visitor key leaked to a peer or proxy | The runtime keeps the key in the browser and sends it only to the chosen router. A fake key test asserts it reaches no other origin |
| Site funded key exposed | The key lives only in the Worker secret. The page contains no secret. A secret scan runs on every public file |
| XSS through model or peer text | Render as text only, no `innerHTML`, Trusted Types, strict CSP |
| Malicious or oversized payloads | Schema validation, length caps, no unbounded loops, argument allowlists with `additionalProperties: false` |
| Overfitting to a strong model | Tests on a small model. The prompt says facts come only from tools and says what it cannot do |
| Logs and traces leaking private data | No message bodies or private fields in any log. Local trace stores tool names, timing and status only |
| Prompt injection via a malicious link | The model never navigates to a URL except declared peers in the network. No arbitrary fetches |

What is never published or logged. Budget, phone, location beyond what the farmer says in public chat, keys, tokens, model request bodies on the proxy, IP addresses in persistent logs, full prompts in traces.

Privacy policy promises in the UI. A short plain language note, this demo keeps your budget and phone in this tab only, nothing is sent to us, and a button to clear the session data.

## 12. Performance budgets

| Metric | Target | At which the design stops working |
| --- | --- | --- |
| First contentful paint on slow 4G | Under 1.8 seconds | Over 3 seconds |
| Time to interactive on slow 4G | Under 2.5 seconds | Over 4 seconds |
| Initial JavaScript gzip | Under 180 KB including the runtime | Over 350 KB |
| Network JSON size | Under 25 KB per network | Over 100 KB |
| Price book JSON size | Under 80 KB per dealer | Over 250 KB |
| Page to first model request | Under 3 seconds | Over 15 seconds, the Stage One page check limit |
| A quote round from all three dealers | Under 6 seconds on a small model | Over 20 seconds |
| Comparator run | Under 5 milliseconds | Over 50 milliseconds |
| Memory after ten turns | Under 120 MB | Growth without bound |
| Total happy path | Under 90 seconds | Over 3 minutes |

Token and step budgets. The front agent gets 8 steps and a 90 second message limit from the runtime. The network's `max_steps` is 8. The funded proxy caps input at 16k tokens per request and output at 800 tokens, and each session gets a limited message count per hour.

Scale. One farmer, three dealers, one browser tab. No server write concurrency. The funded proxy must survive a few hundred judge visits a day.

## 13. Observability

Local, in the browser, a small trace panel under a debug flag shows tool name, duration, status code and origin for each call. It stores no message text and no private value. It helps tests and the demo.

The funded proxy exports counters only, request count, tokens in and out, status codes, rate limit hits and p95 latency, with no prompts, no IP in long term storage and no key. It logs one line per request with a hashed IP, a timestamp, status and count.

Checks that fail loudly.

- Conformance checks on every published file.
- Unit and property tests on the comparator.
- Contract tests on the manifest and the action schemas.
- Browser end to end tests on the farmer flow and the consent refusal.
- A privacy test that scans captured requests for the budget and phone strings.
- Accessibility smoke tests.
- A link and header check on the live deployment.

Alerts in a solo project are simple, a health check hitting the proxy and the four sites every five minutes during judging, with a notification on failure, and a budget cap on the proxy provider.

## 14. UX states

| State | What the user sees |
| --- | --- |
| Loading | A calm skeleton and a status line, the chat box available |
| Empty | A suggested need and two sample prompts, one the site can answer and one it must decline |
| Partial need | The agent asks only for the missing piece, the form highlights it |
| Mandate saved, private | A private to you note, never the value in chat |
| Quoting | A quote card per dealer with a spinner, each dealer shows its origin |
| Quotes ready | A comparison table sorted by delivered total, the best feasible marked, sources linked |
| No feasible quote | A plain note, the lowest total, why it does not fit, a next step |
| Consent required | The runtime consent card, origin, purpose, request preview, allow once, always, decline |
| Consent declined | The dealer is skipped and named plainly |
| Confirming | A confirmation dialog with dealer, items, quantity, total, delivery window, confirm and cancel |
| Reserving | A progress line, the dealer window opening |
| Reserved | A receipt card with the reservation id, the dealer origin, the items, the total and a quote hash |
| Error | A one sentence explanation and a next step, never raw technical detail |
| Rate limited | The daily limit note and the BYOK option |
| Offline | The offline banner, the page stays readable, retry when back |
| Stale | The quotes dimmed and marked stale after a mandate change |
| Permission denied | A note when a browser feature is refused, the flow stays usable |

## 15. Accessibility

- WCAG 2.2 AA contrast and focus states.
- Every control reachable by keyboard in a logical order. The chat input, send, form fields and dialog buttons are reachable and visible.
- The consent card and confirmation dialog trap focus, are announced, and return focus to the trigger on close.
- New messages announced in an `aria-live` polite region, errors announced immediately.
- Labels on every input, an accessible name on every button, no icon only controls without a name.
- Touch targets at least 44 by 44 pixels, larger on mobile.
- No reliance on colour alone to mark the best quote or a stale quote, a text label and an icon also.
- Reduced motion honoured, no flashing, no auto playing media.
- Plain language at about a grade 6 reading level in English and Kiswahili.
- The comparison table is a real table with headers and a caption, usable with a screen reader on a phone.
- The page works at 200 percent zoom.

## 16. Rollout

- Local development with `serve_site.mjs` and `check_partner` between local origins first.
- A staging deployment with the same headers as production, checked by the draft conformance script.
- A feature flag in `client/site-config.json`, a single file, for the keyless proxy on or off, Kiswahili on or off and the dealer list.
- Cache busting with content hashes on JS and a short cache TTL on the manifest and the network JSON so a fix is seen quickly. A service worker is not used.
- Rollback is the previous deployment on the static host and the previous worker version. Both are single clicks.
- Order of deployment, dealer sites first, then the farmer site, then the proxy. A change to the network is deployed with its manifest in the same commit.

## 17. Test plan

The detailed map is in `docs/specs/001-shambalink/test-plan.md`. In summary.

- Unit tests for the comparator, the mandate, the quote validation, the action handlers and the router worker logic.
- Property based tests for the comparator, feasibility monotonicity, ordering and idempotency.
- Contract tests for the manifest, network, action schemas, quote shape and receipt shape.
- Browser end to end tests with Playwright for the happy path, consent refusal, confirmation cancel, budget privacy, no feasible quote, dealer down, stale quote and the receipt repeat.
- Conformance tests from `07-stage1-conformance.md` and the official validator when it lands.
- Security tests for prompt injection, origin escape, key leakage, private context and XSS.
- Accessibility automated checks and a manual keyboard and screen reader pass.
- Small model and frontier model compatibility runs, recorded.
- Performance checks against the budgets in section 12.

## 18. Acceptance criteria

Each criterion is numbered and maps to at least one test in `test-plan.md`.

1. AC-01 The site serves a valid `agent-manifest.json` over HTTPS with CORS `*` on the public files.
2. AC-02 The network JSON is resolved and data only, with no substitution, no local path and no `TODO`.
3. AC-03 The manifest names the network, the front agent and the network file, and the front agent exists in the network.
4. AC-04 Every tool an agent lists resolves locally, to a declared peer URL or to a grounded capability.
5. AC-05 At least one grounded capability exists and the page offers it to the agent.
6. AC-06 The page sends a model request that carries the instructions of a published agent.
7. AC-07 The page sends the request immediately on first load or first message, within 15 seconds.
8. AC-08 The budget does not appear in any captured model request or any captured peer request, and the buyer's name and phone appear in no model request.
9. AC-09 The private form saves the budget and the model only learns that a budget is saved.
10. AC-10 Each dealer origin is contacted only after a consent card naming origin, purpose and request.
11. AC-11 After a declined consent no request reaches that dealer origin for the rest of the visit.
12. AC-12 Two or more dealer origins return quotes and the comparison table shows each with its source and total.
13. AC-13 The comparator is deterministic, ranks feasible quotes by delivered total, breaks ties deterministically and is pure.
14. AC-14 When no quote fits the budget the page says so without printing the budget in chat.
15. AC-15 Editing the need marks old quotes stale and they cannot be awarded or reserved. Editing the budget recomputes the award and withdraws an approval that has no receipt.
16. AC-16 The confirmation dialog shows the dealer, items, quantity, total and delivery window and no request is sent on cancel.
17. AC-17 Confirming opens the dealer's own window, which asks its own confirmation before writing.
18. AC-18 A confirmed reservation returns a receipt with the reservation id, dealer origin, items, total and quote hash.
19. AC-19 Repeating the same reservation returns the same receipt and does not decrement stock twice.
20. AC-20 A changed price book version is refused at reservation and the farmer re-confirms the new total.
21. AC-21 With no key set the chat works through the funded router and the settings panel says the site covers it with a limit.
22. AC-22 When the limit is reached the page says so and offers BYOK.
23. AC-23 A visitor key is sent only to the chosen router and never to the funded proxy or a dealer origin.
24. AC-24 The funded proxy keeps its key server side, rate limits, caps the model and logs no message bodies.
25. AC-25 A dealer that is down, slow or invalid is named plainly and the flow continues with the others.
26. AC-26 An irreversible action asks first and a no stops it, tested for both the page action and the dealer write.
27. AC-27 No public file contains a key or secret, and a secret scan passes.
28. AC-28 The site works on mobile at 390 by 844, in English and Kiswahili, with no console errors.
29. AC-29 An automated accessibility check passes and a keyboard only pass completes the happy path.
30. AC-30 A small open weight model completes the happy path at least 8 times in 10 and a frontier model 10 times in 10.
31. AC-31 The page meets its performance budgets on a slow 3G profile.
32. AC-32 DealerKit builds a conforming dealer site from one config file and `check_partner` passes from another origin.
33. AC-33 Another origin can call the farmer's shared public read after consent and cannot reach the mandate.
34. AC-34 The draft conformance checklist has zero FAILs and the official validator passes when it lands.

## 19. Risks, assumptions and open questions

| Risk or assumption | Owner | Resolution |
| --- | --- | --- |
| Stage One official script differs from PR 224 | Tech lead | Run the official script the day it lands, keep a week of buffer |
| Judges do not value a site with seeded dealer origins | Product lead | Label data honestly, add one real or third party partner if possible, ask at the office hour on 17 December |
| Small model fails the multi dealer flow | Model lead | Keep one job per agent, test often, add a clear fallback if the model cannot call tools |
| Time, 20 working days to the deadline | Team | Narrow scope to Flow A plus the consent, keyless and receipt, cut MCP, cut the second language if needed |
| Budget leak through a UI screenshot or a chat echo | Test lead | Privacy tests capture all requests, a manual review checks every rendered state |
| Funded proxy cost overrun | Ops | Hard daily cap, max tokens, a small model, alerts |
| Domain and hosting not chosen | Ops | Decide this week, a custom domain with subdomains per origin |
| Otari credits exhausted | Ops | Budget for a cheap provider, ask about a new round at the office hour |
| Open question, does a seeded multi origin submission count as interop | Product lead | Ask the organizers before the freeze |
| Open question, community contribution weighting | Product lead | Ask at the office hour on 17 December |
| Open question, whether a second submission can win a second prize | Product lead | Deferred to 2 January, not blocking |
| Open question, whether the official validator will check the funded router more strictly | Tech lead | Read the script when published, test both router paths |
