# 002 neighbour group test plan

Paths are under `client/tests/`.

| Criterion | Test | Status |
| --- | --- | --- |
| G-01 the need is the sum | `unit/group-order.test.mjs`, `property/group.property.test.mjs` | Pass |
| G-02 shares add up | `property/group.property.test.mjs` | Pass |
| G-03 nobody pays more than alone | `property/group.property.test.mjs` | Pass |
| G-04 plan checked against the dealer, the date and the households | `unit/group-order.test.mjs`, `e2e/group.spec.mjs` moved date | Pass |
| G-05 yes needs a budget that covers the share | `unit/group-order.test.mjs`, `e2e/group.spec.mjs` real links | Pass |
| G-06 no budget, key or name leaks | `privacy/privacy.test.mjs` G-06, 40 generated pairs of budgets, and `e2e/group.spec.mjs` request log | Pass |
| G-07 no reservation before everyone agrees | `unit/group-order.test.mjs`, `e2e/group.spec.mjs` real links | Pass |
| G-08 no answering for another, old answers do not count | `unit/group-order.test.mjs`, `unit/group.test.mjs` signatures | Pass |
| Section 10, a lost tab, a settled group, a cleared tab | `unit/group-order.test.mjs`, `e2e/group.spec.mjs` | Pass |
| G-09 hostile links | `unit/group.test.mjs`, `property/group.property.test.mjs`, `e2e/group.spec.mjs` broken link | Pass |
| G-10 two tabs and one tab | `e2e/group.spec.mjs` | Pass |
| Section 10, the assistant hears the sample answers with the quotes | `e2e/group.spec.mjs` slow price list | Pass |
| G-11 WCAG 2.2 AA in both languages | `e2e/group.spec.mjs` axe in four states | Pass |
| G-12 spec 001 unchanged | All tests of spec 001 | Pass |

Concurrency cases. Duplicate replies, answers after a change and answers before the order are in `unit/group-order.test.mjs`. Handing a link to the tab that expects it is in `e2e/group.spec.mjs`. Dealer side races belong to spec 001.

Not covered. Links opened inside a messaging app's own browser, which may keep separate storage. The page then asks the person to paste the link in the right tab.
