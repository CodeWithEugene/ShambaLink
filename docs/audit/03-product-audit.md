# Product audit

This is the critique of what ShambaLink is and what a judge experiences. It looks at the problem statement, the audience, the flow, the UI, the UX, the copy, the accessibility, the design and the demo path. It is written to be uncomfortable where the product is weak.

## 1. The problem and the audience

### What works

- The problem is concrete, local and easy to picture. A smallholder in Trans Nzoia buying seed and fertiliser, three dealers, opaque prices, and a budget that must stay private.
- The insight is sharp. A budget revealed becomes the price you pay. A naive agent that fills a max price field leaks it. The fix is to keep the budget in the browser and in code, not in the prompt.
- It is a direct hit on the challenge mission. The hosts said every small business should be discoverable and compete through open agents, and they named the small shop and the independent retailer. Agriculture is absent from 179 listed sites.
- The audience is named and real. Farmer on a phone in English or Kiswahili. Independent agro dealer who does not want to join a marketplace that takes a cut. Another agentic site such as a cooperative or an extension office that wants a public dealer lookup.
- The product refuses to do things. No payments, no credit, no delivery tracking, no agronomy advice beyond product notes. This is good and should be said in the submission, because scope discipline reads as maturity.

### What is weak

- The problem statement has no sourced numbers. How many smallholder farmers, how many agro dealers, what the typical price spread is, how much a season's inputs cost. The submission text and docs assert a problem without a single citation. Judges with a research background will notice. One or two credible public numbers, clearly sourced, would change this.
- The budget leak is asserted and tested, but not measured in public. The research cites another entrant's claim that a model asked to fill a max price field leaks it nine times out of nine. We have not run and published our own measurement. Running it and putting a number in the submission would turn a claim into evidence.
- The "why an agent rather than a plain price comparison site" argument is not on the page. The plain site could show a form and a table. The agentic part is the natural language request, the use notes that turn "two acres" into quantities, the independent origins composed on the farmer's own key, the consent per origin, and the other sites that can call our public read. The submission must say that plainly, in one paragraph, with the before and after.
- The dealers are synthetic and say so loudly. That is honest and the organizers explicitly allow it. It still lowers perceived impact. One real dealer, one real price list, one real cooperative sentence would be worth more than any copy edit.

## 2. The flow as built

The intended flow.

1. Open the page. Read the hero and four steps.
2. Set the need in the form (eight quantity inputs and a date) or tell the assistant.
3. Save a private budget in a separate form. It stays in sessionStorage for the tab.
4. Ask the dealers for quotes, through the chat or a button that pre-fills the chat input.
5. Approve each dealer on a consent card that names the dealer, the origin, an estimated token count and the exact request.
6. Each dealer's agent runs in the farmer's browser, reads its price list through the bridge, returns a quote reference.
7. Page code fetches the public price book, recomputes the quote with the shared rule, and keeps it only if the reference matches.
8. The comparator ranks the quotes against the private budget and marks the best fit.
9. Reserve the best fit. The reservation desk agent calls an irreversible action. A dialog shows dealer, items, delivery, total, and a note that the budget fits and stays private. Confirm or cancel.
10. The dealer's own window opens on the dealer's origin. The buyer types name, phone, town and confirms.
11. The dealer returns a derived reservation id. ShambaLink recomputes it and shows the receipt.
12. The network map shows who was contacted, who was declined and who was reserved.

This is a genuinely good loop. It is short, it has a clear dramatic moment, and every step has a visible state. The problem is that the page does not present it as a loop. It presents five panels that happen to be in order.

## 3. Page anatomy and the first screen

The current DOM order is the story.

1. Header with brand, tagline and language switch.
2. A yellow banner that begins "Challenge demonstration. The three dealers are sample shops...". This is the first substantive text a judge reads.
3. Hero heading and lead, then four numbered steps, then a "Start with the assistant" anchor.
4. Two columns, the need form with eight quantity inputs, then the private budget form.
5. The quotes panel with an empty table and two buttons.
6. A hidden receipt panel.
7. The assistant section, with the runtime chat, agents panel and settings.
8. The network map and the connected networks JSON.
9. Footer.

On a phone at 390 by 844, the first screen shows the header, the banner, the hero, and steps one to three. The assistant is roughly five screens down. The screenshots in `docs/screenshots/mobile-home.png` show exactly this.

### Why this matters

- The organizers said judges read the form, then watch the video, then try the live site. The live site is tried with intent, but a judge is still a visitor with a short attention span. The most interesting thing must be visible before the first scroll.
- The official checker finds the chat because the reference layout is in the DOM and it scans the page. A human does not scan the DOM. A human sees a form.
- The yellow disclaimer is the wrong first impression. It tells a judge "this is a demo" before it tells them what the product does. Honesty can stay, near the bottom and in the dealer pages, without leading with it.

### What to change

