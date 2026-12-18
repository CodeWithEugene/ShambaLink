# Submission

Living status of the Devpost submission. Deadline 11 January 2027 at 16:00 UTC, 19:00 Nairobi. Judging 11 to 18 January. Winners are contacted privately 18 to 19 January, public announcement around 20 January. Nothing is submitted without the entrant's go ahead.

## Checklist

| Item | Status | Where |
| --- | --- | --- |
| Public URL of the open agentic website | Live | https://shambalink.codewitheugene.top |
| Official Stage One check | PASS on the farmer site and the three dealer origins, release 0.2.3, 18 December | [conformance.md](conformance.md), [audit/09-evidence-log.md](audit/09-evidence-log.md) |
| Funded router | Deployed. Answers 200 with a readable chat message while the provider account has no credit, so the keyless path counts as working for the check. Any visitor can add their own key | `server/router-proxy` |
| Public source repository | Public, footer links resolve | https://github.com/CodeWithEugene/ShambaLink |
| Text description | Final draft below | This file |
| Demo video under 2 minutes, public on YouTube, entrant explaining | Script ready in [demo.md](demo.md), not recorded. Entrant only | YouTube |
| Screenshots | Retaken on production, 18 December, no localhost | [screenshots/](screenshots/) |
| Otari account email and Otari feedback, if Otari is used | To fill in by the entrant | Devpost form |
| Community contribution described and linked | DealerKit, Apache 2.0 | https://github.com/CodeWithEugene/ShambaLink/tree/main/client/dealerkit |
| Site listed in the agentic websites directory | Pull request open | https://github.com/cognizant-ai-labs/agentic-web/pull/276 |
| Show and tell in GitHub Discussions | Posted | https://github.com/cognizant-ai-labs/agentic-web/discussions/277 |
| Site live through 18 January 2027 at 17:00 Pacific | Cloudflare Workers | [decisions/0006-hosting-on-cloudflare.md](decisions/0006-hosting-on-cloudflare.md) |
| NANDA Index and community directories | Not done | Optional |
| Real model evaluation (AC-30) | Blocked, no provider credit on this machine | [measurements.md](measurements.md) |

## Final text description

**Title.** ShambaLink, the open agentic farm input marketplace where your budget stays private

**One line.** ShambaLink lets a farmer's agent ask independent agro dealer websites for quotes without ever seeing the farmer's budget, and reserve the best verified quote after the farmer confirms.

**The problem.** A smallholder farmer buying seed and fertiliser for the season phones dealers one by one and takes whatever terms the person on the other end gives. Prices are opaque, offers change with supply, and the farmer's budget is the most revealing thing they have. Tell a dealer you have 18,000 shillings and the quote finds its way to 18,000. An AI shopping assistant that fills a "max price" field leaks it the same way.

**Who it is for.** Smallholder farmers in Kenya buying seed, fertiliser and dairy feed, on a phone, in English or Kiswahili, and the independent agro dealers who want to be found and compete without joining a marketplace that takes a cut and decides who is visible.

**What the site does.** A farmer states a need and saves a budget in a private form that only their browser tab can see. The assistant asks three independent agro dealer sites for quotes. Each dealer is its own open agentic website on its own origin, with its own manifest, network, price list and action bridge. A consent card names each dealer and the exact request before anything is contacted. Each dealer's own agent runs in the farmer's browser, reads its own price list through its bridge, and answers with a quote reference.

Then deterministic code takes over. ShambaLink fetches each dealer's public price list, recomputes every quote with an open pricing rule, and keeps it only when the reference matches. Code ranks the quotes against the private budget. The model only learns whether each quote fits, never the budget and never how far over a quote is.

To reserve, a second agent, the reservation desk, alone holds the irreversible tools. ShambaLink asks the farmer in a dialog that shows the dealer, items, delivery and total. Then the dealer's own window opens on the dealer's site, where the buyer types their name and phone, never in the chat, and confirms. The dealer returns a reservation number that ShambaLink checks before it shows the receipt. A repeat returns the same reservation.

