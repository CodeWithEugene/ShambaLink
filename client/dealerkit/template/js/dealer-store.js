// @ts-check
// A dealer's business rules: its price book, its quotes and its reservations. The page,
// the page's own actions, the bridge's shared reads and the reservation window all use
// this one class, so every path follows the same rules.

import { computeQuote, reservationId, validatePriceBook, validateQuoteRequest } from "../lib/quote.js";
import { todayIso } from "../lib/dates.js";
import { formatKsh } from "../lib/money.js";

/** @typedef {import("../lib/quote.js").PriceBook} PriceBook */
/** @typedef {import("../lib/quote.js").Quote} Quote */
/** @typedef {import("../lib/quote.js").NeedItem} NeedItem */

/**
 * @typedef {object} ReservationRequest
 * @property {string} quote_ref The quote reference the farmer approved.
 * @property {NeedItem[]} items The items, as quoted.
 * @property {string} delivery_by The latest delivery date.
 * @property {string} idempotency_key The key from the farmer's approved proposal.
 */

/**
 * @typedef {object} BuyerDetails
 * @property {string} name The buyer's name.
 * @property {string} phone The buyer's phone number.
 * @property {string} town Where to deliver.
 */

/**
 * @typedef {object} Reservation
 * @property {string} reservation_id The id both sides can derive.
 * @property {string} idempotency_key The farmer's key.
 * @property {string} quote_ref The quote it locks.
 * @property {{sku: string, name: string, quantity: number, line_total_ksh: number}[]} items What was reserved.
 * @property {number} total_ksh The locked total.
 * @property {string} delivery_window Readable delivery time.
 * @property {string} delivery_by The latest delivery date.
 * @property {string} created_at ISO timestamp.
 * @property {BuyerDetails} buyer Kept by the dealer only, never returned to a caller.
 */

/**
 * @typedef {object} PublicReceipt
 * @property {true} ok Always true.
 * @property {string} reservation_id The id.
 * @property {string} dealer_id The dealer id.
 * @property {string} dealer_name The dealer name.
 * @property {string} quote_ref The quote it locks.
 * @property {{sku: string, name: string, quantity: number, line_total_ksh: number}[]} items What was reserved.
 * @property {number} total_ksh The locked total.
 * @property {string} total The total, readable.
 * @property {string} delivery_window Readable delivery time.
 * @property {string} created_at ISO timestamp.
 * @property {boolean} repeat True when this key was already reserved and nothing new was done.
 */

/** @typedef {{ok: false, code: string, reason: string, field?: string}} Refusal */

export class DealerStore {
  /**
   * @param {PriceBook} book A valid price book.
   * @param {Storage | null} storage Where this browser keeps the dealer's reservations, or null for none.
   * @param {() => Date} [clock] The clock, for tests.
   */
  constructor(book, storage, clock = () => new Date()) {
    this.book = book;
    this.storage = storage;
    this.clock = clock;
  }

