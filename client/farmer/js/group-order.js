// @ts-check
// Ordering with neighbours. The organiser's side holds the group: who joined, what each
// ordered and who agreed. The neighbour's side holds the order it sent and checks the
// plan it gets back. Every message is a link a person sends, so there is no server.
//
// Privacy rule: a budget is read here only to say whether a share fits, and it is never
// part of a message. A neighbour's name is shown on the organiser's page and never given
// to the assistant.

import { formatKsh } from "../lib/money.js";
import {
  MAX_HOUSEHOLDS,
  cleanName,
  decodeMessage,
  memberId,
  newMemberKeys,
  orderTag,
  poolItems,
  shareOf,
  signAnswer,
  verifyAnswer,
} from "../lib/group.js";
import { canonicalJson } from "../lib/hash.js";
import { computeQuote, validateQuoteRequest } from "../lib/quote.js";

/** @typedef {import("../lib/quote.js").NeedItem} NeedItem */
/** @typedef {import("../lib/quote.js").Quote} Quote */
/** @typedef {import("../lib/quote.js").QuoteRequest} QuoteRequest */
/** @typedef {import("../lib/group.js").Message} Message */
/** @typedef {import("../lib/group.js").Plan} Plan */
/** @typedef {import("../lib/group.js").Share} Share */
/** @typedef {import("./farmer-page.js").Refusal} Refusal */

/**
 * @typedef {object} Neighbour
 * @property {string} id A hash of the neighbour's public key.
 * @property {string} key Their public key, which their answers are checked with.
 * @property {string} name What they call themselves. Page only.
 * @property {NeedItem[]} items Their order.
 * @property {string} tag The mark they will look for in the plan.
 * @property {boolean} sample True for a sample neighbour of the demonstration.
 * @property {{quote_ref: string, revision: number, yes: boolean} | null} answer Their last answer.
 */

/**
 * @typedef {object} Open
 * @property {string} id The group's id.
 * @property {string} name The organiser's name.
 * @property {NeedItem[]} own The organiser's own items.
 * @property {Neighbour[]} neighbours Who joined.
 * @property {number} revision Rises when any order changes, so an old answer never counts.
 * @property {{name: string, share: Share}[] | null} settled What each household pays, fixed when the order was reserved.
 */

/**
 * @typedef {object} Member
 * @property {string} group The group's id.
 * @property {string} from The organiser's name.
 * @property {string} delivery_by The date in the invite.
 * @property {string} key The public key sent with the order.
 * @property {JsonWebKey} private_key Signs the answers. Never leaves this tab.
 * @property {string} name What the neighbour calls themselves.
 * @property {NeedItem[] | null} items The order last sent, or null before the first.
 */

/**
 * @typedef {object} Checked
 * @property {Plan} plan The plan.
 * @property {string} dealer The dealer's name from ShambaLink's own directory.
 * @property {Share} share What this neighbour pays.
 * @property {string} delivery_window When it arrives.
 */

const OPEN = "shambalink.v1.group";
const MEMBER = "shambalink.v1.member";

export class GroupOrder {
  /**
   * @param {import("./farmer-page.js").FarmerPage} page The page this group belongs to.
   */
  constructor(page) {
    this.page = page;
    /** @type {Open | null} */
    this.open = GroupOrder.read(page.storage, OPEN, "neighbours");
    /** @type {Member | null} */
    this.member = GroupOrder.read(page.storage, MEMBER, "private_key");
    /** @type {Checked | null} */
    this.checked = null;
    this.checks = 0;
    this.answers = 0;
  }

  // ----- The organiser -----

  /** @returns {number} How many households share the order. */
  households() {
    return this.open ? this.open.neighbours.length + 1 : 1;
  }

