# Judging and what wins

This file reconstructs the scoring model from the rules and the organizers own words, then turns it into design rules for our entry.

## The two stages

### Stage One, pass or fail

A conformance check against the MVP specification and the submission requirements. The rules describe it as determining whether the project is a conforming open agentic website. The organizers said an automated script may filter invalid submissions before judging, and that an official validation script will be published before the deadline. Participants and judges run the same script.

Implication, Stage One is a gate, not a score. A brilliant project that fails conformance is not read. The 28 checks are in `07-stage1-conformance.md`.

### Stage Two, four equally weighted criteria

| Criterion | Rules wording | What it means in practice |
| --- | --- | --- |
| Technological implementation | How well the project is built, and how effectively it uses the open agentic web specification | Does it use the spec properly, not just barely. Real networks, real actions, real interop, clean code, no broken edges. |
| Design | A complete, coherent product experience, not just a technical proof of concept | Does it look and feel like a product. Clear flow, good copy, sensible states, accessible, consistent. |
| Potential impact | A credible, specific case for solving a real problem for a real audience, backed by what is demonstrated, plus tools or services shared with the community | Is the audience real and named. Is the problem concrete. Is the claim demonstrated, not asserted. Does it give something back. |
| Quality of the idea | A creative, non-obvious use of an open agentic website that shows real understanding of the problem space | Is the insight fresh. Does it avoid the obvious demo. Does the design show that the builders understood why agents on the open web matter. |

The office hour Q&A lists community contribution as a fifth bullet. The rules fold it into Potential Impact. Either way it is scored, and the cheap way to earn it is to publish a genuinely reusable piece.

Sources, Devpost rules section 6, office hour Q&A of 24 November 2026.

## What the organizers said, in their own words

Confirmed quotes and paraphrases from the office hour Q&A and forum answers.

- Usefulness. We know the technology works, the question is where agents add real value. A site whose normal interface is already simple gains little from an agent. Show a problem agents solve that the plain site cannot.
- What judges look at first. Most likely the submission text and project description. An automated script filters invalid submissions first. After that, judges focus on the idea and how useful the website is more than the underlying code.
- Automated scoring. Depending on volume, automated tools may rank or score submissions so judges can focus on the strongest. Make sure the submission clearly addresses each criterion.
- Review timing. Judges review everything after the deadline, over about a week. Changes after the deadline may not be seen.
- The video. Not the most important part, but every submission needs one. Ideally judges try the site themselves and the video helps them know what to do when they get there.
- Interoperability. Either architecture is fine. Do not treat it as a technical proof, treat it as a user experience problem. Judges should see the interactions. Two built in signals help, the JSON file listing connected networks and the consent card before an irreversible action on another site.
- Site lifetime. Keep the site live until 18 January 2027 at 5:00 pm Pacific, and longer if asked, because winners are announced at Davos. Sites still running after the challenge are a strong signal of real value.
- Runtime and UI. The reference runtime is one example. A site can write its own, adapt components, or blend the assistant into its own design. The only hard requirement is spec compliance so other sites can connect.
- AI coding assistants. Allowed. Claude Code, Codex or any other. The challenge is complex and these tools help.
- Synthetic data. A sample dataset or mock up is fine. A real site serving real users is better, but a good idea with sample data is acceptable.
- Showing the workflow. No single answer. Sometimes hide the technology, sometimes show it because a visible workflow builds trust and demonstrates agents following links like hyperlinks.
- Safety. A site must ask the visitor before connecting to another agent network, once or always. Instructions and tool lists are readable, so anyone can inspect and flag problems.
- Model choice. Ideally any model, including small ones. A visitor might run a 3B open weight model locally or a frontier model. Say so in the submission if the logic needs a larger model.
- Small models. Keep each agent simple, with one or a few tasks. Small models do well with few choices or actions.
- Keys. The app should not supply tokens. The model is bring your own key. A server side default is allowed but the cost posture is visitor pays.
- Cost. Open weight models are cheap. DeepSeek models are very cheap and a few dollars lasts a long time.

