// @ts-check
// Calendar dates in East Africa Time. Dealers and farmers agree on "today" in Nairobi.

export const TIME_ZONE = "Africa/Nairobi";

/** How far ahead a delivery date may be, in days. */
export const MAX_DAYS_AHEAD = 60;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Give today's date in Nairobi as YYYY-MM-DD.
 *
 * @param {Date} [now] The current time, for tests.
 * @returns {string} The date.
 */
export function todayIso(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/**
 * Tell whether text is a real calendar date in YYYY-MM-DD form.
 *
 * @param {unknown} text The text.
 * @returns {text is string} True for a real date.
 */
export function isIsoDate(text) {
  if (typeof text !== "string" || !ISO_DATE.test(text)) {
    return false;
  }
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
}

/**
 * Add days to a YYYY-MM-DD date.
 *
 * @param {string} iso The date.
 * @param {number} days Whole days to add, may be negative.
 * @returns {string} The new date.
 */
export function addDays(iso, days) {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/**
 * Count whole days from one date to another.
 *
 * @param {string} from The first date.
 * @param {string} to The second date.
 * @returns {number} The days, negative when `to` is earlier.
 */
export function daysBetween(from, to) {
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000);
}

/**
 * Write a date for people, with its weekday, such as "Thu, 24 Dec 2026".
 *
 * @param {string} iso The date.
 * @param {string} [locale] The language, "en" or "sw".
 * @returns {string} The readable date.
 */
export function readableDate(iso, locale = "en") {
  return new Intl.DateTimeFormat(locale === "sw" ? "sw-KE" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}
