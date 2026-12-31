#!/usr/bin/env node
// Runs Mandate Desk's mandate-guard.js beside our own ranking on our sample dealers and
// prints who each one picks, in bold where they differ. "After our filter" first drops
// incomplete and out of date quotes. The module reads `complete` and `fresh` since commit
// 8f06b5a and ignores them before it. The results are in docs/measurements.md. The module
// is not copied here. Read it, then pass the path of your copy:
//
//   node scripts/guard-trial.mjs <path to mandate-guard.js>

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { award } from "../shared/comparer.js";
import { addDays } from "../shared/dates.js";
import { shareOf } from "../shared/group.js";
import { computeQuote } from "../shared/quote.js";

const path = resolve(process.argv[2] || "mandate-guard.js");
const { checkOffers } = await import(pathToFileURL(path).href);

// A fixed day, so every run prints the same table.
const TODAY = "2026-12-30";
const DEALERS = ["kitale-agro", "eldoret-farm", "molo-seed"];
const books = DEALERS.map((id) => JSON.parse(readFileSync(new URL(`../dealers/${id}/price-book.json`, import.meta.url), "utf8")));
const OWN = [
  { sku: "maize-seed-h614-10kg", quantity: 2 },
  { sku: "fert-can-50kg", quantity: 2 },
];

/** Quote every dealer for some items, a number of days ahead. */
const quotes = (items = OWN, days = 7) =>
  Promise.all(books.map((book) => computeQuote(book, { items, delivery_by: addDays(TODAY, days) }, TODAY)));

const usual = await quotes();
const whole = (/** @type {import("../shared/quote.js").Quote} */ quote) => quote.complete;
const cheapest = Math.min(...usual.filter(whole).map((quote) => quote.total_ksh));
const dearest = Math.max(...usual.map((quote) => quote.total_ksh));
const pooled = await quotes(OWN.map((item) => ({ ...item, quantity: item.quantity * 2 })));
const share = (/** @type {import("../shared/quote.js").Quote} */ quote) => shareOf(quote, OWN, 2, true).total_ksh;
const short = await quotes([...OWN.slice(0, 1), { sku: "fert-can-50kg", quantity: 500 }]);

/** @type {{name: string, quotes: import("../shared/quote.js").Quote[], budget: number | null, stale?: boolean, pays?: (quote: import("../shared/quote.js").Quote) => number}[]} */
const cases = [
  { name: "Budget covers every quote", quotes: usual, budget: dearest },
  { name: "Budget equals the cheapest complete total", quotes: usual, budget: cheapest },
  { name: "Budget one shilling under it", quotes: usual, budget: cheapest - 1 },
  { name: "No dealer can deliver in time", quotes: await quotes(OWN, 0), budget: dearest },
  { name: "Group order, budget covers only the share", quotes: pooled, budget: Math.min(...pooled.filter(whole).map(share)), pays: share },
  { name: "No dealer has the stock", quotes: short, budget: 1_000_000 },
  { name: "Every quote is for an earlier need", quotes: usual, budget: dearest, stale: true },
  { name: "No budget saved", quotes: usual, budget: null },
];

console.log(`mandate-guard.js sha256 ${createHash("sha256").update(readFileSync(path)).digest("hex")}\n`);
console.log("| Case | ShambaLink | mandate-guard alone | mandate-guard after our filter |\n| --- | --- | --- | --- |");
for (const { name, quotes: offered, budget, stale = false, pays = (quote) => quote.total_ksh } of cases) {
  const recorded = offered.map((quote) => ({ quote, stale }));
  const best = award(recorded, budget, pays).best_quote_ref;
  const ours = offered.find((quote) => quote.quote_ref === best)?.dealer_id ?? "none";
  const guard = (/** @type {typeof offered} */ list) => {
    try {
      const { award: won } = checkOffers({
        ceiling: budget,
        currency: "KES",
        sellers: DEALERS,
        offers: list.map((quote) => {
          const fees = pays === share ? 0 : quote.delivery_ksh;
          return {
            seller: quote.dealer_id,
            price: pays(quote) - fees,
            fees,
            currency: "KES",
            deadlineOk: quote.meets_deadline,
            complete: quote.complete,
            fresh: !stale,
          };
        }),
      });
      return won?.seller ?? "none";
    } catch {
      return "none, it throws";
    }
  };
  const mark = (/** @type {string} */ theirs) => (theirs.split(",")[0] === ours ? theirs : `**${theirs}**`);
  console.log(`| ${name} | ${ours} | ${mark(guard(offered))} | ${mark(guard(stale ? [] : offered.filter(whole)))} |`);
}
