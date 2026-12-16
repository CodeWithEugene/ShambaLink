# Winning strategy

This is the working backwards plan. Start from the prizes, derive what a winner must prove, derive what we must build, and check it against what the field is doing.

## Working backwards from the prizes

There are three main prizes and one employee prize, open only to employees. We are aiming at the three main prizes. A submission can win at most one prize. Multiple substantially different submissions are allowed.

To win, an entry must pass Stage One and then land in the top three of the Stage Two ranking.

| Rank | What it likely takes | What it must not have |
| --- | --- | --- |
| First | A near perfect score on all four criteria, a real product, live interop, a distinct idea, a clean video and a submission text that writes its own case | Any Stage One risk, a broken site, a generic idea, a missing video, a key only experience |
| Second | Three strong criteria and one good, or four good with a standout | A weak design or an unverifiable impact claim |
| Third | A solid, complete, useful entry that is visibly better than the long tail | Any obvious gap a judge can name in one sentence |

Scores are equal weight, so a single weak criterion drags harder than one excellent criterion lifts. The first tie break is Technological Implementation, then Design, then Potential Impact, then Quality of the Idea. That matters at the margin, so when two options are otherwise equal, invest in technology depth first, then design.

## The strategic thesis

Be the entry that looks like a real company built it for a real person, on an open standard, with safety in the code and the consent card on screen.

Most of the field is developer tooling. Most demo videos are dashboards. Most sites require a key before anything works. Most entries claim interoperability and never show a peer call. Each of those is a gap we can close with engineering, not luck.

Six edges.

1. Real audience and real product. Choose a domain the judges can understand in one sentence and a user they can picture, where the open agentic web changes the outcome. Do not build a tool for other entrants.
2. Spec native depth. Use private context, consent, action effects, the bridge, deterministic checks, BYOK and a publisher funded default. Use the spec the way the hosts wrote it, not the minimum.
3. Keyless judge mode. A small floodgated proxy lets a judge open the site and use it without a key. Test it, rate limit it, cap the spend, show the cap and keep BYOK beside it. The Q&A and forum confirm this is allowed with the rules in `08-starter-repo-and-toolchain.md`.
4. Show the interop. A visible network map, a consent card with origin and purpose, a result from a partner on another origin, a receipt. Two signals the organizers named, the JSON list of connected networks and the consent card.
5. Design for a phone and for small models. Mobile first, low bandwidth, plain language, suggested prompts, a 3B class model test. This is what AI Commons and Mozilla will notice.
6. Give something back. A reusable template and a public write up. Community contribution is scored under Potential Impact.

## What we build, the flagship

ShambaLink, the farmer to agro dealer agentic marketplace, as detailed in `10-gaps-and-ideas.md`. A farmer states a need and a private budget in a form. The farmer's agent asks three independent dealer sites, each on its own origin, for quotes that never see the budget. Code compares the offers against the mandate and awards. The farmer approves, the dealer reserves and confirms, and the page shows a receipt. It ships with DealerKit, a template any dealer can adopt, and a public small model evaluation.

If the team prefers a different flagship, the same strategy applies, only the domain changes. The scoring architecture below is the reusable part.

## The scoring architecture, criterion by criterion

### Technological implementation, target 9 of 10

The judge should see a conforming, working, deep use of the standard.

- A conforming manifest, a resolved network JSON and a clean `links.json`.
- At least two origins, a caller and partners, with `allowed_peers` and a peer policy.
- A real partner call with a consent card that names origin, purpose and request.
- A partner action via the bridge, a read in a frame and an irreversible write in the partner's own window.
- Private context with named fields and both directions, and a visible private to you note. No `true`, no `*`.
- Deterministic code for the binding part, a mandate, a comparator, a version check and an idempotency key.
- At least one irreversible action that asks before running, and a refusal test that proves nothing ran after a no.
- BYOK and a publisher funded default router for judge mode, on separate paths, with rate limits.
- MCP at least one direction, through a descriptor or an MCP tool the agent can call.
- Error states for a missing key, a refused key, a down peer, a 429, a 500, a stale manifest, a denied origin.
- Trusted Types, a strict CSP, no third party scripts, no `innerHTML` with model or peer text.
- Tests, the conformance check, the official validator once it lands, browser tests on desktop and mobile, a 3B model test and a frontier model test.
- A short technical write up in `docs/` and in the submission, with numbers.

### Design, target 9 of 10

The judge should feel they are using a product, not inspecting a demo.

