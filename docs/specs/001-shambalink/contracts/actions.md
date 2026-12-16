# Action contracts

Every action returns a plain object. Success is `{ "ok": true, "result": ..., "sly_data": { ... } }`, where `sly_data` holds only the fields the action declared to write. Failure is `{ "ok": false, "code": "STABLE_CODE", "reason": "plain language" }` and mutates nothing. An unknown outcome is `{ "ok": false, "code": "UNKNOWN_OUTCOME" }` and is never retried automatically.

Stable codes, `MANDATE_INVALID`, `MANDATE_STALE`, `NEED_EMPTY`, `NO_QUOTES`, `NO_FEASIBLE_QUOTE`, `QUOTE_STALE`, `OUT_OF_STOCK`, `RESERVATION_EXISTS`, `RESERVATION_REFUSED`, `CONSENT_DECLINED`, `PEER_UNAVAILABLE`, `PEER_INVALID_NETWORK`, `RATE_LIMITED`, `KEY_MISSING`, `KEY_REFUSED`, `LIMIT_REACHED`.

## Farmer actions

### `save_mandate`, effect `write`

Input, `{ "budget_ksh": integer, "phone": string, "location": string, "delivery_by": "YYYY-MM-DD" }`, `additionalProperties` false. Returns `{ "ok": true, "result": { "mandate_version": "m-3-1766000000" }, "sly_data": { "budget_ksh": 18000, "phone": "+2547..." } }`. Validation, every field required, budget greater than 0 and at most 10,000,000, phone normalized, location 2 to 80 characters, date today or later and at most 60 days ahead. The model must not receive the values in the result.

### `get_need_state`, effect `read`

Input `{}`. Returns `{ "has_mandate": boolean, "mandate_version": string or null, "need_present": boolean, "quotes": [{ "dealer_id", "total_ksh", "stale" }] }`. Never returns the budget or phone.

### `compare_quotes`, effect `read`

Input `{}`. Reads the current quote set and the mandate from page state in code. Returns `{ "mandate_version", "feasible": [...], "best_quote_hash": string or null, "reason": string or null, "stale": boolean }`. Sorted by `total_ksh` ascending and then `dealer_id` ascending. The reason must not include the budget amount.

### `prepare_reservation`, effect `read`

Input `{ "quote_hash": string, "quantity": integer }`, `additionalProperties` false. Validates the quote is current, in stock and feasible, and computes `proposal_id` and `idempotency_key`. Returns the proposal with the total and the delivery window.

### `confirm_reservation`, effect `irreversible`

Input `{ "proposal_id": string, "quote_version": string }`, `additionalProperties` false. The page asks the visitor first. Then it opens the dealer's own window through the bridge. Returns `{ "ok": true, "result": { "receipt": { ... } } }`, or a stable error code. A repeat with the same `idempotency_key` returns the same receipt.

## Dealer actions

### `get_price_book`, effect `read`

Input `{}`. Returns the public price book. Shareable through the bridge with the farmer origin or a wildcard for public data.

### `quote`, effect `read`

Input `{ "items": [{ "sku": string, "quantity": integer }], "delivery_by": string }`, `additionalProperties` false. No budget field exists. Returns the quote shape in `contracts/quote.schema.json`.

### `reserve_stock`, effect `irreversible`

Input the reservation request in `contracts/reservation.schema.json`. Runs in the dealer's own window after its own confirmation. Checks `quote_version` and stock, then writes with the idempotency key and returns the receipt.

## Bridge sharing

The dealer `bridge/bridge-actions.js` shares `get_price_book` and `quote` as reads with the farmer origin. The write `reserve_stock` opens `bridge/write-window.js` in the dealer's own window and is never shared with a wildcard. The farmer bridge shares `get_public_dealer_reference` as a read with named origins or a wildcard for public data only. No farmer write is shared.

## Network tools

Farmer front agent, `website_save_mandate`, `website_get_need_state`, `website_compare_quotes`, `website_prepare_reservation`, `website_confirm_reservation`, and the three dealer network URLs. Dealer front agent, `website_get_price_book`, `website_quote`, `website_reserve_stock`. Each agent lists only the tools it may call, and the build adds the matching toolbox entries.

## Private context rules

`slyData.writes` on `save_mandate`, `["budget_ksh", "phone"]`. No allow rule names `budget_ksh` or `phone` in either direction for any agent. If a future action needs a private value to cross origins, it names the exact field in `allow.to_downstream.sly_data`. Never `true`, never `*`.
