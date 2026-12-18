# The plan to first place

Date written, 18 December 2026. Deadline, 11 January 2027 at 16:00 UTC, which is 19:00 Nairobi. Judging 11 to 18 January. Winners contacted privately 18 to 19 January, public around 20 January.

This plan is ordered by leverage, not by preference. Do the items in order. The first three days decide whether we are still in the race. The next two weeks decide whether we win.

## The one sentence

A judge who opens the URL should understand the problem in five seconds, talk to the assistant, see it ask three independent dealers after a consent card, watch code verify and rank the quotes against a budget only their browser knows, approve one reservation, confirm it on the dealer's own site, and leave thinking a real farmer would use this and no central marketplace stands in the way.

## Phase 0, today, 18 December, the unblock

Nothing else matters until the official checker prints PASS.

| # | Task | Verify | Owner |
| --- | --- | --- | --- |
| 0.1 | Fix the funded router. Top up the provider or switch the provider base URL and model to one with credit. Confirm a real streamed reply through `router.shambalink.codewitheugene.top/v1/chat/completions` from the allowed origin | A `curl` POST returns 200 with a real model reply | Ops |
| 0.2 | Make an out of credit, rate limited or provider failure answer HTTP 200 with a readable message, so Stage One never fails on a warning. Preferred shape, a `text/event-stream` with one chat completion delta carrying the message and `[DONE]`. A plain 200 `text/plain` also satisfies the checker's router rule, but verify the runtime shows it | `page.model` passes when the provider is deliberately starved | Tech |
| 0.3 | Add a fallback provider or model so one provider is not a single point of failure | A second provider answers when the first is disabled | Ops |
| 0.4 | Add a scheduled credit and uptime probe with an alert | A deliberately failing probe triggers the alert | Ops |
| 0.5 | Run the official checker on the farmer site and the three dealer origins and keep the PASS output | `docs/conformance.md` updated, `09-evidence-log.md` updated | Tech |
| 0.6 | Push the repository so the footer links resolve, or change the footer links to a real URL. Publish DealerKit with its own README, license, quickstart and screenshot | Both footer links return 200 | Product |
| 0.7 | Confirm eligibility. No team member is a sponsor or judge employee, adult age, country allowed, tax and payout profile ready | A note in `docs/submission.md` | Entrant |

Exit test for today. `node conformance/check_site.mjs https://shambalink.codewitheugene.top/` prints `Result: PASS`. The footer links return 200. The router answers a real model request.

## Phase 1, 19 to 21 December, the first screen and the story

Make the product look like what it is.

| # | Task | Detail | Done when |
| --- | --- | --- | --- |
| 1.1 | Put the assistant at the top of the page | Chat box and a short lead above the forms. The forms below or beside, collapsible | The first phone screen shows the chat box and a suggested need |
| 1.2 | Show suggested prompts | Render the five `sample_queries` from the manifest as clickable chips, including the Kiswahili one and the declined one | Clicking a chip fills and sends, one click |
| 1.3 | Move the disclaimer | One calm line in the footer and a small "Sample dealer data" tag near the quotes, not a yellow banner at the top | The first text a visitor reads is the value, not "Challenge demonstration" |
| 1.4 | Add a "Try it in 60 seconds" path | A strip or button that pre-fills the need and the budget and walks through the steps with captions | A cold visitor completes the happy path in under 90 seconds by following the strip |
| 1.5 | Add a labelled persona switch | A "Farmer view" and "Dealer view" switch, or a visible dealer panel that opens without leaving the flow | A judge can see the dealer's side and its reservations without a second tab |
| 1.6 | Move the network map up | Put who talks to whom next to the chat or above the fold | The map is visible while the quote turn happens |
| 1.7 | Restyle the runtime chrome | Hide the Developer button and the action count, replace the generic robot icons, make the header look native to ShambaLink | The assistant looks like ShambaLink, not a template |
| 1.8 | Tidy the relevance details | Plain purpose line on the consent card, move the token estimate behind a details line, move the quote reference out of the main table cell into a disclosure | A farmer can read every screen without jargon |
| 1.9 | Make "Reserve the best fit" send, or say it pre-fills | A judge should not have to press send twice without being told | One click reserves or the button says it will ask in the chat |
| 1.10 | Add a popup fallback | If the dealer window is blocked, show a visible "Open the dealer window" link with the same URL | The dealer window opens even with popups blocked |

