# Challenge brief

## Identity

- Name, Open Agentic Web Challenge.
- Devpost page, https://cognizant-agenticweb.devpost.com/
- Initiative site, https://worldwideagenticweb.org/
- Starter repo, https://github.com/cognizant-ai-labs/agentic-web
- Specification, Minimum Viable Specification for a Worldwide Agentic Web, MVP Profile 0.3, dated 18 November 2026.
- Host, Cognizant Technology Solutions Corporation, 300 Frank W. Burr Blvd., Teaneck, NJ 07666.
- Partners, Cognizant AI Lab, MIT Media Lab NANDA, Mozilla and Mozilla Otari, AWS, UT Austin School of Computing, AI Commons and United Nations ITU-T Study Group 17.
- Launch, Web Summit Lisbon, 12 November 2026, by Babak Hodjat, Chief AI Officer at Cognizant.
- Status, first edition and first in a series of World Wide Agentic Web builder events.

Sources, Devpost rules, Devpost overview, the worldwideagenticweb.org home page, the Cognizant AI Lab launch blog.

## Mission, in the hosts own framing

The web let any business publish and speak for itself. As agents become the route through which people search, compare and buy, visibility must not depend on the integrations and commercial deals of a few agent platforms. The challenge asks builders to make agentic websites that can represent a business directly, discover and connect with other agents, and work across platforms on the open web.

The official framing has two tracks.

1. Agentify existing websites, so a business can represent its content and services through its own agents.
2. Build technology components for the World Wide Agentic Web, such as discovery, identity and trust, interoperability, transactions, negotiation, governance and policy tooling, or real world applications.

The Devpost rules do not split categories or prizes by track. Both tracks compete for the same three prizes. The tracks are useful for positioning, not for choosing a different scoring path.

Sources, worldwideagenticweb.org, Devpost overview, Cognizant launch blog.

## What to build

A working open agentic website built with standard open web technologies that conforms to the MVP specification.

At minimum, the site publishes all of the following.

- A public, CORS enabled `agent-manifest.json` that names the network, its front agent and its published network file.
- A public, resolved, data only agent network file, either HOCON or JSON, that describes the agents, their instructions, their tools and their JSON Schema inputs.
- A browser runtime that loads the network and runs it in the visitor's browser.
- An interface where visitors or agents talk to the network.
- An optional interface where the visitor chooses the LLM provider, model and key. Bring your own key is the default posture. A site funded default router is allowed.
- At least one grounded capability, a site action, an MCP tool, a coded tool or a toolbox tool that the agents can call.
- Optional peer links, so the network can call other published networks after a consent card, and can be called by other agentic websites through a bridge.

The site may use backend services, but the agent network itself must execute in the browser. The published instructions and tool schemas are public by design. Secrets, prices and private data belong in site code or a server, exposed through actions or authenticated MCP.

Sources, Devpost overview and rules, the specification, the starter repo README and FAQ.

## What to submit

- The public URL to the open agentic website.
- A text description explaining the features and functionality.
- A demo video, under 2 minutes, public on YouTube, showing the project running in a browser, with the entrant explaining the project. Real footage is required. TTS voiceover is allowed. AI generated video of a website is not.
- One or more screenshots of the website.
- If Otari is used, the email on the Otari account and a sentence or two about a problem faced with Otari and how it could improve.
- Optional but encouraged, additional tools or services built while creating the project and shared with the community, described and linked. These count under Potential Impact.

The submission form also asks whether the entrant or team members are employees of Cognizant, Mozilla or AWS. That field was made optional after a bug report.

Sources, Devpost rules, forum thread 46136, forum thread 46023, office hour Q&A.

## Dates

| Event | Date and time |
| --- | --- |
| Submission period opens | 11 November 2026, 8:00 pm Pacific Time |
| Submissions close | 11 January 2027, 8:00 am Pacific Time, which is 16:00 UTC |
| Judging period | 11 January 2027, 10:00 am Pacific Time to 18 January 2027, 5:00 pm Pacific Time |
| Site availability for judging | Until 18 January 2027, 5:00 pm Pacific Time |
| Winners announced | On or around 19 January 2027, 8:00 am Pacific Time, at Davos |

