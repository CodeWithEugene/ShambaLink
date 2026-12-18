# Challenge state, 18 December 2026

This file supersedes the time sensitive parts of `docs/research/` wherever they disagree. Everything here was checked today against the live sources. Sources are in `09-evidence-log.md`.

## 1. The official Stage One checker shipped

Upstream released version 0.2.3 on 18 December 2026 at 00:09 UTC. The release notes say, in one line, that the main change is that you can now check your submission by running the following script on your website. The script is in the starter repository at `conformance/check_site.mjs`.

The Devpost update of 18 December, titled "Please check your submission is spec compliant", says the script "will be run for Stage 1 of the judging phase" and asks entrants to make sure the submission passes it. Pull request 224 was closed on 16 December, so the checker is no longer a draft.

### What the script is

- One command, `node conformance/check_site.mjs https://your-site.example/`, Node 22 or newer, Chrome or Chromium 120 or newer, no npm packages.
- It has a file check and a page check. The file check reads the public files as another origin would. The page check drives the site in headless Chrome, answers its model requests with a script, runs the site's actions with made up values, and makes one real model request per site with a key from a `CONFORMANCE_*` environment variable.
- The result is PASS or FAIL. A single site run exits 0 on PASS and 1 on FAIL.
- There are 28 checks with the same codes as the draft. The final guide adds detail on `page.runs`, `page.model`, `page.asks`, `page.partner`, `page.key` have exact rules, and a `REVIEW` status exists for things the files cannot settle and the page check settles.
- The checker is also a batch tool for judges (`--batch`, `--out`, `--resume`, `--rerun`, `--reevaluate`, `--finalize`) with a CSV of results. This confirms the organizers will run it on every submission.
- It runs the site's actions with made up values, including irreversibles. It blocks what it can see but not every kind. Our site refuses made up values before any write, so this is safe.
- It never contacts partner sites. It answers MCP calls itself.
- Limits that matter to us are in the guide, 5 MB per file, 5 redirects, 20 seconds per answer, 45 seconds for the page, 15 seconds to find the chat or a start button, 15 seconds from message to first model request, 30 seconds per DevTools command, 60 seconds for the site's router to start answering the real request, 50,000 elements and 5,000 controls scanned.
- The page check treats a 402, 408, 429 or 5xx answer from the page's model router as no answer. The site becomes DOWN or cannot finish. The guide also says that when the site pays for its model and its router refuses or does not answer, a page with a key field gets a fake key instead, and if no provider key is set for the fallback, the check cannot finish and the result is FAIL. A batch retries a DOWN row once and then FAILs it.

### What the checker said about ShambaLink today

Command.

```
node conformance/check_site.mjs https://shambalink.codewitheugene.top/
```

Result.

- All 23 file checks PASS. S1, S2, M1 to M5, L1, N1 to N12, F1, R1. The manifest, the network, the CORS headers, the private context rule (no rule), the grounded capability, the secret scan and the reference runtime check all pass.
- P1 page.runs WARN. The page made 12 model requests with the instructions of `shamba_agent` and `reservation_desk` and ran the tool the check asked for. The check's script stood in for the model. With no key the site's own router did not answer the page's request, so the check used a visitor's key instead.
- P2 page.model WARN. The check could not make its one real model request. The site's router did not answer the page's request, and `CONFORMANCE_OTARI_API_KEY` was not set, so the check could not try the page with a visitor's key instead.
- P3 page.grounded PASS. `website_get_need_state` was offered to `shamba_agent`, called, and returned. There is one INFO that `website_get_public_dealer_reference` is listed in the files but never offered to the page, which the checker says is expected for a bridge only action.
- P4 page.asks INFO. `website_confirm_reservation` is marked irreversible, the check called it with made up values, our own check refused them before any dialog, and nothing was sent. That is an INFO, not a failure.
- P5 page.partner PASS. The page asked before contacting `eldoret_farm_inputs`, the check said no, and the page sent nothing.
- P6 page.key PASS. The check typed no key and the page sent no provider key of its own.

