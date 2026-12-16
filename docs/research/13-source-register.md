# Source register

Every source used in this research, with the date accessed, 16 December 2026, unless noted. Primary sources first.

## Official challenge sources

| Source | URL | What it gave |
| --- | --- | --- |
| Devpost challenge page | https://cognizant-agenticweb.devpost.com/ | Overview, what to build, what to submit, prizes, judges, judging criteria, key dates |
| Devpost official rules | https://cognizant-agenticweb.devpost.com/rules | Dates, eligibility, entry, requirements, IP, judging, tie breaks, prizes, payment |
| Devpost resources | https://cognizant-agenticweb.devpost.com/resources | Tools, inspiration, support channels, FAQ |
| Devpost updates | https://cognizant-agenticweb.devpost.com/updates | Office hours, Q&A summary, blog links, F1 merchandise update |
| Devpost forum topics | https://cognizant-agenticweb.devpost.com/forum_topics | 16 participant threads with official answers |
| Devpost participants | https://cognizant-agenticweb.devpost.com/participants | Participant count, 6,667 |
| Devpost project gallery | https://cognizant-agenticweb.devpost.com/project-gallery | Not published yet as of 16 December |
| World Wide Agentic Web | https://worldwideagenticweb.org/ | Mission, tracks, $13,000 fund, Davos, partner list |
| Substack | https://worldwideagenticweb.substack.com/ | Launch post, what is the WWAW, negotiation post |
| Cognizant AI Lab launch blog | https://www.cognizant.com/us/en/ai-lab/blog/open-agentic-web-challenge | Launch at Web Summit, quotes, partners, prizes |
| Cognizant AI Lab arbiter blog | https://www.cognizant.com/us/en/ai-lab/blog/deterministic-arbiter-agentic-marketplace | Deterministic arbiter design and demo |
| Cognizant AI Lab negotiation blog | https://www.cognizant.com/us/en/ai-lab/blog/ai-agent-negotiation-open-agentic-web | Cailville, Seabreeze Inn, arbiter negotiation demo |

## The starter repo and the spec, vendored at docs/reference/agentic-web

| Source | Path | What it gave |
| --- | --- | --- |
| README | docs/reference/agentic-web/README.md | What, why, quickstart, examples, linking, testing, starter tools, FAQ |
| MVP spec | docs/reference/agentic-web/docs/worldwide_agentic_web_mvp_spec.md | The full MVP Profile 0.3 |
| Quickstart | docs/reference/agentic-web/docs/quickstart.md | Neuro SAN Studio to agentify workflow |
| Agentic websites directory | docs/reference/agentic-web/docs/agentic_websites.md | 166 rows of listed sites on 16 December, refreshed from GitHub main |
| Providers guide | docs/reference/agentic-web/docs/providers/providers.md | OpenAI, OpenRouter, Anthropic, LiteLLM, Ollama, Otari |
| Otari guide | docs/reference/agentic-web/docs/providers/otari.md | Hosted and self hosted Otari, OAuth connect, regions |
| Agentify skill | docs/reference/agentic-web/skills/agentify-website/SKILL.md | The workflow to agentify a website |
| Network design | docs/reference/agentic-web/skills/agentify-website/references/network_design.md | Agent and tool design guidance |
| Site actions | docs/reference/agentic-web/skills/agentify-website/references/site_actions.md | Action schema, effect classes, confirmation |
| Linking | docs/reference/agentic-web/skills/agentify-website/references/linking.md | Peer links, consent, bridge, shared reads and writes |
| Bundle and hosting | docs/reference/agentic-web/skills/agentify-website/references/bundle_and_hosting.md | Output layout, headers, CSP, keyless proxy, discovery |
| Live URL mode | docs/reference/agentic-web/skills/agentify-website/references/live_url_mode.md | Companion assistant when the site code cannot change |
| Runtime README | docs/reference/agentic-web/skills/agentify-website/runtime/README.md | Runtime changes against nsdeploy, actions, toolbox, limits |
| Scripts | docs/reference/agentic-web/skills/agentify-website/scripts/ | build_network.mjs, serve_site.mjs, check_partner.mjs |
| Templates | docs/reference/agentic-web/skills/agentify-website/templates/ | Manifest, network, actions, bridge, tests |
| Examples | docs/reference/agentic-web/examples/ | Plain and agentified pizza, guesthouse and harbor tours sites |
| Tests | docs/reference/agentic-web/tests/ | Tests of the skill and linking |