- One clear entry point, no setup before value.
- A warm identity, a real name, a typeface and a colour system, not the stock runtime skin.
- Suggested questions that show what the agent can do, including one it should decline.
- A visible flow, the request, the consent, the quotes, the award, the receipt.
- Honest states, loading, empty, partial, error, offline, denied and limit reached.
- Phone layout at 390 by 844 that a real farmer could use.
- English and Kiswahili, with a language toggle and plain words.
- Keyboard access, focus order, screen reader labels, contrast at WCAG 2.2 AA.
- No console errors, no layout shift, under 2 seconds to interactive on a slow 3G profile.
- A judge page or a "try it in 60 seconds" block in the submission, not inside the product.

### Potential impact, target 9 of 10

The judge should believe this solves a real problem and that we gave something back.

- A named audience and a specific place. Smallholder farmers and independent agro dealers in Kenya, with realistic prices in KSh and a real crop calendar.
- A measured problem, the budget leak, the time saved, the price difference between dealers.
- A demonstration of the outcome, a completed quote comparison and a reservation.
- A reusable asset, DealerKit, a public starter template with a guide, license and tests.
- A clear adoption path, what a dealer needs to publish, how a farmer reaches it, what it costs, what the limits are.
- Honest disclosures, synthetic or seeded data where that is what we have, and what a real pilot would take.
- Evidence, small model success rate, cost per session, latency from Nairobi and from the US.

### Quality of the idea, target 9 of 10

The judge should think this is a fresh, non obvious use that shows we understand the space.

- The insight in one sentence, the budget is the most private thing a farmer has, and an LLM asked to fill a max price field will leak it. Move the mandate into code and private context, and let independent dealer sites quote without seeing it.
- A domain nobody else is covering, agriculture and smallholder input markets, connected directly to the challenge mission.
- A mechanism that comes from the hosts own research, the deterministic arbiter, applied to a new audience.
- A demonstration that the open part is essential, independent origins that did not need to integrate with each other, composed at the moment of asking, on the farmer's own key.
- Honest comparison with the alternative, a central marketplace app. Say why the open protocol is better for the dealer and for the farmer.

## The submission text template

Write it last, from the evidence. Six short sections, each one mapped to a criterion.

1. One line. ShambaLink is an open agentic marketplace where a farmer's agent asks independent agro dealer sites for quotes without ever revealing the farmer's budget, and reserves stock after the farmer approves.
2. The problem and the audience. Two paragraphs, one person, one number.
3. What agents make possible. What the plain site cannot do, the multi origin comparison, the private mandate, the cross site reservation. Include the before and after.
4. How it uses the standard. A bullet per artifact with links, manifest, network, runtime, actions, bridge, private context, router.
5. The proof. What we measured, the models tested, the conformance script result, the browser tests, the community tool.
6. Try it. The URL, the two minute path, the model recommendation, the keyless mode and its limit, and what to look for in the network map.

## The demo video, a 100 second script

| Time | Shot | Voiceover |
| --- | --- | --- |
| 0 to 8s | A farmer on a phone, the problem in text on screen | A smallholder in Kitale needs seed and fertiliser. Three dealers, three prices, and a budget that must stay private. |
| 8 to 20s | The ShambaLink page loads, the farmer types or picks a need and enters a budget in the form | This is ShambaLink. The farmer never types the budget into the chat. It goes into a private mandate. |
| 20 to 38s | The agent asks dealer A and dealer B, consent cards appear with origin and purpose, the judge clicks allow | The farmer's agent asks independent dealer sites, each on its own origin. Every contact is a consent card. |
| 38 to 52s | Quotes arrive, a comparison table fills, sources shown, the model explains, code picks the feasible best | The model explains. Code compares. The dealer never sees the ceiling. |
| 52 to 68s | The farmer clicks reserve, confirmation dialog shows the basket and total, the dealer window opens and confirms, the receipt appears | On approval, the dealer's own site confirms the reservation. A receipt closes the loop. |
| 68 to 82s | The network map with the two origins and the arrows, the JSON file with the connected networks | All of it is plain web, a manifest, a network, a runtime and a bridge. Another site can call us back. |
| 82 to 100s | The farmer's phone, then ShambaLink with ShambaLink URL and the open source template | Open, private, and built for the small businesses the agentic web usually leaves out. Try it at the URL. |

Rules for the video.

- Under 2 minutes, target 100 seconds.
- Real footage of the browser. TTS is allowed, the entrant's own voice is better.
- Captions burned in or uploaded.
- No third party trademarks, no copyrighted music.
- Show at least one consent card and one confirmation dialog.
- No slide only sections longer than 3 seconds.
- Say the URL at the end and put it in the description.
- Upload to YouTube as public, not unlisted.
- Re-record after any UI change. The video must match the site.

## The 26 day plan

Today is 16 December 2026. Deadline is 11 January 2027 at 16:00 UTC, 19:00 Nairobi.

