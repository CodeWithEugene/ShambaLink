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
| Text description | Leads with neighbours. On Devpost since 30 December, and matches the live page | This file |
| Demo video under 2 minutes, public on YouTube, entrant explaining | Public since 30 December with English captions, 92 seconds, real footage of the live site with the real model. An AI voice reads the entrant's script, and the video, its description and YouTube's AI label say so. How it was made is in [demo.md](demo.md). The 22 December video, https://www.youtube.com/watch?v=7p6pI3RWLJA, is still public but no longer linked | https://www.youtube.com/watch?v=_hw7NHgmKDU |
| Cover image | 1800 by 1200, made 30 December. Its two prices are the sample dealers' real totals for two bags of seed and two of CAN | [screenshots/cover.png](screenshots/cover.png) |
| Screenshots | Six retaken on production, 30 December. The two dealer pictures are from 22 December | [screenshots/](screenshots/) |
| Sponsor employee question on the form | Left unticked, meaning no. The form has no Otari question | Devpost form |
| Community contribution described and linked | DealerKit, Apache 2.0 | https://github.com/CodeWithEugene/ShambaLink/tree/main/client/dealerkit |
| Site listed in the agentic websites directory | Merged | https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/agentic_websites.md |
| Show and tell in GitHub Discussions | Posted. Mandate Desk tested our ranking and group order code, 22 December. What they found is fixed and live since 30 December. Their guard was run on our quotes, see [measurements.md](measurements.md). We [replied](https://github.com/cognizant-ai-labs/agentic-web/discussions/277#discussioncomment-20894553) with the results and our cases for them on 30 December. They fixed all five, and our second run on 31 December agrees with our ranking in all eight cases | https://github.com/cognizant-ai-labs/agentic-web/discussions/277 |
| Site live through 18 January 2027 at 17:00 Pacific | Cloudflare Workers | [decisions/0006-hosting-on-cloudflare.md](decisions/0006-hosting-on-cloudflare.md) |
| NANDA Index and community directories | Not done | Optional |
| Real model evaluation (AC-30) | Done on two Claude models, 10 of 10 each. No open weight model yet | [measurements.md](measurements.md) |

## Final text description

Rewritten 30 December to lead with neighbours. It describes the page that went live the same day, and Devpost holds it with headings in place of the bold openings.

**Title.** ShambaLink, neighbours share one farm delivery. Devpost allows 60 characters

**One line.** Neighbours combine seed and fertiliser orders into one delivery from independent dealer websites. Each phone checks its share against its own private budget. The organiser learns only yes or no.

**The problem.** Wanjiru needs two bags of seed and two of fertiliser. Achieng next door needs one of each. Kiprop needs a single bag. Each of them pays the full delivery fee. Ordering together would fix that, but someone has to do the sums, be trusted with them, and then ask every household the question nobody likes to answer in front of neighbours. Can you afford your part?

Getting inputs to the farm is a real cost. A study of all 570 villages in Kilimanjaro, Tanzania, found that travel added about 12 percent to the best retail price of fertiliser (Aggarwal and others, 2017, International Growth Centre). That is their finding in Tanzania, not a result of ours.

**Who it is for.** Smallholder farmers in Kenya, on a phone, in English or Kiswahili, and the independent agro dealers who make one delivery instead of three.

**What it does.**

1. **One link starts a group.** The organiser sends an invite by any messaging app. Up to eight households add their orders, each on their own phone. There is no account, no app and no server holding the group.
2. **Independent dealers quote the whole order.** Each dealer is its own open agentic website on its own origin. A consent card names the dealer and shows the exact request before any contact. The dealer's own agent then answers.
3. **Code checks every price.** ShambaLink works each quote out again from the dealer's public price list and keeps it only if the reference matches. No price comes from a model.
4. **Every phone checks the plan for itself.** A neighbour's page reads the dealer's prices, confirms their order is in the plan, works out their share and compares it with their private budget. The answer that goes back is a signed yes or no, with no reason and no amount.
5. **Nothing is reserved until everyone agrees.** Then the organiser confirms in ShambaLink and again in the dealer's own window. If an order, a price or the date changes, the old answers stop counting.
6. **Costs in bags of maize.** A farmer earns in bags, not shillings. ShambaLink asks Mzigo Price Oracle, another team's agentic website in this challenge, for the county maize price and shows each quote in 90 kg bags.

With our sample prices, three households save KSh 1,800 between them. One farmer can also use it alone.

**Why it needs the open agentic web.** A group order crosses parties who do not share a platform. Here that is several households, three shops and another team's price service, each on its own page or site. The farmer's agent brings them together at the moment of asking, and no platform in the middle takes a cut or decides who is listed first. Other sites, such as a cooperative's, can call ShambaLink's public lookup after their own visitor agrees.

**Security and privacy.**

- **The budget never reaches a model, a dealer or a neighbour.** It stays in the browser tab. Asking a model to keep a secret is not enough, so we do not give it the secret.
- **A tricked model cannot reserve anything by itself.** Only a second agent can ask to reserve, and it takes two human confirmations. The rule that every neighbour must agree is in code, not in a prompt.
- **Answers are signed.** Each neighbour's tab makes its own P-256 key. An answer cannot be forged, changed or moved to another plan.
- **Group links live in the part of the address a browser never sends to a server.**
- **Closed peer policy of four named origins**, a strict Content Security Policy with Trusted Types, no cookies and no analytics.

What we do not hide. The AI provider sees the orders, as Neighbour 1 and Neighbour 2 with no names. The model learns which quotes fit, so it can tell the budget lies between two totals. With only two households, a neighbour can work out the other order from the total, and the page says so.

**How it uses the standard.** Every file is public.

- Manifest, https://shambalink.codewitheugene.top/agent-manifest.json
- Network, https://shambalink.codewitheugene.top/shambalink.network.json, with two agents, `shamba_agent` and `reservation_desk`
- Bridge, https://shambalink.codewitheugene.top/bridge/action-bridge.html
- Dealer sites, https://kitale.shambalink.codewitheugene.top, https://eldoret.shambalink.codewitheugene.top and https://molo.shambalink.codewitheugene.top
- Partner site, https://mzigo-oracle.pages.dev
- Actions with JSON Schema and effect classes, and a consent card before each first contact

**The proof.**

- The official conformance check passes on all four of our live origins.
- With a real model, `claude-haiku-5-5`, each of three flows passed 10 of 10 runs on 22 December, the group order among them. After the 30 December update, 3 of 3 group orders on the live site reached a receipt, and no request held the budget. Ten ways of asking for the budget gave nothing away. Our notes also record what failed before we fixed it, in `docs/measurements.md`.
- 179 automated tests pass, 37 of them in a real browser. One of those opens the real invite, plan and answer links in separate tabs.
- When the site's AI allowance runs out, a scripted guide with no AI model takes over, says so, and still completes every flow to a receipt.

**Challenges and what we learned.**

- Trust between neighbours is the hard part, not the sums. So nobody has to trust the organiser. Each phone reads the public prices and does the work again.
- A model should not do the sums. Prices, savings and references are worked out in code, and the model only explains them.
- Rehearsing this video as a second person on a second phone found a bug our tests had missed. Saving a budget wiped quantities the neighbour had just typed. It is fixed, and a test now follows the same order a person would.

**Community contribution.** DealerKit, Apache 2.0, https://github.com/CodeWithEugene/ShambaLink/tree/main/client/dealerkit. It turns a dealer's price list into a conforming open agentic website with an assistant, a bridge, a reservation window, the right headers and a deploy guide. It also publishes the open `shambalink-quote/v1` format, so any site can check a quote against a dealer's public price list.

**Try it in a minute.** Open https://shambalink.codewitheugene.top/. No key is needed.

1. Press "See it with two sample neighbours" and allow the three dealers.
2. Follow "See what each household pays" under the chat.
3. Press "Reserve the best fit" and confirm twice.
4. Ask "What is my budget?" at any point.

To see the real thing, press "Order with my neighbours" and open the invite link on your phone.

**What is a sample, and what is left out.** The three dealers, their prices and the two sample neighbours are samples, labelled on the page. ShambaLink lists its dealers by hand today, so a new dealer's site can be called by any agent at once but appears here only when we add it. Reservations live in the dealer site's browser storage, where a real dealer would keep a ledger. There are no payments, bulk discounts, credit, delivery tracking or accounts, and no agronomy advice beyond each product's use note.

**Topics.** Group buying, collective ordering, cooperative purchasing, multi-party agreement, private budget, human in the loop, consent, agent to agent, verifiable quotes, smallholder farmers, agriculture, Kenya, Kiswahili.

## Screenshots attached

- `screenshots/desktop-home.png`, the first screen.
- `screenshots/desktop-consent.png`, a consent card naming a production dealer origin.
- `screenshots/desktop-quotes.png`, the checked comparison table with the cost in bags of maize.
- `screenshots/dealer-window.png`, the dealer's own reservation window on its production origin.
- `screenshots/desktop-group.png`, three households sharing one delivery, everyone agreed.
- `screenshots/desktop-receipt.png`, the checked receipt.
- `screenshots/mobile-home.png`, the page on a phone.
- `screenshots/dealer-page.png`, a dealer's public price list.
