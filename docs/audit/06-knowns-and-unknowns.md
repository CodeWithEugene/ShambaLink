# Knowns and unknowns, 18 December 2026

A four quadrant register, refreshed with everything verified today. This supersedes `docs/research/12-knowns-and-unknowns.md` where they disagree.

## Known knowns, confirmed by official sources

| Fact | Source |
| --- | --- |
| The official Stage One script is `conformance/check_site.mjs` in the starter repo | Release 0.2.3, Devpost update 48336 of 18 December |
| It is the script that will be run for Stage One of judging | Devpost update 48336 |
| The checker is also a batch tool for judges with a CSV of results | `conformance/judging.md` on main |
| The checker has 28 checks and returns PASS or FAIL | `conformance/README.md` on main |
| A 402, 408, 429 or 5xx from the page's model router counts as no answer | `conformance/README.md` and `page_rules.mjs` |
| A site's own router answer in no recognised format counts as the router working | `page_rules.mjs`, `routerFault` and `answerFormat` |
| A 200 status reply asking for the visitor's key is fine when the free allowance runs out | 17 December office hour FAQ |
| Missing `agent-manifest.json` is the most common disqualifier | 17 December office hour FAQ |
| The check runs on the exact URL submitted | 17 December office hour FAQ |
| Stage One checks only the submitted URL, partner sites are listed in the manifest and explained in the submission | 17 December office hour FAQ |
| External MCP is not required, local site actions are enough | 17 December office hour FAQ |
| A peer can share an origin or a base path, cross origin only matters for callers | 17 December office hour FAQ |
| Judges bring their own keys; a default model is allowed and welcome | 17 December office hour FAQ |
| A site can run its own small model on its own server; visitor keys must never reach our server | 17 December office hour FAQ |
| Security and injection resistance matter a lot even though the spec does not cover them | 17 December office hour FAQ |
| Entries are grouped by use case and unique ones earn extra points | 17 December office hour FAQ |
| A labelled persona switch is encouraged so one judge can see both sides | 17 December office hour FAQ |
| Independent partner sites with sample data are fine and do not score lower | 17 December office hour FAQ |
| Synthetic data is acceptable if labelled, and a demo mode that walks through a scenario helps | 17 December office hour FAQ |
| Judges read the submission form first, then watch the video, then try the live site | 17 December office hour FAQ |
| Relevant keywords in the form matter because judges can search entries and video transcripts | 17 December office hour FAQ |
| The site must be live 11 January to at least 18 January | 17 December office hour FAQ |
| Winners are decided and contacted privately on 18 to 19 January, public announcement around 20 January, date to be confirmed | 17 December office hour FAQ |
| The prize total is 13,000 US dollars including Otari credits, first 5,000 plus 1,500 credit plus swag | 17 December office hour FAQ |
| No Otari credits are left | 17 December office hour FAQ |
| There is no full ranking and non winners may be invited to showcase | 17 December office hour FAQ |
| There is no Discord for this challenge, use Slack, GitHub Discussions and the Devpost forum | 17 December office hour FAQ |
| Another office hour may be held in early January | 17 December office hour FAQ |
| Bugs can be fixed after submitting; the URL and description are the submission | 17 December office hour FAQ |
| The directory had 179 URL rows on 18 December, 13 more than on 16 December | Directory on main today |
| The starter repo had 84 stars, 178 forks and 30 open issues or requests on 18 December | GitHub API today |
| Release 0.2.3 shipped the conformance check on 18 December | GitHub releases today |
| ShambaLink is not in the directory and no agriculture site is in it | Directory on main today |
| The project's 108 gate tests pass today, covering 109 test cases including browser tests | Local gate run today |
| The live farmer page, manifest, network and dealer files answer over HTTPS with CORS | `curl` today |
| The live router answers `/health` with funded true and `/v1/chat/completions` with 429 | `curl` today |
| The official checker returns FAIL on the live farmer and dealer sites because the router returned 429 | `check_site.mjs` today |
| The footer GitHub links return 404 | `curl` today |
| The vendored runtime is behind upstream main in six files | `diff` today |
| The bridge page answers 307 to the extensionless path on Cloudflare, followed by the runtime | `curl` and `check_partner` today |

## Known unknowns

