# Status after the fixes, 18 December 2026, afternoon

This file records what changed after the morning audit, so the audit reads as history and this reads as current state.

## Done today

| Item | Before | After |
| --- | --- | --- |
| Official Stage One check | FAIL, router 429 | PASS on the farmer site and the three dealer origins. Batch, PASS 4, FAIL 0 |
| Router out of credit behaviour | 429, treated as no answer | HTTP 200 with a readable chat message, the organizers' documented way to ask for the visitor's key. Also on provider 500, 429, 402 and on the daily limits. Health reports `upstream: out_of_credit` |
| Footer repository links | 404, private repo | Public repo, both links 200 |
| First screen | Banner, forms, chat five screens down on a phone | Hero with "Try it in 60 seconds" and a chip row, assistant immediately below with four suggested prompts, "How it works" collapsed, sample note in the footer |
| Suggested prompts | In the manifest only | Four chips in the chat, one in Kiswahili, one that is declined |
| Persona switch | None | Labelled Farmer view and Dealer view buttons. Dealer view lists the three dealer origins, their sites and public price lists |
| Sample notice | Yellow banner at the top | Quiet footer line and a "Sample dealer data" tag on the quotes |
| Quote reference in the table | Shown under every dealer name | Behind a "Quote ref" disclosure |
| Runtime developer chrome | Developer button and action count visible | Hidden by CSS in the product surface |
| Screenshots | Local build, localhost everywhere | Retaken on production, seven images, no localhost |
| Dealer pages | No link back to the farmer | Footer link "Open ShambaLink" |
| Vendored runtime | Six files behind upstream main | Upgraded to upstream main, decision record 0007 |
| Directory listing | Not listed | Pull request 276 open on `cognizant-ai-labs/agentic-web` |
| Show and tell | None | GitHub Discussion 277 posted |
| Submission text | Older draft | Rewritten with today's verified facts, criterion words, links and the try-it path |
| Demo script | Matched the old UI | Updated to the new UI, including the 60 second button and Dealer view |
| Measurements | Out of date | Refreshed: 76 Node tests, 70 coverage run, 11 router tests, 26 browser tests, official check PASS, price spread KSh 900 |

## Still open, and who can close it

| Item | Why it is open | Who |
| --- | --- | --- |
| Provider credit for the funded router | The Otari account has no credit, no Otari credits remain, and the local model endpoints on this machine are also out of credit. The router still passes Stage One with a 200 message. A judge can add their own key, which the rules expect | Entrant, with a provider key or Otari credits |
| Real model evaluation, AC-30 | Needs a provider key | Entrant |
| Budget leak run with a real model | Needs a provider key | Entrant |
| Devpost submission draft | Needs the entrant's Devpost account | Entrant |
| Demo video | Needs the entrant's voice | Entrant |
| Otari account email and feedback | Entrant's Otari account | Entrant |
| NANDA Index and community directories | Optional, needs accounts | Entrant |
| Bridge page 307 warning | Cloudflare html handling, needs a Worker script to fix without breaking the root path | Optional, cosmetic |

## Final verification run today

- `pnpm run gates -- --e2e` in `client/`. All gates passed, 26 browser tests.
- `node conformance/check_site.mjs` from release 0.2.3 on the farmer site and the three dealers after the last deploy. PASS 4, FAIL 0.
- `curl` on both footer links. 200.
- Root listing still exactly `.gitignore`, `AGENTS.md`, `README.md`, `client`, `docs`, `server`.
