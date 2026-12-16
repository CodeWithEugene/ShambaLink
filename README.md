# Open Agentic Web Challenge

Our entry for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/), hosted by Cognizant with technology contributions from [Cognizant AI Lab](https://www.cognizant.com/us/en/ai-lab), [MIT Media Lab's NANDA program](https://www.media.mit.edu/projects/webagentica/overview/), [Mozilla Otari](https://otari.ai/) and [AWS](https://aws.amazon.com/). This repository holds the open agentic website we are building for it.

## The challenge

The Open Agentic Web Challenge invites developers everywhere to build the open source building blocks of an agentic web, agents that run in the browser on the web technology that already exists, so that agents can discover and connect with other agents and work across platforms. That can mean agentifying a website, creating a tool that helps agents find or trust each other, or building a reusable component the whole community can leverage. Everything built is open source, so the best ideas become part of the foundation everyone builds on next.

The brief is to build a working open agentic website with standard open web technologies that conforms to the [open agentic web specification](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md), the Minimum Viable Specification for a Worldwide Agentic Web, MVP Profile 0.3.

Challenge page, [https://cognizant-agenticweb.devpost.com/](https://cognizant-agenticweb.devpost.com/)

## What to build

A conforming open agentic website is a public website that contains all of the following.

- A publicly accessible conforming `.json` file that describes an agent network and its capabilities, along with an `agent-manifest.json` that identifies the network and its front agent.
- A `runtime` file that can run the agent network in the browser, with no server side agent runtime.
- An interface that allows users or agents to interact with the agent network.
- An optional interface that allows users to configure the LLM provider, model and keys used by the agents. Visitors bring their own key, and the site host does not pay for LLM calls.
- An agent network that can interact with the website through site actions, can optionally interact with other agentic websites through peer links, and can be called by other agentic websites after a consent card.

## Planned stack

- Standard open web technologies in the browser, HTML, CSS, JavaScript and JSON, because the specification requires agent networks to execute in the browser.
- TypeScript is the primary language for the site and the browser glue. `pnpm` manages every JavaScript and TypeScript package.
- Rust is the primary language for everything that runs outside the browser, such as a validator CLI, an optional MCP tool service or shared parsers in `server/crates/`.
- LLM access is bring your own key, with Mozilla Otari as one supported provider and free hackathon credits for registered participants.

The engineering standards, including the spec, test, lint and concurrency rules every feature must meet, are in `AGENTS.md`.

## Requirements

Every submission must satisfy the following.

1. Create a working open agentic website built with standard open web technologies that conforms to the open agentic web specification published at https://github.com/cognizant-ai-labs/agentic-web
2. Make the project publicly accessible, free of charge and without restriction for judging and testing until the end of the judging period.
3. Run consistently in a current web browser and function as depicted in the video and expressed in the text description.
4. Enter the project as original work, or as an existing project that was significantly updated after the start of the submission period.

## What to submit

- A URL to the public open agentic website, containing the conforming `.json` agent network file, the browser `runtime`, the interaction interface and the optional LLM configuration interface.
- A text description explaining the features and functionality of the project.
- A demo video under 2 minutes, showing the project running in a browser, with the entrant explaining the project (not AI generated), publicly visible on YouTube.
- One or more screenshots of the website.
- If Mozilla Otari is used, the email on the Otari account plus a sentence or two on a problem faced with Otari and how it could improve.
- Optional but encouraged, any additional tools or services built while creating the project and shared with the community, described and linked. These are considered under Potential Impact.

## Judging criteria

Stage One is a pass or fail check that the project is a conforming open agentic website.

Stage Two scores four equally weighted criteria.

| Criterion | What judges look for |
| --- | --- |
| Technological implementation | How well the project is built, and how effectively it uses the open agentic web specification |
| Design | Does the project deliver a complete, coherent product experience, not just a technical proof of concept |
| Potential impact | Does the project make a credible, specific case for solving a real problem for a real audience, does the demonstrated solution address it, and does it include tools or services shared with the community |
| Quality of the idea | Is this a creative, non-obvious use of an open agentic website, and does the team show genuine understanding of the problem space |

## Prizes

| Place | Prize | Winners |
| --- | --- | --- |
| First place | $5,000 cash, $1,500 Mozilla Otari credit, swag and social promotion | 1 |
| Second place | $3,000 cash, $750 Mozilla Otari credit, swag and social promotion | 1 |
| Third place | $2,000 cash, $500 Mozilla Otari credit, swag and social promotion | 1 |
| Employee prize | $250 Mozilla Otari credit, swag and social promotion | 1 |

The pool is $10,000 or more in cash plus other prizes. Only eligible employee entrants can win the employee prize.

## Key dates

- Submission period opens November 11, 2026 at 8:00 pm Pacific Time.
- Submissions close January 11, 2027 at 8:00 am Pacific Time, which is 16:00 UTC.
- Judging runs from January 11, 2027 at 10:00 am Pacific Time to January 18, 2027 at 5:00 pm Pacific Time.
- Winners are announced on or around January 19, 2027 at 8:00 am Pacific Time.

## Submission checklist

- [ ] Public site URL. A working, publicly accessible conforming open agentic website, free to test for judges until the judging period ends.
- [ ] Agent network JSON. A publicly accessible conforming `.json` file describing the agent network and its capabilities, plus `agent-manifest.json`.
- [ ] Runtime. The browser runtime file that runs the agent network.
- [ ] Interface. A UI where visitors or agents interact with the agent network, including the LLM and key configuration panel.
- [ ] Interoperability. The agent network interacts with the website, can call peer agentic websites and can be called by other agentic websites.
- [ ] Text description. Explains the features and functionality of the project.
- [ ] Demo video. Under 2 minutes, shows the project running in a browser, entrant explains the project, public on YouTube, no unlicensed third party trademarks, music or material.
- [ ] Screenshots. One or more screenshots of the website.
- [ ] Otari. If Otari is used, the account email plus a short note on a problem faced and how Otari could improve.
- [ ] Shared tools or services. Optional but encouraged. Describe and link any extra community tools built.
- [ ] Devpost form. Completed in full before the deadline.

## Repository layout

| Path | Contents |
| --- | --- |
| `client/` | The public open agentic website, its agent network, runtime and page UI. See [client/README.md](client/README.md). |
| `server/` | Backend tools, optional MCP services, validators and deployment helpers. See [server/README.md](server/README.md). |
| `docs/` | All hackathon documentation, including decisions, architecture, conformance, submission status and demo notes. Kept up to date with every change. See [docs/README.md](docs/README.md). |

## Working on this repo

Agents and contributors must follow `AGENTS.md`. It holds the toolkit routing, the coding rules, and the frozen root structure rule, which allows only `client/`, `server/`, `docs/`, `.gitignore`, `README.md` and `AGENTS.md` at the root.

## Challenge resources

- [Official challenge page](https://cognizant-agenticweb.devpost.com/)
- [Official rules](https://cognizant-agenticweb.devpost.com/rules)
- [The Open Agentic Web](https://worldwideagenticweb.org/)
- [Starter repo, cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web)
- [Vendored starter repo](docs/reference/agentic-web/README.md), a copy of that repo inside this one
- [Minimum viable specification, MVP Profile 0.3](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md)
- [Agentic websites list](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/agentic_websites.md)
- [Quickstart guide](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/quickstart.md)
- [agentify-website skill](https://github.com/cognizant-ai-labs/agentic-web/blob/main/skills/agentify-website/SKILL.md)
- [Neuro SAN Studio](https://github.com/cognizant-ai-lab/neuro-san-studio) and the [hosted version](https://neuro-san.evolution.ml/)
- [Mozilla Otari](https://otari.ai) and its [provider guide](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/providers/otari.md)
- [LLM providers guide](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/providers/providers.md)
- [NANDA Index](https://nandaindex.org/)
