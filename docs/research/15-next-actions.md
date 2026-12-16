# Next actions

The immediate work plan. Nothing in this file is done until it is checked off against a real artifact.

## Decisions needed from the user, this week

- [ ] Choose the flagship. Recommended, ShambaLink, the farmer to agro dealer agentic marketplace, in `10-gaps-and-ideas.md`. Alternatives, ChamaDesk and SokoRoute.
- [ ] Decide whether to pursue a second submission. Recommended, decide on 2 January, not now. If on track, SokoRoute is the candidate.
- [ ] Decide the budget for the keyless judge proxy and a domain. A cheap provider key and a domain for a year.
- [ ] Decide the team and the working rhythm. Who builds, designs, records, tests.
- [ ] Confirm eligibility for every team member, age, employer, country, tax.

## This week, 16 to 18 December

- [ ] Record the flagship decision in `docs/decisions/` with context, options and consequences.
- [ ] Create `docs/specs/000-template/` from the first spec, as `AGENTS.md` section 4 requires.
- [ ] Write the first spec for the flagship's core loop, with acceptance criteria and a test plan.
- [ ] Attend the office hour on 17 December at 9:00 am Pacific, 5:00 pm UTC, 8:00 pm Nairobi. Ask the questions in `12-knowns-and-unknowns.md`.
- [ ] Post the same questions in the Devpost forum and GitHub Q&A so answers are written.
- [ ] Register on Devpost if not already registered. Create the draft submission with the working title.
- [ ] Claim the domain and set up three static origins, the farmer site and two or three dealer sites, with HTTPS and CORS headers.
- [ ] Clone the starter repo live to `/tmp` and diff it against the vendored copy. Record any change since `5aa9057`.
- [ ] Run the three skill scripts on the pizza example to confirm the toolchain and Node version.

## Week 1, 19 to 23 December, the skeleton

- [ ] Farmer site, manifest, one front agent, one action, assistant mounted.
- [ ] Dealer site template, parameterized, deployed to two origins.
- [ ] `check_partner.mjs` passes between the farmer origin and a dealer origin.
- [ ] One read action across the bridge works in a hidden frame.
- [ ] One write action opens a window on the dealer origin and confirms.
- [ ] Consent card appears with origin and purpose.
- [ ] A first spec test suite exists and passes, with a scripted model.

## Week 2, 24 December to 2 January, the core flow

- [ ] Private budget form and mandate, `slyData.writes` and allow rules, no budget in chat.
- [ ] Quote flow with two to three dealer partners.
- [ ] Deterministic comparison and award in code.
- [ ] Reservation write with confirmation and idempotency key.
- [ ] Receipt and visible network map.
- [ ] Keyless judge proxy with rate limits, caps and logging without secrets.
- [ ] BYOK path next to the default, tested with Otari and a second provider.
- [ ] Small model test and frontier model test recorded with numbers.
- [ ] Error states, empty states, refusal states, offline states.
- [ ] First design pass, mobile first, Kiswahili and English.
- [ ] `docs/conformance.md` with the draft checklist status.

## Week 3, 29 December to 5 January, hardening and design

- [ ] Security review using the security skill. Prompt injection, tool arguments, key leakage, origin escape, XSS, CSP.
- [ ] Concurrency tests from `AGENTS.md` section 5, double submit, late response, stale manifest, refusal.
- [ ] Accessibility pass, keyboard, screen reader labels, contrast WCAG 2.2 AA.
- [ ] Performance, under 2.5 seconds interactive on slow 3G, no third party scripts, local fonts.
- [ ] Browser tests on desktop and phone sizes, no console errors.
- [ ] DealerKit template guide, license and tests. Publish the community contribution.
- [ ] Update `docs/product.md`, `docs/architecture.md`, `docs/submission.md`.

## Week 4, 6 to 11 January, submission and proof

- [ ] Run the skill scripts and the official validator if published. Fix every FAIL.
- [ ] Write the submission text using the template in `11-winning-strategy.md`.
- [ ] Take screenshots at desktop and mobile sizes.
- [ ] Write the demo video script in `docs/demo.md`. Record, edit, caption, upload public on YouTube.
- [ ] Open the pull request adding the site to `docs/agentic_websites.md`.
- [ ] List with NANDA Index and one community directory. Post in GitHub Discussions Show and tell.
- [ ] Submit on Devpost on 10 January. Save the confirmation.
- [ ] Keep the site live and monitored through 18 January 2027 at 5:00 pm Pacific and beyond.
- [ ] After judging, write a retrospective and decide what to do for the next event in the series.

## The first ten concrete tickets

Each ticket should become a task in `docs/specs/NNN-short-name/tasks.md`, not an ad hoc edit.

1. Scaffold `client/` as the farmer site with the agentify skill template, manifest, network and runtime copy.
2. Build the dealer site template and deploy two seeded dealer sites on separate origins with CORS and CSP headers.
3. Implement the farmer need form and the private budget mandate with `sly_data` and allow rules, plus a test that the budget never appears in any model request.
4. Implement the quote action on the dealer origin, a read shared through the bridge, and the agent tool that calls it.
5. Implement the deterministic comparison and award in code, with a property test on price, stock, delivery and budget.
6. Implement the reservation write on the dealer origin with confirmation window, idempotency key and receipt.
7. Implement the keyless judge proxy, rate limit and cap, and the BYOK path, with tests for both.
8. Add the network map, the connected networks JSON and the consent card with origin and purpose.
9. Add the scripted model test harness, the small model evaluation and the browser end to end tests.
10. Implement the design system, mobile layout, Kiswahili and English, and the accessibility pass.

## Anti list, to check every morning

- [ ] Are we building a product for a real person, not a demo for a judge.
- [ ] Is the flagship still on the 11 January path.
- [ ] Is the site live and keyless right now.
- [ ] Does the conformance checklist still pass.
- [ ] Is the submission text being written as we go, not left to the last day.

## The one sentence to keep

If a judge with two minutes, no key and a phone opens our URL, they should understand the problem, see the agent do something a plain website cannot, approve one cross site contact, and leave believing a real farmer would use this.
