# Seeded dealers

Three demonstration agro dealers, each built with [DealerKit](../dealerkit/README.md) and served on its own origin. Each folder holds only `dealer.json` and `price-book.json`. The prices, stock and phone numbers are sample data, labelled as such on every dealer page.

| Folder          | Shop                 | Story it tells                                                                       |
| --------------- | -------------------- | ------------------------------------------------------------------------------------ |
| `eldoret-farm/` | Eldoret Farm Inputs  | Cheapest delivered total for the demonstration need, fast delivery                   |
| `kitale-agro/`  | Kitale Agro Supplies | Cheaper seed, dearer fertiliser and delivery, still within an 18,000 shilling budget |
| `molo-seed/`    | Molo Seed and Feed   | Cheapest seed but only one bag of CAN in stock, so its quote is incomplete           |

Change a price or a stock count, then bump `version`, rebuild and redeploy that dealer.
