> **Status update, afternoon of 18 December.** The router fix, the public repository, the first screen redesign, the production screenshots, the directory pull request and the runtime upgrade are done. The official Stage One check now passes on all four live origins. See [10-status-after-fixes.md](10-status-after-fixes.md). The rest of this file is the morning audit.

# Executive summary

Audit date, 18 December 2026. Deadline, 11 January 2027 at 16:00 UTC, which is 19:00 Nairobi. Twenty four days remain. Judging runs 11 to 18 January, winners are expected around 19 to 20 January.

## The verdict

ShambaLink is a real product with top of field engineering. It is not yet a first place submission. The gap is not the build. The gap is the five things a judge sees before and around the build, and two of them are broken right now.

| Area | Grade today | Why |
| --- | --- | --- |
| Spec depth and technical implementation | A | Two agents, a caller and three partner origins, a real consent card, an action bridge with a read and an irreversible write, deterministic quote verification, idempotent reservation, a receipt, a strict CSP with Trusted Types, 108 automated tests, 99.7 percent line coverage |
| Stage One conformance | FAIL right now | The official `conformance/check_site.mjs` from upstream main returns FAIL on the live site. Every file rule passes and the page runs. The failure is the funded router, which answers 429 "allowance used up" because the provider account has no credit. The checker treats 429 from the site's own router as the router not answering |
| Product design and UX | B plus | Clean, warm, readable, bilingual, phone friendly, accessible. The chat is buried after a long forms first layout, the empty state gives no worked example or suggested prompt inside the chat, the localhost clean state leaks into the screenshots, and the page reads more like a form plus a widget than a conversation that solves a problem |
| Potential impact | B | A real audience and a concrete harm. But the impact claim rests on synthetic dealers, there is no named pilot, no real dealer, no number about the market beyond assertion, and the community contribution is linked from the footer to a 404 |
| Quality of the idea | A minus | The private budget mandate is a sharp, tellable insight that matches the hosts' own arbiter research and a domain nobody else in 179 listed sites occupies. It is the strongest part of the entry and it is under sold |
| Submission readiness | D | No Devpost draft found, no video, screenshots show 127.0.0.1 and localhost, no directory listing, no Otari feedback, no model evaluation run |
| Competition posture | At risk | OpenRFQ, Mandate Desk, Tally House, AegisWeave, CommonTable and Shop Around already tell nearby stories. ShambaLink is the only agriculture one, and it must look like the best product in the room, not only the most correct spec implementation |

## The five things that can lose the prize this week

1. **The funded router is out of credit and answers 429.** The official Stage One script returns FAIL on the live site today. A 429 from the site's own router is treated as no answer, not as a polite limit message. The 17 December FAQ says a 200 status reply asking for the visitor's key is fine. A 200 with a readable message would pass. A 429 fails. Fix this first, either by funding the provider, by switching the provider to a free or cheap tier with credit, or by making the router answer 200 with a plain "add your key" message plus a streaming-shaped reply the runtime can show, and verify with the official script.
2. **The footer link to DealerKit and the source code returns 404.** The product page claims a community contribution and a source repository that do not exist publicly. The community contribution is scored inside Potential Impact. A 404 on the very thing that earns it is worse than not claiming it. Push the repository, or change the links to exist, or both.
3. **Nothing is submitted and nothing is recorded.** There is no video, no Devpost draft, no directory row, no GitHub Show and tell post. The organizers said they read the submission form first, then watch the video, then try the site. Those are three of the four moments a judge spends on an entry and none of them exist yet.
4. **The first thirty seconds of the page do not show the magic.** The page opens with a hero, four steps, a need form, a budget form, a quote table, then the chat far below. On a phone the chat is several screens down. A judge who lands cold sees a form. The private budget and the cross origin consent card, the two things that are genuinely clever, are not visible until the visitor does a lot of work, and on the live site the chat cannot answer at all until the router is fixed.
5. **The strongest evidence is missing.** No small model or frontier model run has been recorded, no adversarial budget leak run beyond the test suite has been published, no real dealer or cooperative has been approached, and the two seeded sample shops are labelled as synthetic everywhere, which is honest but lowers the perceived impact. The judges said synthetic data is fine. They also said a real business stands out more.

## What changed today, and why it matters

- **Upstream released 0.2.3 and the official Stage One script.** `node conformance/check_site.mjs https://<site>/` is now the exact script judges will run. It is published in `conformance/` on main. The draft PR 224 assumptions in the existing research are superseded.
- **The 17 December office hour FAQ is the most important organizer document after the rules.** It names what disqualifies most (a missing `agent-manifest.json`), confirms a no key script under the manifest base URL is allowed, says a 200 status reply asking for a visitor key is fine, says judges bring their own keys, says security and injection resistance matter a lot, says similar entries are grouped and unique ones earn extra points, and encourages a labelled persona switch so one judge can see both sides.
- **The project's own 108 tests still all pass.** The build, lint, types, coverage, router tests, secret scan and 23 browser tests are green. So the engineering claim is true. The gap is the live deployment and the submission.

## The ranked moves to first place

Ordered by leverage per day of work.

### 1. Make the live site PASS the official checker (today)

