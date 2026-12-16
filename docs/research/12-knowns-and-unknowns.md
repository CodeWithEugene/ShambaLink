# Knowns and unknowns

A four quadrant register, plus the assumptions that would hurt us if wrong and the monitoring that keeps this file fresh.

## Known knowns, confirmed by official sources

| Fact | Source |
| --- | --- |
| The challenge is the Open Agentic Web Challenge, hosted by Cognizant | Devpost rules |
| Submission deadline is 11 January 2027 at 16:00 UTC | Rules and Devpost header |
| Judging runs 11 to 18 January 2027 | Rules |
| Winners announced on or around 19 January 2027 at Davos | Rules, worldwideagenticweb.org |
| Stage One is pass or fail conformance | Rules, office hour |
| Stage Two has four equally weighted criteria | Rules |
| Prizes are 5,000, 3,000 and 2,000 dollars plus Otari credits and F1 merchandise | Rules, update 48254 |
| Employee prize is 250 dollars in Otari credit plus swag | Rules |
| A submission can win at most one prize | Rules |
| Multiple submissions are allowed if substantially different | Rules, office hour |
| Public source repo is not required | Forum 46023 |
| `actions.json` is not a spec file | Forum 46157 |
| Judges have their own keys | Forum 46174 |
| TTS voiceover is allowed, real footage is required | Forum 45978 |
| A site can fund a default router with rate limits, BYOK must stay separate | Forum 46134, discussion 191 |
| The site must stay live until 18 January 2027 at 5:00 pm Pacific | Office hour Q&A |
| The spec is MVP Profile 0.3, equivalent to 0.2 for Stage One | Discussion 54 |
| One front agent per network is enough | Discussion 127 |
| Extra manifest fields and `.well-known` files are allowed | Discussion 54 |
| Coded tools are allowed with a declared bundle and a CSP worker header | Forum 46155 |
| Metadata and instructions are public | Spec section 1.1 |
| The runtime in the skill is an example, a site may write its own | Office hour, discussion 44 |
| The directory had 166 rows and the repo had 162 forks on 16 December | GitHub API |
| There were 6,667 Devpost participants on 16 December | Devpost navigation |
| The official Stage One validator is promised before the deadline and is not yet in the repo | Repo README, forum 46157 |
| Draft conformance checks exist in PR 224 with 28 checks | GitHub PR 224 |
| Otari credits for the first 100 registrants are exhausted | Forum 46173, office hour |
| The next office hour is 17 December 2026 at 9:00 am Pacific, 5:00 pm UTC | Devpost update 48260 |

## Known unknowns, questions we know we cannot answer yet

| Unknown | Why it matters | How to resolve |
| --- | --- | --- |
| What the final official Stage One script checks, and whether it matches PR 224 | A FAIL means elimination | Watch the repo, run it the day it lands, ask at the 17 December office hour |
| How community contribution is weighted, Potential Impact or a fifth criterion | Determines how much to invest in DealerKit | Ask at the office hour, watch the rules updates |
| Whether judges open every site or rely on automated ranking and video | Determines polish priorities | Office hour answer says automated tools may rank, and judges try the site when they can. Plan for both |
| How judges will test keyless sites with their own keys | Determines the default router design | Ask, and design so both paths work |
| Whether two submissions from one entrant can win two prizes | Determines whether to build a second entry | Ask, and assume only one win until answered |
| The judging room's model preference or budget limits | A site needing a 70B model is risky | Test 3B, 8B and frontier, and state requirements on the page |
| How many real submissions there will be at the deadline | Expected value | Watch participants and directory growth, assume the field grows |
| Whether a multi origin submission where we built the partner sites counts as interop | It is allowed in principle, but judge perception matters | Ask, and add at least one partner we did not build if possible |
| Whether a hosted default router on a separate origin with a publisher key fully conforms under the final check | It affects `page.key` and `manifest.router` | Documented in discussion 191 and forum 46134, test against the official script |
| Whether a custom chat design will be recognised by the page check | Custom chat needs `data-agent-check` marks | Read PR 224 README, add marks, test with the script |
| The exact final deadline on Devpost versus UTC | A late submission is zero | Submit on 10 January, not 11 January |
| Whether there will be a new round of Otari credits | Funds model testing | Ask, otherwise budget for a cheap provider |
| Whether later updates add bonus prizes, categories or special awards | Could change strategy | Subscribe to updates, check weekly |
| What the hosts do with the open source tools we share | Community leverage | Share clearly with a license and a guide, track stars and uses |

## Unknown knowns, things that are true but we do not act on until we say them out loud