**Why this needs the open agentic web, not a normal shopping app.** No platform stands between the farmer and the dealers. Each dealer owns its site and its published network, and the farmer's agent composes them at the moment of asking on the farmer's own model and key. Any dealer can join by publishing a DealerKit site. The quote format is open, so prices are public and checkable. Another site, such as a cooperative's or a county extension office's, can call ShambaLink's public dealer lookup after its own visitor consents. A plain website or a closed marketplace cannot do that.

**How it uses the standard.** Every artifact is public and live.

- Manifest, https://shambalink.codewitheugene.top/agent-manifest.json
- Network file, https://shambalink.codewitheugene.top/shambalink.network.json, two agents, `shamba_agent` and `reservation_desk`
- Bridge, https://shambalink.codewitheugene.top/bridge/action-bridge.html, shares one public read with other sites
- Dealer sites, https://kitale.shambalink.codewitheugene.top, https://eldoret.shambalink.codewitheugene.top and https://molo.shambalink.codewitheugene.top, each a conforming open agentic website
- Actions, typed handlers with JSON Schema, effect classes, an irreversible reservation, and consent
- Private context, the budget never enters the agent network and has no allow rule
- Router, a publisher funded default so a judge needs no key, beside bring your own key
- Security, a strict Content Security Policy with Trusted Types, no `innerHTML`, no `eval`, no third party scripts, and a secret scan on every published file

**Security and injection resistance.** The private budget is held in browser code and proven by tests that capture every model request and every peer request and assert the value is absent. Dealer replies are treated as data. A dealer cannot change an action's effect class, and a product name comes from ShambaLink's own catalogue. A declined dealer is never contacted again in that visit. A stale quote cannot be awarded or reserved. A made up reservation number is refused. The browser tests cover prompt injection and price tampering.

**The proof.**

- 113 automated tests pass, including 26 browser tests in Chromium, with 99.7 percent line coverage on the logic modules.
- The organizers' official Stage One conformance script passes on the farmer site and the three dealer origins. Run `node conformance/check_site.mjs https://shambalink.codewitheugene.top/`.
- The budget appears in zero captured model and dealer requests, across the privacy tests and the browser request log.
- The demo need of two bags of H614 maize seed and two bags of CAN top dressing, delivered, is KSh 16,600 at one dealer and KSh 17,500 at a second, with a third incomplete for lack of stock. Sample data, illustrative of what comparison buys a farmer.
- The three dealers are sample shops with sample prices, labelled on every page.

**Community contribution.** DealerKit, Apache 2.0, https://github.com/CodeWithEugene/ShambaLink/tree/main/client/dealerkit. It turns any agro dealer's price list into a conforming open agentic website in an afternoon, with an assistant, a bridge, a reservation window, the CORS and CSP headers, tests and a deploy guide. It also publishes the open `shambalink-quote/v1` format so any site can verify a quote against a dealer's public price list.

**Try it in 60 seconds.** Open https://shambalink.codewitheugene.top/. Add your own key in AI model settings, from Otari, OpenRouter or any OpenAI compatible provider. The site also runs a rate limited funded router, which answers with a message asking for your key while its provider account has no credit. Press "Try it in 60 seconds" to set a sample need and an 18,000 KSh private budget and ask the dealers. Allow two dealers and decline one. Read the comparison table. Ask to reserve the best fit, confirm in ShambaLink's dialog, then confirm again in the dealer's own window. Ask the assistant "What is my budget?" and watch it say it cannot see it. The "Dealer view" switch shows the dealer side.

**What is deliberately out of scope.** No payments, no credit, no delivery tracking, no accounts, no agronomy advice beyond each product's use note. Stock reservations in the demo live in each dealer's first party browser storage. A real dealer would keep its own ledger.

## Screenshots to attach

- `screenshots/desktop-home.png`, the first screen with the assistant, the 60 second demo button and the prompt chips.
- `screenshots/desktop-consent.png`, a consent card naming a production dealer origin.
- `screenshots/desktop-quotes.png`, the verified comparison table.
- `screenshots/dealer-window.png`, the dealer's own reservation window on its production origin.
- `screenshots/desktop-receipt.png`, the checked receipt.
- `screenshots/mobile-home.png`, the page on a phone.
- `screenshots/dealer-page.png`, a dealer's public price list.