The Devpost page displays the deadline as 11 January 2027 at 11:00 am Eastern, which is the same moment. Kenya is UTC+3, so the deadline is 11 January 2027 at 19:00 Nairobi time.

Sources, Devpost rules, Devpost header, worldwideagenticweb.org, office hour Q&A.

## Prizes

| Place | Cash | Credits and goods | Winners |
| --- | --- | --- | --- |
| First | $5,000 | $1,500 Mozilla Otari credit, replica F1 helmet, signed Alonso and Stroll cap, team pullover | 1 |
| Second | $3,000 | $750 Mozilla Otari credit, signed cap, team pullover | 1 |
| Third | $2,000 | $500 Mozilla Otari credit, signed cap | 1 |
| Employee | None | $250 Mozilla Otari credit, swag, social promotion | 1 |

Total cash is $10,000. Total Otari credits are $3,000 including the employee prize, which brings the advertised fund to $13,000. A submission can win at most one prize. An entrant may enter multiple submissions if they are substantially different. Employee entrants can only win the employee prize.

The Otari credits for the first 100 registrants were exhausted by early December. A new round may be announced. The prizes are paid through Devpost after identity and tax verification.

Sources, Devpost rules, Devpost update of 11 December 2026 about the F1 merchandise, forum thread 46173, office hour Q&A.

## Judging

Stage One is pass or fail conformance with the MVP specification and the submission requirements. An official validation script is promised before the deadline. A draft implementation exists in pull request 224 and defines 28 checks.

Stage Two scores four equally weighted criteria.

- Technological implementation.
- Design.
- Potential impact, including tools or services shared with the community.
- Quality of the idea.

The office hour Q&A splits community contribution out as a fifth bullet, but the rules fold it into Potential Impact. Either way, community tooling is scored.

Tie breaking compares the first criterion, Technological Implementation, then the next, and so on, then the judging panel votes.

Sources, Devpost rules, office hour Q&A.

## What the organizers say they want

- Usefulness over technical demonstration.
- A problem that a plain website cannot solve, shown with agents.
- A complete product experience, not a proof of concept.
- Interoperability the judges can see, with consent cards.
- Real footage in the video, and a clear explanation of the problem.
- A site that stays live after the challenge, because it is a signal of real value.
- A submission text that addresses each criterion, because it may be read before, or instead of, a deep code review.

Sources, office hour Q&A of 24 November 2026, forum answers.

## Eligibility, in brief

- Individuals at the age of majority where they live, teams of eligible individuals, and organizations.
- Not open to residents of, or organizations in, prohibited jurisdictions. Brazil, Quebec, Russia, Crimea, Cuba, Iran, North Korea and other comprehensively sanctioned territories are named. Kenya is not named.
- Employees of the sponsor, partners and affiliates can win only the employee prize.
- Under 18 entrants need a parent or guardian to register and team with them, on the organizers advice.
- Projects must be new, or significantly updated after the start of the submission period.
- Original work, no violation of third party rights, and authorized use of any third party API or data.

Sources, Devpost rules, office hour Q&A, forum thread 46192.

## What is not required

- A public source repository. A public site is enough. The Resources FAQ wording about open source was removed after a clarification.
- A particular license.
- An `actions.json` file. The spec defines no such file. Actions are registered in `agent-manifest.json` under an `actions` block.
- A default model. Judges have their own keys. A fallback is optional.
- Otari, Neuro SAN, NANDA or any partner technology. They are optional starting points.

Sources, forum threads 46023 and 46157, office hour Q&A.

## Why this challenge matters beyond the prize money

- Winners are announced at Davos, in front of the World Economic Forum audience.
- Cognizant, Mozilla, MIT and AWS amplify winners through blogs and social promotion.
- The first event in a series creates a position for the next one.
- A public, open, working agentic site is a portfolio piece in a field that is still forming.
- The organizers are watching entries during the challenge and may feature inspiring examples with permission, although they do not judge.

Sources, worldwideagenticweb.org, launch blog, office hour Q&A.

## A note on the earlier template language

The earlier project template mentioned Jira, Atlassian and Forge tools. This challenge has no Atlassian component. The software that matters here is Node.js 22 or newer, a current Chrome or Chromium, the starter repo, an OpenAI compatible model provider or Otari, and a static host that can send CORS headers. Section 8 of `08-starter-repo-and-toolchain.md` lists the exact commands.
