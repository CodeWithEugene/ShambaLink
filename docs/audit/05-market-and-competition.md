# Market, impact and competition

This file looks at whether the product makes money, whether it matters, how it compares with the 179 listed sites, and where the differentiation is real and where it is fragile. It also answers the question the user asked directly. If first place needs a totally different product, is that what we should do.

## 1. The market

### The buyer side

Smallholder farmers in Kenya and across East Africa buy seed, fertiliser, feed and crop protection every season. The buyer is price sensitive, mobile first, often on a low bandwidth prepaid connection, and often deals with a dealer who sets the terms. Prices move with supply, inflation and the season. A farmer who telephones three dealers and compares has information, but most do not, and the cost of comparing is time and phone credit.

### The seller side

Independent agro dealers are small businesses, often one or a few shops in a town. They compete on price, stock and delivery. They are invisible on the agentic web today. Joining a closed marketplace means fees and an algorithm that decides who is seen. Publishing their own site with DealerKit means they stay independent, keep their brand and their customer relationship, and become discoverable by any agent.

### The structural fit with the open agentic web

- The dealer owns the site and the published network. No central platform takes a cut or decides visibility.
- The farmer's agent composes the dealers at the moment of asking, on the farmer's own key.
- The quote format and the pricing rule are open, so prices are public and checkable.
- The privacy property comes from the architecture, not from a promise. The budget stays in the browser.

This is a near perfect fit with the challenge mission and the hosts' own thesis. The hosts wrote that binding decisions belong in deterministic code and that open agents should let every small business compete. ShambaLink is that thesis in a farmer's hands.

### The business model is not yet written down

This is a real gap under Potential Impact, not because the hackathon requires revenue, but because the judges asked to score "a credible, specific case for solving a real problem for a real audience". A judge who asks "how does this sustain itself" should find an answer.

Candidate models, in order of fit.

1. **Free for farmers and dealers, paid by institutions.** Cooperatives, county extension offices, input suppliers and agricultural NGOs pay for a branded DealerKit deployment and a dashboard. The farmer site stays free. This fits the mission and the open web.
2. **DealerKit hosting and support.** Anyone can self host DealerKit because it is Apache 2.0. A paid managed deploy with a domain, monitoring and a price book editor is a small recurring service for a dealer who cannot run Node.
3. **A verification and settlement layer later.** The quote format and the deterministic award make a trusted settlement rail possible. Payments and credit are out of scope now, but the open format is the groundwork.
4. **Not a transaction fee on the farmer.** A commission would make It a central marketplace, which is exactly what the product is designed not to be.

Say one of these in the submission in a single sentence, clearly labelled as a path, not as a claim.

### Market risks

- Connectivity and smartphone penetration in rural areas. Addressed by a low bandwidth, phone first design.
- Trust. A farmer may not trust an AI assistant with a purchase. Addressed by the double confirmation, the dealer's own window, and payment on delivery.
- Dealer adoption. A dealer will not publish a site without customers. This is a cold start problem. A cooperative or county extension office is the likely seed. Say this honestly.
- Data accuracy. A dealer's published price must be current. The version check and the quote reference catch stale prices at reservation. A real deployment needs a light price book editing tool. That is DealerKit's next feature.
- Regulation. Reservations and no payments keep the product clear of payment and credit regulation.

## 2. Impact evidence

What the submission can honestly claim today.

- A named audience, smallholder farmers and independent agro dealers in Trans Nzoia and the wider Rift Valley.
- A concrete harm, the budget leak and the opaque price.
- A demonstrated outcome, a completed quote comparison and a reservation with a receipt.
- A reusable asset, DealerKit, and an open quote format.
- A privacy story enforced in code and proven by tests.
- A price spread in the demo data. For the demo need of two bags of maize seed and two bags of CAN, delivered, Eldoret is 16,600, Kitale is 17,500, and Molo cannot supply the second bag of CAN. That is illustrative of what comparison buys a farmer. Label it as sample data.

What the submission cannot honestly claim.

- Real users. There are none yet.
- Real dealers. There are none yet.
- Real prices. They are sample prices.
- A measured budget leak at large scale.

What would raise the impact score fastest.

1. One real agro dealer or cooperative who agrees to a named conversation and a one line quote. Even if their real price book cannot be published, a sentence from a real dealer changes the story.
2. One real public statistic with a source, for example the share of the population that depends on agriculture, or the number of registered agro dealers, from a credible public source such as the Kenya National Bureau of Statistics or the FAO. One or two numbers, clearly cited.
3. A short public write up of the budget leak experiment with a real model.
4. DealerKit published and listed so another builder can adopt it in an afternoon.

