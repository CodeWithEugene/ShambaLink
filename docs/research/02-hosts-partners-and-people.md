# Hosts, partners and people

## Why this matters for winning

The judges are the audience. Their public work shows what they consider serious, useful and novel. The organizers run the office hours and answer the clarifying questions that decide what Stage One accepts. A project that speaks the language of this group, open standards, user control, real world usefulness, safety through code, has an easier time standing out.

## Cognizant and Cognizant AI Lab

Cognizant is the sponsor and administrator. Cognizant AI Lab runs the challenge day to day and contributes the reference implementation, the agent framework and the model routing approach.

- Babak Hodjat, Chief AI Officer at Cognizant. Launched the challenge at Web Summit Lisbon. Wrote the blog posts on consumer agents, agent commerce, the deterministic arbiter and agent negotiation. Judge.
- Olivier Francon, Cognizant AI Lab. Hosts the office hours and answers the technical questions in the Devpost forum and GitHub discussions. Signs as ofrancon on GitHub.
- Paul Jarratt, Cognizant AI Lab. Runs the office hours, the updates and the participant support. Handles the Devpost side.
- Noravee, Cognizant AI Lab, judging by the manager badge and the technical answers. Authored the Stage One conformance check in pull request 224. Answers the hardest conformance questions on Devpost and GitHub.

What they contribute.

- Neuro SAN, an open source framework for multi agent systems, and the hosted Neuro SAN Studio for designing and testing networks.
- The reference runtime in the starter repo, derived from nsdeploy.
- The Cailville demo environment and the commerce Arbiter, a deterministic intermediary for agent negotiation.
- The challenge specification and the conformance tooling.

What they appear to value, inferred from their writing and answers.

- Deterministic code around the model for binding decisions. The arbiter blog makes the case that LLMs should negotiate and coordinate, while code enforces budgets, prices and approvals.
- Real users and real business value, not agent demos.
- Open, inspectable agent instructions and portable networks.
- Safety through visible consent, allow rules and deny by default private context.
- Clear, honest submission text.

Sources, the Devpost rules, the Cognizant AI Lab blog, the launch blog, the office hour summary, the GitHub profile of ofrancon and the authorship of pull request 224.

## MIT Media Lab and the NANDA program

NANDA, the Networked Agents and Decentralized AI program at the MIT Media Lab, contributes research on the infrastructure of the agentic web, discovery, identity and trust.

- Ramesh Raskar, Associate Professor at the MIT Media Lab and founder of the NANDA program. Judge. His public quote frames the mission as portable, inspectable agent programs powered by user authorized resources, tested alongside complementary multi agent frameworks.
- NANDA Index at https://nandaindex.org, a registry where agents find and verify one another.
- WebAgentica research, signed portable agent packages that run in user controlled runtimes.

What they appear to value, inferred.

- Openness and portability of agent programs.
- Inspectability of instructions and capabilities.
- Identity, trust and verification between independent agents.
- User controlled runtimes and resources.
- Research grade clarity about what a design does and does not prove.

Sources, the launch blog, worldwideagenticweb.org, the NANDA project pages linked from the challenge.

## Mozilla and Otari

Mozilla contributes its open web and user control work. Otari is Mozilla.ai's open source LLM router and gateway. The Mozilla team contributed the Otari OAuth connection in release 0.2.2 and runs support in the Mozilla OSAI Discord.

- Raffi Krikorian, CTO of Mozilla. Quoted in the launch blog about getting open source AI tooling into builders hands.
- Toto Bille, Senior Engineer at Mozilla.ai. Judge.
- Otari hosted endpoint at https://api.otari.ai/api/v1, with an EU endpoint at https://eu.api.otari.ai/api/v1. The examples use `alibaba/qwen3.8-flash`.
- Otari credits for the first 100 registrants, exhausted by early December. The organizers said any new round will be announced.
- Mozilla OSAI Discord, channel `#otari-ai`, with the `agentic-hackathon` role.

What they appear to value, inferred.

- Bring your own key, visitor control and user choice.
- Open models and small models that can run cheaply or locally.
- Open source tooling and interoperable standards.
- Privacy and a clear boundary around credentials.

Sources, the starter repo providers docs, the launch blog, office hour Q&A, forum threads 46173 and 46218.

## AWS

AWS contributes cloud infrastructure and agentic AI services. It is a partner in the rules and the launch material. No AWS employee appears among the five named judges.

What it likely wants, inferred.