  /**
   * Start a group around the need on the page.
   *
   * @param {unknown} name What the organiser calls themselves.
   * @returns {{ok: true} | Refusal} Whether it started.
   */
  start(name) {
    const need = this.page.need;
    if (!need) {
      return { ok: false, code: "NEED_EMPTY", reason: "Save what you need first. Your neighbours' orders are added to it." };
    }
    const clean = cleanName(name);
    if (!clean) {
      return { ok: false, code: "NAME_MISSING", reason: "Type a first name your neighbours will recognise." };
    }
    if (!this.open) {
      this.open = { id: randomHex(8), name: clean, own: need.items, neighbours: [], revision: 1, settled: null };
      this.saved();
    }
    return { ok: true };
  }

  /** @returns {Message | null} The invite, the same for every neighbour. */
  invite() {
    const need = this.page.need;
    return this.open && need ? { v: 1, kind: "invite", group: this.open.id, from: this.open.name, delivery_by: need.delivery_by } : null;
  }

  /**
   * Take in a neighbour's reply, an order or an answer.
   *
   * @param {string} text A link, a code, or a chat message holding a link.
   * @param {boolean} [sample] True for a sample neighbour.
   * @returns {Promise<{ok: true, kind: "order" | "answer", neighbour: Neighbour} | Refusal>} What was taken in, or why not.
   */
  async accept(text, sample = false) {
    const read = decodeMessage(text);
    if (!read.ok) {
      return { ok: false, code: "LINK_INVALID", reason: read.reason };
    }
    const message = read.message;
    if (message.kind !== "order" && message.kind !== "answer") {
      return { ok: false, code: "LINK_WRONG_KIND", reason: "This link is for a neighbour to open. Paste the reply they send back." };
    }
    const id = message.kind === "order" ? await memberId(message.key) : message.member;
    const tag = message.kind === "order" ? await orderTag(message.key, message.items) : "";
    // The id is a hash of the key, so this stays true if the group changes meanwhile.
    const key = message.kind === "order" ? message.key : this.open?.neighbours.find((item) => item.id === id)?.key;
    const signed = message.kind === "answer" && !!key && (await verifyAnswer(message, key));
    const open = this.open;
    const need = this.page.need;
    if (!open || !need || open.id !== message.group) {
      return {
        ok: false,
        code: "GROUP_UNKNOWN",
        reason: "This reply is for another group. Paste it in the tab where that group was started.",
      };
    }
    if (open.settled) {
      return { ok: false, code: "GROUP_SETTLED", reason: "This group's order is already reserved. Start a new group for more orders." };
    }
    const known = open.neighbours.find((item) => item.id === id);
    if (message.kind === "answer") {
      if (!known) {
        return { ok: false, code: "NEIGHBOUR_UNKNOWN", reason: "This answer is from someone whose order is not in the group." };
      }
      if (!signed) {
        return {
          ok: false,
          code: "ANSWER_FORGED",
          reason: `This answer was not made in the tab ${known.name} ordered from. Ask ${known.name} for it again. If that fails, remove their order and ask for a new one.`,
        };
      }
      if (message.revision !== open.revision || message.households !== this.households()) {
        return { ok: false, code: "ANSWER_OLD", reason: `${known.name} answered a different plan. Send the current plan link.` };
      }
      known.answer = { quote_ref: message.quote_ref, revision: message.revision, yes: message.yes };
      this.saved();
      return { ok: true, kind: "answer", neighbour: known };
    }
    if (!known && this.households() >= MAX_HOUSEHOLDS) {
      return { ok: false, code: "GROUP_FULL", reason: `A group holds at most ${MAX_HOUSEHOLDS} households.` };
    }
    // A neighbour who lost their tab orders again with a new secret. Count them once.
    if (!known && open.neighbours.some((item) => item.name.toLowerCase() === message.name.toLowerCase())) {
      return {
        ok: false,
        code: "NAME_TAKEN",
        reason: `${message.name} already has an order in this group. If this is their new order, remove the old one first, then add this reply again. If it is someone else, ask them to use another name.`,
      };
    }
    if (known && known.tag === tag && known.name === message.name) {
      return { ok: true, kind: "order", neighbour: known };
    }
    const neighbour = { id, key: message.key, name: message.name, items: message.items, tag, sample, answer: null };
    const neighbours = known ? open.neighbours.map((item) => (item.id === id ? neighbour : item)) : [...open.neighbours, neighbour];
    const changed = this.change(neighbours);
    return changed.ok ? { ok: true, kind: "order", neighbour } : changed;
  }

