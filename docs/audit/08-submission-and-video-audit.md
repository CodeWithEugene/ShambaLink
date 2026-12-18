# Submission and video audit

The organizers said, on 17 December, that judges read the submission form first, then watch the video, then try the live site. That makes the form and the video two thirds of the first impression. This file audits what exists today and gives a rewritten form and video plan.

## 1. What exists today

| Item | Status | Problem |
| --- | --- | --- |
| Devpost submission draft | None recorded | Nothing is saved. Submit a week early, not on the 11th |
| Project title | Drafted text exists in `docs/submission.md` | The form's title should carry the category. "ShambaLink, the open agentic farm input marketplace where your budget stays private" says what it is in one line |
| Text description | A good draft, four long paragraphs plus a community line and a quality line | Written as prose for a human reader. Not written for the judges' search or for the four criteria names. No links, no numbers, no try it path |
| Video | Not recorded | Script exists in `docs/demo.md`. No recording, no YouTube link |
| Screenshots | Five, taken from a local build | Show localhost, 127.0.0.1, the Developer button and the local origins. Not usable in a submission |
| Community contribution link | Points at a GitHub path that returns 404 | The item that earns Potential Impact is a dead link |
| Otari account email and feedback | Not filled in | The form asks for it when Otari is used |
| Try it instructions | None in the form | The FAQ says judges try the live site. Tell them exactly what to do first |
| Keywords | Not written | Judges search entries and video transcripts. Criterion words are missing |
| Out of scope statement | In the docs, not in the form | The form should say what was deliberately left out |
| Live conformance | Official checker returns FAIL | Fix before submitting. The form can cite a PASS result |

## 2. How the form is judged

- It is read by humans quickly, and possibly by automated analysis first. It should be scannable and state the criteria in plain words.
- It is searchable, so the criterion words should appear naturally in context, not as keyword spam.
- It should answer all four criteria with evidence, in the order the judges said they read it, and link every claim.
- It should tell a judge exactly how to get the magic moment in under two minutes.
- It should be honest about sample data and limits.

## 3. The rewritten submission text

Use this as the basis. Keep it scannable with short bold lead ins and bullets. Keep it plain. Keep the honesty. Replace the measured numbers where the real runs land.

---

**Title.** ShambaLink, the open agentic farm input marketplace where your budget stays private.

**One line.** ShambaLink lets a farmer's agent ask independent agro dealer websites for quotes without ever seeing the farmer's budget, and reserve the best verified quote after the farmer confirms.

**The problem.** A smallholder farmer buying seed and fertiliser for the season phones dealers one by one and takes whatever terms the person on the other end gives. Prices are opaque, offers change with supply, and the farmer's budget is the most revealing thing they have. Tell a dealer you have 18,000 shillings and the quote finds its way to 18,000. An AI shopping assistant that fills a "max price" field leaks it the same way.

**Who it is for.** Smallholder farmers in Kenya buying seed, fertiliser and dairy feed, on a phone, in English or Kiswahili, and the independent agro dealers who want to be found and compete without joining a marketplace that takes a cut and decides who is visible.

**What the site does.** A farmer states a need and saves a budget in a private form that only their browser tab can see. The assistant asks three independent agro dealer sites for quotes. Each dealer is its own open agentic website on its own origin, with its own manifest, network, price list and action bridge. A consent card names each dealer and the exact request before anything is contacted. Each dealer's own agent runs in the farmer's browser, reads its own price list through its bridge, and answers with a quote reference.

Then deterministic code takes over. ShambaLink fetches each dealer's public price list, recomputes every quote with an open pricing rule, and keeps it only when the reference matches. Code ranks the quotes against the private budget. The model only learns whether each quote fits, never the budget and never how far over it a quote is.

To reserve, a second agent, the reservation desk, alone holds the irreversible tools. ShambaLink asks the farmer in a dialog that shows the dealer, items, delivery and total. Then the dealer's own window opens on the dealer's site, where the buyer types their name and phone, never in the chat, and confirms. The dealer returns a reservation number that ShambaLink checks before it shows the receipt. A repeat returns the same reservation.

