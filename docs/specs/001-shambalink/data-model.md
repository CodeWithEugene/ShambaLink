# ShambaLink data model

All shapes are plain JSON or TypeScript types. No database. Private fields never leave the page except through an explicit allow rule, and none of ours allow a budget or phone to a model or a peer.

## Mandate, private

| Field | Type | Constraint | Private |
| --- | --- | --- | --- |
| `mandate_version` | string | Opaque, bumps on every save, format `m-<counter>-<timestamp>` | No |
| `budget_ksh` | integer | Greater than 0, less than or equal to 10,000,000, whole shillings | Yes |
| `phone` | string | E.164 or local Kenyan format, validated, stored normalized | Yes |
| `location` | string | 2 to 80 characters, plain text | Yes |
| `delivery_by` | string | ISO date, today or later, max 60 days ahead | Yes |
| `created_at` | string | ISO timestamp | No |

Ownership, farmer page. Lifecycle, session, cleared on tab close. `budget_ksh` and `phone` are written only by `save_mandate` via `slyData.writes`, never returned to the model.

## Need

| Field | Type | Constraint |
| --- | --- | --- |
| `items` | array of `{ sku, quantity }` | At least one, quantity a positive integer, sku known to the catalogue |
| `delivery_by` | string | ISO date |
| `language` | `en` or `sw` | Default `en` |

## Quote

| Field | Type | Constraint |
| --- | --- | --- |
| `dealer_id` | string | From the dealer config |
| `dealer_name` | string | Public |
| `origin` | string | HTTPS origin of the dealer |
| `items` | array of `{ sku, name, unit, quantity, unit_price_ksh, line_total_ksh, in_stock }` | Amounts whole shillings, quantity within stock |
| `delivery_ksh` | integer | Zero or more |
| `delivery_window` | string | Human readable, from the price book |
| `total_ksh` | integer | Sum of line totals plus delivery |
| `quote_version` | string | From the dealer price book version |
| `quote_hash` | string | `sha256:` plus hex of the canonical quote JSON |
| `captured_at` | string | ISO timestamp |

## Price book, dealer static data

| Field | Type | Constraint |
| --- | --- | --- |
| `dealer_id`, `dealer_name`, `origin` | string | Fixed per dealer |
| `version` | string | Changes when any price or stock changes |
| `updated_at` | string | ISO timestamp |
| `items` | array of `{ sku, name, unit, unit_price_ksh, stock, delivery_days }` | Positive price, non negative stock |
| `delivery_ksh` | integer | Per order |

## Award, derived

| Field | Type | Constraint |
| --- | --- | --- |
| `mandate_version` | string | Must match the current mandate |
| `feasible` | array of ranked quotes | Sorted by `total_ksh` then dealer id |
| `best` | quote or null | First feasible |
| `reason` | string or null | Why there is no best, without the budget amount |
| `stale` | boolean | True if any quote came from an older mandate or price book |

## Reservation request

| Field | Type | Constraint |
| --- | --- | --- |
| `proposal_id` | string | Derived from `quote_hash` and `mandate_version` |
| `idempotency_key` | string | `sha256(proposal_id + quantity)` |
| `quote_hash`, `quote_version` | string | Must match the dealer's current state |
| `items` | array of `{ sku, quantity }` | Within stock |
| `delivery_by` | string | ISO date |

## Receipt

| Field | Type | Constraint |
| --- | --- | --- |
| `reservation_id` | string | Dealer generated, stable under idempotency |
| `dealer_origin`, `dealer_name` | string | Public |
| `items` | array | From the reservation |
| `total_ksh` | integer | Locked at reservation |
| `delivery_window` | string | From the price book |
| `quote_hash` | string | Links the receipt to the quote |
| `created_at` | string | ISO timestamp |

## Relationships

A mandate has zero or more quotes, one per dealer origin. An award belongs to one mandate version and one set of quotes. A reservation belongs to one quote and one mandate version. A receipt belongs to one reservation. A network map node is an origin and an edge is a consented call or a write window.

## Retention and privacy

Mandate and quotes in `sessionStorage` under `shambalink.v1.`. Cleared on tab close or the clear session button. Nothing personal leaves the browser. The proxy stores counters only. The dealer stores stock and reservations in memory for the page session in the demo, and a real dealer would keep its own records.
