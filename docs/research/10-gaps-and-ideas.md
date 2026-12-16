# Gaps and ideas

This file turns the evidence into candidate products and ranks them. It is a menu and a recommendation, not a decision. The decision belongs in `docs/decisions/`.

## How each idea was scored

Each candidate is scored against the four criteria plus feasibility and fit with the challenge mission. Scores are 1 to 5, where 5 is strongest. They are judgement calls from the evidence, not measurements.

- Tech, how well it can use the specification and show depth.
- Design, how much a real product experience can shine.
- Impact, how credible and specific the audience and problem are.
- Idea, how non obvious and fresh it is compared with the 166 listed sites.
- Build, feasibility for a small team in about three weeks, 5 is easiest.
- Mission, how directly it serves the hosts mission that every small business and person can be discovered and served through open agents.

## The openings, in order of evidence

### Opening 1, smallholder agriculture and the input market

The directory has almost nothing for farms, inputs, extension or produce aggregation. Yet the challenge mission is literally that every small business should be discoverable and compete for customers, and the launch material repeatedly names the independent shop and the small retailer. Africa, South Asia and Latin America have hundreds of millions of smallholder farmers buying seed, fertiliser, feed and services, and selling produce, often at prices set by whoever picks up the phone. An agent that compares real offers across independent dealer sites, negotiates inside a private budget, and reserves stock with a consent card is a direct answer to the mission, and a domain the field has ignored.

The safety angle is real and codeable. An LLM must never disclose the farmer's ceiling. A sealed offer protocol and a deterministic award do that.

### Opening 2, savings groups and community finance

Chamas, SACCOs, stokvels, tandas and rotating savings groups are how a large share of the world saves and borrows. No listed entry models a group's agent interacting with a lender, a supplier or a member's business. Privacy of member balances is a first class feature, which suits private context and deny by default rules. The risk is regulatory sensitivity and the need for a careful fictional or consent based demo.

### Opening 3, informal transport and last mile logistics for small business

Boda, tuk tuk, matatu and parcel couriers. Travel entries are flights, hotels and experiences. A small shop's agent asking three independent courier sites for a price and a pickup window, with consent per courier and a confirmation before booking, is a clear, visual, mobile first use case. It pairs naturally with a small shop or market vendor site.

### Opening 4, health navigation for patients across providers

A patient's agent comparing clinics, costs, waiting times and coverage, and booking a referral after consent, with the patient's details held in private context. The directory has about a dozen health entries but none doing cross provider navigation for a patient. It is high impact and high trust, but the regulatory and privacy care is steep, and a wrong demo in health can hurt credibility.

### Opening 5, small business BYOK onboarding and a dealer or shop template

Many listed sites are one off demos. A polished, one command template that turns any small business's product list into a conforming agentic shop, with actions, bridge, CORS headers, a deploy guide and tests, would be a genuine community contribution, and it feeds the flagship. On its own it is a developer tool, which is crowded, but paired with a real business story it is strong.

### Opening 6, cross border trade paperwork for small exporters

Customs, freight quotes, document checklists and compliance. Real and hard. The risk is data access and the complexity of multi jurisdiction rules in three weeks.

### Opening 7, local public services on low bandwidth phones

The civic desks are excellent but mostly for Germany, Korea, India and Brazil, and often heavy. A mobile first, low bandwidth guide for a Kenyan or East African service, with a plain language answer and an agent that can fill a form and submit after confirmation, is useful. The risk is that it reads as another civic guide, and it needs accurate source data.

## The candidate table

| Candidate | Tech | Design | Impact | Idea | Build | Mission | Total |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A, ShambaLink, farmer to agro dealer agentic marketplace | 5 | 5 | 5 | 5 | 3 | 5 | 28 |
| B, ChamaDesk, group finance and lender agent | 5 | 4 | 5 | 5 | 3 | 5 | 27 |
| C, SokoRoute, small shop to courier sites | 4 | 5 | 4 | 4 | 4 | 5 | 26 |
| D, ClinicPath, patient provider navigation | 4 | 4 | 5 | 4 | 3 | 4 | 24 |
| E, DealerKit, one command agentic shop template with the flagship | 4 | 3 | 4 | 3 | 5 | 5 | 24 |
| F, ExportDesk, cross border paperwork | 4 | 3 | 4 | 4 | 2 | 4 | 21 |
| G, MtaaGuide, low bandwidth local service agent | 3 | 4 | 5 | 2 | 4 | 4 | 22 |
| H, A validator or directory | 3 | 2 | 2 | 1 | 4 | 2 | 14 |

## The recommendation, A, ShambaLink

Working title, ShambaLink. A farmer facing agentic marketplace for farm inputs and produce.

### The problem

A smallholder farmer in Kenya or Tanzania, or a small agri dealer in a rural town, has no easy way to compare the real price, stock and delivery terms of several independent dealers. Prices are opaque, offers change with supply, and the person who picks up the phone or drives to town sets the terms. The farmer's budget is the most private and most revealing thing they have. A naive shopping agent leaks it, as one entrant measured, because a model asked to fill a `max_price` field will put the true ceiling into it nine times out of nine. This is a real, measured, specific problem, and it is exactly the problem Cognizant AI Lab's arbiter work set out to solve.