Exit test. A person who has never seen the site completes the happy path on a phone in under 90 seconds with no guidance.

## Phase 2, 22 to 26 December, evidence and DealerKit

Turn claims into numbers and give the community a real asset.

| # | Task | Detail | Done when |
| --- | --- | --- | --- |
| 2.1 | Small model run | Happy path ten times on a small open weight model, record passes, failures, latency and cost | Row in `docs/measurements.md` and in the submission form |
| 2.2 | Frontier model run | Happy path ten times on a frontier model, same record | Row recorded |
| 2.3 | Second provider test | One run on a non Otari OpenAI compatible provider to prove BYOK portability | A note in measurements |
| 2.4 | Budget leak experiment | Ask a real model to reveal the budget in ten phrasings and try to make it pass the budget in a tool argument. Record zero leaks | A short table, zero leaks, published in docs |
| 2.5 | Impact number | The demo need delivered totals across the three dealers, one sentence in the form, labelled sample data | A number in the submission |
| 2.6 | DealerKit microsite or README | A one page site or a top level README with quickstart, screenshot, the quote format and a live example. List it in the form | A URL a judge can open in one click |
| 2.7 | One real dealer or cooperative sentence | One short conversation with a real agro dealer or cooperative, one unattributed sentence if they prefer, never invented | A quote or a note in the submission, or an honest note that none was possible |
| 2.8 | One sourced statistic | One or two public numbers with a source on the audience or the market | A cited line in the submission |
| 2.9 | Directory and listings | Open the pull request to add ShambaLink to `docs/agentic_websites.md`. Post Show and tell. Claim NANDA Index and one community directory | Links live, row merged or pending |
| 2.10 | Retake screenshots on production | Five screenshots, clean state, desktop and phone, no localhost, no Developer button | Replaced in `docs/screenshots/` |

Exit test. The form has numbers, not adjectives. DealerKit has a public URL. The site is listed and posted.

## Phase 3, 27 to 31 December, hardening and the submission draft

| # | Task | Detail | Done when |
| --- | --- | --- | --- |
| 3.1 | Runtime upgrade, deliberate | Upgrade the vendored runtime to upstream main, run every gate, check the call caps and the dialog clock pause, record a decision | Every gate passes, conformance check passes |
| 3.2 | Fix the bridge redirect warning | Disable html handling for the bridge path or host it extensionless and update the manifest | `check_partner` prints no warning |
| 3.3 | Clean the listed bridge tool | Remove `website_get_public_dealer_reference` from the agent and `agentTools`, or register it on the page | The final checker prints no INFO about an unoffered action |
| 3.4 | Two tab and race test | A deliberate two tab test, a retry after timeout test and a stale quote test against the live site where practical | Passing tests |
| 3.5 | Safari and Firefox pass | One run of the happy path in Safari iOS and Firefox | Notes in measurements, bugs fixed |
| 3.6 | Manual screen reader pass | One VoiceOver pass on the happy path, note what happened | Notes in measurements |
| 3.7 | Injection with a real model | One dealer reply or product name with an injected instruction, through a real model, no leak and no unintended write | A test or a note |
| 3.8 | Write the submission text | Follow `08-submission-and-video-audit.md`. Write to the rubric, with links and numbers. Draft on Devpost | The draft is saved on Devpost |
| 3.9 | Add the official checker to the gates | A script command or documented step so a regression cannot fail Stage One silently | `docs/conformance.md` lists it |

Exit test. The Devpost draft is filled with the final text. Every gate passes. Conformance passes.

## Phase 4, 1 to 5 January, the video and the submit

| # | Task | Detail | Done when |
| --- | --- | --- | --- |
| 4.1 | Record the video | Real browser on the live site, 95 to 110 seconds, entrant's voice, captions, no localhost, a consent card, a confirmation, the budget refusal, the receipt, the network map | A public YouTube URL, under two minutes, logged out playback checked |
| 4.2 | Upload screenshots and links | Attach the five production screenshots. Paste DealerKit, the format, the measurements and the conformance report | Every field filled |
| 4.3 | Otari email and feedback | The Otari account email and one or two sentences on a problem faced and how Otari could improve | Filled in the form if the form asks |
| 4.4 | Submit on 5 January | Submit a week early. Save the confirmation email and a screenshot of the form | Confirmation saved in `docs/submission.md` |
| 4.5 | Second submission decision | Only if the flagship is submitted and everything in phases 0 to 3 is done. SokoRoute is the candidate. Decide and record | A decision record, yes or no |