- Projects that can deploy and scale on ordinary cloud infrastructure.
- Sensible use of hosted models and services.
- Good engineering, observability and security.

Sources, the Devpost rules, the launch blog.

## UT Austin School of Computing

UT Austin contributes academic research in AI and access to researchers.

- Risto Miikkulainen, Professor of Computer Science at UT Austin. Judge. His work spans neural networks, evolutionary computation and multi agent learning.

What he likely values, inferred.

- Technical depth and novelty.
- Rigorous evaluation.
- Learning systems that behave sensibly outside the lab.

Sources, the Devpost judge listing and public faculty profile.

## AI Commons

AI Commons connects a global community of practitioners and works to make the benefits of agentic AI reach builders and communities everywhere.

- Madisen Taylor, Director at AI Commons. Judge.

What this suggests, inferred.

- Inclusion and access.
- Real benefits for under served communities and small organizations.
- Projects that are understandable and usable beyond the developer elite.

Sources, the Devpost judge listing and the AI Commons site linked from the rules.

## United Nations ITU-T Study Group 17

ITU-T Study Group 17 works on security and trust standards. It is named as a supporter in the launch blog and appears in the wider coalition, not in the Devpost partner list.

What this suggests, inferred.

- Standards relevance and security by design are welcome.
- Privacy, identity and trust tooling speaks to a real standards audience.

Sources, the Cognizant launch blog.

## The judges, in one table

| Judge | Role | Public signal | What to show them |
| --- | --- | --- | --- |
| Babak Hodjat | Chief AI Officer, Cognizant | Writes about agent commerce, deterministic arbiters, consumer agents | A real transaction or decision with code enforcing the binding parts |
| Ramesh Raskar | Professor, MIT Media Lab, founder NANDA | WebAgentica, NANDA Index, portable inspectable agents | Published networks, identity and trust, open interop |
| Risto Miikkulainen | Professor, UT Austin | Neural networks, evolutionary computation, multi agent learning | Technical depth, a defensible design, evidence it works |
| Toto Bille | Senior Engineer, Mozilla.ai | Open models, Otari, user control | BYOK, small model compatibility, no lock in |
| Madisen Taylor | Director, AI Commons | Access and community benefit | A real audience, inclusion, shared tooling |

The table is inference, not a rubric. The rubric is in `05-judging-and-what-wins.md`.

Sources, Devpost judge listing, launch blog, public profiles.

## The organizer surface, where answers appear

- Devpost updates, https://cognizant-agenticweb.devpost.com/updates
- Devpost discussions, https://cognizant-agenticweb.devpost.com/forum_topics
- GitHub discussions, https://github.com/cognizant-ai-labs/agentic-web/discussions
- GitHub issues, https://github.com/cognizant-ai-labs/agentic-web/issues
- Slack, invite link on the Devpost resources page
- Mozilla OSAI Discord, channel `#otari-ai`
- Office hours on Zoom, announced in updates. The next one is 17 December 2026 at 9:00 am Pacific, 5:00 pm UTC, 8:00 pm Nairobi.
- Substack, https://worldwideagenticweb.substack.com

## Office hour history

| Date | What happened |
| --- | --- |
| 19 November 2026 | First office hour, 9 to 10 am Pacific. Recorded, promised on Devpost. |
| 24 November 2026 | Two sessions, 9 am and 9 pm Pacific. The written Q&A summary is the single most useful organizer document after the rules. |
| 3 December 2026 | Office hour at 9 am Pacific, with a second call offered if requested. |
| 17 December 2026 | Next office hour, 9 am Pacific, 5 pm UTC. |

Sources, Devpost updates page.

## Reading of the room

Confirmed signals.

- Usefulness is the headline. The organizers said the technology is known to work, the question is where agents add real value.
- The submission text and description are read first.
- An automated script filters invalid submissions before judging.
- Multiple submissions are welcome.
- A site funded default router is allowed, but a visitor key must never be replaced by a publisher key.
- Winners are expected at Davos and sites that keep running are a strong signal.

Inferred signals.

- The judges are likely to reward a project that connects the challenge mission to a credible community, not another developer facing dashboard.
- Safety and privacy done in code will read as maturity to Cognizant and Mozilla.
- Open standards and inspectability will read as maturity to NANDA and MIT.
- A polished, warm, human product will read as maturity to AI Commons and to the design criterion.
- A project that needs a 70B model to work will read as fragile to Mozilla and to judges testing with small models.