- Put the assistant first, or at least a chat box and a suggested need above the fold, with the forms collapsed below or beside it. Keep the need and budget forms, because they are the privacy story, but let the conversation lead.
- Replace the yellow banner with one calm line in the footer and a small "Sample dealer data" tag near the quotes. Keep the honest label.
- Add three or four suggested prompts as chips above the chat input. The manifest already has five good `sample_queries`, including a Kiswahili one and one that should be declined, but the page never shows them. This is the cheapest design win available.
- Add a "Try it in 60 seconds" strip that names the exact path. Save 18,000 in the private budget. Ask for H614 maize seed and CAN for two acres. Allow two dealers and decline one. Read the table. Reserve. Watch the dealer window open. Ask the assistant what your budget is.
- Add a labelled persona switch. The FAQ encourages it. Right now the two roles are the farmer page and the dealer's own window, which opens only after a reservation. A visible "See the dealer's side" link, or a split panel that opens a dealer page in place, would let a judge see both sides without leaving the flow. A labelled tab "Farmer view / Dealer view" is the most literal reading of the advice.

## 4. The screenshots and the UI critique

The five screenshots in `docs/screenshots/` were captured from a local build. They are not submission ready.

What they show that must be fixed.

- The consent card says `localhost:8082` and the dealer window says `The ShambaLink assistant on 127.0.0.1:8080 asked...`. A submission screenshot with localhost looks unfinished and tells a judge the product was never tried on the real site. Retake every screenshot on the production origins.
- The chat header shows a green badge "real LLM (alibaba/qwen3.8-flash)" and a "Developer" button. The badge is good evidence the model is real. The Developer button and the "5 website actions connected" disclosure look like internals. The "AGENTS WORKING FOR YOU" side panel with generic robot icons looks like a template. It is the reference runtime's chrome, not our design. The organizers said many entries share the same UI and invited entrants to blend it into their own design. A little CSS and a config change would make it look like ShambaLink's own.
- The consent card shows "est. ~186 tokens" on the origin line. A farmer does not know what a token is. The card should say the dealer's name and origin, the purpose in one line, and the request. The token estimate is for developers.
- The quote table shows the quote reference `q-a28ba17fa600` under the dealer name in the main cell. A farmer does not need it there. Put it behind a "checked" disclosure or a tooltip.
- The desktop quote screenshot is scrolled so the top of the page is cut off. Submission screenshots should be framed, not scrolled mid page.
- The dealer window screenshot has a field focused with an orange ring, which is fine, but the page header is cut off at the top. Reframe.

What is good.

- The palette is warm and consistent, forest green and cream, not the default blue of the template.
- The type is large and readable on mobile. Contrast was checked with axe at WCAG 2.2 AA.
- The hero heading is direct and memorable, "Compare real dealer prices. Never show your budget."
- The four step strip explains the model without jargon.
- The comparison table marks the best fit with a star and colour plus text, not colour alone.
- The receipt card is clear, shows the reservation number, the items, the total, the delivery window, the quote reference and a link to the dealer.
- The network map is a real idea. It shows each dealer origin and its state, not asked, declined, quoted, reserved.

## 5. UX issues, ranked

| Severity | Issue | Why it matters | Fix |
| --- | --- | --- | --- |
| High | The chat is several screens down on mobile | The main agentic surface is invisible on first load | Move the assistant above the forms or add a prominent in place chat entry |
| High | No suggested prompts in the UI | A judge does not know what to type, and the five `sample_queries` are unused | Render clickable chips from `sample_queries` |
| High | The live router is broken | The first message returns the allowance message | Fix the router, see the technical audit |
| High | The first line is "Challenge demonstration" | It frames the product as a demo before showing its value | Move the honesty to a quiet line and a tag |
| High | No persona switch | The FAQ explicitly encourages one | Add a labelled farmer and dealer view switch |
| Medium | No demo walkthrough | The FAQ says a demo mode that walks a judge through helps | Add a 60 second strip with the exact path |
| Medium | Consent card jargon | Token estimates and host names without a plain purpose | Add a plain purpose sentence and move the token estimate behind a details line |
| Medium | The need form is eight number inputs | Looks like work, especially on a phone | Use a compact basket builder, default quantities from the use note, or collapse it |
| Medium | Quote reference in the main table | Jargon in the most important table | Move it to a details disclosure |
| Medium | "Reserve the best fit" only pre-fills the chat | A judge may not realise they must press send | Make the button either send, or clearly say it will put the request in the chat |
| Medium | The dealer window is a popup | Popup blockers and mobile browsers can block it | Show a visible "Open the dealer window" link fallback with the same URL |
| Medium | State is session only | A judge who reloads loses the budget and quotes | Say so clearly, and optionally keep the need in sessionStorage already does, add a hint |
| Low | The "Developer" button and action count | Internal looking chrome | Hide with config or CSS |
| Low | The dealer name links to the dealer page in the quote table | Good, but a judge may miss it | Add a "Visit dealer" link under each dealer in the network map |
| Low | The network map is below the fold | It is the clearest proof of open composition | Move it next to the chat or above the fold |
| Low | The "Clear everything in this tab" button sits next to Save | Accidental click risk | Add a confirm or move it |
| Low | "Sample shops with sample prices" appears on every dealer page | Fine and honest | Keep, but style it as a footnote not a headline |