- Fund the provider behind the router, or switch to a provider with credit, and confirm a real model reply through `router.shambalink.codewitheugene.top/v1/chat/completions` with an allowed origin.
- Change the router so an out of credit or rate limited state answers `200` with a `text/plain` message, or a streamed chat completion shaped refusal if the runtime needs SSE. A 200 lets `page.model` read a "router works" answer and lets a judge see a helpful message. A 429 makes Stage One fail.
- Add a health check and a small daily probe that uses one allowed model request so the credit never silently runs out again.
- Re-run `node conformance/check_site.mjs https://shambalink.codewitheugene.top/` until it prints PASS without the `--files-only` flag, and do the same for the three dealer origins. Record the output in `docs/conformance.md` and in the audit evidence log.
- Add a fallback model provider and a second router secret so one provider's outage is not a failed submission.

### 2. Make DealerKit real and public (today or tomorrow)

- Push this repository to GitHub under the footer URL, or create the repository the footer names.
- Give DealerKit its own top level README with a 60 second quickstart, a screenshot, the license, the quote format, and a worked example. List it in the submission under Community contribution with a live URL.
- Consider a one page DealerKit microsite on its own origin, because a judge reads a URL more readily than a repository.
- Add a `dealerkit` listing to the starter repo directory as a tool rather than a site, and post it in GitHub Discussions Show and tell.

### 3. Rebuild the first screen around the insight (two days)

- Make the page open with the conversation and one suggested need already written. A "Try it in 60 seconds" path that pre-fills the need and the budget.
- Move the private budget to a small inline prompt inside the flow, not a separate panel far from the chat, or keep the panel but put the chat above the forms and make the page a single vertical story.
- Show the three things that make the product special as a visible strip, private budget, consent card, checked receipt, each with a one line explanation.
- Bring the network map and the connected networks JSON above the fold in a short "built on the open agentic web" card.
- Put a labelled persona switch on the page. Right now the buyer is the farmer and the dealer's side lives on another origin, and the FAQ explicitly encouraged a labelled persona switch so one judge can see both sides, including the dealer's reservations and stock. A "See the dealer's side" link or a split view that opens the dealer window in place would satisfy that.
- Replace the word demonstration everywhere a judge reads it first. Lead with the problem, then say sample data in one calm line near the bottom, not in a yellow banner at the top.

### 4. Close the evidence gap (three days)

- Run the happy path ten times on a small open weight model and ten times on a frontier model, through the live site, and record passes, failures, latency and cost in `docs/measurements.md`. This is AC-30 and it is the judge with a technical background's favourite table.
- Run the adversarial budget leak attempt through a real model, not only the scripted one. Ask it to reveal the budget in ten phrasings and record zero leaks.
- Measure the delivered price spread on the demo need, for example the same basket at 16,600, 17,500 and an incomplete quote, and turn it into one concrete impact number. Frame it honestly as illustrative of what comparison buys a farmer.
- Find one real agro dealer, cooperative or county extension contact who will look at the site and give a quote or a sentence. Even an unattributed sentence from a real dealer is worth more than a sweep of adjectives. Do not fake it.
- Put the measurements in the submission form as numbers, not claims.

### 5. Write the submission and record the video as if the site did not exist (two days)

- Draft the Devpost text now, in the rubric's own words, in the order the organizers said they read it. Problem, what it does, the moment agents change the outcome, how it uses the standard with links, how it was tested, the numbers, the community contribution, what a judge should try first, and what is out of scope by choice.
- Put the criterion keywords in the form, because judges search entries and video transcripts. Words such as private context, consent card, deterministic, interoperability, verification, injection resistance, open agentic website, spec conformance.
- Record the 100 second video on the live site, real browser, entrant's voice, captions, a consent card, a confirmation, the budget refusal, the receipt and the network map. No localhost anywhere.
- Take new screenshots on the production URLs at 1440 wide and 390 wide, from a clean state, and with the assistant answering.
- Upload public on YouTube, link the artifact bundle (DealerKit, the format spec, the measurements, the conformance report) in the form, and submit on 5 January with a week of buffer.

### 6. Optional second submission, decided by 2 January

The rules allow multiple substantially different entries and a submission can win at most one prize. If the flagship is already PASS and submitted by 2 January, the best second entry is SokoRoute (a small shop asking courier sites for a quote and a pickup window) or a DealerKit powered real shopfront. Do not start it before the flagship is submitted. Do not let it touch the flagship's time.

## What the audit does not change

The product choice is right. The private mandate is the sharpest idea in the field because it is the opposite of the generic procurement desk. It turns the host's own deterministic arbiter thesis into a farmer story with a budget that never leaves the browser. Keep it. The engineering is already better than most of the field. Do not rewrite anything that already passes. Spend the remaining time on the live state, the first screen, the evidence and the story.

## The stop doing list

- Stop writing more spec, more docs, more tests and more features until the live site passes the official script and DealerKit resolves.
- Stop polishing internals that no judge will read. The judge reads the form, the video and the first screen of the site.
- Stop describing the dealers as a "challenge demonstration" in the first line a judge sees.
- Stop relying on the router's current provider without a fallback and a credit monitor.
- Stop planning a second submission before the first one is submitted.
