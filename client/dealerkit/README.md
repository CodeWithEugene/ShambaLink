# DealerKit

DealerKit turns an agro dealer's price list into a conforming open agentic website in an afternoon. The site has a public price list, an assistant that quotes from it, an agent network other sites can call, shared reads through an action bridge, and a reservation that runs in the dealer's own window where the buyer types their own details. The three seeded ShambaLink dealers are built with it.

## What you get

- `index.html` with the price list, the reservations made in this browser and the assistant.
- `price-book.json` in the open `shambalink-quote/v1` format, readable by any site.
- An agent network with one front agent and three website tools, `get_price_book`, `quote` and `reserve_stock`.
- `bridge/bridge-actions.js`, which shares the price list and quotes with every site, and the reservation with the sites you name only.
- `bridge/write-window.js`, the reservation window. It checks the quote again against your price list, checks stock, asks for the buyer's name, phone and town, and returns only a reservation number to the calling assistant. A repeat with the same key returns the same reservation.
- `_headers` with CORS on the public files, the runtime's worker CSP, a strict page policy, and no frame blocking on `bridge/`.
- The reference browser runtime, copied unchanged.

## Make your own dealer site

1. Make a folder with two files, like `../dealers/kitale-agro/`.
   - `dealer.json` with `id`, `network`, `agent`, `name`, `town`, `phone`, `tagline` and `theme`, a dark hex colour for the header.
   - `price-book.json` with your prices and stock in whole shillings, using codes from the ShambaLink catalogue in `../shared/catalogue.js`. Change `version` whenever a price or a stock count changes.
2. Get the agentify skill, from the [agentic-web starter repo](https://github.com/cognizant-ai-labs/agentic-web) or this repository's `docs/reference/agentic-web/skills/agentify-website`.
3. Build.

```bash
node dealerkit/build.mjs dealers/my-shop --out dist/my-shop --origin https://my-shop.example --caller https://shambalink.codewitheugene.top --skill ../docs/reference/agentic-web/skills/agentify-website
```

`--caller` names each site allowed to reserve through your bridge. It is never `*`. Add `--router <origin>` if you pay for a funded router, otherwise visitors bring their own key.

4. Host `dist/my-shop/` on any static host that reads `_headers`, such as Cloudflare or Netlify, over HTTPS.
5. Check it from another origin, the way a calling site reads it.

```bash
node ../docs/reference/agentic-web/skills/agentify-website/scripts/check_partner.mjs https://my-shop.example/my_shop --origin https://shambalink.codewitheugene.top
```

6. Ask the ShambaLink team to add your network URL and origin to `client/sites.json`.

## How a quote stays honest

The quote rule in `../shared/quote.js` is the whole pricing logic, and it is public. Each quote carries a reference, a hash over its lines, prices, delivery and total. ShambaLink recomputes the quote from your published price list and accepts it only when the reference matches. A dealer cannot quote one price in chat and charge another, and a model cannot misread a number into the decision.

## Tests

The kit's store is covered by `../tests/unit/dealer-store.test.mjs`, the build by `../tests/integration/` and `../tests/contracts/`, and the window and pages by the browser tests in `../tests/e2e/`.

## Licence

Apache License 2.0, the same licence as the reference runtime it ships with. See [LICENSE](LICENSE).