Final line, verbatim.

```
Result: FAIL. Nothing failed, but the check couldn't make its one real model request: the site's router did not answer the page's request, and CONFORMANCE_OTARI_API_KEY is not set, so the check couldn't try the page with a visitor's key instead. Set it to your Otari key, then run the check again.
```

The same failure was reproduced on the Kitale dealer origin. The three dealer origins pass the file check.

### Why the router answers 429

`GET https://router.shambalink.codewitheugene.top/health` returns `{"ok":true,"funded":true}`. `GET /v1/models` lists `alibaba/qwen3.8-flash`. A `POST /v1/chat/completions` from the allowed origin returns HTTP 429 with the text "Today's free allowance on ShambaLink is used up. To keep going, add your own key in ⚙ AI model settings, or come back tomorrow."

The router maps a provider 402 or 429 to that same 429 with the allowance message. The previous conformance note from 16 December says the Otari organisation behind the key has no funds and Otari answers 402 `insufficient_funds`. The Otari credits for the first 100 registrants are exhausted and the FAQ says there are none left. So this is not a daily counter that resets tomorrow. Every request fails.

That is the single most urgent defect in the submission. A judge who opens the site with no key gets the allowance message on the first message. A judge batch running the official checker gets a FAIL or an INCOMPLETE row.

### The fix the organizers themselves suggested

The 17 December FAQ asks "What if my free allowance runs out?" and answers "Replying in chat to ask for the visitor's key, with a 200 status, is fine. It won't fail the Stage 1 check."

The checker code confirms the reading. For a site's own router, a 2xx answer that is a model reply or is in no recognised format is a "router works" outcome and `page.model` passes. A 402, 408, 429 or 5xx is treated as no answer and the site is DOWN or the check cannot finish.

So there are three fixes, in order of value.

1. Give the router a provider key that has credit. Either top up Otari or switch the provider base URL and model to a cheap provider with a funded key. Then the keyless path actually works for judges, and `page.model` passes on the real answer.
2. Make an out of credit or rate limited state answer HTTP 200. The body must be something the runtime can render. The runtime reads server sent events for a streamed reply. A `text/event-stream` with one chunk `data: {"choices":[{"delta":{"content":"<message>"}}]}` and `data: [DONE]` is a valid chat reply and is accepted by the checker as a router answer. A plain 200 `text/plain` is also accepted by the checker's router rule (an answer in no format the check reads counts as the router working) but the runtime may render it as empty text, so test both. Keep the message honest, tell the visitor the free allowance is used up today and to add their own key in AI model settings, or come back tomorrow.
3. Do both. A funded provider makes the product good. A 200 fallback makes Stage One safe even when the credit runs out or a provider is down.

### Other changes the final checker brings

- `page.model` with a visitor key falls back to the manifest's `byok_router` when the site's router fails. Our `byok_router` is `https://api.otari.ai/api/v1`, a provider the checker knows, so a judge batch needs `CONFORMANCE_OTARI_API_KEY` or another provider key to fall back. When our own router answers, no fallback key is needed.
- The final checker checks that a page sends no provider key written in its own scripts or HTML (`page.key`). We pass.
- The final checker checks that an action marked irreversible asks first (`page.asks`). Our made up value path returns an error before a dialog, which is INFO. With real values the dialog opens.
- The final checker checks `page.partner`, warning only. We pass.
- `network.private_context` fails on `true` or `*` allow rules. We have no allow rules, so it passes with the note "No agent passes private context to another (deny by default)".
- `runtime.reference` is informational. The reference runtime loads our network and starts at the front agent.
- The checker now warns if a page's bridge page redirects. Cloudflare serves `/bridge/action-bridge.html` as a 307 redirect to `/bridge/action-bridge`. The runtime follows the redirect and the skill's `check_partner` prints a WARNING. It still passes. Worth fixing with a Cloudflare rule or by setting html handling off for that path.

## 2. The 17 December office hour FAQ