| Unknown | Why it matters | How to resolve |
| --- | --- | --- |
| How many real submissions will exist on 11 January | Odds, and how much polish matters | Watch the directory growth and the Devpost participants count weekly |
| Whether judges run the checker with their own `CONFORMANCE_*` key or without one | Whether our own router must answer for `page.model` to pass in a batch | Our own router must answer regardless, because a judge without a key opens the site first |
| How much the automated batch pre ranks entries before humans read them | Whether the submission text is read by a model first | Write the text for both, keywords and evidence |
| Whether the organizers will post a new office hour and new Otari credits | A possible top up | Check the updates page weekly and before the freeze |
| Whether a second submission can win a second prize | Strategy | The rules allow multiple submissions, a submission wins at most one prize. The FAQ does not forbid two prizes. Decide 2 January |
| Which judges actually review our entry | What to emphasise | Unknown. Write for all five public signals in `02-hosts-partners-and-people.md` |
| Whether a judge will look at the repository and docs | Whether the excellent docs matter | Link them in the form. They are cheap to include |
| What a real dealer would want before joining | Adoption story | One conversation with a real dealer |
| How the provider will behave at judging time | The router is the single point of failure | Fund it, add a fallback, answer 200 on failure, monitor |
| Whether judges try the dealer origins directly | The dealer pages also need to look finished | Keep them polished and consistent, and retake their screenshots |
| Whether there will be a public showcase for non winners | A consolation and a portfolio | Opt in if asked |

## Unknown knowns, true but not yet acted on

| Unspoken truth | What to do about it now |
| --- | --- |
| A judge spends minutes on an entry, not hours | The first screen, the first paragraph, the first ten seconds of the video carry most of the score |
| The submission form is read before anything else | Write it now, as the primary artifact, not last |
| A working keyless path is table stakes for a judge without a key | Fix the router today |
| The tie breakers at the top are completeness and contribution | Publish DealerKit, list the site, record the video |
| The sealed bid idea is no longer unique | Lead with the farmer, the product and DealerKit, in that order |
| Synthetic data lowers perceived impact even when allowed | Get one real dealer sentence and one sourced statistic |
| A phone only judge sees the disclaimer, the hero and three cards, not the chat | Move the chat up and add suggested prompts |
| The organizers said many entries share the reference UI | Restyle the assistant chrome to look native to ShambaLink |
| A site that runs after the challenge is a signal of real value | Keep the domain, monitoring and credit alive past 18 January |
| Contribution to the starter repo is rewarded | List the site, post Show and tell, report a real upstream bug |
| First place is not likely to be decided by another feature | It will be decided by the live PASS, the presentation and the evidence |

## Unknown unknowns, have a guardrail for each

| Risk nobody can name yet | Guardrail |
| --- | --- |
| The conformance script changes again before judging | Run it daily, watch releases and commits, keep a week of buffer, fix on the day |
| The provider tops up Otari credits and we miss it | Check the Devpost updates and the Otari dashboard weekly |
| A judge's own key is pointed at a model our network does not name | The reference runtime lets a visitor choose a model and router. Our instructions are model agnostic. Test one non Otari provider before the freeze |
| A judge runs on Safari or Firefox | The runtime is standard ES modules. Test once on Safari iOS and Firefox before the freeze |
| A judge opens the site on a flaky or blocked network | Static Cloudflare hosting and small payloads. The page stays readable if the runtime fails |
| A prompt injection in a real model turns a dealer reply into an action | The model cannot change effect classes. The irreversible path is a dialog and the dealer window. Test one real model injection before the freeze |
| A late rule change on prizes or categories | Watch updates weekly, keep the submission editable until the deadline |
| A last week illness or outage | Submit by 5 January, freeze code to bug fixes on 8 January, keep a rollback deploy |
| The domain or host lapses | Confirm the Cloudflare plan and auto renew, monitor uptime |
| A judge cannot find the manifest from the submitted URL | Submit the root URL, it is the farmer site root with `agent-manifest.json` |
| Our own key leaks in a screenshot or a log | Retake screenshots from production with no key visible, the secret scan and gitleaks already run |
| Another strong agriculture entry appears late | Keep the listed, linked, measured version live. Being first in the directory matters less than being best at judging time |

## Assumptions and what they cost if wrong

| Assumption | Confidence | Cost if wrong |
| --- | --- | --- |
| The official checker will stay as published | High | Low. Watch and rerun |
| A funded router is the simplest way to pass `page.model` | High | Low. A 200 fallback also passes |
| Judges will value a real product in an empty domain | High | Medium. The field could still reward a technical toolkit more. The spec depth is already there either way |
| Twenty four days is enough to finish the submission, DealerKit, the evidence and the polish | Medium | High. Cut scope in the order in `07-winning-plan.md` |
| The domain and hosting stay up | High | Catastrophic if wrong. Monitor |
| A second submission is not needed | Medium | Opportunity cost only. The flagship is the priority |
| No team member is an employee of a sponsor or a judge | Assumed, confirm | Disqualification risk. Confirm eligibility today |

## Monitoring plan, daily from today

- Run `node /tmp/agentic-web-latest/conformance/check_site.mjs https://shambalink.codewitheugene.top/` and the three dealer origins. Record the result.
- Check the router with one allowed model request and confirm a real reply. If it fails, fix credit or fallback the same day.
- Check the footer and submission links resolve.
- Check the Devpost updates and forum, the starter repo releases and the directory row count.
- In the last week, check every hour.
