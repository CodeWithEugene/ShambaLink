// @ts-check
// The award. Pure and deterministic: the same quotes and budget always give the same
// ranking, and nothing here reads the clock, the network or the page.

/** @typedef {import("./quote.js").Quote} Quote */

/**
 * @typedef {object} RecordedQuote
 * @property {Quote} quote The verified quote.
 * @property {boolean} stale True when the need changed after this quote was taken.
 */

/**
 * @typedef {"best" | "fits" | "over_budget" | "incomplete" | "late" | "stale"} Standing
 */

/**
 * @typedef {object} RankedQuote
 * @property {string} dealer_id Dealer id.
 * @property {string} dealer_name Dealer name.
 * @property {string} quote_ref The quote reference.
 * @property {number} total_ksh The delivered total.
 * @property {Standing} standing Where the quote stands.
 * @property {number} over_by_ksh How far over the budget it is, 0 when within it. Page only, never for the model.
 */

/**
 * @typedef {object} Award
 * @property {RankedQuote[]} ranked Every quote, the ones that fit first.
 * @property {string | null} best_quote_ref The best quote that fits, or null.
 * @property {"NO_MANDATE" | "NO_QUOTES" | "NO_FEASIBLE_QUOTE" | null} reason_code Why there is no best quote.
 */

/**
 * Rank the quotes against the budget. A quote fits when it is current, complete,
 * delivered by the date asked for and within the budget. Fitting quotes come first,
 * cheapest delivered total first, ties broken by dealer id. The rest follow in the same
 * order.
 *
 * @param {readonly RecordedQuote[]} recorded The verified quotes.
 * @param {number | null} budgetKsh The private budget, or null when none is saved.
 * @param {(quote: Quote) => number} [payable] What the farmer pays of a quote, the whole total by default.
 * @returns {Award} The ranking and the best quote.
 */
export function award(recorded, budgetKsh, payable = (quote) => quote.total_ksh) {
  /** @type {RankedQuote[]} */
  const ranked = recorded.map(({ quote, stale }) => {
    const pays = payable(quote);
    const overBy = budgetKsh === null ? 0 : Math.max(0, pays - budgetKsh);
    // Fails closed: a budget or an amount that is not a finite number never fits.
    const within = Number.isFinite(budgetKsh) && Number.isFinite(pays) && overBy === 0;
    /** @type {Standing} */
    let standing = "fits";
    if (stale) {
      standing = "stale";
    } else if (!quote.complete) {
      standing = "incomplete";
    } else if (!quote.meets_deadline) {
      standing = "late";
    } else if (!within) {
      standing = "over_budget";
    }
    return {
      dealer_id: quote.dealer_id,
      dealer_name: quote.dealer_name,
      quote_ref: quote.quote_ref,
      total_ksh: quote.total_ksh,
      standing,
      over_by_ksh: overBy,
    };
  });
  ranked.sort(compareRanked);
  const first = ranked[0];
  if (first && first.standing === "fits") {
    first.standing = "best";
  }
  /** @type {Award["reason_code"]} */
  let reasonCode = null;
  if (recorded.length === 0) {
    reasonCode = "NO_QUOTES";
  } else if (budgetKsh === null) {
    reasonCode = "NO_MANDATE";
  } else if (!first || first.standing !== "best") {
    reasonCode = "NO_FEASIBLE_QUOTE";
  }
  return {
    ranked,
    best_quote_ref: first && first.standing === "best" ? first.quote_ref : null,
    reason_code: reasonCode,
  };
}

/**
 * Give the award as the model may see it: no budget and no distance from it, so the
 * model cannot work the budget out from a total and a gap. It still sees which totals
 * fit, so the budget lies between the dearest that fits and the cheapest that does not.
 * That is the price of an assistant that can say what fits, and it is deliberate.
 *
 * @param {Award} result The award.
 * @returns {{ranked: Omit<RankedQuote, "over_by_ksh">[], best_quote_ref: string | null, reason_code: Award["reason_code"]}} The award without amounts that depend on the budget.
 */
export function modelSafeAward(result) {
  return {
    ranked: result.ranked.map(({ over_by_ksh: _hidden, ...rest }) => rest),
    best_quote_ref: result.best_quote_ref,
    reason_code: result.reason_code,
  };
}

/**
 * @param {RankedQuote} a First quote.
 * @param {RankedQuote} b Second quote.
 * @returns {number} Sort order: fitting quotes first, then total, then dealer id.
 */
function compareRanked(a, b) {
  const aFits = a.standing === "fits" ? 0 : 1;
  const bFits = b.standing === "fits" ? 0 : 1;
  if (aFits !== bFits) {
    return aFits - bFits;
  }
  if (a.total_ksh !== b.total_ksh) {
    return a.total_ksh - b.total_ksh;
  }
  return a.dealer_id < b.dealer_id ? -1 : a.dealer_id > b.dealer_id ? 1 : 0;
}