This is the newest organizer guidance. The full FAQ is at the Devpost update `48335-office-hour-dec-17-summary-faq`. Points that change what we do.

### Compliance and Stage One

- The most common disqualifier is a missing `agent-manifest.json`. The check runs on the exact URL submitted. If the agents live on a sub page, submit that page. Our manifest is at the root, so submit the root URL.
- Calling an external MCP service is not required. Local site actions are enough. The agent just needs to do something, and reading content from the page counts.
- A peer site can be on a separate origin or a separate base path with its own manifest. Cross origin authorisation is only needed if other sites call yours.
- Stage One checks only the submitted URL. List partner sites in the manifest and explain in the submission what each one does. Ask consent before contacting another site.
- The script retries a down site. Only a multi day outage should keep an entry out.
- Any public domain works. The site must be live on the submission date and through judging week, 11 January to at least 18 January. The rules may require longer for winners and featured entries.

### Runtime, models and keys

- A no key demo mode is enough, but the agent must still run the agent network instructions. Put the fallback script behind the base URL listed in the manifest. That is where the site goes when a visitor has no key. Visitors must also be able to enter a key to run the network through an LLM.
- The model does not have to be an LLM. A script that only answers questions about the site can count as the AI model. The interface must still be a chat message in and an answer out. Another site should be able to download the network and run it on an LLM.
- No backend server is needed.
- Judges bring their own keys. Accept any OpenAI compatible endpoint. Some judges use Otari, others their own OpenAI or Anthropic keys. A default model is allowed but bots may use it.
- A 200 status reply asking for the visitor's key is fine when the free allowance runs out. A 429 is not.
- A small model on your own server is allowed. You cannot use judges' or visitors' keys on your server.
- Keys are like credit cards. Keep your own keys on the server. Set usage limits. Send a visitor's key straight to the provider or router, never to your server. Breaking that rule disqualifies.

### Judging

- Four criteria as the rules say. Community contribution is scored under Potential Impact and should be described clearly.
- Useful ideas matter most. The challenge is about the spec, not one required architecture. Think of the creativity of the early web in the 1990s.
- Security and injection resistance matter a lot, even though the spec does not cover them. Doing useful things safely beats risky demos. Highlight the security approach in the submission.
- Entries are grouped by use case. Unique ones earn extra points. Generic copies of the examples stand out less. A real business people can actually use stands out more.
- Judges read the submission form first, then watch the video, then try the live site. Put relevant keywords in the form, because judges can search entries and video transcripts.
- A two role flow is encouraged. Add a labelled persona switch so one judge can see both sides, for example requester and approver.
- Building your own partner sites is fine and does not score lower. Independent partner sites with sample data that mimic how a real business would behave are fine.
- Synthetic data is acceptable, especially for sensitive or unavailable systems. Label it clearly. A demo mode that walks judges through a scenario helps. Human approval steps that stop real world consequences are fine.
- AI can write code and synthetic data.
- A phone only build is allowed if stated, and the site should still work as a real website.
- Video. Real working site under two minutes. Slides, zoom ins, screenshots, sped up waiting screens, a voice over tool and AI dubbing are all fine. Make it clear when a screen is sped up. Another language is fine with English subtitles. A third party tool can be shown. To prove the workflow is agentic, judges look first at what the site does and why it is useful, and judges using Otari can check its traces, which show each agent request and its cost.
- Bugs can be fixed after submitting. You submit a URL and a description, not a repo.

### Timeline, prizes, eligibility

- Submission deadline 11 January. Stage 1 checks run and judging starts. 18 January is the earliest date to take a site down if you do not win. Winners are expected to be decided and contacted privately on 18 to 19 January. Public announcement around 20 January, date to be confirmed. This replaces the earlier research note that winners are announced at Davos on or around 19 January.
- The prize total is 13,000 US dollars including Otari credits. First 5,000 plus 1,500 Otari credit plus swag. Second 3,000. Third 2,000. Cognizant and Otari employees cannot win cash prizes.
- No Otari credits are left. The team will ask Otari about another round.
- There is no full ranking. Teams that did not win may be invited to showcase their sites.
- Entrants must be of legal adult age in their country.
- There is no Discord for this challenge. Use Slack, GitHub Discussions and the Devpost forum.
- Another office hour may be held in early January, before the deadline.