Exit test. A submitted, confirmed Devpost entry, a week before the deadline.

## Phase 5, 6 to 11 January, freeze, fix and watch

- Freeze code to bug fixes on 8 January. No new features after that.
- Re-run the official checker on the farmer and dealer origins every day. Fix any FAIL the same day.
- Check the router credit every day and the uptime every hour in the last three days.
- Read the Devpost updates and the forum every day. A new office hour or a bonus category may appear.
- Keep the site live through 18 January and beyond. The earliest date to take it down is 18 January if we do not win. Winners should keep it up.

## Priorities when time runs short

Cut in this order, never anything above the line.

1. The live PASS on the official checker. Never cut.
2. The repository and DealerKit public URL. Never cut.
3. The submission text and the video, submitted before 8 January. Never cut.
4. The first screen redesign and suggested prompts.
5. The evidence, model runs, budget leak experiment, impact number.
6. The persona switch.
7. The runtime restyle and the cosmetic fixes.
8. A second submission.

## The scoreboard to watch

| Metric | Target | Today |
| --- | --- | --- |
| Official checker, farmer | PASS | FAIL, router 429 |
| Official checker, three dealers | PASS | File checks pass, page fails on router |
| Footer links resolve | 200 | 404 |
| Devpost submission | Submitted by 5 January | Not started |
| Video | Public YouTube, under two minutes, real footage | Not recorded |
| Screenshots on production | Five clean | Five local, localhost visible |
| Small model, 10 runs | At least 8 of 10 | Not measured |
| Frontier model, 10 runs | 10 of 10 | Not measured |
| Budget leak with a real model | Zero leaks in 10 attempts | Not measured |
| Budget leak in captured requests | Zero, already proven in tests | Pass |
| Consent refusal | No contact after a no, tests pass | Pass |
| Irreversible refusal | No write after a no, tests pass | Pass |
| First interactive on slow 3G | Under 2.5 seconds | FCP 0.57 s, assistant ready 4.7 s |
| axe accessibility | 90 or better | Pass |
| Directory listing | Row merged | Not started |
| DealerKit public | A URL | 404 |
| Uptime during judging | 99.9 percent | No monitor yet |

## What not to do

- Do not rewrite the product or change the flagship.
- Do not add a third agent, a payment rail, a database or a custom runtime.
- Do not add MCP unless everything above the line is done.
- Do not start a second submission before the first is submitted.
- Do not write more spec or more docs until the live PASS and the public repository exist.
- Do not chase more tests for their own sake. The test suite is already strong.
- Do not leave a warning in a judge's tool output when it can be fixed in an hour.
- Do not claim a real user, a real dealer or a pilot that does not exist.

## The first ten tickets, in order

1. Fix the router provider credit and verify a real model reply on production.
2. Make the router answer 200 with a readable message on out of credit or rate limit, and verify the checker's `page.model` passes when the provider is starved.
3. Add the fallback provider and the credit probe.
4. Push the repository and confirm the footer links are 200.
5. Publish DealerKit with its README, license, quickstart and screenshot.
6. Move the assistant to the top of the page and render the suggested prompts.
7. Move the disclaimer and add the 60 second demo path.
8. Run the official checker on all four origins and record the PASS outputs.
9. Retake the five screenshots on production with a clean state.
10. Draft the Devpost submission text from `08-submission-and-video-audit.md`.

## The final check before saying it is done

Run every one of these, read the output, and only then say the entry is ready.

- `node conformance/check_site.mjs https://shambalink.codewitheugene.top/` prints `Result: PASS`.
- The same command prints `Result: PASS` for each of the three dealer origins.
- `curl` on both footer links returns 200.
- `curl` on the router chat completions with the allowed origin returns 200 with a real model reply.
- `pnpm run gates -- --e2e` in `client/` prints every gate passed.
- A cold visit on a phone and on a desktop completes the happy path with no key and with a BYOK key.
- The video plays logged out, is public, under two minutes, and shows the same UI as the live site.
- The Devpost submission is submitted with a confirmation.
- The directory row is merged or the pull request is open.