  /**
   * Load and check the dealer's published price book.
   *
   * @param {string} url The price book's address.
   * @param {Storage | null} storage Where reservations are kept, or null.
   * @returns {Promise<DealerStore>} The store.
   * @throws {Error} When the price book cannot be read or is invalid.
   */
  static async load(url, storage) {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`The price book answered ${response.status}.`);
    }
    const checked = validatePriceBook(await response.json());
    if (!checked.ok) {
      throw new Error(checked.reason);
    }
    return new DealerStore(checked.book, storage);
  }

  /** @returns {string} The storage key for this dealer's reservations. */
  get storageKey() {
    return `dealerkit.v1.${this.book.dealer_id}.reservations`;
  }

  /** @returns {string} Today's date in Nairobi. */
  today() {
    return todayIso(this.clock());
  }

  /**
   * Give the public price book with each item's name and readable price, and the stock
   * left after reservations made in this browser.
   *
   */
  priceBook() {
    return {
      dealer_id: this.book.dealer_id,
      dealer_name: this.book.dealer_name,
      town: this.book.town,
      phone: this.book.phone,
      version: this.book.version,
      updated_at: this.book.updated_at,
      synthetic: this.book.synthetic,
      today: this.today(),
      delivery: { ...this.book.delivery, fee: formatKsh(this.book.delivery.fee_ksh) },
      items: this.book.items.map((item) => ({
        sku: item.sku,
        unit_price_ksh: item.unit_price_ksh,
        price: formatKsh(item.unit_price_ksh),
        stock: Math.max(0, item.stock - this.reservedQuantity(item.sku)),
      })),
    };
  }

  /**
   * Quote a request from the published price book.
   *
   * @param {unknown} args The request, with items and delivery_by.
   * @returns {Promise<Quote | Refusal>} The quote, or the reason it is refused.
   */
  async quote(args) {
    const checked = validateQuoteRequest(args, this.today());
    if (!checked.ok) {
      return { ok: false, code: "REQUEST_INVALID", reason: checked.reason, field: checked.field };
    }
    return computeQuote(this.book, checked.request, this.today());
  }

  /**
   * The read-only check before a reservation: the quote must still match the price
   * book, every line must be in stock after this browser's reservations, and the
   * delivery date must still be met. A key that already has a reservation returns it.
   *
   * @param {unknown} args The reservation request.
   * @returns {Promise<{ok: true, quote: Quote, existing: null} | {ok: true, quote: null, existing: Reservation} | Refusal>} The current quote, or the reason.
   */
  async checkReservation(args) {
    const request = /** @type {Partial<ReservationRequest>} */ (args && typeof args === "object" ? args : {});
    if (typeof request.idempotency_key !== "string" || !/^k-[0-9a-f]{16}$/.test(request.idempotency_key)) {
      return { ok: false, code: "REQUEST_INVALID", reason: "The reservation key is missing or malformed.", field: "idempotency_key" };
    }
    const existing = this.reservations().find((item) => item.idempotency_key === request.idempotency_key);
    if (existing) {
      return { ok: true, quote: null, existing };
    }
    const quoted = await this.quote({ items: request.items, delivery_by: request.delivery_by });
    if ("ok" in quoted) {
      return quoted;
    }
    if (quoted.quote_ref !== request.quote_ref) {
      return {
        ok: false,
        code: "QUOTE_STALE",
        reason: "The prices or stock changed since this quote. Ask for a new quote before reserving.",
      };
    }
    if (!quoted.complete) {
      return { ok: false, code: "OUT_OF_STOCK", reason: "Some items in this quote are not available. Nothing was reserved." };
    }
    if (!quoted.meets_deadline) {
      return { ok: false, code: "TOO_LATE", reason: `We cannot deliver by ${quoted.delivery_by} any more. Nothing was reserved.` };
    }
    for (const line of quoted.lines) {
      const left = line.in_stock - this.reservedQuantity(line.sku);
      if (left < line.quantity) {
        return {
          ok: false,
          code: "OUT_OF_STOCK",
          reason: `Only ${Math.max(0, left)} of ${line.name} are left. Nothing was reserved.`,
        };
      }
    }
    return { ok: true, quote: quoted, existing: null };
  }

  /**
   * Check the buyer's details as the dealer's form does.
   *
   * @param {BuyerDetails} details What the buyer typed.
   * @returns {Record<string, string>} Error messages by field, empty when all is fine.
   */
  detailErrors(details) {
    /** @type {Record<string, string>} */
    const errors = {};
    const name = details.name.trim();
    if (name.length < 2 || name.length > 80) {
      errors.name = "Enter your name, 2 to 80 characters.";
    }
    if (DealerStore.normalPhone(details.phone) === null) {
      errors.phone = "Enter a Kenyan phone number, such as 0712 345 678 or +254 712 345 678.";
    }
    const town = details.town.trim();
    if (town.length < 2 || town.length > 60) {
      errors.town = "Enter the town or village for delivery, 2 to 60 characters.";
    }
    return errors;
  }

  /**
   * Make the reservation. Checks everything again first, and a key that already has a
   * reservation returns it unchanged, so a retry or a double click reserves once.
   *
   * @param {ReservationRequest} request The approved request.
   * @param {BuyerDetails} details The buyer's details, kept by the dealer only.
   * @returns {Promise<PublicReceipt | Refusal>} The receipt for the caller, or the reason.
   */
  async reserve(request, details) {
    const check = await this.checkReservation(request);
    if (!check.ok) {
      return check;
    }
    if (check.existing) {
      return this.publicReceipt(check.existing, true);
    }
    const quote = check.quote;
    const errors = this.detailErrors(details);
    const firstError = Object.values(errors)[0];
    if (firstError) {
      return { ok: false, code: "DETAILS_INVALID", reason: firstError };
    }
    /** @type {Reservation} */
    const reservation = {
      reservation_id: await reservationId(this.book.dealer_id, request.idempotency_key),
      idempotency_key: request.idempotency_key,
      quote_ref: quote.quote_ref,
      items: quote.lines.map((line) => ({ sku: line.sku, name: line.name, quantity: line.quantity, line_total_ksh: line.line_total_ksh })),
      total_ksh: quote.total_ksh,
      delivery_window: quote.delivery_window,
      delivery_by: quote.delivery_by,
      created_at: this.clock().toISOString(),
      buyer: {
        name: details.name.trim(),
        phone: /** @type {string} */ (DealerStore.normalPhone(details.phone)),
        town: details.town.trim(),
      },
    };
    this.saveReservations([...this.reservations(), reservation]);
    return this.publicReceipt(reservation, false);
  }

  /**
   * Give what a caller may see of a reservation: never the buyer's details.
   *
   * @param {Reservation} reservation The stored reservation.
   * @param {boolean} repeat True when nothing new was reserved.
   * @returns {PublicReceipt} The receipt.
   */
  publicReceipt(reservation, repeat) {
    return {
      ok: true,
      reservation_id: reservation.reservation_id,
      dealer_id: this.book.dealer_id,
      dealer_name: this.book.dealer_name,
      quote_ref: reservation.quote_ref,
      items: reservation.items,
      total_ksh: reservation.total_ksh,
      total: formatKsh(reservation.total_ksh),
      delivery_window: reservation.delivery_window,
      created_at: reservation.created_at,
      repeat,
    };
  }

  /** @returns {Reservation[]} Reservations kept in this browser for this dealer. */
  reservations() {
    if (!this.storage) {
      return [];
    }
    try {
      const parsed = JSON.parse(this.storage.getItem(this.storageKey) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  /** @param {Reservation[]} list Every reservation. */
  saveReservations(list) {
    this.storage?.setItem(this.storageKey, JSON.stringify(list));
  }

  /**
   * @param {string} sku A catalogue code.
   * @returns {number} Units reserved in this browser.
   */
  reservedQuantity(sku) {
    let total = 0;
    for (const reservation of this.reservations()) {
      for (const item of reservation.items) {
        if (item.sku === sku) {
          total += item.quantity;
        }
      }
    }
    return total;
  }

  /**
   * Normalize a Kenyan phone number to +254 and nine digits.
   *
   * @param {string} text What the buyer typed.
   * @returns {string | null} Such as "+254712345678", or null.
   */
  static normalPhone(text) {
    const digits = text.replace(/[\s()-]/g, "");
    const match = /^(?:\+?254|0)([17]\d{8})$/.exec(digits);
    return match ? `+254${match[1]}` : null;
  }
}
