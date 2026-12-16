// @ts-check
// The private mandate: the farmer's budget. It lives only in the farmer's page and the
// tab's sessionStorage. No site action returns it and no agent ever receives it.

import { MAX_KSH, parseKsh } from "./money.js";

/**
 * @typedef {object} Mandate
 * @property {number} budget_ksh The most the farmer will spend, whole shillings.
 * @property {number} version Bumps on every save.
 * @property {string} saved_at ISO timestamp.
 */

/**
 * Check a budget the farmer typed and make the next mandate.
 *
 * @param {unknown} budgetText What the farmer typed, such as "18,000".
 * @param {Mandate | null} previous The current mandate, if any.
 * @param {Date} now The current time.
 * @returns {{ok: true, mandate: Mandate} | {ok: false, reason: string, field: "budget"}} The new mandate or why it is refused.
 */
export function nextMandate(budgetText, previous, now) {
  const budget = parseKsh(budgetText);
  if (budget === null) {
    return {
      ok: false,
      reason: `Enter your budget as a whole number of shillings, from 1 to ${MAX_KSH.toLocaleString("en-KE")}.`,
      field: "budget",
    };
  }
  return {
    ok: true,
    mandate: {
      budget_ksh: budget,
      version: (previous ? previous.version : 0) + 1,
      saved_at: now.toISOString(),
    },
  };
}

/**
 * Read a stored mandate back, refusing anything malformed.
 *
 * @param {unknown} value Parsed JSON from storage.
 * @returns {Mandate | null} The mandate, or null.
 */
export function readMandate(value) {
  const mandate = /** @type {Partial<Mandate> | null} */ (value && typeof value === "object" ? value : null);
  if (
    !mandate ||
    parseKsh(mandate.budget_ksh) === null ||
    typeof mandate.version !== "number" ||
    !Number.isInteger(mandate.version) ||
    mandate.version < 1 ||
    typeof mandate.saved_at !== "string"
  ) {
    return null;
  }
  return { budget_ksh: /** @type {number} */ (mandate.budget_ksh), version: mandate.version, saved_at: mandate.saved_at };
}
