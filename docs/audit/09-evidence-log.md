# Evidence log, 18 December 2026

Every command run today that supports a claim in this audit, and what it returned. Commands are shown as data.

## 1. Official Stage One checker on production

```shell
git clone --depth 1 https://github.com/cognizant-ai-labs/agentic-web.git /tmp/agentic-web-latest
node /tmp/agentic-web-latest/conformance/check_site.mjs https://shambalink.codewitheugene.top/
```

Outcome. Every file rule PASS (S1, S2, M1 to M5, L1, N1 to N12, F1, R1). Page rules, P1 WARN, P2 WARN, P3 PASS, P4 INFO, P5 PASS, P6 PASS.

Verbatim final line.

```
Result: FAIL. Nothing failed, but the check couldn't make its one real model request: the site's router did not answer the page's request, and CONFORMANCE_OTARI_API_KEY is not set, so the check couldn't try the page with a visitor's key instead. Set it to your Otari key, then run the check again.
```

Files only check on the three dealer origins.

```shell
node /tmp/agentic-web-latest/conformance/check_site.mjs https://kitale.shambalink.codewitheugene.top/ --files-only
node /tmp/agentic-web-latest/conformance/check_site.mjs https://eldoret.shambalink.codewitheugene.top/ --files-only
node /tmp/agentic-web-latest/conformance/check_site.mjs https://molo.shambalink.codewitheugene.top/ --files-only
```

Outcome. Every file rule PASS on all three. The line says the page check did not run. Full check on Kitale gave the same router failure as the farmer site.

## 2. Router probes

```shell
curl -sS https://router.shambalink.codewitheugene.top/health
```

Returns `{"ok":true,"funded":true}`.

```shell
curl -sS https://router.shambalink.codewitheugene.top/v1/models -H 'Origin: https://shambalink.codewitheugene.top'
```

Returns 200 with one model, `alibaba/qwen3.8-flash`.

```shell
curl -sS -X POST https://router.shambalink.codewitheugene.top/v1/chat/completions \
  -H 'Origin: https://shambalink.codewitheugene.top' -H 'Content-Type: application/json' \
  -d '{"model":"alibaba/qwen3.8-flash","messages":[{"role":"user","content":"ok"}],"max_tokens":5}'
```

Returns HTTP 429 with the text "Today's free allowance on ShambaLink is used up. To keep going, add your own key in ⚙ AI model settings, or come back tomorrow." The router maps provider 402 and 429 to this response. The conformance note of 16 December records the Otari organisation answering 402 `insufficient_funds`.

## 3. Project gates

```shell
cd client && pnpm run gates -- --e2e
```

Outcome. All gates passed.

- Node tests, 76 of 76.
- Coverage run, 70 of 70. All files line 99.68 percent, branch 96.42 percent, functions 96.15 percent.
- Router tests, 10 of 10.
- Browser tests, 23 of 23.
- Frozen root, markdown links, Prettier, ESLint, types, both builds, secret scan all pass.

## 4. Live deployment probes

- `https://shambalink.codewitheugene.top/` returns 200 in about 0.31 seconds.
- `agent-manifest.json`, `shambalink.network.json`, `price-book.json` on the dealer origins return 200 with `Access-Control-Allow-Origin: *`, cache 60 seconds.
- `bridge/action-bridge.html` returns 307 to `/bridge/action-bridge` on both farmer and dealer origins. The followed page is 200 and is the bridge. The CSP on the bridge allows frames from the three dealer origins.
- `runtime/sandbox-worker.js` returns 200 with the worker CSP.
- `https://github.com/CodeWithEugene/ShambaLink` returns 404. The footer links to it and to its `client/dealerkit` subpath.
- The partner check from the farmer origin to Kitale returns OK with one warning about the bridge redirect.

## 5. Upstream facts

