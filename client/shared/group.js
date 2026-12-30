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
/** @typedef {{v: 1, kind: "order", group: string, key: string, name: string, items: NeedItem[]}} Order */
/** @typedef {{v: 1, kind: "plan", group: string, dealer_id: string, quote_ref: string, revision: number, delivery_by: string, items: NeedItem[], households: number, tags: string[]}} Plan */
/** @typedef {{v: 1, kind: "answer", group: string, member: string, quote_ref: string, revision: number, households: number, yes: boolean, signature: string}} Answer */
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
/** An uncompressed P-256 public key, 65 bytes that start with 4. */
const isKey = text(/^B[A-Za-z0-9_-]{86}$/);
/** 64 bytes. */
const isSignature = text(/^[A-Za-z0-9_-]{86}$/);
const isHouseholds = (/** @type {unknown} */ value) => Number.isInteger(value) && Number(value) >= 2 && Number(value) <= MAX_HOUSEHOLDS;
const isRef = text(/^q-[0-9a-f]{12}$/);

/** @typedef {Record<string, (value: any) => boolean>} Fields */
/** The fields of each kind besides v and kind. @type {Map<unknown, Fields>} */
const KINDS = new Map(
  Object.entries(
    /** @type {Record<string, Fields>} */ ({
      invite: { group: isHex16, from: isName, delivery_by: isIsoDate },
      order: { group: isHex16, key: isKey, name: isName, items: isItems },
      plan: {
        group: isHex16,
        dealer_id: text(/^[a-z][a-z0-9-]{0,39}$/),
        quote_ref: isRef,
        revision: isRevision,
        delivery_by: isIsoDate,
        items: isItems,
        households: isHouseholds,
        tags: (value) => Array.isArray(value) && value.length >= 1 && value.length < MAX_HOUSEHOLDS && value.every(isHex16),
      },
      answer: {
        group: isHex16,
        member: isHex16,
        quote_ref: isRef,
        revision: isRevision,
        households: isHouseholds,
        yes: (value) => typeof value === "boolean",
        signature: isSignature,
      },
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
  return toBase64Url(new TextEncoder().encode(JSON.stringify(message)));
}

/**
 * @param {Uint8Array} bytes Bytes.
 * @returns {string} Them in base64url, without padding.
 */
function toBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

/**
 * @param {string} code Base64url text.
 * @returns {Uint8Array<ArrayBuffer>} Its bytes. Throws when it is not base64url.
 */
function fromBase64Url(code) {
  return Uint8Array.from(atob(code.replaceAll("-", "+").replaceAll("_", "/")), (char) => char.charCodeAt(0));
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
    value = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(fromBase64Url(code)));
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

const SIGNING = { name: "ECDSA", namedCurve: "P-256", hash: "SHA-256" };

/**
 * Make a neighbour's key pair. The public key travels in their order. The private key
 * stays in their tab, so only they can answer a plan.
 *
 * @returns {Promise<{key: string, private_key: JsonWebKey}>} The public key for links and the private key to keep.
 */
export async function newMemberKeys() {
  const { subtle } = globalThis.crypto;
  const pair = await subtle.generateKey(SIGNING, true, ["sign", "verify"]);
  return {
    key: toBase64Url(new Uint8Array(await subtle.exportKey("raw", pair.publicKey))),
    private_key: await subtle.exportKey("jwk", pair.privateKey),
  };
}

/**
 * @param {Omit<Answer, "signature">} answer An answer.
 * @returns {Uint8Array<ArrayBuffer>} Every field but the signature, the bytes that are signed.
 */
function signedBytes({ v, kind, group, member, quote_ref, revision, households, yes }) {
  return new TextEncoder().encode(canonicalJson({ v, kind, group, member, quote_ref, revision, households, yes }));
}

/**
 * @param {Omit<Answer, "signature">} answer The answer.
 * @param {JsonWebKey} privateKey The neighbour's private key.
 * @returns {Promise<Answer>} The answer with its signature.
 */
export async function signAnswer(answer, privateKey) {
  const { subtle } = globalThis.crypto;
  const key = await subtle.importKey("jwk", privateKey, SIGNING, false, ["sign"]);
  return { ...answer, signature: toBase64Url(new Uint8Array(await subtle.sign(SIGNING, key, signedBytes(answer)))) };
}

/**
 * @param {Answer} answer An answer from a link.
 * @param {string} publicKey The key in that neighbour's order.
 * @returns {Promise<boolean>} True only when that neighbour signed exactly this answer.
 */
export async function verifyAnswer(answer, publicKey) {
  const { subtle } = globalThis.crypto;
  try {
    const key = await subtle.importKey("raw", fromBase64Url(publicKey), SIGNING, false, ["verify"]);
    return await subtle.verify(SIGNING, key, fromBase64Url(answer.signature), signedBytes(answer));
  } catch {
    // A key that is not a point on the curve proves nothing.
    return false;
  }
}

/**
 * @param {string} key The neighbour's public key.
 * @returns {Promise<string>} The id the organiser knows them by.
 */
export async function memberId(key) {
  return (await sha256Hex(`member|${key}`)).slice(0, 16);
}

/**
 * A mark only this neighbour and the organiser can recognise. Finding it in a plan shows
 * the organiser recorded exactly this order, and tells the other neighbours nothing.
 *
 * @param {string} key The neighbour's public key, which only the organiser was sent.
 * @param {readonly NeedItem[]} items Their items.
 * @returns {Promise<string>} The tag.
 */
export async function orderTag(key, items) {
  return (await sha256Hex(`order|${key}|${canonicalJson(poolItems([items]))}`)).slice(0, 16);
}