Sources, office hour Q&A of 24 November 2026, Devpost forum threads 45972, 45978, 46023, 46064, 46134, 46157, 46172, 46174.

## The judges own work, read as a rubric

| Judge | What their work suggests they will reward | How we answer it |
| --- | --- | --- |
| Babak Hodjat | Deterministic code around binding decisions, real commerce, agents negotiating under coded controls | A budget or mandate that stays in the page, code that decides the award, a human approval before anything binding |
| Ramesh Raskar | Portable, inspectable agent programs, identity and trust, user controlled runtimes | Published networks, signed or hash pinned partner checks, clear provenance, open artifacts |
| Risto Miikkulainen | Technical depth, multi agent design, rigorous evaluation | Real measurements, not adjectives. Latency, token cost, success rate, small model behaviour |
| Toto Bille | Open models, BYOK, no lock in, user control | Tested on a small open model, keyless mode, provider agnostic settings |
| Madisen Taylor | Real communities, access, shared benefit | A named audience, a reusable template others can adopt, plain language |

This table is inference. It is a hypothesis to test against the submission text, not a claim about how any judge will vote.

## What the top of the field looks like, decoded

The organizers rewarded, in their public examples, three patterns.

1. A concrete business represented by an agentic site, such as the pizza restaurant, the guesthouse, the harbor tours operator, a hotel under negotiation.
2. A cross site interaction a judge can watch, with a consent card, a request, an answer and a visible result.
3. A safety or trust mechanism that is visible in the product, not only in the code, such as a confirmation dialog, a private context note, or a receipt.

Every one of these is a design instruction.

## The submission text, which is read first

The text description is doing more work than most entrants realize. It should be written to the rubric, in plain language, in this order.

1. The problem and the audience, in one paragraph. Name the people, the place and the money at stake.
2. What the site does, in one paragraph, in the user's words.
3. The moment agents change the outcome, with a specific before and after.
4. How it conforms, with links to the manifest, the network file, the runtime and the action list.
5. How interoperability is demonstrated, naming the partner sites and showing the consent card.
6. How safety and privacy are handled, in code, not in promises.
7. What was measured, with numbers.
8. What we shared with the community, with links.
9. Which model sizes it was tested on, and what a judge should try first.
10. What is deliberately out of scope, so the scope reads as a decision rather than a gap.

## What an automated scoring pass can and cannot see

An automated pass is likely to see the submission text, the title, the tags, the links and perhaps the site itself. It will not appreciate a clever internal architecture. That argues for a description that repeats the criterion words in context, a title that says what the product is, and a public site that loads fast and works without a key.

## The failure modes that lose prizes

- A proof of concept with no product surface, where design scores low.
- A generic vertical, where the idea reads as obvious.
- Interop claimed but not shown, where implementation scores low.
- A submission that needs a desk review to understand, where impact scores low.
- A keyless judge experience that breaks, where an automated pass may mark the site down.
- A site that is down at judging time, which is an automatic loss.
- Secrets or keys in public files, which fails Stage One.
- A video that never shows the browser, or shows a mock.
- A submission that reads as another developer tool for other entrants, with no real audience.

## What winning looks like in concrete terms

A judge opens the URL. The page loads in under two seconds. There is a clear starting point, in the user's language. A chat opens with a suggested question that a real person would ask. The agent answers from the site's own data, not from the model's imagination. One action is available and it is safe. A second action is marked irreversible and it asks before it runs. The product offers to ask a partner site, which is on a different origin, and a consent card names the origin, the purpose and the request. The partner answers and the page shows the result with its source. The private value the visitor typed never appears in the chat. A settings panel offers a keyless default or a visitor key. The whole thing works on a phone. The submission text explains all of this in six short paragraphs and links to a reusable template another builder could adopt in an afternoon.

That is the bar. Everything in `11-winning-strategy.md` works backwards from it.
