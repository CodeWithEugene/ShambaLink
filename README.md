# ShambaLink

ShambaLink is an open agentic marketplace for farm inputs, our entry for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/).

A farmer states a need and a private budget in a form. The farmer's agent asks independent agro dealer sites, each on its own origin, for quotes that never see the budget. Deterministic code compares the offers against the private mandate and awards. The farmer approves, the dealer confirms a reservation in its own window, and a receipt closes the loop. A reusable DealerKit template ships as the community contribution.

Status, specification stage. The flagship decision is in [docs/decisions/0001-flagship-shambalink.md](docs/decisions/0001-flagship-shambalink.md). The full specification suite is in [docs/specs/001-shambalink/spec.md](docs/specs/001-shambalink/spec.md).

## How it works

- **Private mandate, not a prompt.** The budget and phone number are entered in a form and held in private context. The model never sees them, and neither does a dealer. The farmer's agent only knows that a mandate exists.
- **Independent dealer sites.** Each agro dealer publishes its own open agentic website on its own origin, with its own manifest, network, price book and site actions. The farmer's agent composes them at the moment of asking, on the farmer's own model and key. No central marketplace takes a cut or decides visibility.
- **Consent on screen.** Before the first contact with a dealer origin the runtime shows a consent card that names the origin, the purpose and the request. The farmer allows or declines.
- **Deterministic award.** The model explains the trade offs. Code checks stock, delivery window and the private budget, ranks the feasible offers and picks the best. When nothing fits the budget it says so and why.
- **Reservation and receipt.** Every irreversible step asks first. The reservation opens the dealer's own window, so the dealer confirms on its own site. A version check and an idempotency key make a repeat return the same receipt instead of a duplicate.
- **Keyless judge mode beside BYOK.** A visitor can bring any OpenAI compatible key through the runtime settings. A judge without a key uses a rate limited publisher funded router on a separate origin. The two paths never share a key.
- **DealerKit.** A template that turns a price book into a conforming agentic shop with actions, a bridge, CORS headers, tests and a deploy guide.

## Why the open agentic web

Smallholder farmers and small agro dealers have no easy way to compare real prices, stock and delivery terms across independent dealers. Prices are opaque, supply moves, and the farmer's budget is the most private and most revealing thing they have. A naive agent asked to fill a `max_price` field will leak it. ShambaLink moves the binding decisions into deterministic code and keeps the budget in the browser.

The open web matters here. Each dealer owns its site and its published network. Any runtime can load it. The farmer's agent composes independent origins without a central intermediary, and other sites can call our public lookups after consent. That is the World Wide Agentic Web working as designed.

## Repository layout

| Path | Contents |
| --- | --- |
| `client/` | The public open agentic website, its agent network, runtime, page UI and the dealer sites. See [client/README.md](client/README.md). |
| `server/` | The optional funded router proxy and backend tools. See [server/README.md](server/README.md). |
| `docs/` | All challenge research, the specification suite, decisions, conformance, submission status and demo notes. See [docs/README.md](docs/README.md). |

## Project docs

- [Research index](docs/research/00-index.md) covers the challenge, hosts, judges, rules, prizes, spec, Stage 1 conformance, toolchain, competition, gaps and winning strategy.
- [ShambaLink specification](docs/specs/001-shambalink/spec.md), with `plan.md`, `tasks.md`, `test-plan.md`, `data-model.md`, `contracts/`, `research.md` and `quickstart.md` in the same folder.
- [Spec template](docs/specs/000-template/spec.md) for new features.
- [Decision 0001, flagship is ShambaLink](docs/decisions/0001-flagship-shambalink.md).
- [AGENTS.md](AGENTS.md) holds the engineering standards, the toolkit routing and the frozen root structure.

## The challenge

The [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/) is hosted by Cognizant with technology contributions from [Cognizant AI Lab](https://www.cognizant.com/us/en/ai-lab), [MIT Media Lab's NANDA program](https://www.media.mit.edu/projects/webagentica/overview/), [Mozilla Otari](https://otari.ai/), [AWS](https://aws.amazon.com/), UT Austin School of Computing, AI Commons and ITU-T Study Group 17.

The brief is to build a working open agentic website with standard open web technologies that conforms to the [open agentic web specification](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md), the Minimum Viable Specification for a Worldwide Agentic Web, MVP Profile 0.3.

A conforming open agentic website publishes a public `.json` file that describes an agent network and its capabilities, a browser runtime that runs the network, an interface where visitors or agents interact with it, and an interface where visitors configure the LLM provider and key. The network can act on the website through site actions, can call other agentic websites after a consent card, and can be called by other agentic websites.

The full challenge brief, rules, prizes and timeline are in [docs/research/01-challenge-brief.md](docs/research/01-challenge-brief.md).

## Planned stack

- Standard open web technologies in the browser, HTML, CSS, JavaScript and JSON, because the specification requires agent networks to execute in the browser.
- TypeScript is the primary language for the site and the browser glue. `pnpm` manages every JavaScript and TypeScript package.
- A small TypeScript proxy for the funded router on a separate origin. Rust is the primary language for any off browser validator or tooling, if added.
- LLM access is bring your own key by default, with a publisher funded, rate limited default for judges.

## Key dates

- Submissions close 11 January 2027 at 8:00 am Pacific Time, which is 16:00 UTC and 19:00 Nairobi time.
- Judging runs from 11 January 2027 to 18 January 2027.
- The site must stay live until 18 January 2027 at 5:00 pm Pacific Time.
- Winners are announced on or around 19 January 2027 at Davos.

## Working on this repo

Agents and contributors must follow `AGENTS.md`. It holds the toolkit routing, the coding rules, and the frozen root structure rule, which allows only `client/`, `server/`, `docs/`, `.gitignore`, `README.md` and `AGENTS.md` at the root.

## Challenge resources

- [Official challenge page](https://cognizant-agenticweb.devpost.com/)
- [Official rules](https://cognizant-agenticweb.devpost.com/rules)
- [The Open Agentic Web](https://worldwideagenticweb.org/)
- [Starter repo, cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web)
- [Minimum viable specification, MVP Profile 0.3](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md)
- [Agentic websites list](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/agentic_websites.md)
- [Quickstart guide](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/quickstart.md)
- [agentify-website skill](https://github.com/cognizant-ai-labs/agentic-web/blob/main/skills/agentify-website/SKILL.md)
- [Neuro SAN Studio](https://github.com/cognizant-ai-lab/neuro-san-studio) and the [hosted version](https://neuro-san.evolution.ml/)
- [Mozilla Otari](https://otari.ai) and its [provider guide](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/providers/otari.md)
- [LLM providers guide](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/providers/providers.md)
- [NANDA Index](https://nandaindex.org/)
