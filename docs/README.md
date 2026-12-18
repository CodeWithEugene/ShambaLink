# Docs

This folder holds all documentation for our Open Agentic Web Challenge entry. It is the single source of truth for what we built, why we built it that way, and where we stand against the submission requirements.

## The rule for this folder

This folder must always be kept up to date. Any change, decision or lesson learned gets written here in the same pull request or commit that makes the change, not later, and not from memory.

Update this folder when any of the following happens.

- We choose, change or drop a technology, library, provider or model.
- We make a design or architecture decision, including the options we rejected and why.
- We change the agent network design, the site actions we expose or the peer sites we link.
- We discover a constraint, a limitation or a blocked path, such as a spec MUST, a CORS limit or a host restriction.
- We make a trade off to save time, and we accept the debt that comes with it.
- We change what the demo video shows, or how judges reach the site.
- We finish a milestone or miss one.

If a document here disagrees with the code, the code is wrong or the document is stale. Fix whichever is out of date before moving on.

## Start here

- [architecture.md](architecture.md), how the four sites, the two agents, the router and the runtime fit together.
- [product.md](product.md), the problem, the people and the moment the open agentic web changes the outcome.
- [conformance.md](conformance.md), every Stage One check and section 6 interoperability item with its proof.
- [measurements.md](measurements.md), load, size, model call and coverage numbers.
- [submission.md](submission.md), the Devpost checklist and the draft description.
- [demo.md](demo.md), the video script.
- [specs/001-shambalink/spec.md](specs/001-shambalink/spec.md), the specification suite, amended to match the build.
- [decisions/](decisions/), why the code is the way it is.
- [screenshots/](screenshots/), for the submission.
- [research/00-index.md](research/00-index.md), the challenge research.
- [audit/README.md](audit/README.md), the 18 December 2026 audit, the official checker result, the prior hackathon winners, the product, market and technical critique, the knowns register and the plan to first place.

## Suggested layout

Create these files as the work needs them, and do not create empty placeholders.

| File or folder | Purpose |
| --- | --- |
| `specs/` | One folder per feature at `docs/specs/NNN-short-name/` with `spec.md`, `plan.md`, `tasks.md` and `test-plan.md`, as section 4 of `AGENTS.md` says |
| `decisions/` | One short record per significant decision, with context, the choice we made, the alternatives, and the consequences |
| `architecture.md` | System overview, the path from the page through the browser runtime to site actions, peer sites and LLM providers, and the published files |
| `product.md` | The problem, the audience, the user flow, and the specific moment where the agentic web changes the outcome |
| `conformance.md` | Living checklist against the MVP Profile 0.3 MUSTs, with the test or script that proves each one |
| `submission.md` | Living status of the submission checklist, with owners and dates |
| `demo.md` | Demo video script and storyboard, kept under the 2 minute limit |
| `research/` | Findings on the spec, Neuro SAN, Otari, NANDA Index, MCP and WebMCP, CORS or anything else we had to look up |
| `reference/` | Vendored copies of upstream material we build against, such as the agentic-web starter repo |
| `meetings/` | Short dated notes from build sessions and calls, with the decisions pulled out |

## Linking

Link out to the code rather than copying it. Point at the file and function that implements a decision, so a reader can check the claim. Keep each document readable in one sitting.

See the [root README](../README.md) for the challenge brief, prizes, judging criteria and submission checklist.
