# 003 maize price test plan

Paths are under `client/tests/`.

| Criterion | Test | Status |
| --- | --- | --- |
| M-01 contact only after consent | `e2e/maize.spec.mjs` both tests read the request log | Pass |
| M-02 bags | `unit/maize.test.mjs` "a total becomes 90 kg bags" | Pass |
| M-03 published price, complete quotes | `unit/maize.test.mjs` two tests named M-03 | Pass |
| M-04 mismatch refused | `unit/maize.test.mjs` M-04 | Pass |
| M-05 no read without agreement | `unit/maize.test.mjs` M-05 | Pass |
| M-06 partner down or wrong | `unit/maize.test.mjs` M-06 | Pass |
| M-07 lifetime | `unit/maize.test.mjs` M-07 | Pass |
| M-08 no budget sent | `e2e/maize.spec.mjs` first test | Pass |

Concurrency cases that apply. A repeated question is idempotent. The other cases in `AGENTS.md` section 5 do not apply, since the feature writes one derived value in one tab.

Not covered by an automated test. The live partner, since tests never use the internet. Checked by hand on 22 December 2026, with the production build served at its real addresses in Chromium against the real Mzigo site, once with a real model and once with the scripted guide. Both showed KSh 52.76 for Uasin Gishu and went on to a receipt.
