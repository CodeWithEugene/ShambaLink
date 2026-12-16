// @ts-check
// Kenyan shilling amounts. Every amount in ShambaLink is a whole number of shillings.

/** The largest budget or total ShambaLink accepts, in shillings. */
export const MAX_KSH = 10_000_000;

/**
 * Format whole shillings for people, such as "KSh 16,600".
 *
 * @param {number} amount Whole shillings.
 * @returns {string} The formatted amount.
 */
export function formatKsh(amount) {
  return `KSh ${Math.round(amount).toLocaleString("en-KE")}`;
}

/**
 * Read an amount a person typed, such as "18,000", "KSh 18000" or "18000/=".
 *
 * @param {unknown} text What the person typed.
 * @returns {number | null} Whole shillings, or null when it is not a positive whole amount up to MAX_KSH.
 */
export function parseKsh(text) {
  if (typeof text === "number") {
    return Number.isInteger(text) && text > 0 && text <= MAX_KSH ? text : null;
  }
  if (typeof text !== "string") {
    return null;
  }
  const cleaned = text
    .trim()
    .replace(/^(ksh|kes|sh)\.?\s*/i, "")
    .replace(/\/=$/, "")
    .replace(/[,\s]/g, "");
  if (!/^\d{1,9}$/.test(cleaned)) {
    return null;
  }
  const amount = Number(cleaned);
  return amount > 0 && amount <= MAX_KSH ? amount : null;
}