## 6. The copy

Strengths.

- Plain language. Short sentences. The budget privacy promise is repeated in the header, the budget panel, the footer and the dialog, consistently.
- The language toggle is visible and remembered for the session.
- The English and Kiswahili strings are complete for the page's own text.

Weaknesses.

- The product name and the tagline do not say "marketplace". A first time visitor learns what it is from the hero lead. That is acceptable, but the submission title should carry the category.
- The word "assistant" is used for the agent, which is friendly. The word "agent network" is used in the network panel, which is technical. A judge who reads the spec will like it, a farmer will not. Fine to keep in a details section.
- The hero says "Your browser compares them with a budget only you can see". "Browser" is doing privacy work. It is accurate and it is a little technical. A farmer understands "only you".
- The page never says "verified" in the table header, only in the caption. "Delivered totals checked against each dealer's published price list" is good. Add a small verified tick per row.
- The copy is very long on mobile. Trim the hero lead and the panel notes by a third.
- The submission text in `docs/submission.md` is good but it is written in long paragraphs. Rewrite for scanning, with bold lead ins and bullets.

## 7. Accessibility and inclusion

What exists.

- axe WCAG 2.2 AA checks on every page, dialog, window and state in the browser tests.
- Keyboard only test for the forms.
- Phone layout test at 390 by 844 with no sideways scroll.
- Hover contrast test on every button.
- Reduced motion is honoured.
- Real table with caption and headers.
- Labels on every input, accessible names on buttons.
- `aria-live` status lines for quotes, budget and need.
- Language attribute updated on the language switch.

Gaps.

- A manual screen reader pass is still pending. Task T041 notes it. Do it once on VoiceOver with Safari and record what happened.
- The runtime chat controls belong to the reference runtime. Check that the consent card and confirmation dialog trap focus and are announced. The tests check axe, not the screen reader.
- The 200 percent zoom case is asserted in the spec, not tested. Check it once.
- The dealer window fields and errors are in English only. Kiswahili covers the farmer page. That is acceptable but note it.
- The best fit uses a pale yellow row plus a star plus text. Good.

## 8. The judge experience, step by step

A judge opens the submission form, reads a paragraph, then the video, then the URL.

- In the first five seconds the page should say what it is and what to do. Today it says "Compare real dealer prices. Never show your budget." That is a good line, followed by a four step strip that is also good, then a lot of form.
- In the first minute the judge should see the agent do something a plain site cannot. Today they must scroll to the assistant, then type a need, then save a budget in a different panel, then wait through three consent cards.
- In the second minute the judge should see a consent card, a verified quote table, a confirmation dialog, a dealer window and a receipt. That works if the router is fixed.
- After the flow the judge should see why this is open and not a central marketplace. That is the network map and the connected networks JSON at the bottom. Good, but late.
- The judge may ask "what if I decline a dealer?" and "what if I ask for my budget?" Both are covered, and the demo script shows them.

The product would be much stronger if the page opened with a single "Start the demo" button that runs the 60 second path, pre-fills the need and the budget, and walks the visitor through each step with a caption. The organizers explicitly said a demo mode that walks judges through a scenario helps.

## 9. Product gaps that a judge may name

- No real dealer, no real cooperative, no pilot. All sample data.
- No MCP endpoint. Optional, not required, and the FAQ says site actions are enough. Not a gap in Stage One. A judge who likes MCP may notice. A read only MCP descriptor for the public dealer lookup is a small addition if time allows.
- No payments. Deliberate and stated.
- No accounts, no persistence across tabs. Deliberate and stated.
- Stock is per browser localStorage. A real dealer would keep a ledger on a server. Stated in docs and should be stated in the submission's limits section.
- The quote is verified against the dealer's public price book, but a dealer can change the price book between quote and reservation. The version check catches that. Good.
- A malicious dealer could serve a different price book to the farmer than it shows its own visitors. That is a property of the open web. The verification still binds the quote to the published book. Worth saying in the security section.
- The consent card shows the first 140 characters of a request. Our requests fit. Fine.
- The site has no offline story beyond "page stays readable". Fine.

## 10. The one line summary of the product audit

The product is real, useful and correct. Its problem is presentation. It hides its best ideas below the fold, behind a disclaimer and inside the reference runtime's chrome, and it does not yet have the human evidence a first place entry needs. All of that is fixable in the days that remain without touching the core architecture.