- GitHub API for `cognizant-ai-labs/agentic-web`, 18 December. 84 stars, 178 forks, 30 open issues or requests, latest push 2026-12-18T00:09:47Z.
- Latest release, 0.2.3, published 2026-12-18T00:09:48Z. Body says the main change is the conformance script `node conformance/check_site.mjs`.
- Pull request 224, "Add the Stage 1 conformance check", closed 2026-12-16. The `conformance/` folder is on main with 46,684 lines across the checker files and an 852 line README plus `judging.md` and `how_it_works.md`.
- The checker criteria file lists 28 ids, same codes as the draft.
- `docs/agentic_websites.md` on main has 179 URL rows. ShambaLink is not among them. No agriculture entry.
- Devpost updates page, 18 December. Update 48336 says the conformance script is the one run for Stage One. Update 48335 is the 17 December office hour FAQ. Both were read in full.

## 6. Runtime drift

```shell
diff -rq docs/reference/agentic-web/skills/agentify-website/runtime /tmp/agentic-web-latest/skills/agentify-website/runtime
```

Six files differ, `README.md`, `engine.js`, `llm.js`, `mcp.js`, `remote.js`, `runner.js`. Upstream added a per query composition with `maxRemoteCalls: 4`, `maxCallsPerPeer: 1`, `maxAgentCalls: 24`, a deadline clock that pauses during dialogs, `credentials: "omit"` on cross origin fetches, and better abort tracing.

## 7. Screenshots and footer checks

- `docs/screenshots/` holds five PNG files from 16 December. `mobile-home.png` is 780 by 1688. `dealer-window.png` is 900 by 900. The consent screenshot shows `localhost:8082`, the dealer window shows `127.0.0.1:8080`, and the assistant header shows the Developer button and the real LLM badge.
- The live footer HTML contains `https://github.com/CodeWithEugene/ShambaLink/tree/main/client/dealerkit` and `https://github.com/CodeWithEugene/ShambaLink`. Both return 404.

## 8. Prior hackathon sources

- MIT Media Lab post, "MIT Media Lab and HCLTech Host NANDAHack to Advance Agentic AI Innovation", `https://www-prod.media.mit.edu/posts/mit-media-lab-and-hcltech-host-nandahack-to-advance-agentic-ai-innovation/`. Winners, AgentPress first, 2036 Agentic Town second, Litmus third, top ten named. 400 plus registrants, 230 plus submissions, 125 plus complete, 164 pull requests.
- NandaHack site, `https://nandahack.media.mit.edu/`. Same winners and numbers, two phase structure.
- Mozilla AI blog, "What Devs Wilding Hackathon taught us about Otari", 4 December 2026. 252 registered, 98 projects. First Peeblo by Hitakshi Arora, second Litmus by vidhankhare16, honorable mentions Offramp, Wildpatch, gst-env. About two dozen projects scored 100 out of 100, tie breakers became repository contributions and completeness.
- Cognizant AI Lab blog, "Building Enterprise Agentic AI Systems at the Neuro AI Multi Agent Accelerator Hackathon". 1,650 plus registrations. Evaluator network with static analysis and AI judges. Dimensions, innovation, business value, multi agent architecture, grounding strategy, tool integration, code quality, documentation.
- Cognizant AI Lab blog, "5,000 plus Registrations Later, What We Learned Building Multi Agent Systems Across India". 5,000 plus registrations, 300 plus complete, 20 winning teams. 78 percent feature usage against 49 percent novelty. Grounding and refusal to answer distinguished the best.

## 9. Commands used for the numbers in the audit

- Delivered totals for the demo need, computed from the three seeded price books, two bags of H614 maize seed and two bags of CAN, delivered. Eldoret 16,600, Kitale 17,500, Molo incomplete because its CAN stock is one bag.
- Local files read for the audit, `client/farmer/index.html`, `client/farmer/js/app.js`, `client/farmer/js/farmer-page.js`, `client/farmer/site-actions.js`, `client/farmer/shambalink.hocon`, `client/farmer/agent-manifest.json`, `client/shared/comparer.js`, `client/shared/quote.js`, `client/shared/catalogue.js`, `client/dealerkit/template/js/dealer-store.js`, `client/dealerkit/template/bridge/write-window.js`, `client/dealerkit/template/js/page.js`, `client/shared/assistant-mount.js`, `client/farmer/js/i18n.js`, `server/router-proxy/src/proxy.ts`, `server/router-proxy/src/worker.ts`, `server/router-proxy/wrangler.jsonc`.