  /**
   * @param {string} id The neighbour to remove.
   */
  remove(id) {
    if (this.open && !this.open.settled && this.open.neighbours.some((item) => item.id === id)) {
      this.change(this.open.neighbours.filter((item) => item.id !== id));
    }
  }

  /** End the group. The need is the organiser's own again. */
  end() {
    if (this.open) {
      this.change([]);
      this.open = null;
      this.saved();
    }
  }

  /**
   * Change who is in the group, and with it the combined need.
   *
   * @param {Neighbour[]} neighbours The new list.
   * @returns {{ok: true} | Refusal} Whether the combined order is allowed. When not, nothing changed.
   */
  change(neighbours) {
    const open = /** @type {Open} */ (this.open);
    const need = /** @type {import("./farmer-page.js").Need} */ (this.page.need);
    const combined = this.combine({ items: open.own, delivery_by: need.delivery_by }, neighbours);
    if (!combined.ok) {
      return { ok: false, code: "GROUP_TOO_LARGE", reason: combined.reason };
    }
    open.neighbours = neighbours;
    open.revision += 1;
    this.saved(false);
    this.page.withdrawProposal();
    this.page.applyNeed(combined.request);
    return { ok: true };
  }

  /**
   * Add the neighbours' orders to a need.
   *
   * @param {QuoteRequest} request The organiser's own need.
   * @param {Neighbour[]} [neighbours] The neighbours, by default the ones in the group.
   * @returns {ReturnType<typeof validateQuoteRequest>} The combined need, or why it is refused.
   */
  combine(request, neighbours = this.open?.neighbours || []) {
    if (!neighbours.length) {
      return { ok: true, request };
    }
    const items = poolItems([request.items, ...neighbours.map((item) => item.items)]);
    return validateQuoteRequest({ items, delivery_by: request.delivery_by }, this.page.today());
  }

  /**
   * @param {NeedItem[]} items The organiser's own items, when they change.
   */
  setOwn(items) {
    if (this.open && canonicalJson(poolItems([items])) !== canonicalJson(poolItems([this.open.own]))) {
      this.open.own = items;
      this.open.revision += 1;
      this.page.withdrawProposal();
      this.saved(false);
    }
  }

  /**
   * @param {Quote} quote A quote for the combined order.
   * @returns {Share | null} The organiser's share, or null outside a group.
   */
  ownShare(quote) {
    return this.open?.neighbours.length ? shareOf(quote, this.open.own, this.households(), true) : null;
  }

  /**
   * @param {Quote} quote A quote.
   * @returns {number} What the person at this page pays of it.
   */
  payable(quote) {
    return this.ownShare(quote)?.total_ksh ?? quote.total_ksh;
  }

  /**
   * The plan for the best quote, to send to every neighbour. It holds the combined order
   * and one tag for each neighbour, never who ordered what.
   *
   * @returns {Plan | null} The plan, or null while there is no best quote.
   */
  plan() {
    const best = this.page.currentAward().ranked.find((ranked) => ranked.standing === "best");
    const need = this.page.need;
    if (!this.open?.neighbours.length || !best || !need) {
      return null;
    }
    return {
      v: 1,
      kind: "plan",
      group: this.open.id,
      dealer_id: best.dealer_id,
      quote_ref: best.quote_ref,
      revision: this.open.revision,
      delivery_by: need.delivery_by,
      items: need.items,
      households: this.households(),
      tags: this.open.neighbours.map((item) => item.tag).sort(),
    };
  }

  /**
   * @param {Message} message A message.
   * @returns {boolean} True when it is a reply to this tab's group, a plan for the order this tab sent, or a new invite to the group it joined.
   */
  expects(message) {
    if (message.kind === "invite" && this.member?.group === message.group) {
      return true;
    }
    return message.kind === "plan" ? this.member?.group === message.group && this.member.items !== null : this.open?.id === message.group;
  }

