// @ts-check
// Neighbours ordering together, shambalink-group/v1. Pure rules: the messages that travel
// in links between the organiser and the neighbours, how orders add up, and what each
// household pays. No message has a field for a budget, and unknown fields are refused.

import { SKUS } from "./catalogue.js";
import { isIsoDate } from "./dates.js";
import { canonicalJson, sha256Hex } from "./hash.js";
import { MAX_LINES, MAX_QUANTITY } from "./quote.js";

/** @typedef {import("./quote.js").NeedItem} NeedItem */
/** @typedef {import("./quote.js").Quote} Quote */

export const MAX_HOUSEHOLDS = 8;
export const MAX_LINK = 4000;
const MAX_NAME = 24;

/** @typedef {{v: 1, kind: "invite", group: string, from: string, delivery_by: string}} Invite */
/** @typedef {{v: 1, kind: "order", group: string, secret: string, name: string, items: NeedItem[]}} Order */
/** @typedef {{v: 1, kind: "plan", group: string, dealer_id: string, quote_ref: string, revision: number, delivery_by: string, items: NeedItem[], households: number, tags: string[]}} Plan */
/** @typedef {{v: 1, kind: "answer", group: string, secret: string, quote_ref: string, revision: number, yes: boolean}} Answer */
/** @typedef {Invite | Order | Plan | Answer} Message */

/**
 * @typedef {object} Share
 * @property {number} goods_ksh The household's own goods.
 * @property {number} delivery_ksh Its part of the one delivery fee.
 * @property {number} total_ksh What it pays.
 * @property {number} alone_ksh What the same goods cost alone from the same dealer.
 * @property {number} saved_ksh The difference.
 */

const text = (/** @type {RegExp} */ pattern) => (/** @type {unknown} */ value) => typeof value === "string" && pattern.test(value);
const isName = (/** @type {unknown} */ value) => typeof value === "string" && value !== "" && value === cleanName(value);
const isRevision = (/** @type {unknown} */ value) => Number.isInteger(value) && Number(value) >= 1 && Number(value) <= 1_000_000;
const isHex16 = text(/^[0-9a-f]{16}$/);
const isSecret = text(/^[0-9a-f]{32}$/);
const isRef = text(/^q-[0-9a-f]{12}$/);

/** @typedef {Record<string, (value: any) => boolean>} Fields */
/** The fields of each kind besides v and kind. @type {Map<unknown, Fields>} */
const KINDS = new Map(
  Object.entries(
    /** @type {Record<string, Fields>} */ ({
      invite: { group: isHex16, from: isName, delivery_by: isIsoDate },
      order: { group: isHex16, secret: isSecret, name: isName, items: isItems },
      plan: {
        group: isHex16,
        dealer_id: text(/^[a-z][a-z0-9-]{0,39}$/),
        quote_ref: isRef,
        revision: isRevision,
        delivery_by: isIsoDate,
        items: isItems,
        households: (value) => Number.isInteger(value) && value >= 2 && value <= MAX_HOUSEHOLDS,
        tags: (value) => Array.isArray(value) && value.length >= 1 && value.length < MAX_HOUSEHOLDS && value.every(isHex16),
      },
      answer: { group: isHex16, secret: isSecret, quote_ref: isRef, revision: isRevision, yes: (value) => typeof value === "boolean" },
    }),
  ),
);

/**
 * @param {unknown} value A list of items.
 * @returns {boolean} True for one to MAX_LINES different catalogue items with whole quantities.
 */
function isItems(value) {
  return (
    Array.isArray(value) &&
    value.length >= 1 &&
    value.length <= MAX_LINES &&
    new Set(value.map((item) => item?.sku)).size === value.length &&
    value.every(
      (item) =>
        item &&
        Object.keys(item).length === 2 &&
        SKUS.includes(item.sku) &&
        Number.isInteger(item.quantity) &&
        item.quantity >= 1 &&
        item.quantity <= MAX_QUANTITY,
    )
  );
}

/**
 * @param {unknown} value What someone typed as a name.
 * @returns {string} Letters, marks, digits, spaces, dots, apostrophes and hyphens only, at most MAX_NAME characters.
 */
