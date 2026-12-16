// @ts-check
// The open quote rule, shambalink-quote/v1. A dealer publishes a price book in this
// format, and anyone can work out the same quote from it. The farmer's page recomputes
// each quote a dealer's agent reports and accepts it only when the reference matches.

import { catalogueItem } from "./catalogue.js";
import { addDays, daysBetween, isIsoDate, MAX_DAYS_AHEAD } from "./dates.js";
import { canonicalJson, sha256Hex } from "./hash.js";
import { MAX_KSH } from "./money.js";

export const QUOTE_PROTOCOL = "shambalink-quote/v1";
export const MAX_LINES = 8;
export const MAX_QUANTITY = 500;

/**
 * @typedef {object} PriceBookItem
 * @property {string} sku Catalogue code.
 * @property {number} unit_price_ksh Whole shillings for one unit.
 * @property {number} stock Units in stock.
 */

/**
 * @typedef {object} PriceBook
 * @property {string} protocol Always QUOTE_PROTOCOL.
 * @property {string} dealer_id Stable dealer id.
 * @property {string} dealer_name The shop's name.
 * @property {string} town Where the shop is.
 * @property {string} phone The shop's public phone number.
 * @property {string} version Changes whenever a price, stock count or delivery term changes.
 * @property {string} updated_at ISO timestamp.
 * @property {boolean} synthetic True for demonstration data.
 * @property {{fee_ksh: number, days_min: number, days_max: number, areas: string[]}} delivery Delivery terms.
 * @property {PriceBookItem[]} items Priced catalogue items.
 */

/**
 * @typedef {object} NeedItem
 * @property {string} sku Catalogue code.
 * @property {number} quantity Whole units.
 */

/**
 * @typedef {object} QuoteRequest
 * @property {NeedItem[]} items What the farmer needs.
 * @property {string} delivery_by The latest delivery date, YYYY-MM-DD.
 */

/**
 * @typedef {object} QuoteLine
 * @property {string} sku Catalogue code.
 * @property {string} name Product name.
 * @property {string} unit Unit name.
 * @property {number} quantity Units asked for.
 * @property {number | null} unit_price_ksh Price for one unit, or null when the dealer does not sell it.
 * @property {number} line_total_ksh Price times quantity, or 0 when unavailable.
 * @property {boolean} available True when the dealer sells it and has enough stock.
 * @property {"ok" | "not_sold" | "short"} status Why a line is or is not available.
 * @property {number} in_stock Units the price book lists.
 */

/**
 * @typedef {object} Quote
 * @property {string} protocol Always QUOTE_PROTOCOL.
 * @property {string} dealer_id Dealer id.
 * @property {string} dealer_name Dealer name.
 * @property {string} price_book_version The price book version it came from.
 * @property {string} delivery_by The latest delivery date asked for.
 * @property {QuoteLine[]} lines One line per requested item, in request order.
 * @property {boolean} complete True when every line is available.
 * @property {number} delivery_ksh Delivery fee, 0 when nothing is available.
 * @property {string} delivery_window Readable delivery time, such as "2 to 3 days".
 * @property {string} latest_delivery The latest delivery date counted from today.
 * @property {boolean} meets_deadline True when the latest delivery is on or before delivery_by.
 * @property {number} total_ksh Available lines plus delivery.
 * @property {string} quote_ref Short reference, a hash over the priced content.
 */

/**
 * Check a price book before anyone quotes from it.
 *
 * @param {unknown} value The parsed JSON.
 * @returns {{ok: true, book: PriceBook} | {ok: false, reason: string}} The book or why it is refused.
 */
