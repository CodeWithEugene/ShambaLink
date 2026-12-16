// @ts-check
// The action definitions a dealer shares with its own page and with partner sites. One
// definition per action, so the page's tool and the bridge's tool always match.

import { SKUS } from "../lib/catalogue.js";
import { MAX_LINES, MAX_QUANTITY } from "../lib/quote.js";

/** @typedef {import("./dealer-store.js").DealerStore} DealerStore */

/** The schema of a farmer's need: catalogue items, quantities and a date. */
export const NEED_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["items", "delivery_by"],
  properties: {
    items: {
      type: "array",
      minItems: 1,
      maxItems: MAX_LINES,
      description: "What to quote: each catalogue code with a whole quantity, as in the request.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["sku", "quantity"],
        properties: {
          sku: { type: "string", enum: SKUS, description: "Catalogue code, such as fert-can-50kg." },
          quantity: { type: "integer", minimum: 1, maximum: MAX_QUANTITY, description: "Whole units." },
        },
      },
    },
    delivery_by: { type: "string", format: "date", description: "Latest delivery date, YYYY-MM-DD, from the request." },
  },
};

/**
 * @param {() => Promise<DealerStore>} store Gives the dealer's store.
 * @returns {object} The price list read.
 */
export function priceBookAction(store) {
  return {
    name: "get_price_book",
    description:
      "Read this dealer's public price list: every product with its price and stock, delivery fee, delivery days and areas, the shop's phone, and today's date. Changes nothing. Call it for questions about products, prices, stock or delivery.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: async () => (await store()).priceBook(),
  };
}

/**
 * @param {() => Promise<DealerStore>} store Gives the dealer's store.
 * @returns {object} The quote read.
 */
export function quoteAction(store) {
  return {
    name: "quote",
    description:
      "Quote items for delivery by a date, from the public price list. Returns each line with its price and whether it is available, the delivery fee, the delivered total, whether delivery meets the date, and quote_ref, the quote's reference. Changes nothing and reserves nothing. Call it once for each quote request with the codes, quantities and date the request gives.",
    effect: "read",
    inputSchema: NEED_SCHEMA,
    execute: async (/** @type {unknown} */ args) => (await store()).quote(args),
  };
}