export function cleanName(value) {
  return typeof value === "string"
    ? value
        .replace(/[^\p{L}\p{M}\p{N} .'-]/gu, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, MAX_NAME)
        .trim()
    : "";
}

/**
 * @param {Message} message A message.
 * @returns {string} The code that goes after "#group=" in a link.
 */
export function encodeMessage(message) {
  let binary = "";
  for (const byte of new TextEncoder().encode(JSON.stringify(message))) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

/**
 * Read a message from a link, a code, or a chat message holding a link. A link is
 * untrusted: anything unexpected is refused.
 *
 * @param {unknown} input What the person opened or pasted.
 * @returns {{ok: true, message: Message} | {ok: false, reason: string}} The message or why it is refused.
 */
export function decodeMessage(input) {
  const refused = /** @type {const} */ ({
    ok: false,
    reason: "This link is not complete or not a ShambaLink group link. Ask for it again.",
  });
  if (typeof input !== "string" || input.length > MAX_LINK) {
    return refused;
  }
  const code = /#group=([A-Za-z0-9_-]+)/.exec(input)?.[1] ?? input.trim();
  if (!/^[A-Za-z0-9_-]+$/.test(code)) {
    return refused;
  }
  let value;
  try {
    const binary = atob(code.replaceAll("-", "+").replaceAll("_", "/"));
    value = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(binary, (char) => char.charCodeAt(0))));
  } catch {
    return refused;
  }
  const fields = value && typeof value === "object" && value.v === 1 ? KINDS.get(value.kind) : undefined;
  if (!fields) {
    return refused;
  }
  const names = Object.keys(fields);
  if (Object.keys(value).length !== names.length + 2 || !names.every((name) => /** @type {any} */ (fields)[name](value[name]))) {
    return refused;
  }
  return { ok: true, message: value };
}

/**
 * @param {readonly (readonly NeedItem[])[]} orders Each household's items.
 * @returns {NeedItem[]} One combined order, in catalogue order.
 */
export function poolItems(orders) {
  return SKUS.map((sku) => ({
    sku,
    quantity: orders.flat().reduce((sum, item) => sum + (item.sku === sku ? item.quantity : 0), 0),
  })).filter((item) => item.quantity > 0);
}

/**
 * What one household pays. Goods at the quoted price, and an equal part of the delivery
 * fee in whole shillings. The organiser pays what rounding leaves, so shares always add
 * up to the quote.
 *
 * @param {Quote} quote The quote for the combined order.
 * @param {readonly NeedItem[]} own The household's items.
 * @param {number} households How many households share.
 * @param {boolean} organiser True for the organiser.
 * @returns {Share} The share.
 */
export function shareOf(quote, own, households, organiser) {
  const goods = own.reduce((sum, item) => {
    const line = quote.lines.find((entry) => entry.sku === item.sku);
    return sum + (line?.available ? /** @type {number} */ (line.unit_price_ksh) * item.quantity : 0);
  }, 0);
  const equal = Math.floor(quote.delivery_ksh / households);
  const delivery = organiser ? quote.delivery_ksh - equal * (households - 1) : equal;
  return {
    goods_ksh: goods,
    delivery_ksh: delivery,
    total_ksh: goods + delivery,
    alone_ksh: goods + quote.delivery_ksh,
    saved_ksh: quote.delivery_ksh - delivery,
  };
}

/**
 * @param {string} secret The neighbour's secret.
 * @returns {Promise<string>} The id the organiser knows them by.
 */
export async function memberId(secret) {
  return (await sha256Hex(`member|${secret}`)).slice(0, 16);
}

/**
 * A mark only this neighbour can recognise. Finding it in a plan proves the organiser
 * recorded exactly this order, and tells the other neighbours nothing.
 *
 * @param {string} secret The neighbour's secret.
 * @param {readonly NeedItem[]} items Their items.
 * @returns {Promise<string>} The tag.
 */
export async function orderTag(secret, items) {
  return (await sha256Hex(`order|${secret}|${canonicalJson(poolItems([items]))}`)).slice(0, 16);
}