  /**
   * @param {Neighbour} neighbour A neighbour.
   * @param {string | null} quoteRef The quote being decided.
   * @returns {"waiting" | "yes" | "no"} Their answer to exactly that quote and these orders.
   */
  answerOf(neighbour, quoteRef) {
    const answer = neighbour.answer;
    if (!answer || answer.quote_ref !== quoteRef || answer.revision !== this.open?.revision) {
      return "waiting";
    }
    return answer.yes ? "yes" : "no";
  }

  /**
   * @param {string} quoteRef The quote to reserve.
   * @returns {string | null} Why the group has not agreed, or null when it has or there is none.
   */
  disagreement(quoteRef) {
    const answers = (this.open?.neighbours || []).map((item) => this.answerOf(item, quoteRef));
    const no = answers.filter((answer) => answer === "no").length;
    const waiting = answers.filter((answer) => answer === "waiting").length;
    if (no) {
      return `${no} of ${answers.length} neighbours said no to this plan. Change the order, or remove that neighbour, and ask again.`;
    }
    if (waiting) {
      return `${waiting} of ${answers.length} neighbours have not agreed to this plan yet. Send them the plan link from the group panel and paste their answers there.`;
    }
    return null;
  }

  /**
   * Fix what each household pays, once the order is reserved.
   *
   * @param {Quote} quote The reserved quote.
   */
  settle(quote) {
    if (this.open?.neighbours.length) {
      this.open.settled = this.shares(quote);
      this.saved(false);
    }
  }

  /**
   * @param {Quote} quote A quote for the combined order.
   * @returns {{name: string, share: Share}[]} What each household pays, the organiser first. Page only.
   */
  shares(quote) {
    const open = /** @type {Open} */ (this.open);
    const households = this.households();
    return [
      { name: open.name, share: shareOf(quote, open.own, households, true) },
      ...open.neighbours.map((item) => ({ name: item.name, share: shareOf(quote, item.items, households, false) })),
    ];
  }

  // ----- The neighbour -----

  /**
   * Open an invite.
   *
   * @param {import("../lib/group.js").Invite} invite The invite.
   * @returns {Promise<{ok: true} | Refusal>} Whether this browser joined.
   */
  async join(invite) {
    // Made first, so nothing can change between the checks below and the record.
    const keys = await newMemberKeys();
    if (this.open?.id === invite.group) {
      return { ok: false, code: "OWN_GROUP", reason: "This is your own invite. Send it to a neighbour to open on their phone." };
    }
    if (this.open) {
      return { ok: false, code: "GROUP_OPEN", reason: "End the group you started before you join another one." };
    }
    if (this.member?.group !== invite.group) {
      this.member = {
        group: invite.group,
        from: invite.from,
        delivery_by: invite.delivery_by,
        ...keys,
        name: "",
        items: null,
      };
    }
    this.member.delivery_by = invite.delivery_by;
    this.checked = null;
    this.savedMember();
    return { ok: true };
  }

  /** Leave the group as a neighbour. The page keeps the need and the budget. */
  leave() {
    this.member = null;
    this.checked = null;
    this.savedMember();
  }

  /**
   * Make the reply that adds this page's need to the organiser's group.
   *
   * @param {unknown} name What the neighbour calls themselves.
   * @returns {{ok: true, message: Message} | Refusal} The reply, or why not.
   */
  order(name) {
    const member = this.member;
    const need = this.page.need;
    if (!member) {
      return { ok: false, code: "NOT_INVITED", reason: "Open the invite link first." };
    }
    if (!need) {
      return { ok: false, code: "NEED_EMPTY", reason: "Choose what you need and save it first." };
    }
    const clean = cleanName(name);
    if (!clean) {
      return { ok: false, code: "NAME_MISSING", reason: "Type a first name the organiser will recognise." };
    }
    member.name = clean;
    member.items = need.items;
    this.checked = null;
    this.savedMember();
    return { ok: true, message: { v: 1, kind: "order", group: member.group, key: member.key, name: clean, items: need.items } };
  }

