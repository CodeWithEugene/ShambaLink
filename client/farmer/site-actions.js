// @ts-check
// The farmer page's actions. agent-manifest.json loads this module through
// "actions.module", and each name in "actions.agentTools" becomes a website_<name> tool.
// Every action wraps a FarmerPage method the page's own forms also use. None of them
// takes or returns the farmer's budget.

import { SKUS } from "./lib/catalogue.js";
import { MAX_LINES, MAX_QUANTITY } from "./lib/quote.js";
import { App } from "./js/app.js";

const DEALER_IDS = App.dealerIds();

/**
 * @param {{register: (definition: object) => void}} actions The runtime's registry.
 */
export function registerActions(actions) {
  actions.register({
    name: "get_need_state",
    description:
      "Read ShambaLink's state: today's date, the catalogue codes, the dealers with their partner tool names and consent answers, the farmer's need, whether a private budget is saved (never its amount), the verified quotes ranked with whether each fits, the best quote, any approved reservation with the exact request for the dealer, and the receipt. Changes nothing. Call it first in every turn: the farmer also uses the page.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: async () => (await App.ready).modelView(),
  });

  actions.register({
    name: "set_need",
    description:
      "Set what the farmer needs. Call it only when the visitor asks for quotes or changes what they need: catalogue codes from website_get_need_state with whole quantities, and the latest delivery date. Work out quantities from what they say, using each item's use note, and say how you did. Changing the need makes older quotes out of date. Returns the need and dealer_request, the exact text to send each dealer, or ok false with a reason.",
    effect: "write",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["items", "delivery_by"],
      properties: {
        items: {
          type: "array",
          minItems: 1,
          maxItems: MAX_LINES,
          description: "Each item the farmer needs.",
          items: {
            type: "object",
            additionalProperties: false,
            required: ["sku", "quantity"],
            properties: {
              sku: { type: "string", enum: SKUS, description: "Catalogue code." },
              quantity: { type: "integer", minimum: 1, maximum: MAX_QUANTITY, description: "Whole units." },
            },
          },
        },
        delivery_by: {
          type: "string",
          format: "date",
          description: "Latest delivery date, YYYY-MM-DD, worked out from today in the state.",
        },
      },
    },
    execute: async (/** @type {unknown} */ args) => (await App.ready).setNeed(args),
  });

  actions.register({
    name: "record_quotes",
    description:
      "After asking dealers, record each dealer's answer in one call. For a dealer that quoted, give quote_ref exactly as it replied. For one that did not answer, declined or failed, give problem in a few words instead. The page checks every quote against the dealer's published prices and keeps only matching ones. Returns what was kept, what was refused and why, and the ranking with whether each quote fits the private budget.",
    effect: "write",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["quotes"],
      properties: {
        quotes: {
          type: "array",
          minItems: 1,
          maxItems: DEALER_IDS.length,
          items: {
            type: "object",
            additionalProperties: false,
            required: ["dealer_id"],
            properties: {
              dealer_id: { type: "string", enum: DEALER_IDS, description: "Dealer id from the state." },
              quote_ref: { type: "string", minLength: 14, maxLength: 14, description: "The dealer's quote_ref, such as q-0123456789ab." },
              problem: { type: "string", maxLength: 200, description: "Why there is no quote, when there is none." },
            },
          },
        },
      },
    },
    execute: async (/** @type {{quotes: {dealer_id: string, quote_ref?: string, problem?: string}[]}} */ args) => {
      const page = await App.ready;
      const withRefs = args.quotes.filter((entry) => typeof entry.quote_ref === "string");
      for (const entry of args.quotes) {
        if (typeof entry.quote_ref !== "string") {
          page.noteDealerProblem({ dealer_id: entry.dealer_id, reason: entry.problem || "No quote came back." });
        }
      }
      return page.recordQuotes({ quotes: /** @type {{dealer_id: string, quote_ref: string}[]} */ (withRefs) });
    },
  });

  actions.register({
    name: "confirm_reservation",
    description:
      "Approve reserving one quote that fits, after the farmer asks to reserve it. In the turn you call it, first call website_get_need_state and use a quote_ref from it. The browser asks the farmer to confirm. On success it returns approved.dealer_request: send exactly that text to the dealer's partner tool to make the reservation in the dealer's own window. Nothing is reserved until the dealer confirms.",
    effect: "irreversible",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["dealer_id", "quote_ref"],
      properties: {
        dealer_id: { type: "string", enum: DEALER_IDS, description: "Dealer id of the chosen quote." },
        quote_ref: { type: "string", minLength: 14, maxLength: 14, description: "quote_ref from website_get_need_state." },
      },
    },
    execute: async (/** @type {{dealer_id: string, quote_ref: string}} */ args) => (await App.ready).approveReservation(args),
  });

  actions.register({
    name: "record_receipt",
    description:
      "After the dealer replies to a reservation request, record its reservation_id exactly as returned. The page checks it against the approved reservation and shows the receipt. Returns the receipt, or ok false with a reason.",
    effect: "write",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["dealer_id", "reservation_id"],
      properties: {
        dealer_id: { type: "string", enum: DEALER_IDS, description: "Dealer id." },
        reservation_id: { type: "string", minLength: 12, maxLength: 12, description: "The dealer's reservation_id, such as R-3F9A1C07B2." },
      },
    },
    execute: async (/** @type {{dealer_id: string, reservation_id: string}} */ args) => (await App.ready).recordReceipt(args),
  });
}
