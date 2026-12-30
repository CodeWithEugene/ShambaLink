# 0005 Quotes are verified in code and the budget never enters the agent network

## Context

A partner network answers the calling agent with text. If the model carried prices from a dealer's answer into the comparison, one misread number would change the award, and an injected dealer answer could steer it. The first draft of the spec also let the model call `save_mandate`, which would only work if the model had already seen the budget.

## Decision

- Every dealer publishes a public price book in one open format, `shambalink-quote/v1`, and computes quotes with the shared, deterministic quote rule in `client/shared/quote.js`. A quote carries a short reference, a hash over its lines, prices, delivery fee and total.
- The farmer's agent passes only the dealer id and that reference to `website_record_quotes`. Our code fetches the dealer's price book, but only from an origin the visitor allowed on the consent card in this visit, recomputes the quote and accepts it only when the reference matches. The model never carries a price into a decision.
- The budget is typed into a page form and kept in page code and `sessionStorage`. No site action gives it to the model and no `sly_data` rule carries it, so it cannot reach a model request or a peer request. The comparison runs in `website_record_quotes` and `website_compare_quotes`, and the model only learns whether each quote fits, never by how much. So it can tell the budget lies between the dearest total that fits and the cheapest that does not. We accept that, because an assistant that cannot say what fits is no use.
- A reservation id is derived from the dealer id and the idempotency key with the same hash, so the farmer's page can check the id the dealer's window returns, and a repeat returns the same id.
- The visitor's name and phone number are typed only in the dealer's own window, never in ShambaLink and never in chat.

## Consequences

- `save_mandate` is a page operation, not an agent tool. The mandate holds only the budget. Phone and location left the mandate.
- A dealer with private pricing logic would need to publish it as price book rules. That is a feature of the open format, since prices are public and checkable.