  /**
   * Check a plan against the dealer's own published prices. Nothing the organiser says
   * about money is used: the quote is worked out again here.
   *
   * @param {Plan} plan The plan.
   * @returns {Promise<{ok: true, checked: Checked} | Refusal>} The share, or why the plan is refused.
   */
  async check(plan) {
    const turn = ++this.checks;
    this.checked = null;
    const result = await this.checkPlan(plan);
    if (turn !== this.checks) {
      return { ok: false, code: "SUPERSEDED", reason: "A newer plan was opened." };
    }
    this.checked = result.ok ? result.checked : null;
    this.page.changed();
    return result;
  }

  /**
   * @param {Plan} plan The plan.
   * @returns {Promise<{ok: true, checked: Checked} | Refusal>} The result.
   */
  async checkPlan(plan) {
    const member = this.member;
    if (!member || member.group !== plan.group || !member.items) {
      return {
        ok: false,
        code: "GROUP_UNKNOWN",
        reason: "This plan is for a group this tab has no order in. Paste it in the tab you sent your order from.",
      };
    }
    // The organiser can work the tag out too, so the goods themselves must be in the plan.
    const held = member.items.every((mine) => plan.items.some((item) => item.sku === mine.sku && item.quantity >= mine.quantity));
    const tags = new Set(plan.tags);
    const counted = plan.tags.length === tags.size && tags.size === plan.households - 1;
    if (!held || !counted || !tags.has(await orderTag(member.key, member.items))) {
      return {
        ok: false,
        code: "ORDER_NOT_IN_PLAN",
        reason: "This plan does not hold the order you last sent. Send your order again and ask for a new plan.",
      };
    }
    const dealer = this.page.dealers.find((item) => item.dealer_id === plan.dealer_id);
    if (!dealer) {
      return { ok: false, code: "UNKNOWN_DEALER", reason: "The dealer in this plan is not in the ShambaLink directory." };
    }
    const today = this.page.today();
    const request = validateQuoteRequest({ items: plan.items, delivery_by: plan.delivery_by }, today);
    if (!request.ok) {
      return { ok: false, code: "NEED_INVALID", reason: request.reason };
    }
    if (plan.delivery_by !== member.delivery_by) {
      return {
        ok: false,
        code: "DATE_CHANGED",
        reason: `This plan is for delivery by ${plan.delivery_by}, but you joined for ${member.delivery_by}. If the new date suits you, ask the organiser for a new invite link and paste it here first.`,
      };
    }
    const book = await this.page.priceBook(dealer);
    if (!book.ok) {
      return book;
    }
    const quote = await computeQuote(book.book, request.request, today);
    if (quote.quote_ref !== plan.quote_ref || !quote.complete) {
      return {
        ok: false,
        code: "QUOTE_MISMATCH",
        reason: `This plan does not match ${dealer.name}'s published prices today. Do not agree to it. Ask the organiser for a new one.`,
      };
    }
    if (!quote.meets_deadline) {
      return {
        ok: false,
        code: "PLAN_LATE",
        reason: `${dealer.name} cannot deliver by ${plan.delivery_by}. Do not agree to this plan. Ask the organiser for a new one.`,
      };
    }
    return {
      ok: true,
      checked: {
        plan,
        dealer: dealer.name,
        share: shareOf(quote, member.items, plan.households, false),
        delivery_window: quote.delivery_window,
      },
    };
  }

  /** @returns {"no_budget" | "over" | "fits" | null} Whether the checked share fits the private budget. Page only. */
  fit() {
    if (!this.checked) {
      return null;
    }
    const mandate = this.page.mandate;
    return !mandate ? "no_budget" : this.checked.share.total_ksh > mandate.budget_ksh ? "over" : "fits";
  }