export function validatePriceBook(value) {
  if (!value || typeof value !== "object") {
    return { ok: false, reason: "The price book is not an object." };
  }
  const book = /** @type {PriceBook} */ (value);
  if (book.protocol !== QUOTE_PROTOCOL) {
    return { ok: false, reason: `The price book protocol is not ${QUOTE_PROTOCOL}.` };
  }
  for (const key of /** @type {const} */ (["dealer_id", "dealer_name", "town", "phone", "version", "updated_at"])) {
    if (typeof book[key] !== "string" || !book[key].trim() || book[key].length > 120) {
      return { ok: false, reason: `The price book field ${key} is missing or too long.` };
    }
  }
  const delivery = book.delivery;
  if (
    !delivery ||
    !isWhole(delivery.fee_ksh, 0, 100_000) ||
    !isWhole(delivery.days_min, 0, MAX_DAYS_AHEAD) ||
    !isWhole(delivery.days_max, delivery.days_min, MAX_DAYS_AHEAD) ||
    !Array.isArray(delivery.areas)
  ) {
    return { ok: false, reason: "The price book delivery terms are invalid." };
  }
  if (!Array.isArray(book.items) || book.items.length === 0 || book.items.length > 200) {
    return { ok: false, reason: "The price book has no items." };
  }
  const seen = new Set();
  for (const item of book.items) {
    if (!item || !catalogueItem(item.sku) || seen.has(item.sku)) {
      return { ok: false, reason: `The price book item ${String(item?.sku)} is unknown or repeated.` };
    }
    seen.add(item.sku);
    if (!isWhole(item.unit_price_ksh, 1, MAX_KSH) || !isWhole(item.stock, 0, 1_000_000)) {
      return { ok: false, reason: `The price book item ${item.sku} has an invalid price or stock.` };
    }
  }
  return { ok: true, book };
}

/**
 * Check a quote request: one to MAX_LINES different catalogue items, whole quantities,
 * and a delivery date from today to MAX_DAYS_AHEAD days ahead.
 *
 * @param {unknown} value The request.
 * @param {string} today Today's date in Nairobi.
 * @returns {{ok: true, request: QuoteRequest} | {ok: false, reason: string, field: string}} The request or why it is refused.
 */
export function validateQuoteRequest(value, today) {
  const request = /** @type {Partial<QuoteRequest> | null} */ (value && typeof value === "object" ? value : null);
  if (!request || !Array.isArray(request.items) || request.items.length === 0) {
    return { ok: false, reason: "Say what you need: at least one item and its quantity.", field: "items" };
  }
  if (request.items.length > MAX_LINES) {
    return { ok: false, reason: `Ask for at most ${MAX_LINES} different items at a time.`, field: "items" };
  }
  const seen = new Set();
  /** @type {NeedItem[]} */
  const items = [];
  for (const item of request.items) {
    if (!item || !catalogueItem(item.sku)) {
      return { ok: false, reason: `${String(item?.sku)} is not in the ShambaLink catalogue.`, field: "items" };
    }
    if (seen.has(item.sku)) {
      return { ok: false, reason: `${item.sku} is listed twice. Give one quantity per item.`, field: "items" };
    }
    if (!isWhole(item.quantity, 1, MAX_QUANTITY)) {
      return { ok: false, reason: `The quantity for ${item.sku} must be a whole number from 1 to ${MAX_QUANTITY}.`, field: "items" };
    }
    seen.add(item.sku);
    items.push({ sku: item.sku, quantity: item.quantity });
  }
  if (!isIsoDate(request.delivery_by)) {
    return { ok: false, reason: "Give the delivery date as YYYY-MM-DD.", field: "delivery_by" };
  }
  const ahead = daysBetween(today, request.delivery_by);
  if (ahead < 0) {
    return { ok: false, reason: "The delivery date is in the past.", field: "delivery_by" };
  }
  if (ahead > MAX_DAYS_AHEAD) {
    return { ok: false, reason: `Choose a delivery date at most ${MAX_DAYS_AHEAD} days ahead.`, field: "delivery_by" };
  }
  return { ok: true, request: { items, delivery_by: request.delivery_by } };
}

/**
 * Work out a dealer's quote from its price book. This is the whole pricing rule: the
 * same book, request and day always give the same quote.
 *
 * @param {PriceBook} book A valid price book.
 * @param {QuoteRequest} request A valid request.
 * @param {string} today Today's date in Nairobi.
 * @returns {Promise<Quote>} The quote with its reference.
 */