## 3. The competitive landscape, refreshed to 179 entries

The directory at `docs/agentic_websites.md` on main had 179 URL rows today. 13 new rows since 16 December. ShambaLink is not among them. No agriculture entry is among them. This was true on the day of the audit only. By 30 December the directory had agriculture entries, and ShambaLink was listed.

### The clusters today

- **Trust, security, identity, conformance.** Still the largest cluster. Agent Atlas, NandaSeal, ScopeGate, MeshWeave, AegisWeave, FactGate, Agent Customs, Agent Crash Test, AgentGuard, TrustDesk, RungLab, Petri, Open Agentic Guard, VeriForge, AgentTrust, Knot Verified, SVA Open Agentic Web Node and more.
- **Discovery and directories.** Rayo, Gatehouse, Holovessel, AgentHub style hubs, Deadline Desk.
- **Procurement, negotiation, private ceilings and sealed bids.** This is the cluster that matters most to us and it is now crowded. OpenRFQ Procurement Desk sends one RFQ to three supplier sites on their own origins, each after a consent card, with quotes sealed until the window closes and an award in browser code, and the budget never leaves the buyer. AegisWeave does policy bound sealed bid multi agent procurement with a destination scoped sly_data firewall. Mandate Desk does private ceiling sealed bid buying across other people's open peers. Tally House is a public arbiter any site can call where a buyer's private cap meets sellers' sealed terms. ColdRelay Desk is a four origin coalition arbiter for medical cold chain procurement. CommonTable is a cross origin sovereign debt negotiation with a deterministic quote check. Shop Around is a buyer's shopping assistant that asks independent WooCommerce shops. Kasirku is a real Indonesian small shop storefront.
- **Civic, government, legal, policy.** Ankommen, CommonTable, Lease Law Desk, Registry Reader, Jeonse Guard, RERA Saathi, Prazo Certo, statute clocks, rights desks.
- **Finance, cost, carbon, finops.** SpendLens, GridShift, CarbonPulse, HelioDesk, TariffLedger, ClearRemit, Owed, MoMo Proof, Pinjam Aman.
- **Health and care.** RxGuard, Readout, Endpoint Primer, CareRelay, MedBill Shield, CMS Rate Oracle.
- **Travel and transport.** FlightRights, Disruption Ledger, TripSteward, CityGlide, MetroPass, Trip Relay, Dalbit Express.
- **Education, reading, translation.** Plainly, BacaJelas, Lingo Bridge, Reading Desk, Trido, EuroStudy, Opportunity Compass.
- **Food, local commerce, hospitality.** Lantern Lane, Kasirku, Little Oven Pizza and Conveyor, Saffron Table, Fresh Catch, Second Helping, Bandal Market, Harborlight.
- **Energy, climate, water, disaster.** GridShift, SolarSense, Off-Grid, Svitlo, QuakeShield, FloodVeya, HydroGrid.
- **Industry, supply chain.** Lot Trace Chain across four origins, AgenticFab, AdditiveAtlas, ContractLens, LicenseLedger, ServiceBridge.
- **Agent infrastructure and developer kits.** Agentify Wizard, Retrofit, Agent Porter, Speciate, QuorumBus, Rulecard, Pinned, MeshWeave.

### What is still thin

- Agriculture and smallholder input markets. Still zero or near zero.
- Informal transport for small business. Dalbit Express is a same day parcel courier in a fictional city, one entry.
- Community finance and savings groups. Nothing visible.
- Cross border trade for small exporters. Thin.
- Low bandwidth public services. Thin.

### The closest competitors and why they matter

