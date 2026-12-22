# 003 maize price plan

- **Data shape.** `MaizePrice` is `{county, ksh_per_kg, date}`. Everything else is derived.
- **Affected code.** `client/farmer/js/maize.js` (new), `farmer-page.js`, `app.js`, `i18n.js`, `site-actions.js`, `shambalink.hocon`, `agent-manifest.json`, `index.html`, `client/sites.json`, `client/scripts/build.mjs`, `client/scripts/serve.mjs`, `server/router-proxy/src/scripted-guide.mjs`.
- **Constitution check.** No new dependency, no server and no new origin of ours. The partner's figure is verified in code.
- **Test strategy.** Pure rules and page state in unit tests, the network in the integration tests, and the whole flow in a browser against the stand-in.

Rejected.

- Reading the partner's file without its agent. Simpler, but then two agentic sites never talk, and the farmer would not be asked.
- Trusting the partner's agent. A model can misread a digit, and the page would show it as fact.