| Window | Milestone | Exit test |
| --- | --- | --- |
| 16 to 18 December | Decide flagship. Write ADR. Write the first spec and test plan. Register and attend the 17 December office hour, ask the open questions | Decision recorded, spec reviewed |
| 19 to 23 December | Skeleton, farmer site with manifest and network, three dealer sites from one template, actions and bridge, local serve with CORS | `check_partner` passes between the origins, one action call works |
| 24 to 28 December | Core flow, private mandate, quotes, deterministic compare, consent cards, reservation write window, receipt | Happy path works end to end on two origins with one model |
| 29 December to 2 January | Judge mode proxy, BYOK, small model test, error states, keyless path, a11y pass, design polish | Works keyless and with a key on 3B and frontier models |
| 3 to 5 January | Hardening, security review, prompt injection tests, race tests, CSP, performance, mobile | No critical security finding, Lighthouse and a11y pass |
| 6 to 7 January | Conformance, run the skill scripts, the official validator if published, PR 224 draft, fix every FAIL | Conformance report clean |
| 7 to 8 January | Submission text, screenshots, DealerKit guide, listing PR, readings | All artifacts written |
| 9 January | Record and edit the video, re-record if the UI changed | Public YouTube link, under 2 minutes |
| 10 January | Submit on Devpost early. Freeze the submission. Submit a second entry only if it is fully ready | Confirmation email, submission text saved |
| 11 January | Only critical fixes before 16:00 UTC. After the deadline no changes to the submission | Site up, logs watched |

Buffer rules.

- Submit 24 hours early, on 10 January. The last day is for emergencies only.
- Freeze the code to bug fixes after 7 January.
- Keep a rollback deployment tag.
- Monitor the site every hour on the last day.

## The daily rhythm

- Keep the site live from the first day, even when it is rough. Cocnzant's team browses entries early and may feature an inspiring one.
- Maintain `docs/submission.md` and `docs/conformance.md` as living checklists.
- Test on a real phone and a slow connection every day after the first week.
- Write the submission text incrementally, in the last tab of `docs/submission.md`, not in one heroic session.
- Log every measurement in `docs/measurements.md`.

## The office hour questions for 17 December

Ask these in the chat or on the forum, in this order.

1. Will the official Stage One check be the script in pull request 224, or will it change materially, and when should we expect it.
2. Is a site funded default router with a rate limit counted positively under Technological Implementation and Design, or viewed as optional.
3. How is community contribution weighted between Potential Impact and the separate bullet in the office hour summary.
4. Does a submission that calls three partner sites we also built count as multi origin interoperability, if the partner sites are on separate origins and have their own manifests and networks.
5. Is a synthetic dataset clearly labelled acceptable if the flow is complete, and what evidence would raise the impact score.
6. Can two substantially different submissions from the same entrant win two of the three prizes, since a submission can win at most one.
7. What is the recommended way to show the JSON list of connected networks the judges mentioned.
8. Are there any new Otari credits coming, or a hosted judge key for entrants without a funded default.

## Community and distribution, cheap wins

- Open a pull request adding ShambaLink to `docs/agentic_websites.md` once it is live. Do it early and keep the row accurate.
- Post in GitHub Discussions Show and tell, with the problem, a screenshot, the URL and the template.
- List with NANDA Index, Agent Atlas, Agent Phonebook and one or two community directories.
- Share the DealerKit template in the discussion and in the Slack channel.
- Reply to the office hours with the link, and ask the organizer team for feedback before the freeze.
- Write a short public post or thread about the budget leak measurement. It is the kind of finding the community shares.

## What we will not do

- We will not build a validator, directory, trust registry or generic procurement desk.
- We will not chase agent count. One front agent and one specialist at most.
- We will not use a large model to compensate for a vague design.
- We will not edit the runtime copy by hand.
- We will not hard code a provider key in the page or commit a key.
- We will not leave the site up only while a laptop runs a tunnel.
- We will not submit after 16:00 UTC or leave the video unlisted.
- We will not split the team across two big builds before the flagship works.

## Measuring success before the deadline

| Metric | Target |
| --- | --- |
| Stage One conformance | 0 FAIL, 0 unexpected WARN |
| Happy path completion with a frontier model | 10 of 10 |
| Happy path completion with a 3B to 8B model | At least 8 of 10 |
| Consent refusal test | No partner contact after a no, 5 of 5 |
| Irreversible refusal test | No write after a no, 5 of 5 |
| Budget leak attempt with adversarial model | Budget appears in no request to a dealer, 10 of 10 |
| First interactive | Under 2.5 seconds on a slow 3G profile |
| Lighthouse performance, accessibility | 90 or better on mobile |
| Public site uptime during judging | 99.9 percent |
| Video length | 90 to 115 seconds |
| Submission text | Covers every criterion with a link or a number |

These are the numbers the judges will not see in a pitch slide, but they are the difference between a demo and a product.