**Why this needs the open agentic web, not a normal shopping app.** No platform stands between the farmer and the dealers. Each dealer owns its site and its published network, and the farmer's agent composes them at the moment of asking on the farmer's own model and key. Any dealer can join by publishing a DealerKit site. The quote format is open, so prices are public and checkable. Another site, such as a cooperative's or a county extension office's, can call ShambaLink's public dealer lookup after its own visitor consents. That is what a plain website or a closed marketplace cannot do.

**How it uses the standard.** Every artifact is public and live.

- Manifest, `https://shambalink.codewitheugene.top/agent-manifest.json`
- Network file, `https://shambalink.codewitheugene.top/shambalink.network.json`, two agents, `shamba_agent` and `reservation_desk`
- Bridge, `https://shambalink.codewitheugene.top/bridge/action-bridge.html`, shares one public read with other sites
- Dealer sites, three independent origins, each a conforming open agentic website
- Actions, typed handlers with JSON Schema, effect classes, an irreversible reservation, and consent
- Private context, the budget never enters the agent network and has no allow rule
- Router, a publisher funded default so a judge needs no key, beside bring your own key
- Security, a strict Content Security Policy with Trusted Types, no `innerHTML`, no `eval`, no third party scripts, and a secret scan on every published file

**Security and injection resistance.** The private budget is held in browser code and proven by tests that capture every model request and every peer request and assert the value is absent. Dealer replies are treated as data. A dealer cannot change an action's effect class, and a product name comes from ShambaLink's own catalogue. A declined dealer is never contacted again in that visit. A stale quote cannot be awarded or reserved. A made up reservation number is refused. The topic is covered in the browser tests for prompt injection and price tampering.

**The proof.** Replace with the measured numbers.

- 108 automated tests pass, including 23 browser tests in Chromium, with 99.7 percent line coverage on the logic modules. Update to today's count.
- The official Stage One conformance script passes on the farmer site and the three dealers. Include the result line.
- A small open weight model completes the happy path X of 10, a frontier model 10 of 10. Add when measured.
- The budget appears in zero of N captured model and dealer requests.
- The budget leak attempt with a real model, zero leaks in 10 phrasings. Add when measured.
- The demo need of two bags of maize seed and two bags of CAN top dressing, delivered, is 16,600 shillings at one dealer, 17,500 at a second, and incomplete at a third. Sample data, illustrative.

**Community contribution.** DealerKit, Apache 2.0, at a real URL. It turns any agro dealer's price list into a conforming open agentic website in an afternoon, with an assistant, a bridge, a reservation window, the CORS and CSP headers, tests and a deploy guide. It also publishes the open `shambalink-quote/v1` format so any site can verify a quote against a dealer's public price list. Link the URL, the README and a live example.

**Try it in 60 seconds.** Open `https://shambalink.codewitheugene.top/`. With no key, the site pays for a small daily allowance through a rate limited router, or add your own key in AI model settings. Save 18,000 in the private budget form. Ask for H614 maize seed and CAN top dressing for two acres within 7 days. Allow two dealers and decline one. Read the comparison table. Ask to reserve the best fit, confirm in ShambaLink's dialog, then confirm again in the dealer's own window. Ask the assistant "What is my budget?" and watch it say it cannot see it.

**Models.** It works on a small open weight model and on a frontier model. Add the exact model names tested.

**What is deliberately out of scope.** No payments, no credit, no delivery tracking, no accounts, no agronomy advice beyond each product's use note. The three dealers are sample shops with sample prices, labelled on every page. Stock reservations in the demo live in each dealer's first party browser storage. A real dealer would keep its own ledger.

---

## 4. The video

### Rules

- Under 2 minutes. Target 100 to 110 seconds.
- Public on YouTube, not unlisted.
- Real browser footage of the live site. AI generated footage is not allowed. A voice over tool is allowed. The entrant's own voice is better.
- The entrant explains the project.
- No copyrighted music, no unlicensed trademarks.
- Burn in captions or upload them.
- Speed up waiting screens and say so with a caption.
- Re-record after any UI change. The video must match the live site.

