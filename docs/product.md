# Product

## The problem

A smallholder farmer in Trans Nzoia buying seed and fertiliser for the season phones dealers, or walks between them, and takes whatever terms the person on the other end gives. Prices move with supply. The farmer's budget is the most revealing thing they have. Tell a dealer you have 18,000 shillings and the quote finds its way to 18,000. A shopping agent that fills a `max_price` field leaks it the same way.

## Who it is for

- **The farmer**, on a phone, in English or Kiswahili, who wants the best delivered price for a need and a date without giving their budget away.
- **The independent agro dealer**, who wants to be found and to sell without joining a marketplace that takes a cut and decides who is visible.
- **Other agentic sites**, such as a cooperative's or a county extension office's, that want to know which dealers and products ShambaLink covers.

## What the farmer does

1. Tells the assistant what they need, such as seed and top dressing for two acres by Friday, or sets quantities in the form.
2. Saves a budget in the private form. It stays in the tab.
3. Approves each dealer on a consent card that shows the dealer's site and the exact request.
4. Reads a comparison table checked against each dealer's published price list, with the best fit marked and, on the page only, how far each other quote is over budget.
5. Can see each quote in 90 kg bags of maize, at a county price from another team's site.
6. Can order with up to seven neighbours, pay one delivery fee, and wait for each of them to say yes from their own phone.
7. Asks to reserve, confirms in ShambaLink's dialog, then confirms again in the dealer's own window, where they type their name and phone.
8. Gets a receipt with a reservation number ShambaLink has checked.

## The moment the open agentic web changes the outcome

The farmer's assistant reaches three independent shops, each on its own website, runs each shop's own agent in the farmer's browser, and compares them with a number none of them ever sees. No platform stands between the farmer and the dealers. The maize price comes from a site built by another team, called and checked the same way. Any dealer can join by publishing a DealerKit site, and the quote format is open, so prices are public and checkable.

## What it refuses to do

Take payment, give credit, track deliveries, sell outside the shared catalogue or give agronomy advice beyond each product's use note. The assistant says so plainly. The three dealers are labelled sample shops with sample prices.

## The community contribution

[DealerKit](../client/dealerkit/README.md), Apache 2.0, turns a price list into a conforming dealer site with an assistant, a bridge, shared reads, a reservation window and correct headers, plus the open `shambalink-quote/v1` format that makes quotes verifiable.
