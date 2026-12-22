# Action contracts

As built. Every action wraps a method the page's own forms also call. A refusal is `{ "ok": false, "code": "STABLE_CODE", "reason": "plain language", "field": "optional" }` and changes nothing. The runtime reports a thrown error as outcome unknown, which the agents never retry.

Stable codes, `NEED_INVALID`, `NEED_EMPTY`, `MANDATE_INVALID`, `MANDATE_MISSING`, `UNKNOWN_DEALER`, `CONSENT_DECLINED`, `CONSENT_MISSING`, `PEER_UNAVAILABLE`, `PEER_INVALID`, `QUOTE_MISMATCH`, `QUOTE_UNKNOWN`, `QUOTE_STALE`, `NO_FEASIBLE_QUOTE`, `NO_APPROVAL`, `RECEIPT_MISMATCH`, and on the dealer side `REQUEST_INVALID`, `OUT_OF_STOCK`, `TOO_LATE`, `DETAILS_INVALID`, `RESERVATION_REFUSED`.

## Farmer page actions, `client/farmer/site-actions.js`

| Action | Effect | Agent | Input | Returns |
| --- | --- | --- | --- | --- |
| `get_need_state` | read | both | `{}` | Today, the catalogue, dealers with partner tool names and consent answers, the need with `dealer_request`, `budget_saved` (never the amount), ranked quotes with standings, `best_quote_ref`, any approved reservation with `dealer_request`, the receipt |
| `set_need` | write | `shamba_agent` | `items` of catalogue `sku` enums with whole `quantity`, `delivery_by` date | The need and `dealer_request`, or `NEED_INVALID` |
| `record_quotes` | write | `shamba_agent` | `quotes` of `{dealer_id, quote_ref}` or `{dealer_id, no_answer}` | `recorded`, `refused` with codes, and the model safe comparison |
| `confirm_reservation` | irreversible | `reservation_desk` | `{dealer_id, quote_ref}` | `approved` with `idempotency_key` and the exact `dealer_request`, and `next_step` naming the dealer's tool |
| `record_receipt` | write | `reservation_desk` | `{dealer_id, reservation_id}` | The receipt, or `RECEIPT_MISMATCH` |

Saving the budget is a page operation, `FarmerPage.saveBudget`, called only by the private form. It is not an agent tool, so no model ever holds the amount.

The confirmation dialog for `confirm_reservation` is the page's own, in `client/farmer/site.js`, with the dealer, items, delivery, total and what happens next. It opens only when `FarmerPage.checkReservation` passes, otherwise the agent gets the site's reason and no dialog opens.

## Farmer bridge, `client/farmer/bridge/bridge-actions.js`

| Action | Effect | Callers | Returns |
| --- | --- | --- | --- |
| `get_public_dealer_reference` | read | `*` | The dealer directory, the quote protocol and the catalogue. No farmer data |

## Dealer actions, `client/dealerkit/`

| Action | Effect | Where | Callers | Input | Returns |
| --- | --- | --- | --- | --- | --- |
| `get_price_book` | read | page and bridge | `*` | `{}` | The price list with readable prices, stock after this browser's reservations, delivery terms, phone and today |
| `quote` | read | page and bridge | `*` | `items` and `delivery_by`, no budget field exists | The quote in `quote.schema.json`, with `quote_ref` |
| `reserve_stock` | irreversible, `confirmsInWindow` | bridge only, in the dealer's own window | the farmer origin only, never `*` | `reservation.schema.json#/$defs/request` | `reservation.schema.json#/$defs/receipt`, never the buyer's details |

The window checks the reference against the price book, then stock after reservations, then the date, before it shows the form. A key that already has a reservation returns it at once with `repeat: true`.

## Network tools

`shamba_agent` lists `website_get_need_state`, `website_set_need`, `website_record_quotes`, `website_get_public_dealer_reference`, `reservation_desk` and the three dealer network URLs. `reservation_desk` lists `website_get_need_state`, `website_confirm_reservation`, `website_record_receipt` and the three dealer network URLs. Each dealer's agent lists `website_get_price_book`, `website_quote` and `website_reserve_stock`. The build adds a toolbox entry for each `website_` name.

## Private context

No action declares `slyData` and no agent has an `allow` rule, so nothing private enters the agent network. The budget stays in page code. See decision record 0005.
