# Product

## The problem

A household in Trans Nzoia that needs a few bags of seed and fertiliser pays a whole delivery fee alone. Neighbours could share one. The hard parts are trust and tact. Someone has to collect the orders, do the sums, and ask each household in front of the others whether it can afford its part. A shopping agent that fills a `max_price` field makes it worse, because it hands that private number to a model and a seller.

## Who it is for

- **Neighbouring farmers**, on their own phones, in English or Kiswahili, who want one delivery between them without telling each other what they can afford. A farmer alone can use it too.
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

The farmer's assistant reaches three independent shops, each on its own website, runs each shop's own agent in the farmer's browser, and compares them with a number none of them ever sees. No platform stands between the farmer and the dealers. The maize price comes from a site built by another team, called and checked the same way. Any dealer can publish a DealerKit site that other agents can call, and the quote format is open, so prices are public and checkable. ShambaLink's own list of dealers is kept by hand.

## What it refuses to do

Take payment, give credit, track deliveries, sell outside the shared catalogue or give agronomy advice beyond each product's use note. The assistant says so plainly. The three dealers are labelled sample shops with sample prices.

## The community contribution

[DealerKit](../client/dealerkit/README.md), Apache 2.0, turns a price list into a conforming dealer site with an assistant, a bridge, shared reads, a reservation window and correct headers, plus the open `shambalink-quote/v1` format that makes quotes verifiable.