## GitHub live data, read through the API on 16 December 2026

| Source | URL | What it gave |
| --- | --- | --- |
| Repository metadata | https://api.github.com/repos/cognizant-ai-labs/agentic-web | 81 stars, 162 forks, 20 open issues, license Apache 2.0 |
| Releases | https://api.github.com/repos/cognizant-ai-labs/agentic-web/releases | 0.1.0, 0.2.0, 0.2.1, 0.2.2 with dates and summaries |
| Issues and pull requests | https://api.github.com/repos/cognizant-ai-labs/agentic-web/issues | 100 most recent, security and reliability PRs, directory PRs |
| PR 224 | https://github.com/cognizant-ai-labs/agentic-web/pull/224 | Draft Stage One conformance check, 28 criteria |
| PR 224 conformance README | conformance/README.md at commit `60875757cdea45fbdabb751604b0e515e2a179bd` on branch `worktree-conformance-validator` | The 28 checks, relaxed readings, limits, what is not checked |
| PR 224 criteria file | conformance/criteria.mjs at the same commit | Check codes, ids, spec sections, basis |
| Discussions | https://github.com/cognizant-ai-labs/agentic-web/discussions | 13 threads read, including 1, 44, 54, 62, 97, 117, 127, 134, 161, 191, 194, 221, 242 |
| README on main | https://raw.githubusercontent.com/cognizant-ai-labs/agentic-web/main/README.md | Current FAQ and testing section |
| Directory on main | https://raw.githubusercontent.com/cognizant-ai-labs/agentic-web/main/docs/agentic_websites.md | 166 rows |

## Devpost forum threads read in full

| Thread id | Subject | Key answer |
| --- | --- | --- |
| 45978 | TTS voiceover in the demo | Voiceover tools are fine, the not AI generated rule is about footage |
| 46023 | Is a public source repo required | No, site is enough, no license required |
| 46064 | Arabic narration with English subtitles | Acceptable |
| 46134 | Site funded default model | Not required, allowed, keep key server side, forward visitor key when present |
| 46136 | Employee checkbox bug | Field made optional |
| 46155 | Coded tool bundles and sly_data | Coded tools allowed in Stage One, CSP requirements, use site actions for private fields |
| 46157 | Which validation script is official, actions.json format | Not in repo yet, no actions.json, use actions block in manifest, bridge guidance |
| 46172 | Narration length and style | Clear voiceover enough, under 2 minutes, no minimum |
| 46173 | Otari credit email | Credits exhausted |
| 46174 | Will judges test with own key | Yes, fallback optional |
| 46192 | Under 18 | No organizer answer, office hour says guardian registers and teams |
| 46193 | Laos prize payment | No organizer answer |
| 46206 | Eligibility, multi-site, AI tools, default inference | No organizer answer at time of research |
| 46217 | Stage 1 conformance custom runtime | No organizer answer at time of research, see GitHub discussions 44 and 54 |
| 46218 | Otari invite already used, Slack invite | No organizer answer at time of research |
| 45972 | AI | Thread with one comment, full text not retrieved through the reader proxy |

## Updates and Q&A