| Entry | What it does | Why it is close | How ShambaLink differs |
| --- | --- | --- | --- |
| OpenRFQ Procurement Desk | Buyer sends one RFQ to three supplier sites, sealed quotes, deterministic award, private budget | Same sealed bid and private ceiling story, multi origin, deterministic award | ShambaLink is a farmer on a phone buying seed, not a corporate procurement desk. It has an agriculture catalogue, a delivery window, a reservation in the dealer's own window and a receipt, and a reusable dealer template |
| AegisWeave | Policy bound sealed bid procurement with sly_data firewall and conformance auditor | Same privacy boundary and deterministic award, plus a validator | ShambaLink is a product with a named user, not a validator or a policy toolkit |
| Mandate Desk | Private ceiling sealed bid buying across open peers | Same private ceiling insight | ShambaLink keeps the ceiling entirely in page code and never enters sly_data at all, and it is framed around a real smallholder's need |
| Tally House | Public arbiter any site can call | Public deterministic arbiter | ShambaLink's award is inside the farmer's browser, and the product is the farmer's flow, not an arbiter service |
| CommonTable | Cross origin sovereign debt negotiation with deterministic checks | Five origins, deterministic comparison, a clear one liner | Different domain, corporate and sovereign rather than a farmer |
| Shop Around | Buyer's shopping assistant asking independent WooCommerce shops | Agentic shopping across independent shops | ShambaLink has a private budget, verified quotes, an irreversible reservation in the dealer's window and a receipt. Shop Around is a general shopper |
| ColdRelay Desk | Four origin coalition arbiter for medical cold chain | Multi party negotiation | Different domain |

### The differentiation problem

The "private ceiling, sealed quotes, deterministic award, code decides" idea is no longer unique to us. It was our sharpest differentiator on 16 December and three or four entries now tell a nearby story, two of them very well. What is still unique is the combination.

1. **The domain.** Agriculture and smallholder farmers. Still unoccupied.
2. **The product.** A complete farmer product on a phone in English and Kiswahili, with a need, a budget, quotes, a reservation, a receipt and a dealer side.
3. **The community contribution.** DealerKit turns any dealer's price list into a conforming agentic site, so the product can grow without us.
4. **The verification mechanism.** Quote hashes over a public price book in an open format, recomputed independently. Not only a private ceiling but a checkable price.

The submission must lead with these, not with "deterministic arbiter" alone, or a judge who has seen OpenRFQ will think ShambaLink is a repackaging. The one line that separates us is, "the farmer's private budget, the dealer's public price list, and a verified quote that neither the model nor the marketplace can fake."

### Should we build something totally different

No, with one condition. The product is right. A new build in 24 days would be worse, not better, because the field rewards completeness and the current product is complete. The condition is this. If by 2 January the live site still fails the official checker or DealerKit still is not public, stop every new idea and fix those two things before changing the product. Only if both are done and more than a week remains should a second submission be considered. The best second submission is SokoRoute, a small shop asking independent courier sites for a quote and a pickup window. It reuses DealerKit and the consent card, and it targets a different user. It must never touch the flagship's time.

## 4. Positioning against the rubric

| Criterion | What the judges need to feel | What ShambaLink shows today | What is missing |
| --- | --- | --- | --- |
| Technological implementation | Real depth in the spec | Two agents, partner origins, bridge read and write, deterministic verification, idempotent reservation, strict CSP, 108 tests | The live checker FAIL due to the router. The listed but unoffered bridge tool. Runtime drift. |
| Design | A complete product | Warm, accessible, bilingual, mobile friendly | Chat below the fold, disclaimer first, no suggested prompts, no persona switch, localhost screenshots, template chrome |
| Potential impact | A real problem and contribution | A real audience and an open DealerKit and quote format | DealerKit is a 404, no real users, no citations, no business model sentence, no measurements |
| Quality of the idea | A fresh and non obvious use | The private budget is a sharp insight in an empty domain | The sealed bid idea is no longer unique. The product and domain combination must be the lead. |

## 5. Distribution and community leverage

Cheap wins that raise the score and the reach.

- Push the repository, then open a pull request adding ShambaLink to `docs/agentic_websites.md` in the starter repo.
- Post a Show and tell in GitHub Discussions with the problem, a screenshot, the URL and DealerKit.
- List with NANDA Index and one or two community directories. Claim the Agent Phonebook entry.
- Share DealerKit in Slack and the discussion.
- Reply in the Devpost forum and the next office hour with the link and ask for feedback before the freeze.
- Write one short public post about the budget leak experiment. It is the kind of finding the community shares.
- Report the bridge redirect issue or the unoffered tool issue upstream if it is a real upstream problem. Contribution back to the substrate is rewarded.
- Keep the site up after judging. The FAQ says the earliest date to take it down if you do not win is 18 January. Winners should keep it up.

## 6. Market verdict

The market is real, the mission fit is excellent, the model is writable and the domain is still open. The competition on the mechanism is closer than it was two days ago, so the submission must lead with the farmer, the product and DealerKit, and treat the deterministic award as support, not as the whole story. A total rebuild is not the answer. Finishing, publishing and presenting what we have is the answer.