| Unspoken truth | What it means for the plan |
| --- | --- |
| Judges are busy and will give each entry minutes, not hours | The first 30 seconds of the site and the first paragraph of the submission carry huge weight |
| The submission text is read before the code | Write the text as a rubric answer, with numbers and links, not as marketing |
| The video is not the main score but it is the filter for attention | A clear 100 second story makes the judge arrive at the site already knowing what to try |
| A judge who lacks a key will bounce | Offer a keyless path and a suggested first prompt |
| Most entrants are developers who love features | A simple, warm flow will look different from a dashboard |
| A site that keeps running after the challenge is a signal of real value | Do not shut it down on 12 January. Keep the domain, analytics and a tiny budget alive |
| The people who run the challenge browse early entries and share inspiring ones | Launch early, be listed and talk about it in the discussions |
| A working open site is a portfolio piece beyond the prize | Build it so it can be pointed at in interviews and funding conversations |
| Community goodwill compounds | A template others adopt makes our entry part of the standard conversation |
| The challenge is the first of a series | Winning or placing now positions us for the next one |

## Unknown unknowns, the risks we cannot name yet and the guardrails

| Risk | Guardrail |
| --- | --- |
| A rule change or a sponsor update late in the period | Read Devpost updates weekly and the day before submission. Keep the submission editable until the deadline |
| A new bonus prize or category appears | Keep an eye on the updates. A modular codebase lets us add a missing artifact without a rebuild |
| The official validator rejects something the draft allowed | Run the official script the day it is released. Keep a week of buffer for fixes |
| A judge or an automated pass tries a flow we did not test | Have a scripted test matrix and a second person try the site cold |
| A provider changes pricing, limits or model names | Keep the model name and base URL in one config place. Offer a second provider in settings |
| A host or CDN changes CORS or header behaviour | Verify headers with `curl -I` on the live host, rerun `check_partner` after every deploy |
| A partner site we depend on goes down during judging | Host our own partner sites with uptime monitoring and graceful failure UI. Never depend on a third party entrant |
| A prompt injection from a partner page or a user string causes a bad action | Treat all peer and tool text as untrusted. Confirm irreversible actions in the page, allow list fields, no model-controlled budgets |
| A key leaks through logs, traces or errors | Redact keys in proxy logs, never log request bodies, disable verbose traces in production, grep the public files for secrets |
| The page check does not find our custom chat | Add the documented `data-agent-check` marks, keep the chat near the top and static |
| A dependency or CDN outage | Few or no dependencies, local fonts, no third party scripts |
| Devpost form bugs near the deadline | Draft the submission on 8 January, submit on 10 January, screenshot every field |
| Our own time, a holiday or illness in the last week | Ship early, freeze late, keep a rollback deployment |
| The site is marked down for a slow cold start | Keep the page light, warm the proxy, monitor uptime from day one |
| The competition is larger and stronger than the directory shows | Assume the top of the field is excellent. Compete on product and story, not on spec minimums |

## Assumptions we are making, with the cost if wrong

| Assumption | Confidence | If wrong |
| --- | --- | --- |
| Stage One accepts the PR 224 style script and our site passes it | Medium | We fix before the deadline, and the checklist in `07-stage1-conformance.md` covers the rules independent of the script |
| A keyless site is judged positively, not suspected of hiding something | Medium high | We keep BYOK visible and labelled, and state that the site funded default is capped and optional |
| Judges will value a real audience over a developer tool | High | The organizers said usefulness is what matters. If they shift, our technical depth still scores |
| An agriculture site from a Kenyan builder will read as authentic and relevant | Medium | The mission is explicitly global and about small businesses. The product stands on its own even without local knowledge |
| The articulated design and community story can be built in about 20 days | Medium | Narrow the scope early, keep three dealer sites from one template, cut optional flows, keep the core loop |
| We can keep the public site up through January | High | Put it on a free static host with a small uptime budget and a paid domain for a year |
| Multiple submissions do not hurt the flagship | Medium | Decide on 2 January. Only a second entry that is fully ready gets submitted |

## Monitoring plan

Weekly, every Monday.

- Read Devpost updates at https://cognizant-agenticweb.devpost.com/updates.
- Read new Devpost forum topics.
- Read GitHub releases and the last 50 commits or pull requests in cognizant-ai-labs/agentic-web.
- Check `docs/agentic_websites.md` row count and new entries in our domain.
- Read the Substack at https://worldwideagenticweb.substack.com.
- Re-run the conformance script and `check_partner` against production.
- Update `docs/submission.md`, this file and `13-source-register.md`.

Daily in the last week, 4 to 11 January.

- Check the Devpost updates page and forum.
- Check the site uptime and proxy budget.
- Check the official validator and the repo for changes.

## Open questions to send before the 17 December office hour

Send them in the Devpost forum and in the GitHub Q&A category, not only in the office hour chat.

1. Is pull request 224 the official Stage One check or a draft, and when will the official validator be published.
2. How is community contribution scored in Stage Two, inside Potential Impact or separately.
3. Does a site funded default router count positively for design and implementation.
4. Does a multi origin submission where the team built the partner sites count as interoperability, or must a partner be third party.
5. Can two substantially different submissions from one entrant win two prizes.
6. What is the recommended JSON format for listing connected networks, which the organizers named as an interop signal.
7. Will there be another round of Otari credits or a judge key allowance.
8. Are synthetic data and seeded partner sites acceptable for a complete demo, and what evidence raises an impact score.