export async function computeQuote(book, request, today) {
  /** @type {QuoteLine[]} */
  const lines = request.items.map((need) => {
    const catalogue = catalogueItem(need.sku);
    const priced = book.items.find((item) => item.sku === need.sku);
    const name = catalogue ? catalogue.name : need.sku;
    const unit = catalogue ? catalogue.unit : "unit";
    if (!priced) {
      return {
        sku: need.sku,
        name,
        unit,
        quantity: need.quantity,
        unit_price_ksh: null,
        line_total_ksh: 0,
        available: false,
        status: "not_sold",
        in_stock: 0,
      };
    }
    const enough = priced.stock >= need.quantity;
    return {
      sku: need.sku,
      name,
      unit,
      quantity: need.quantity,
      unit_price_ksh: priced.unit_price_ksh,
      line_total_ksh: enough ? priced.unit_price_ksh * need.quantity : 0,
      available: enough,
      status: enough ? "ok" : "short",
      in_stock: priced.stock,
    };
  });
  const anyAvailable = lines.some((line) => line.available);
  const deliveryKsh = anyAvailable ? book.delivery.fee_ksh : 0;
  const totalKsh = lines.reduce((sum, line) => sum + line.line_total_ksh, 0) + deliveryKsh;
  const latestDelivery = addDays(today, book.delivery.days_max);
  const quote = {
    protocol: QUOTE_PROTOCOL,
    dealer_id: book.dealer_id,
    dealer_name: book.dealer_name,
    price_book_version: book.version,
    delivery_by: request.delivery_by,
    lines,
    complete: lines.every((line) => line.available),
    delivery_ksh: deliveryKsh,
    delivery_window:
      book.delivery.days_min === book.delivery.days_max
        ? `${book.delivery.days_max} days`
        : `${book.delivery.days_min} to ${book.delivery.days_max} days`,
    latest_delivery: latestDelivery,
    meets_deadline: latestDelivery <= request.delivery_by,
    total_ksh: totalKsh,
    quote_ref: "",
  };
  quote.quote_ref = await quoteRef(quote);
  return quote;
}

/**
 * Give a quote's reference: "q-" and 12 hex characters of SHA-256 over the priced
 * content. Today's date is left out, so a dealer and a farmer on either side of
 * midnight still agree.
 *
 * @param {Omit<Quote, "quote_ref"> & {quote_ref?: string}} quote The quote.
 * @returns {Promise<string>} The reference.
 */
export async function quoteRef(quote) {
  const priced = {
    protocol: quote.protocol,
    dealer_id: quote.dealer_id,
    price_book_version: quote.price_book_version,
    delivery_by: quote.delivery_by,
    lines: quote.lines.map((line) => [line.sku, line.quantity, line.unit_price_ksh, line.available]),
    delivery_ksh: quote.delivery_ksh,
    total_ksh: quote.total_ksh,
  };
  return `q-${(await sha256Hex(canonicalJson(priced))).slice(0, 12)}`;
}

/**
 * Give the reservation id a dealer issues for an idempotency key. The farmer's page
 * derives the same id to check the dealer's answer, and a repeat gives the same id.
 *
 * @param {string} dealerId The dealer id.
 * @param {string} idempotencyKey The key from the farmer's approved proposal.
 * @returns {Promise<string>} The reservation id, such as "R-3F9A1C07B2".
 */
export async function reservationId(dealerId, idempotencyKey) {
  return `R-${(await sha256Hex(`${dealerId}:${idempotencyKey}`)).slice(0, 10).toUpperCase()}`;
}

/**
 * Write the short request a farmer's agent sends a dealer, under the 140 characters a
 * consent card shows.
 *
 * @param {QuoteRequest} request The need.
 * @returns {string} Such as "Quote fert-can-50kg x2, maize-seed-h614-10kg x2, deliver by 2026-12-24."
 */
export function quoteRequestText(request) {
  return `Quote ${request.items.map((item) => `${item.sku} x${item.quantity}`).join(", ")}, deliver by ${request.delivery_by}.`;
}

/**
 * @param {unknown} value A value.
 * @param {number} min Smallest allowed.
 * @param {number} max Largest allowed.
 * @returns {value is number} True for a whole number in range.
 */
function isWhole(value, min, max) {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}
