# ShambaLink

ShambaLink is an open agentic marketplace for farm inputs, our entry for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/).

Neighbours put their seed and fertiliser orders into one delivery. The organiser sends a link, each household adds an order on its own phone, and the organiser's agent asks independent agro dealer sites, each on its own origin, to quote the whole order. Each phone then checks its own share against its own private budget and sends back only a signed yes or no. When everyone agrees, the organiser approves, the dealer confirms a reservation in its own window, and a receipt closes the loop. One farmer can also use it alone. A reusable DealerKit template ships as the community contribution.

**Live.** [shambalink.codewitheugene.top](https://shambalink.codewitheugene.top), with three sample dealers, each its own open agentic website, at [kitale.shambalink.codewitheugene.top](https://kitale.shambalink.codewitheugene.top), [eldoret.shambalink.codewitheugene.top](https://eldoret.shambalink.codewitheugene.top) and [molo.shambalink.codewitheugene.top](https://molo.shambalink.codewitheugene.top).

**Status.** Built and tested. 179 automated tests pass, 37 of them in a real browser. With a real model each main flow passed 10 of 10 runs, recorded with the earlier failures in [docs/measurements.md](docs/measurements.md). When the site's AI allowance runs out, a scripted guide completes every flow and says that no AI model answered. See [docs/conformance.md](docs/conformance.md) and [docs/submission.md](docs/submission.md).

## How it works

- **Order with neighbours.** Up to eight households join one order through links, with no server. Delivery is paid once. Each neighbour's own page checks the plan against published prices and their own private budget, and answers only yes or no.
- **A private budget, not a prompt.** The budget is typed in a form and stays in the browser tab. No AI model and no dealer ever sees it. The assistant only learns whether each quote fits.
- **Independent dealer sites.** Each agro dealer publishes its own open agentic website on its own origin, with its own manifest, network, price book and site actions. The farmer's agent composes them at the moment of asking, on the farmer's own model and key. No central marketplace takes a cut or decides visibility.
- **Consent on screen.** Before the first contact with a dealer origin the runtime shows a consent card that names the origin, the purpose and the request. The farmer allows or declines.
- **Verified quotes and a deterministic award.** Each dealer answers with a quote reference. ShambaLink recomputes every quote from the dealer's public price list and keeps it only if the reference matches, so no price passes through the model. Code ranks the quotes against the private budget.
- **Two agents.** `shamba_agent` talks to the farmer. `reservation_desk` alone can approve and reserve, so the agent that chats cannot run an irreversible action by mistake.
- **Reservation and receipt.** ShambaLink's dialog asks first, then the dealer's own window opens on the dealer's site, where the buyer types their name and phone. The reservation number is derived from an idempotency key, so ShambaLink can check it and a repeat returns the same one.
- **Keyless judge mode beside BYOK.** A visitor can bring any OpenAI compatible key through the runtime settings. A judge without a key uses a rate limited publisher funded router on a separate origin. The two paths never share a key.
- **Costs in bags of maize.** The assistant asks another team's agentic website, Mzigo Price Oracle, for the county maize price and checks it against that site's published figures.
- **DealerKit.** A template that turns a price book into a conforming agentic shop with actions, a bridge, CORS headers, tests and a deploy guide.

## Why the open agentic web

A household that needs a few bags pays a whole delivery alone. Sharing one means trusting somebody with the sums and telling neighbours what you can afford. A group order also crosses parties who share no platform, several households and several shops. The budget is the most private thing each of them has. A naive agent asked to fill a `max_price` field will leak it. ShambaLink moves the binding decisions into deterministic code and keeps the budget in the browser.

The open web matters here. Each dealer owns its site and its published network. Any runtime can load it. The farmer's agent composes independent origins without a central intermediary, and other sites can call our public lookups after consent. That is the World Wide Agentic Web working as designed.

## Repository layout

| Path | Contents |
| --- | --- |
| `client/` | The public open agentic website, its agent network, runtime, page UI and the dealer sites. See [client/README.md](client/README.md). |
| `server/` | The optional funded router proxy and backend tools. See [server/README.md](server/README.md). |
| `docs/` | All challenge research, the specification suite, decisions, conformance, submission status and demo notes. See [docs/README.md](docs/README.md). |

## Run it

```bash
cd client && pnpm install && pnpm run build:local && pnpm run serve
```

Then open http://127.0.0.1:8080/. The four sites run on their own local origins with a scripted model, so no key is needed. `pnpm run gates -- --e2e` runs every check. More in [client/README.md](client/README.md).

## Project docs

- [Architecture](docs/architecture.md), [product](docs/product.md), [conformance](docs/conformance.md), [measurements](docs/measurements.md), [submission](docs/submission.md) and the [demo script](docs/demo.md).
- [ShambaLink specification](docs/specs/001-shambalink/spec.md), with `plan.md`, `tasks.md`, `test-plan.md`, `data-model.md`, `contracts/`, `research.md` and `quickstart.md` in the same folder.
- [Decision records](docs/decisions/), 0001 to 0011.
- [Neighbour group specification](docs/specs/002-neighbour-group/spec.md) and [maize price specification](docs/specs/003-maize-price/spec.md).
- [DealerKit](client/dealerkit/README.md), the community contribution.
- [Research index](docs/research/00-index.md) on the challenge, rules, judging, spec, Stage One, competition and strategy.
- [AGENTS.md](AGENTS.md) holds the engineering standards, the toolkit routing and the frozen root structure.

## The challenge

The [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/) is hosted by Cognizant with technology contributions from [Cognizant AI Lab](https://www.cognizant.com/us/en/ai-lab), [MIT Media Lab's NANDA program](https://www.media.mit.edu/projects/webagentica/overview/), [Mozilla Otari](https://otari.ai/), [AWS](https://aws.amazon.com/), UT Austin School of Computing, AI Commons and ITU-T Study Group 17.

The brief is to build a working open agentic website with standard open web technologies that conforms to the [open agentic web specification](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md), the Minimum Viable Specification for a Worldwide Agentic Web, MVP Profile 0.3.

A conforming open agentic website publishes a public `.json` file that describes an agent network and its capabilities, a browser runtime that runs the network, an interface where visitors or agents interact with it, and an interface where visitors configure the LLM provider and key. The network can act on the website through site actions, can call other agentic websites after a consent card, and can be called by other agentic websites.

The full challenge brief, rules, prizes and timeline are in [docs/research/01-challenge-brief.md](docs/research/01-challenge-brief.md).

## Stack

- Standard web platform code in the browser, meaning HTML, CSS and JavaScript ES modules with JSDoc types checked by `tsc` in strict mode, and the reference browser runtime, unchanged.
- Agent networks in HOCON, built into resolved JSON by the agentify skill's build script.
- A TypeScript Cloudflare Worker for the publisher funded router, with Workers KV counters.
- Cloudflare Workers static assets for hosting, with `_headers` for CORS and policies.
- Tests with `node --test`, `fast-check`, Ajv, Playwright and axe-core. `pnpm` for every package.

## Key dates

- Submissions close 11 January 2027 at 8:00 am Pacific Time, which is 16:00 UTC and 19:00 Nairobi time.
- Judging runs from 11 January 2027 to 18 January 2027.
- The site must stay live until 18 January 2027 at 5:00 pm Pacific Time.
- Winners are announced on or around 19 January 2027 at Davos.

## Working on this repo

Agents and contributors must follow `AGENTS.md`. It holds the toolkit routing, the coding rules, and the frozen root structure rule, which allows only `client/`, `server/`, `docs/`, `.gitignore`, `README.md`, `AGENTS.md` and `LICENSE` at the root.

## Licence

Copyright 2026 Eugene Gabriel. Apache License 2.0, see [LICENSE](LICENSE). The starter repository in `docs/reference/agentic-web`, including the runtime, belongs to its authors and keeps its own Apache 2.0 licence.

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