  /**
   * Answer the checked plan. The answer holds yes or no and never why. It is signed for
   * exactly this quote, these orders and this number of households, which fix the share.
   *
   * @param {boolean} yes The answer.
   * @returns {Promise<{ok: true, message: Message} | Refusal>} The answer to send back, or why not.
   */
  async answer(yes) {
    const turn = ++this.answers;
    const member = this.member;
    const checked = this.checked;
    if (!member || !checked) {
      return { ok: false, code: "PLAN_NOT_CHECKED", reason: "Check the plan first." };
    }
    const fit = this.fit();
    if (yes && fit === "no_budget") {
      return {
        ok: false,
        code: "MANDATE_MISSING",
        reason: "Save your private budget first, so this page can check your share against it.",
      };
    }
    if (yes && fit === "over") {
      return { ok: false, code: "OVER_BUDGET", reason: "Your share is over your private budget. Raise the budget yourself or say no." };
    }
    const { group, quote_ref, revision, households } = checked.plan;
    const message = await signAnswer(
      { v: 1, kind: "answer", group, member: await memberId(member.key), quote_ref, revision, households, yes },
      member.private_key,
    );
    if (turn !== this.answers || checked !== this.checked) {
      return { ok: false, code: "SUPERSEDED", reason: "The plan or your answer changed. Answer again." };
    }
    return { ok: true, message };
  }

  // ----- Both -----

  /**
   * What the assistant may read. Neighbours are numbered, never named.
   *
   * @returns {object | null} The group, or null when there is none.
   */
  modelView() {
    if (!this.open) {
      return null;
    }
    const best = this.page.currentAward().best_quote_ref;
    return {
      households: this.households(),
      your_items: this.open.own,
      neighbours: this.open.neighbours.map((item, index) => ({
        label: `Neighbour ${index + 1}`,
        items: item.items,
        answer: this.answerOf(item, best),
      })),
      your_share: Object.values(this.page.quotes)
        .filter((entry) => entry.need_version === this.page.need?.version && entry.quote.complete)
        .flatMap(({ quote }) => {
          const share = this.ownShare(quote);
          return share
            ? [
                {
                  dealer_id: quote.dealer_id,
                  share: formatKsh(share.total_ksh),
                  you_alone_save: formatKsh(share.saved_ksh),
                  whole_group_saves: formatKsh(quote.delivery_ksh * (this.households() - 1)),
                },
              ]
            : [];
        }),
      everyone_agreed: this.open.neighbours.length > 0 && best !== null && this.disagreement(best) === null,
      note: "Each neighbour's answer is about the best quote only, best_quote_ref, never about the other quotes. households counts the farmer too. The need above is everyone's order together. website_set_need changes only your_items, the organiser's own part. Do not call it with the combined items. A quote can be reserved only when every neighbour has agreed to it with their own link on the page.",
    };
  }

  /** Forget the group and any order sent as a neighbour. */
  forget() {
    this.open = null;
    this.member = null;
    this.checked = null;
    this.page.storage?.removeItem(OPEN);
    this.page.storage?.removeItem(MEMBER);
  }

  /**
   * @param {boolean} [notify] False when the caller renders afterwards.
   */
  saved(notify = true) {
    GroupOrder.write(this.page.storage, OPEN, this.open);
    if (notify) {
      this.page.changed();
    }
  }

  savedMember() {
    GroupOrder.write(this.page.storage, MEMBER, this.member);
    this.page.changed();
  }

  /**
   * @param {Storage | null} storage The storage.
   * @param {string} key The key.
   * @param {unknown} value JSON data, or null to remove it.
   */
  static write(storage, key, value) {
    try {
      if (value === null) {
        storage?.removeItem(key);
      } else {
        storage?.setItem(key, JSON.stringify(value));
      }
    } catch {
      // A full or refused storage only loses persistence across reloads and tabs.
    }
  }

  /**
   * @param {Storage | null} storage The storage.
   * @param {string} key The key.
   * @param {string} field A field the record must have.
   * @returns {any} The record, or null when absent or malformed.
   */
  static read(storage, key, field) {
    try {
      const value = JSON.parse(storage?.getItem(key) || "null");
      return value && typeof value === "object" && field in value ? value : null;
    } catch {
      return null;
    }
  }
}

/**
 * @param {number} bytes How many random bytes.
 * @returns {string} Them in hex.
 */
function randomHex(bytes) {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