### The product

A public open agentic website with three faces.

1. A farmer site. The farmer states a need, for example, "maize seed for two acres, top dressing fertiliser, budget KSh 18,000, deliver to Kitale by Friday". The farmer's budget and phone number are entered in a form and stored as private values, not in chat. A budget mandate is created with a short lived token.
2. An agent network that discovers and asks independent dealer sites. Each dealer site is a separate origin, published by the dealer or seeded as a partner. The agent asks for a quote with a plain request that never contains the budget. The dealer's network answers with a price, stock and delivery window, drawn from its own price book through a site action or bridge read.
3. A deterministic award. When the quotes return, code compares them against the private mandate, picks the best feasible basket, and shows the farmer the offers with sources. The model explains, the code decides. On accept, a reservation is requested from the winning dealer, with the dealer's own confirmation window, and a receipt is shown.

### Why it uses the open agentic web rather than a normal app

- Each dealer is an independent origin with its own published network. The farmer's agent composes them at the moment of asking, in the farmer's browser, on the farmer's model and key. No central marketplace takes a cut or decides visibility.
- The safety properties come from the architecture, private context that never reaches the model, consent per dealer origin, sealed or minimum disclosure offers, deterministic comparison, human approval before anything binding.
- It is mobile first and low bandwidth, a design constraint the office hour explicitly praised.
- It runs keyless for judges through a small publisher funded proxy with tight rate limits, and on a 3B class model, because it is a few simple agents.

### Why it wins the rubric

| Criterion | How ShambaLink scores |
| --- | --- |
| Technological implementation | Multiple networks, a caller and several partners, real actions, a bridge with a write window, private context with named fields and both directions, a deterministic award in code, sealed bids or minimum disclosure, a receipt, tests on small and large models |
| Design | A warm, simple, mobile first product with a clear story, suggested questions, a budget form, a quote comparison table, a consent card and a confirmation, designed in Kiswahili and English |
| Potential impact | A named audience, a measured failure mode, real prices and stocks, a reusable dealer template any dealer can adopt in an afternoon, plus a merchant starter kit shared with the community |
| Quality of the idea | The challenge field is building validators, directories and generic procurement for developers. ShambaLink applies the hosts own arbiter insight to the audience their mission names, small businesses and farmers, where nobody else is. |

### The community contribution

- DealerKit, the the small business agentify template built while making the dealer websites, released with a guide so any agro dealer can publish a conforming site.
- A sealed offer action helper other sites can adopt.
- A public measurements write up, small model against frontier, budget leak attempts, latency by region.

### Key risks and how to answer them

| Risk | Response |
| --- | --- |
| No real dealer sites exist to call | Publish three to four realistic dealer partner sites ourselves on separate origins using independent brands, and clearly label the data as demo or seeded sample data, which the organizers allow. Invite a real dealer later |
| LLM leaks the budget | The budget never enters chat, only a form and private context. The award is deterministic and the model never needs the ceiling. Test with a scripted adversarial model |
| Screen looks like a generic commerce demo | Lead with the farmer story and the measured budget leak. Make the private mandate and sealed offers visible in the UI |
| Needs a strong model | Keep three simple agents with one job each, test on small models, show it works on a 3B class model |
| Time, about three weeks | Reuse the agentify templates and runtime, build the dealer sites from one parameterized template, keep the flagship narrow before polishing |

### The kill criteria

Abandon or narrow ShambaLink if after the first working vertical slice the farmer flow needs more than three agents, or the dealer partner template takes more than two days to produce, or the small model fails the happy path more than one time in five.

## Runner up, B, ChamaDesk

An agentic site for a savings group, with a group's agent asking a regulated lender, a supplier and a training provider for quotes, and a member's private balances held out of the model. Strong and novel. The risks are regulatory sensitivity, the need to be very careful not to look like a real loan product, and a more abstract story than a farmer buying seed. It is a good second submission if the rules allow a substantially different project and time permits.

## Runner up, C, SokoRoute

A small shop's agent asking three independent courier sites for a price and a pickup window, with consent per courier and a confirmation before booking. Easiest to build, very visual, and pairs with ShambaLink as a second submission or as a partner. Less bold than A, and closer to existing travel and commerce entries.

## What not to build

- Another validator, directory or trust checker.
- A developer tool with no human user.
- A generic procurement desk for companies.
- A chatbot wrapping a single API.
- A dashboard that shows agent internals to no purpose.
- A project that depends on a real paid API key the judge must supply before seeing anything.

## The second submission decision

If the flagship is on track by 2 January, a second submission is worth it only if it is genuinely different and costs at most a third of the remaining effort. The best second candidate is C, SokoRoute, because it shares the dealer template and the consent card work, can be built from the same infrastructure, and targets a different user and criterion mix. It must not risk the flagship.

## The next step

Decide between A and a deliberate alternative in `docs/decisions/`, then write the first feature spec from `docs/specs/000-template/`. Until that decision, no feature code.
