# Submission

Living status of the Devpost submission. Deadline 11 January 2027 at 16:00 UTC, 19:00 Nairobi. Nothing is submitted without the entrant's go ahead.

## Checklist

| Item | Status | Where |
| --- | --- | --- |
| Public URL of the open agentic website | Live | https://shambalink.codewitheugene.top |
| Site passes the Stage One check | Every rule passes. Needs the router key for P1 and P2 | [conformance.md](conformance.md) |
| Funded router with a provider key, so judges need no key | Deployed, key set. The Otari organisation needs funds or hackathon credits before it answers | `server/router-proxy`, set with `pnpm dlx wrangler@4 secret put PROVIDER_API_KEY` |
| Text description | Drafted below | This file |
| Demo video under 2 minutes, public on YouTube, entrant explaining | Script ready, not recorded | [demo.md](demo.md) |
| Screenshots | Captured | [screenshots/](screenshots/) |
| Otari account email and Otari feedback, if Otari is used | To fill in by the entrant | Devpost form |
| Community contribution described and linked | DealerKit, Apache 2.0 | [client/dealerkit](../client/dealerkit/README.md) |
| Site listed in the agentic websites directory | Not done, needs a pull request by the entrant | https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/agentic_websites.md |
| Site live through 18 January 2027 at 17:00 Pacific | Hosted on Cloudflare Workers | [decisions/0006-hosting-on-cloudflare.md](decisions/0006-hosting-on-cloudflare.md) |

## Draft text description

**ShambaLink. Fair prices for farm inputs. Your budget stays yours.**

A smallholder farmer in Kenya buying seed and fertiliser has two bad options. Phone dealers one by one and take whatever terms they give, or tell a shopping agent their budget and watch every quote land just under it. ShambaLink is an open agentic website that does neither.

The farmer tells ShambaLink's assistant what they need, in English or Kiswahili, and saves a budget in a private form that only their browser tab can see. The assistant asks three independent agro dealers for quotes. Each dealer is its own open agentic website, on its own origin, with its own agent network, price list and action bridge. A consent card names each dealer's site and shows the exact request before anything is contacted. Each dealer's own agent runs in the farmer's browser, reads its own price list through its bridge, and answers with a quote reference.

Then deterministic code takes over. ShambaLink fetches each dealer's public price list, recomputes every quote with an open pricing rule and accepts it only when the reference matches, so no price ever passes through the model into a decision. It ranks the quotes against the private budget. The model only learns whether each quote fits, never the budget and never how far over it a quote is. The page shows the farmer the full picture.

To reserve, a second agent, the reservation desk, alone holds the irreversible tools. ShambaLink's dialog shows the dealer, items, delivery and total. Then the dealer's own window opens on the dealer's site, where the farmer types their name and phone, never in the chat, and confirms. The dealer returns a reservation number that ShambaLink checks before it shows the receipt. A repeat returns the same reservation.

Judges can use it with no key, through a rate limited router the site pays for, or bring their own key, which goes only to their provider.

What makes it open agentic web, not a chatbot on a page. Four independent origins, composed in the visitor's browser at the moment of asking, with consent on screen, a closed peer policy, a bridge that shares public reads with any site and the reservation only with ShambaLink, and a public read other sites can call to learn which dealers and products ShambaLink covers.

**Community contribution.** DealerKit, Apache 2.0, turns a dealer's price list into a conforming agentic shop with an assistant, a bridge, a reservation window and the right headers, plus `shambalink-quote/v1`, an open, verifiable quote format.

**Quality.** 108 automated tests across unit, property, contract, runtime integration, security, privacy, the router, and real browser tests of every flow, WCAG 2.2 AA checks with axe on every page and dialog, a phone layout, Kiswahili, and the organizers' draft Stage One check.

The three dealers are sample shops with sample prices, labelled on every page.

## Screenshots to attach

- `screenshots/desktop-quotes.png`, the comparison table after a quote round.
- `screenshots/desktop-consent.png`, a consent card for a dealer.
- `screenshots/mobile-home.png`, the page on a phone.
- `screenshots/dealer-window.png`, the dealer's own reservation window.