## 3. The field has grown

- The public agentic websites directory has 179 URL rows today. It had 166 on 16 December. That is 13 new rows in two days.
- The starter repo has 84 stars, 178 forks and 30 open issues or pull requests today. It had 81 stars and 162 forks on 16 December.
- Release 0.2.3 exists, with the conformance check in `conformance/`.
- ShambaLink is not in the directory. No agriculture entry is in the directory. A grep for farm, agriculture, shamba, seed, fertiliser, maize, crop, smallholder and cooperative finds only unrelated matches in names and descriptions. The domain is still open.
- The close competitor cluster has grown, not shrunk. OpenRFQ Procurement Desk, AegisWeave, Mandate Desk, Tally House, ColdRelay Desk, CommonTable and Shop Around all touch sealed bids, private ceilings, multi origin quotes, deterministic awards or agentic shopping. Details in `05-market-and-competition.md`.

## 4. New facts about the deployment

- The live farmer page answers 200 in about 0.31 seconds. The manifest, network, links and bridge are served over HTTPS with `Access-Control-Allow-Origin: *` on the public agent files.
- The bridge page and the dealer bridge pages answer 307 to the extensionless path because of Cloudflare's html handling. The runtime follows it. `check_partner` warns and passes. The CSP on the bridge is correct, with `frame-src` allowing the three dealer origins.
- `runtime/sandbox-worker.js` carries the worker CSP from the skill.
- The footer links `https://github.com/CodeWithEugene/ShambaLink` and its DealerKit subpath. The repository returns 404. Both links are dead.
- The five screenshots in `docs/screenshots/` were taken from a local build. They show `127.0.0.1:8080` and `localhost:8082`, the reference runtime's `Developer` button, the `real LLM (alibaba/qwen3.8-flash)` badge and the local origins on the consent card. They are not submission ready.
- The official checker on the Kitale dealer origin reports P1 WARN and P2 WARN with the same router failure.
- The vendored runtime at `docs/reference/agentic-web/skills/agentify-website/runtime/` is now behind upstream main in 6 files (README, engine.js, llm.js, mcp.js, remote.js, runner.js). Upstream added a per query peer call cap of 4 remote calls and 1 call per peer, and a deadline clock that pauses while a dialog is open. Our quote turn calls three dealers once each, so it fits. The reservation turn calls one dealer, so it fits. Test before upgrading.

## 5. The project's own gates

`pnpm run gates -- --e2e` in `client/` passed today. The exact numbers from the run.

- Node tests, 76 of 76 pass.
- Coverage run, 70 of 70 pass. All files line coverage 99.68 percent, branch 96.42 percent, functions 96.15 percent.
- Router tests, 10 of 10 pass.
- Browser tests in Chromium, 23 of 23 pass.
- Frozen root, markdown links, Prettier, ESLint, `tsc`, both builds, secret scan all pass.

So the local claims in `README.md` are true. The 108 test count in the docs is now 109 if the 23 browser tests are counted with the 76 node tests and the 10 router tests. This is a trivial doc correction.

## 6. What is still missing from the submission

- No Devpost submission draft is recorded anywhere in the repo.
- No demo video. `docs/demo.md` has a script. Task T046 is open.
- No model evaluation (AC-30) recorded. Task T044 is open.
- No manual screen reader pass.
- No directory pull request.
- No GitHub repository for the footer links, so DealerKit has no public home.
- No Otari account email and feedback paragraph, which the form asks for when Otari is used. We use Otari as `byok_router` and as the provider behind the router.
- No listing on NANDA Index or any community directory.
- No GitHub Discussions Show and tell post.
- No uptime monitor or provider credit probe.