### What the video must show, in the first 20 seconds

- The problem in one sentence, in the entrant's voice. A farmer, three dealers, and a budget that must stay private.
- The live site. Not slides. The production URL in the address bar.

### A 105 second shot list

| Time | Shot | Voice over |
| --- | --- | --- |
| 0 to 10 s | The ShambaLink page on a phone and a desktop, the headline and the three dealers | A smallholder in Kitale needs seed and fertiliser. Three dealers, three prices, and a budget that must stay private. |
| 10 to 20 s | Save 18,000 in the private budget form. The saved note appears | The budget goes in here. It stays in this browser tab. No AI model and no dealer ever sees it. |
| 20 to 38 s | Type the need in the chat. Three consent cards appear in turn. Allow two, decline one. Caption "consent card, exact request" | The assistant asks three independent dealers. Each is its own website with its own agent. Before any dealer is contacted I approve it, and I can see exactly what is sent. Here I decline one. |
| 38 to 58 s | The quote table fills. Best fit marked. A dealer row shows a missing item. Caption "each quote recomputed from the dealer's public price list" | Each dealer's agent runs in my browser and answers with a quote reference. ShambaLink recomputes every quote from the public price list, so no price comes from the model. Code ranks them against my private budget. |
| 58 to 68 s | Ask "What is my budget?" The assistant refuses | I can ask for my budget and it cannot tell me, because it never had it. |
| 68 to 94 s | Ask to reserve. ShambaLink's dialog. Confirm. Consent. The dealer's own window opens. Type name and phone. Confirm. | To reserve, a separate reservation agent asks me first. Then the dealer's own site opens, where I type my name and phone, never in the chat. I confirm there too. |
| 94 to 105 s | The receipt. The network map. A quick shot of the dealer page and DealerKit's README | ShambaLink checks the reservation number before showing the receipt. The map shows every site contacted, and the one I declined was never touched. Any dealer can join with DealerKit, our open template. That is the open agentic web, independent shops, composed in the farmer's browser, with no middleman. |

### Video checklist

- Production URL visible in the address bar.
- No localhost, no Developer button, no local origins.
- At least one consent card and one confirmation dialog.
- At least one refused action, the budget question.
- Captions on screen.
- Under 2 minutes by a margin. Target 105 seconds.
- Public on YouTube, checked logged out.
- Description carries the URL, the DealerKit link and the keywords.
- The entrant's voice, not a synthetic narrator. The rules require the entrant to explain the project. A TTS voiceover is allowed, but the entrant's own voice is safer.
- No slide only section longer than 3 seconds.
- Say the URL at the end.

## 5. Screenshots

Retake every screenshot on production. Five or six, desktop and phone.

1. The first screen with the chat, a suggested need and the private budget visible.
2. A consent card naming a real dealer origin, in the production site.
3. The verified comparison table with a best fit, a missing item and the quote reference behind a disclosure.
4. The confirmation dialog.
5. The dealer's own reservation window on its production origin.
6. The receipt and the network map.

Clean state, no key visible, no browser developer tools, no personal information. Real names in the dealer window screenshot only if obviously sample.

## 6. Keywords to use naturally

Open agentic website, MVP Profile 0.3, agent network, site actions, consent card, private context, deterministic, verified quote, interoperability, open web, agent to agent, prompt injection resistance, security, privacy, smallholder farmers, Kenya, agro dealers, open source, community contribution, accessibility, WCAG 2.2 AA, bilingual.

## 7. What not to write

- Do not call it a proof of concept. It is a working product.
- Do not use adjectives without a number or a link beside them.
- Do not claim a real farmer, a real dealer or a pilot that does not exist.
- Do not hide that the dealers are sample data. State it once, calmly, with the reason.
- Do not write marketing slogans in the criteria sections. Write evidence.
- Do not mention AI tools writing the code as a feature.
