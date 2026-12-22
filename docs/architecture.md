# Architecture

ShambaLink is four static open agentic websites and one small Worker. Every agent runs in the visitor's browser. Nothing on a server we run ever sees the farmer's budget.

## The pieces

| Piece | Where | What it does |
| --- | --- | --- |
| Farmer site | `https://shambalink.codewitheugene.top`, source `client/farmer/` | The page, the private budget form, the need form, the comparison table, the receipt, the network map and the assistant |
| Dealer sites | `https://{kitale,eldoret,molo}.shambalink.codewitheugene.top`, built by `client/dealerkit/` | Each dealer's page, public price book, assistant, agent network and action bridge |
| Funded router | `https://router.shambalink.codewitheugene.top`, source `server/router-proxy/` | An OpenAI compatible proxy that adds the site's key, so judges need none |
| Browser runtime | `runtime/` on every site, vendored unchanged | Loads networks, runs agents, offers `website_*` tools, shows consent cards and dialogs, runs partner networks and bridges |

## The farmer's network

Two agents, in `client/farmer/shambalink.hocon`.

- `shamba_agent`, the front agent, talks to the farmer. It reads the state, sets the need, asks each dealer for a quote and records the answers. It cannot approve or reserve anything.
- `reservation_desk` alone holds the irreversible approval, the reservation request to the dealer and the receipt. The front agent hands it a dealer id and a quote reference. Keeping the irreversible tools on their own agent means the agent that chats cannot run one by mistake, the split the agentify skill recommends for actions that cannot be undone.

Both agents list the three dealer networks as partner tools. Each dealer's network has one agent with three tools, `get_price_book`, `quote` and `reserve_stock`.

## A quote round

```
Farmer types a need in the chat
  shamba_agent -> website_get_need_state, website_set_need        (page code, sets need version)
  shamba_agent -> eldoret_farm_inputs, kitale_agro, molo_seed_feed (one consent card per dealer origin)
     the runtime fetches each dealer's manifest and network after Allow
     each dealer's agent runs in this browser, on this browser's router
     the dealer's website_quote runs in a hidden frame on the dealer's origin (bridge read)
     the dealer answers with a quote_ref, a hash of the priced quote
  shamba_agent -> website_record_quotes {dealer_id, quote_ref}
     page code fetches each allowed dealer's public price-book.json
     page code recomputes the quote with client/shared/quote.js and keeps it only if the reference matches
     page code ranks the quotes against the private budget with client/shared/comparer.js
  the page renders the table, the map and the best fit, the model reads only "fits" or not
```

No price passes through the model into a decision. A dealer that declined consent is never contacted, by the runtime or by our code, because `recordQuotes` refuses any dealer whose card was not answered Allow in this page load.

## A reservation

```
Farmer asks to reserve
  shamba_agent -> reservation_desk "reserve eldoret-farm q-..."
  reservation_desk -> website_confirm_reservation       (irreversible: the page's own dialog shows dealer, items, delivery, total)
     page code derives proposal_id and idempotency_key from the quote, need version and budget version
  reservation_desk -> eldoret_farm_inputs "Reserve q-... key k-...: items, deliver by date"
     consent card, then the runtime asks before opening the dealer's own window
     the dealer's window checks the quote again, checks stock, asks for name, phone and town, confirms
     the window returns only reservation_id, derived from the dealer id and the key
  reservation_desk -> website_record_receipt {dealer_id, reservation_id}
     page code derives the same id and accepts only a match, then shows the receipt
```

A repeat with the same key returns the same reservation id and does not reserve stock twice. The buyer's name and phone exist only in the dealer's window and the dealer's storage.

## Where data lives

| Data | Lives in | Reaches the model | Reaches a dealer |
| --- | --- | --- | --- |
| Budget | `FarmerPage`, `sessionStorage` key `shambalink.v1.mandate` | Never, only whether each quote fits | Never |
| Need, as catalogue codes, quantities, date | `FarmerPage`, `sessionStorage` | Yes | Yes, after consent |
| Quotes | `FarmerPage`, `sessionStorage` | Totals and standings | They are the dealer's own |
| Buyer name, phone, town | The dealer's window and the dealer's `localStorage` | Never | Typed by the buyer on the dealer's site |
| Visitor's own key | The runtime's settings, in the browser | Sent only to the chosen provider | Never |
| Site's provider key | Worker secret | Never in the page | Never |

## Origins, headers and policies

Each static site is a Cloudflare Worker serving static assets with its own `_headers`, written by `client/dealerkit/headers.mjs`.

- `Access-Control-Allow-Origin: *` on `agent-manifest.json`, the network file, `links.json`, `agent-mcp.json`, the two `.well-known` files, and `price-book.json` or `dealers.json`.
- The worker CSP on `runtime/sandbox-worker.js`, from the skill.
- A strict page policy with `script-src 'self'`, Trusted Types and `frame-ancestors 'none'`, and no frame blocking on `bridge/`.
- `peer_policy` closed. The farmer's `allowed_peers` lists the three dealer origins and Mzigo Price Oracle, another team's site that gives maize prices. Dealers list none.

## Build and environments

`client/scripts/build.mjs` assembles `client/dist/<env>/<site>/` from the sources, swaps production origins for loopback ones in a local build, runs the skill's `build_network.mjs` on every site and fails on any warning. `client/scripts/serve.mjs` serves the local build with the real `_headers` and a scripted model router. `client/scripts/deploy.mjs` deploys the production build. See [decisions](decisions/) 0002 to 0006.
