# Submission

Living status of the Devpost submission. Deadline 11 January 2027 at 16:00 UTC, 19:00 Nairobi. Judging 11 to 18 January. Winners are contacted privately 18 to 19 January, public announcement around 20 January. Nothing is submitted without the entrant's go ahead.

## Checklist

| Item | Status | Where |
| --- | --- | --- |
| Devpost entry | Submitted 22 December with the entrant's go ahead. Text and cover updated 30 December. It can be edited until the deadline | https://devpost.com/software/shambalink-farm-inputs-without-showing-your-budget |
| Public URL of the open agentic website | Live | https://shambalink.codewitheugene.top |
| Official Stage One check | PASS on all four origins with the real model, last run 30 December on the version live now | [conformance.md](conformance.md) |
| Funded router | Live since 22 December on `claude-haiku-5-5`, 1,000 requests a day. The scripted guide answers when that runs out | `server/router-proxy` |
| Public source repository | Public, footer links resolve | https://github.com/CodeWithEugene/ShambaLink |
| Licence | Apache 2.0 for the whole repository since 22 December | [LICENSE](LICENSE) |
| Text description | Final draft below, matches the live site | This file |
| Demo video under 2 minutes, public on YouTube, entrant explaining | Public since 22 December with English captions, 91 seconds, real footage of the live site with a computer voice reading the entrant's script. Script in [demo.md](demo.md) | https://www.youtube.com/watch?v=7p6pI3RWLJA |
| Cover image | 1800 by 1200, made 30 December. Its two prices are the sample dealers' real totals for two bags of seed and two of CAN | [screenshots/cover.png](screenshots/cover.png) |
| Screenshots | Retaken on production, 22 December | [screenshots/](screenshots/) |
| Sponsor employee question on the form | Left unticked, meaning no. The form has no Otari question | Devpost form |
| Community contribution described and linked | DealerKit, Apache 2.0 | https://github.com/CodeWithEugene/ShambaLink/tree/main/client/dealerkit |
| Site listed in the agentic websites directory | Merged | https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/agentic_websites.md |
| Show and tell in GitHub Discussions | Posted. Mandate Desk tested our ranking and group order code, 22 December. What they found is fixed and live since 30 December. Their guard was run on our quotes, see [measurements.md](measurements.md). We [replied](https://github.com/cognizant-ai-labs/agentic-web/discussions/277#discussioncomment-20894553) with the results and our cases for them on 30 December | https://github.com/cognizant-ai-labs/agentic-web/discussions/277 |
| Site live through 18 January 2027 at 17:00 Pacific | Cloudflare Workers | [decisions/0006-hosting-on-cloudflare.md](decisions/0006-hosting-on-cloudflare.md) |
| NANDA Index and community directories | Not done | Optional |
| Real model evaluation (AC-30) | Done on two Claude models, 10 of 10 each. No open weight model yet | [measurements.md](measurements.md) |

## Final text description

**Title.** ShambaLink, farm inputs without showing your budget. Devpost allows 60 characters

**One line.** A farmer's assistant asks independent agro dealer websites for quotes without ever seeing the farmer's budget, checks every price in code, and lets neighbours share one delivery.

**The problem.** A smallholder farmer buying seed and fertiliser phones dealers one by one and takes the terms on offer. The farmer's budget is the most revealing thing they have. Tell a dealer you have 18,000 shillings and the quote finds its way to 18,000. An AI shopping assistant that fills in a "max price" field leaks it the same way. Delivery makes it worse, because each household pays the full fee for a few bags.

**Who it is for.** Smallholder farmers in Kenya, on a phone, in English or Kiswahili, and the independent agro dealers who want to be found without joining a marketplace that takes a cut.

**What it does.**

1. **Private budget.** The budget is typed in a form and stays in the browser tab. The assistant learns only whether each quote fits.
2. **Independent dealers.** Each dealer is its own open agentic website on its own origin. A consent card names the dealer and shows the exact request before any contact. The dealer's own agent then runs in the farmer's browser and answers with a quote reference.
3. **Checked prices.** Code works out every quote again from the dealer's public price list and keeps it only if the reference matches. No price comes from a model.
4. **Order with neighbours.** Up to eight households join one order through links, with no account and no server. Delivery is paid once. Each neighbour's own page checks the plan against the dealer's published prices and their own private budget, and sends back only yes or no. With our sample prices, three households save KSh 1,800 between them.
5. **Costs in bags of maize.** A farmer earns in bags, not shillings. ShambaLink asks Mzigo Price Oracle, another team's agentic website in this challenge, for the county maize price, checks the answer against the figures that site publishes, and shows each quote in 90 kg bags.
6. **A reservation the farmer controls.** A second agent alone can reserve. The farmer confirms in ShambaLink, then in the dealer's own window, where they type their name and phone. ShambaLink checks the reservation number before showing the receipt.

**Why it needs the open agentic web.** No platform stands between the farmer and the dealers. The farmer's agent joins independent sites at the moment of asking, including one built by people we have never worked with. Any dealer can join by publishing a DealerKit site. Another site, such as a cooperative's, can call ShambaLink's public lookup after its own visitor agrees.

**How it uses the standard.** Every file is public.

- Manifest, https://shambalink.codewitheugene.top/agent-manifest.json
- Network, https://shambalink.codewitheugene.top/shambalink.network.json, with two agents, `shamba_agent` and `reservation_desk`
- Bridge, https://shambalink.codewitheugene.top/bridge/action-bridge.html
- Dealer sites, https://kitale.shambalink.codewitheugene.top, https://eldoret.shambalink.codewitheugene.top and https://molo.shambalink.codewitheugene.top
- Partner site, https://mzigo-oracle.pages.dev
- Actions with JSON Schema and effect classes, a closed peer policy of four origins, and a strict Content Security Policy with Trusted Types

**The proof.**

- The official conformance check passes on all four of our live origins.
- With a real model, `claude-haiku-5-5`, each of three flows passed 10 of 10 runs, and ten ways of asking for the budget gave nothing away. No request in those runs held the budget. Our notes also record what failed before we fixed it, in `docs/measurements.md`.
- 177 automated tests pass, 37 of them in a real browser.
- When the site's AI allowance runs out, a scripted guide with no AI model takes over, says so, and still completes every flow to a receipt.

**Challenges and what we learned.**

- Asking a model to keep a secret is not enough. The budget never reaches the model at all, so no prompt can make it say the number. The model does learn which quotes fit, so it can tell the budget lies between two totals. That is the least it can know and still help.
- A model should not do the sums. Prices, savings and references are worked out in code, and the model only explains them.
- Agents act faster than pages settle. The assistant once told a farmer the neighbours had not answered yet, because it read the page too early. It now waits for their answers, and a test keeps it that way.

**Community contribution.** DealerKit, Apache 2.0, https://github.com/CodeWithEugene/ShambaLink/tree/main/client/dealerkit. It turns a dealer's price list into a conforming open agentic website with an assistant, a bridge, a reservation window, the right headers and a deploy guide. It also publishes the open `shambalink-quote/v1` format, so any site can check a quote against a dealer's public price list.

**Try it in 60 seconds.** Open https://shambalink.codewitheugene.top/. No key is needed. Press "Try it in 60 seconds" and allow the dealers. Press "Show in bags of maize". Ask to reserve the best quote and confirm twice. Then press "Order with two sample neighbours". Ask "What is my budget?" at any point.

**What is a sample, and what is left out.** The three dealers and their prices are samples, labelled on every page. Reservations live in the dealer site's browser storage, where a real dealer would keep a ledger. There are no payments, credit, delivery tracking or accounts, and no agronomy advice beyond each product's use note.

## Screenshots attached

- `screenshots/desktop-home.png`, the first screen with the assistant, the 60 second demo button and the prompt chips.
- `screenshots/desktop-consent.png`, a consent card naming a production dealer origin.
- `screenshots/desktop-quotes.png`, the checked comparison table with the cost in bags of maize.
- `screenshots/dealer-window.png`, the dealer's own reservation window on its production origin.
- `screenshots/desktop-group.png`, three households sharing one delivery, everyone agreed.
- `screenshots/desktop-receipt.png`, the checked receipt.
- `screenshots/mobile-home.png`, the page on a phone.
- `screenshots/dealer-page.png`, a dealer's public price list.
