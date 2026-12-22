# 003 maize price feature specification

**Feature Branch** `main`

**Created** 2026-12-22

**Status** Built, see `test-plan.md` for what is proven

**Input** Show what each quote costs in 90 kg bags of maize, using the price another team's agentic website publishes.

## 1. Summary and framing

A maize farmer earns in bags and spends in shillings. "KSh 16,600" is hard to weigh. "3.5 bags of maize" is not. Maize prices also move a lot. In the partner's data for October 2026 the Uasin Gishu median is KSh 52.76 a kilo.

ShambaLink does not hold food prices and should not. Mzigo Price Oracle, an entry in the same challenge by another team, already publishes county medians from World Bank estimates through its own agent. This feature calls that agent, which is what an open agentic web is for, and then checks the answer the same way ShambaLink checks its dealers.

## 2. Goals and non goals

Goals.

1. Each complete, current quote shows its cost in 90 kg bags of maize, rounded up to a tenth.
2. The price comes from a site we do not run, through its own agent, after the farmer agrees.
3. The figure shown always equals the one that site publishes, whatever a model said.
4. If the partner is down, slow, wrong or gone, everything else still works.

Non goals. Forecasting prices, advising whether to sell, ranking quotes by maize, any crop but maize, and storing price history.

## 3. Users and jobs

| Actor | Job |
| --- | --- |
| Farmer | Judge a quote in the money they earn |
| ShambaLink's assistant | Ask the partner's agent for one county median and hand it to the page |
| Mzigo Price Oracle's agent | Answer a public read. It learns the county and nothing else |
| Judge | See two independently built agentic sites work together |

## 4. Flows end to end

1. With at least one complete quote, the quotes panel shows a county list and a button. The farmer picks a county and presses it, or asks in chat.
2. The assistant asks the partner's agent. The consent card names Mzigo Price Oracle and shows the exact question.
3. On agreement the partner's network runs in this browser and answers with the county median.
4. The assistant calls `record_maize_price`. The page reads the partner's published file, checks the figure and shows the bags.

Branches.

- The farmer declines. The partner is never contacted and the quotes stay.
- The figure does not match. The page refuses it and names the published one, so the assistant can correct itself.
- The partner is down, or its price is missing, absurd or over 180 days old. The page says there is no usable price.
- The need changes. Stale quotes show no bags, and new quotes use the price already checked.
- The county is not covered, such as Trans Nzoia. It is not in the list, so the farmer picks the nearest market they sell in.

## 5. Data

| Data | Where | Lifetime |
| --- | --- | --- |
| County, price per kilo, month | `sessionStorage` key `shambalink.v1.maize` | The tab |
| The farmer's answer on the card | Memory | The page load |

The bags are derived each time and never stored.

## 6. Spec and web surface

- `agent-manifest.json` lists `https://mzigo-oracle.pages.dev` in `allowed_peers`. The policy stays closed.
- The network lists `https://mzigo-oracle.pages.dev/mzigo_oracle` as a tool of the front agent, with a link label.
- One new page action, `record_maize_price`, effect `write`, page only.
- The page policy allows framing the partner's bridge.
- The partner serves its files with open CORS, checked with `check_partner.mjs` on 22 December 2026.

## 7. Runtime architecture

All in the browser. `client/farmer/js/maize.js` holds the pure rules. `client/farmer/js/farmer-page.js` holds the state. On a local build the partner is a stand-in at `client/tests/fixtures/partners/mzigo` with the same tool name and result fields, so tests never use the internet.

## 8. Contracts

`record_maize_price` takes `county`, one of 27 names, and `ksh_per_kg`, 1 to 1,000. It returns `{ok, maize}` with `county`, `ksh_per_kg`, `date`, `source` and `quotes` of `{dealer_id, dealer_name, bags_90kg}`. Refusals are `CONSENT_MISSING`, `CONSENT_DECLINED`, `PEER_UNAVAILABLE` and `PRICE_MISMATCH`.

The page reads `data/counties_summary.json` from the partner and uses `county`, `latestDate` and `commodities.maize_fao.medianCloseKes`. Other fields are ignored. A figure within half a shilling of the published one is accepted as rounding, and the published one is kept.

## 9. State and concurrency

One price is kept and the latest checked one wins. Asking twice gives the same result. The runtime allows one call per peer and four remote calls in a message, and three dealers plus this partner is four. Two tabs have separate storage.

## 10. Failure modes and recovery

| Failure | What the user sees | Recovery |
| --- | --- | --- |
| Partner offline or file changed shape | No usable maize price right now | Ask again later. Quotes and reservations are not affected |
| A model misreads the number | Nothing, the page refuses and the assistant retries | Automatic |
| Partner answers with instructions | Nothing, its text is data and no amount of it changes the page | None needed |

## 11. Security and privacy

- The question holds a county. It never holds the budget, the need or a quote.
- The partner's reply is untrusted. Only a number that matches its own published file reaches the page, and only text of our own is drawn.
- The county list is fixed in our code, so the partner cannot inject a name.
- Bags are worked out from quote totals, never from the budget.

## 12. Performance budgets

Nothing loads until the farmer agrees. The partner's file was 90 KB on 22 December 2026 and is read once per question.

## 13. Observability

The runtime's trace shows the peer call. Tests check the request log for contact before consent and for the budget.

## 14. UX states

Hidden with no complete quote, ready to ask, waiting in chat, shown, refused with a reason in chat.

## 15. Accessibility

A labelled native select, a native button, a polite live region and a list. Checked with axe.

## 16. Rollout

Ships with the static site. Undo by removing the tool, the peer and the panel, or by publishing the previous build.

## 17. Test plan

See `test-plan.md`.

## 18. Acceptance criteria

1. **M-01** The partner is contacted only after the farmer agrees on a card that names it.
2. **M-02** Bags equal the total divided by the price of 90 kg, rounded up to a tenth.
3. **M-03** The price shown is always the published one, for complete and current quotes only.
4. **M-04** A figure that is not the published one is refused.
5. **M-05** Without agreement the page never reads the partner either.
6. **M-06** A partner that is down or wrong changes nothing else.
7. **M-07** The price lasts for the tab and Clear everything forgets it.
8. **M-08** The budget is in no request to the partner.

## 19. Risks, assumptions and open questions

| Item | Owner | Resolution |
| --- | --- | --- |
| The partner could close or change its site | Eugene | The failure path is tested. Remove the peer if it stays down |
| Market medians are above what farmers are paid | Eugene | The page says so beside the figure |
| A 180 day limit is a judgment | Eugene | It allows for slow monthly updates and blocks last season's price |