| Update | URL | What it gave |
| --- | --- | --- |
| Office hour Q&A summary, 24 November 2026 | https://cognizant-agenticweb.devpost.com/updates/47965-office-hour-nov-24-9am-pt-q-a-summary | 28 answers across judging, building, models, keys and eligibility. The most useful organizer document |
| Office hour 19 November | https://cognizant-agenticweb.devpost.com/updates/47786-office-hour-november-19-9am-pt-10am-pt | First office hour, recorded |
| Office hours 24 November | https://cognizant-agenticweb.devpost.com/updates/47930-office-hours-tomorrow-november-24th | Two sessions for time zones |
| Office hour 3 December | https://cognizant-agenticweb.devpost.com/updates/48087-office-hour-tomorrow-december-3-9am-pacific-standard-time-utc-8 | Zoom and Slack |
| Negotiation blog link | https://cognizant-agenticweb.devpost.com/updates/47833-how-ai-agents-can-negotiate-and-transact-on-the-open-agentic-web | Cognizant blog share |
| F1 merchandise update | https://cognizant-agenticweb.devpost.com/updates/48254-alonso-and-stroll-signed-aston-martin-f1-swag-added-to-prize-fund | $13,000 fund, merch detail, 31 days left |
| Office hour 17 December | https://cognizant-agenticweb.devpost.com/updates/48260-new-office-hour-announced-thursday-december-17th-at-9am-pt-5pm-utc | Next office hour, Zoom link |

## Substack articles

| Article | URL | What it gave |
| --- | --- | --- |
| Introducing the Open Agentic Web Challenge | https://worldwideagenticweb.substack.com/p/introducing-the-open-agentic-web | Launch, mission, $13,000, Davos |
| The World Wide Agentic Web | https://worldwideagenticweb.substack.com/p/the-world-wide-agentic-web | Series framing |
| How AI agents negotiate on the open web | https://worldwideagenticweb.substack.com/p/how-ai-agents-negotiate-on-the-open | 3,000 participants by 3 December, arbiter, hotel example |
| What Is the World Wide Agentic Web? | https://worldwideagenticweb.substack.com/p/what-is-the-world-wide-agentic-web | Plain language explainer of the mission and the user's control |

## YouTube

| Video | URL | What it gave |
| --- | --- | --- |
| What it means to Agentify your website, Cognizant | https://www.youtube.com/watch?v=0avLDin5ZYY | 191 seconds, 3,309 views on 16 December, Olivier Francon explains agentify and BYOK |
| The open agentic web, building the internet of AI agents, Cognizant | https://www.youtube.com/watch?v=m7UCs-iEJik | 1,423 seconds, longer session |
| Competitor demos | Search results in `09-competitive-landscape.md` | 19 demo titles and durations |

The YouTube transcript of the intro video could not be downloaded due to a rate limit. The description and title were read from the video page.

## Community built tools and directories referenced

| Tool | URL | Why it matters |
| --- | --- | --- |
| Agent Atlas | https://agent-atlas-phi.vercel.app/ | Directory and trust checker the organizers named as a community validator |
| NANDA Index | https://nandaindex.org/ | Registry where agents find and verify each other |
| Neuro SAN Studio | https://neuro-san.evolution.ml/ | Hosted network design tool, reported down on 15 December |
| Neuro SAN repo | https://github.com/cognizant-ai-lab/neuro-san-studio | Open source multi agent framework |
| Otari | https://otari.ai/ | LLM gateway and BYOK provider |
| Otari repo | https://github.com/mozilla-ai/otari | Open source router |
| Agent Phonebook | https://directory.banksyai.com | Community directory and connection scorecard |

## Sources that were blocked or unavailable

- Devpost behind curl, Cloudflare 403. All Devpost reads used the r.jina.ai reader proxy.
- Project gallery not published.
- YouTube subtitles rate limited.
- Search engines blocked automated queries, so press coverage beyond the official blogs is thin.
- The Devpost forum thread 45972 titled AI had one comment that did not render through the reader proxy.

## Scientific and standards context, optional reading

- Neuro SAN HOCON reference linked from the spec, https://github.com/cognizant-ai-lab/neuro-san/blob/main/docs/agent_hocon_reference.md
- MCP, https://modelcontextprotocol.io
- W3C WebMCP, as referenced in spec section 7
- NANDA and WebAgentica, https://www.media.mit.edu/projects/webagentica/overview/
- ITU-T Study Group 17, https://www.itu.int/en/ITU-T/studygroups/2025-2028/17/Pages/default.aspx
