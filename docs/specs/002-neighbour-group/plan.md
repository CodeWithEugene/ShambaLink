# 002 neighbour group implementation plan

**Branch** `main` | **Date** 2026-12-22 | **Spec** `docs/specs/002-neighbour-group/spec.md`

## Summary

Add pure group rules in a shared module, group state in the existing page object, and one panel on the farmer page. Links carry every message, so there is no server. The combined order is a normal need, which means the dealers, the quote rule and the reservation window do not change.

## Technical Context

JavaScript with JSDoc types, no new dependency. State in `sessionStorage` only. Tests with `node --test`, `fast-check` and Playwright.

## Constitution Check

- Conform first. No published contract changes.
- Private context. Budgets stay in their own browser and names stay out of the model.
- Deterministic money. Shares and agreement are computed in code.
- Smallest complete change. No new action, no new origin, no server.

## Source code

| File | Change |
| --- | --- |
| `client/shared/group.js` | New. Messages, pooling, shares, tags |
| `client/shared/comparer.js` | The award can compare the budget with what the farmer pays instead of the total |
| `client/farmer/js/farmer-page.js` | Group state, the neighbour's state, the reservation gate |
| `client/farmer/js/group-view.js` | New. The panel, links, the sample neighbours |
| `client/farmer/js/app.js`, `index.html`, `styles.css`, `js/i18n.js` | Mount the panel and its words |
| `client/farmer/site-actions.js`, `shambalink.hocon` | Tell the assistant about groups |
| `server/router-proxy/src/scripted-guide.mjs` | Answer about a group without an AI model |

## Rejected alternatives

- A server that holds the group. It would hold everyone's orders and need accounts.
- WebRTC between phones. It needs signalling, and both people online at once.
- `localStorage` for the neighbour's order. It outlives the tab, which breaks the privacy promise the security tests hold us to.
- Sending each budget to the organiser. It defeats the purpose.
- Splitting the fee by value. Fair in another way but harder to check by eye.
