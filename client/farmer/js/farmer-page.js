// @ts-check
// The farmer page's state and operations. The page's own forms and the assistant's
// actions call the same methods, so both follow one set of rules. Nothing here touches
// the DOM: view.js renders what pageView() returns.
//
// Privacy rule: the budget lives only in this object and the tab's sessionStorage.
// modelView() and every action result leave it out, and so does any amount that would
// let a reader work it out, such as how far a quote is over budget.

import { CATALOGUE, catalogueItem } from "../lib/catalogue.js";
import { award, modelSafeAward } from "../lib/comparer.js";
import { addDays, readableDate, todayIso } from "../lib/dates.js";
import { canonicalJson, sha256Hex } from "../lib/hash.js";
import { nextMandate, readMandate } from "../lib/mandate.js";
import { formatKsh } from "../lib/money.js";
import { GroupOrder } from "./group-order.js";
import { bagsOfMaize, checkMaizePrice, ORACLE, readMaizePrice } from "./maize.js";
import { computeQuote, quoteRequestText, reservationId, validatePriceBook, validateQuoteRequest } from "../lib/quote.js";

/** @typedef {import("../lib/quote.js").Quote} Quote */
/** @typedef {import("../lib/quote.js").NeedItem} NeedItem */
/** @typedef {import("../lib/mandate.js").Mandate} Mandate */
/** @typedef {import("../lib/comparer.js").Award} Award */

/**
 * @typedef {object} Dealer
 * @property {string} dealer_id Dealer id.
 * @property {string} name Shop name.
 * @property {string} town Town.
 * @property {string} origin The dealer site's origin.
 * @property {string} network The dealer's network name.
 * @property {string} network_url The network URL the farmer's agent calls.
 * @property {string} price_book The public price book URL.
 * @property {boolean} synthetic True for demonstration dealers.
 */

/**
 * @typedef {object} Need
 * @property {NeedItem[]} items What the farmer needs.
 * @property {string} delivery_by The latest delivery date.
 * @property {number} version Bumps when the need changes.
 */

/**
 * @typedef {object} RecordedQuote
 * @property {Quote} quote The verified quote.
 * @property {number} need_version The need version it was taken for.
 * @property {string} recorded_at ISO timestamp.
 */

/**
 * @typedef {object} Proposal
 * @property {string} proposal_id Derived from the quote and the versions it was approved under.
 * @property {string} idempotency_key Derived from the proposal id.
 * @property {string} dealer_id The dealer.
 * @property {string} quote_ref The approved quote.
 * @property {NeedItem[]} items The items.
 * @property {string} delivery_by The latest delivery date.
 * @property {number} total_ksh The approved total.
 * @property {string} delivery_window Readable delivery time.
 * @property {number} need_version The need version.
 * @property {number} mandate_version The mandate version.
 * @property {string} approved_at ISO timestamp.
 */

/**
 * @typedef {object} Receipt
 * @property {string} reservation_id The dealer's reservation id, checked here.
 * @property {string} dealer_id The dealer.
 * @property {string} dealer_name The dealer's name.
 * @property {string} dealer_origin The dealer's origin.
 * @property {string} quote_ref The quote it locks.
 * @property {{sku: string, name: string, quantity: number, line_total_ksh: number}[]} items The items.
 * @property {number} total_ksh The total.
 * @property {string} delivery_window Readable delivery time.
 * @property {string} recorded_at ISO timestamp.
 */

/** @typedef {"not_asked" | "allowed" | "declined"} ConsentState */

/** @typedef {{ok: false, code: string, reason: string, field?: string}} Refusal */

/**
 * @typedef {object} Dependencies
 * @property {Dealer[]} dealers The dealer directory.
 * @property {Storage | null} storage The tab's sessionStorage, or null.
 * @property {(url: string) => Promise<Response>} fetch How to fetch a dealer's price book.
 * @property {() => Date} [clock] The clock.
 * @property {() => void} [onChange] Called after every change, to render.
 */

const PREFIX = "shambalink.v1.";

export class FarmerPage {
  /**
   * @param {Dependencies} deps What the page needs from its surroundings.
   */
  constructor(deps) {
    this.dealers = deps.dealers;
    this.storage = deps.storage;
    this.fetch = deps.fetch;
    this.clock = deps.clock || (() => new Date());
    this.onChange = deps.onChange || (() => {});
    /** @type {Need | null} */
    this.need = this.load("need", FarmerPage.readNeed);
    /** @type {Mandate | null} */
    this.mandate = this.load("mandate", readMandate);
    /** @type {Record<string, RecordedQuote>} */
    this.quotes = this.load("quotes", FarmerPage.readQuotes) || {};
    /** @type {Proposal | null} */
    this.proposal = this.load("proposal", (value) => /** @type {Proposal | null} */ (value && typeof value === "object" ? value : null));
    /** @type {Receipt | null} */
    this.receipt = this.load("receipt", (value) => /** @type {Receipt | null} */ (value && typeof value === "object" ? value : null));
    this.group = new GroupOrder(this);
    /** The checked price of maize, to show quotes in bags. */
    this.maize = this.load("maize", (value) => checkMaizePrice(value, this.today()));
    /** The farmer's answer on the maize price partner's card. @type {ConsentState} */
    this.maizeConsent = "not_asked";
    /** Consent answers in this page load, by dealer id. The runtime forgets "Always allow" on reload, and so does this. @type {Record<string, ConsentState>} */
    this.consent = {};
    /** Problems with the last quote round, by dealer id. @type {Record<string, {code: string, reason: string}>} */
    this.problems = {};
  }

  // ----- Reading state -----

  /** @returns {string} Today in Nairobi. */
  today() {
    return todayIso(this.clock());
  }

  /** @returns {Award} The award, with the private budget. Page use only. */
  currentAward() {
    const recorded = this.dealers
      .map((dealer) => this.quotes[dealer.dealer_id])
      .filter((entry) => entry !== undefined)
      .map((entry) => ({ quote: entry.quote, stale: !this.need || entry.need_version !== this.need.version }));
    return award(recorded, this.mandate ? this.mandate.budget_ksh : null, (quote) => this.group.payable(quote));
  }

  /**
   * The state the assistant may read. It never holds the budget, and no field depends on it except
   * whether each quote fits.
   */
  modelView() {
    const today = this.today();
    const awarded = modelSafeAward(this.currentAward());
    return {
      today,
      today_readable: readableDate(today),
      latest_delivery_date_allowed: addDays(today, 60),
      catalogue: CATALOGUE.map(({ sku, name, unit, use }) => ({ sku, name, unit, use })),
      dealers: this.dealers.map((dealer) => ({
        dealer_id: dealer.dealer_id,
        name: dealer.name,
        town: dealer.town,
        partner_tool: dealer.network,
        site: `${dealer.origin}/`,
        consent: this.consentOf(dealer.dealer_id),
        problem: this.problems[dealer.dealer_id] || null,
      })),
      need: this.need
        ? {
            items: this.need.items.map((item) => ({ ...item, name: catalogueItem(item.sku)?.name || item.sku })),
            delivery_by: this.need.delivery_by,
            delivery_by_readable: readableDate(this.need.delivery_by),
            version: this.need.version,
            dealer_request: quoteRequestText(this.need),
          }
        : null,
      budget_saved: this.mandate !== null,
      quotes: awarded.ranked.map((ranked) => {
        const quote = /** @type {RecordedQuote} */ (this.quotes[ranked.dealer_id]).quote;
        return {
          ...ranked,
          total: formatKsh(ranked.total_ksh),
          delivery_window: quote.delivery_window,
          meets_deadline: quote.meets_deadline,
          complete: quote.complete,
          unavailable: quote.lines.filter((line) => !line.available).map((line) => ({ sku: line.sku, status: line.status })),
        };
      }),
      best_quote_ref: awarded.best_quote_ref,
      reason_code: awarded.reason_code,
      approved_reservation: this.proposal
        ? {
            dealer_id: this.proposal.dealer_id,
            quote_ref: this.proposal.quote_ref,
            idempotency_key: this.proposal.idempotency_key,
            items: this.proposal.items,
            delivery_by: this.proposal.delivery_by,
            total: formatKsh(this.proposal.total_ksh),
            dealer_request: FarmerPage.reserveRequestText(this.proposal),
          }
        : null,
      receipt: this.receipt,
      group: this.group.modelView(),
      maize: this.maizeView(),
    };
  }

  /**
   * The price of maize and what each complete, current quote costs in bags. In a group it
   * counts the farmer's own share.
   */
  maizeView() {
    const price = this.maize;
    if (!price) {
      return null;
    }
    const quotes = this.currentAward().ranked.filter((ranked) => ranked.standing !== "stale" && ranked.standing !== "incomplete");
    return {
      ...price,
      source: ORACLE.name,
      quotes: quotes.map((ranked) => ({
        dealer_id: ranked.dealer_id,
        dealer_name: ranked.dealer_name,
        bags_90kg: bagsOfMaize(this.group.payable(/** @type {RecordedQuote} */ (this.quotes[ranked.dealer_id]).quote), price.ksh_per_kg),
      })),
    };
  }

  /**
   * Everything the page shows, budget included. Never give this to the assistant.
   */
  pageView() {
    const items = this.need?.items || [];
    return {
      model: this.modelView(),
      need_items: items,
      own_items: this.group.open?.neighbours.length ? this.group.open.own : items,
      award: this.currentAward(),
      budget_ksh: this.mandate ? this.mandate.budget_ksh : null,
      quotes: this.quotes,
      dealers: this.dealers,
      proposal: this.proposal,
    };
  }

  /**
   * @param {string} dealerId A dealer id.
   * @returns {ConsentState} What the visitor answered on that dealer's card in this page load.
   */
  consentOf(dealerId) {
    return this.consent[dealerId] || "not_asked";
  }

  // ----- The need -----

  /**
   * Set what the farmer needs. In a group this is the organiser's own part, and the need
   * becomes the combined order. A change makes earlier quotes out of date and withdraws an
   * approved reservation.
   *
   * @param {unknown} args Items and delivery_by.
   * @returns {Refusal | {ok: true, need: ReturnType<FarmerPage["modelView"]>["need"], changed: boolean}} The need or why it is refused.
   */
  setNeed(args) {
    const checked = validateQuoteRequest(args, this.today());
    if (!checked.ok) {
      return { ok: false, code: "NEED_INVALID", reason: checked.reason, field: checked.field };
    }
    const combined = this.group.combine(checked.request);
    if (!combined.ok) {
      return { ok: false, code: "NEED_INVALID", reason: combined.reason, field: combined.field };
    }
    this.group.setOwn(checked.request.items);
    const changed = this.applyNeed(combined.request);
    return { ok: true, need: this.modelView().need, changed };
  }

  /**
   * Save a checked need, combined or not.
   *
   * @param {import("../lib/quote.js").QuoteRequest} request The need.
   * @returns {boolean} True when it changed.
   */
  applyNeed(request) {
    const same =
      this.need !== null &&
      canonicalJson(FarmerPage.sortedItems(this.need.items)) === canonicalJson(FarmerPage.sortedItems(request.items)) &&
      this.need.delivery_by === request.delivery_by;
    if (!same) {
      this.need = {
        items: request.items,
        delivery_by: request.delivery_by,
        version: (this.need ? this.need.version : 0) + 1,
      };
      this.problems = {};
      this.withdrawProposal();
      this.save("need", this.need);
    }
    this.changed();
    return !same;
  }

  // ----- The private budget, page only -----

  /**
   * Save the budget from the page's private form. Not an assistant action.
   *
   * @param {unknown} budgetText What the farmer typed.
   * @returns {{ok: true} | Refusal} Whether it was saved.
   */
  saveBudget(budgetText) {
    const next = nextMandate(budgetText, this.mandate, this.clock());
    if (!next.ok) {
      return { ok: false, code: "MANDATE_INVALID", reason: next.reason, field: next.field };
    }
    this.mandate = next.mandate;
    this.withdrawProposal();
    this.save("mandate", this.mandate);
    this.changed();
    return { ok: true };
  }

  /** Forget everything this tab holds: need, budget, quotes, approval and receipt. */
  clearSession() {
    this.group.forget();
    this.need = null;
    this.mandate = null;
    this.quotes = {};
    this.proposal = null;
    this.receipt = null;
    this.maize = null;
    this.problems = {};
    for (const key of ["need", "mandate", "quotes", "proposal", "receipt", "maize"]) {
      this.storage?.removeItem(PREFIX + key);
    }
    this.changed();
  }

  // ----- Consent -----

  /**
   * Hear the visitor's answer on a consent card.
   *
   * @param {string} peerHost The host the card named, such as "kitale.shambalink.codewitheugene.top".
   * @param {string} decision "allow", "always" or "decline".
   */
  noteConsent(peerHost, decision) {
    if (peerHost === new URL(ORACLE.origin).host) {
      this.maizeConsent = decision === "decline" ? "declined" : "allowed";
      return;
    }
    const dealer = this.dealers.find((item) => new URL(item.origin).host === peerHost);
    if (!dealer) {
      return;
    }
    this.consent[dealer.dealer_id] = decision === "decline" ? "declined" : "allowed";
    if (decision === "decline") {
      this.problems[dealer.dealer_id] = {
        code: "CONSENT_DECLINED",
        reason: `You declined to contact ${dealer.name}, so it was not asked.`,
      };
    } else {
      delete this.problems[dealer.dealer_id];
    }
    this.changed();
  }

  // ----- Quotes -----

  /**
   * Record the quotes dealers' assistants reported. Each one is checked here: the dealer
   * must have been allowed on its consent card in this page load, and the quote is
   * worked out again from the dealer's own published price book. Only a quote whose
   * reference matches is kept, so no price passes through the model.
   *
   * @param {{quotes: {dealer_id: string, quote_ref: string}[]}} args The dealers and their quote references.
   * @returns {Promise<{ok: true, recorded: string[], refused: {dealer_id: string, code: string, reason: string}[], comparison: ReturnType<typeof modelSafeAward>} | Refusal>} What was kept and the new comparison.
   */
  async recordQuotes(args) {
    const need = this.need;
    if (!need) {
      return { ok: false, code: "NEED_EMPTY", reason: "No need is set yet. Set the farmer's need first." };
    }
    /** @type {string[]} */
    const recorded = [];
    /** @type {{dealer_id: string, code: string, reason: string}[]} */
    const refused = [];
    const today = this.today();
    for (const entry of args.quotes) {
      const dealer = this.dealers.find((item) => item.dealer_id === entry.dealer_id);
      if (!dealer) {
        refused.push({ dealer_id: entry.dealer_id, code: "UNKNOWN_DEALER", reason: "That dealer is not in the ShambaLink directory." });
        continue;
      }
      const consent = this.consentOf(dealer.dealer_id);
      if (consent !== "allowed") {
        refused.push({
          dealer_id: dealer.dealer_id,
          code: consent === "declined" ? "CONSENT_DECLINED" : "CONSENT_MISSING",
          reason:
            consent === "declined"
              ? `The farmer declined to contact ${dealer.name}.`
              : `${dealer.name} was not asked in this visit. Ask it with its partner tool first.`,
        });
        continue;
      }
      const book = await this.priceBook(dealer);
      if (!book.ok) {
        this.problems[dealer.dealer_id] = { code: book.code, reason: book.reason };
        refused.push({ dealer_id: dealer.dealer_id, code: book.code, reason: book.reason });
        continue;
      }
      const quote = await computeQuote(book.book, { items: need.items, delivery_by: need.delivery_by }, today);
      if (quote.quote_ref !== entry.quote_ref) {
        const reason = `The reference ${entry.quote_ref} does not match ${dealer.name}'s published prices for this need, which give ${quote.quote_ref}. Use the reference the dealer returned exactly, or ask the dealer again.`;
        refused.push({ dealer_id: dealer.dealer_id, code: "QUOTE_MISMATCH", reason });
        continue;
      }
      // The name the model and the page show comes from ShambaLink's directory, never
      // from the dealer's own file, so a dealer cannot slip instructions into it.
      this.quotes[dealer.dealer_id] = {
        quote: { ...quote, dealer_name: dealer.name },
        need_version: need.version,
        recorded_at: this.clock().toISOString(),
      };
      delete this.problems[dealer.dealer_id];
      recorded.push(dealer.dealer_id);
    }
    this.save("quotes", this.quotes);
    this.changed();
    return { ok: true, recorded, refused, comparison: modelSafeAward(this.currentAward()) };
  }

  /**
   * Record that a dealer could not quote, so the page shows it plainly.
   *
   * @param {{dealer_id: string, reason: string}} args The dealer and what went wrong.
   * @returns {{ok: true} | Refusal} Whether it was noted.
   */
  noteDealerProblem(args) {
    const dealer = this.dealers.find((item) => item.dealer_id === args.dealer_id);
    if (!dealer) {
      return { ok: false, code: "UNKNOWN_DEALER", reason: "That dealer is not in the ShambaLink directory." };
    }
    if (this.problems[dealer.dealer_id]?.code !== "CONSENT_DECLINED") {
      this.problems[dealer.dealer_id] = { code: "PEER_UNAVAILABLE", reason: args.reason.slice(0, 200) };
    }
    this.changed();
    return { ok: true };
  }

  /**
   * Keep the maize price the partner's agent gave, once it matches the file that site
   * publishes. The published figure is the one kept, so a misread digit never shows.
   *
   * @param {{county: string, ksh_per_kg: number}} args The county and the price.
   * @returns {Promise<{ok: true, maize: ReturnType<FarmerPage["maizeView"]>} | Refusal>} The price and the bags, or why not.
   */
  async recordMaizePrice(args) {
    if (this.maizeConsent !== "allowed") {
      return this.maizeConsent === "declined"
        ? { ok: false, code: "CONSENT_DECLINED", reason: `The farmer declined to contact ${ORACLE.name}.` }
        : { ok: false, code: "CONSENT_MISSING", reason: `Ask ${ORACLE.name} with its partner tool first.` };
    }
    let published = null;
    try {
      const response = await this.fetch(ORACLE.data);
      published = response.ok ? readMaizePrice(await response.json(), args.county, this.today()) : null;
    } catch {
      // Told below, the same as a file that cannot be used.
    }
    if (!published) {
      return { ok: false, code: "PEER_UNAVAILABLE", reason: `${ORACLE.name} has no usable maize price for ${args.county} right now.` };
    }
    if (Math.abs(published.ksh_per_kg - args.ksh_per_kg) > 0.5) {
      return {
        ok: false,
        code: "PRICE_MISMATCH",
        reason: `${ORACLE.name} publishes a county median of KSh ${published.ksh_per_kg} per kg for ${args.county}, not ${args.ksh_per_kg}. Use the county median.`,
      };
    }
    this.maize = published;
    this.save("maize", published);
    this.changed();
    return { ok: true, maize: this.maizeView() };
  }

  /**
   * Fetch and check a dealer's public price book.
   *
   * @param {Dealer} dealer The dealer.
   * @returns {Promise<{ok: true, book: import("../lib/quote.js").PriceBook} | {ok: false, code: string, reason: string}>} The book, or what went wrong.
   */
  async priceBook(dealer) {
    let parsed;
    try {
      const response = await this.fetch(dealer.price_book);
      if (!response.ok) {
        return { ok: false, code: "PEER_UNAVAILABLE", reason: `${dealer.name}'s price list answered ${response.status}.` };
      }
      parsed = await response.json();
    } catch {
      return { ok: false, code: "PEER_UNAVAILABLE", reason: `${dealer.name}'s price list could not be read.` };
    }
    const checked = validatePriceBook(parsed);
    if (!checked.ok || checked.book.dealer_id !== dealer.dealer_id) {
      return { ok: false, code: "PEER_INVALID", reason: `${dealer.name}'s price list is not valid.` };
    }
    return { ok: true, book: checked.book };
  }

  // ----- Reservation -----

  /**
   * The read-only check before approval: the quote is current and fits the private
   * budget, the need and the delivery date.
   *
   * @param {{dealer_id: string, quote_ref: string}} args The quote to reserve.
   * @returns {{ok: true, dealer: Dealer, quote: Quote} | Refusal} The quote, or why it cannot be reserved.
   */
  checkReservation(args) {
    const dealer = this.dealers.find((item) => item.dealer_id === args.dealer_id);
    const entry = this.quotes[args.dealer_id];
    if (!dealer || !entry || entry.quote.quote_ref !== args.quote_ref) {
      return {
        ok: false,
        code: "QUOTE_UNKNOWN",
        reason: "There is no recorded quote with that dealer and reference. Read the state again.",
      };
    }
    if (!this.need || entry.need_version !== this.need.version) {
      return { ok: false, code: "QUOTE_STALE", reason: "The need changed after this quote. Ask the dealers for new quotes first." };
    }
    if (!this.mandate) {
      return {
        ok: false,
        code: "MANDATE_MISSING",
        reason: "The farmer has not saved a budget. Ask them to use the private budget form on the page.",
      };
    }
    const standing = this.currentAward().ranked.find((ranked) => ranked.dealer_id === dealer.dealer_id)?.standing;
    if (standing !== "best" && standing !== "fits") {
      const reasons = {
        over_budget: "This quote is over the farmer's private budget.",
        incomplete: "This dealer cannot supply every item.",
        late: "This dealer cannot deliver by the date.",
        stale: "This quote is out of date.",
      };
      return {
        ok: false,
        code: "NO_FEASIBLE_QUOTE",
        reason: reasons[/** @type {keyof typeof reasons} */ (standing)] || "This quote does not fit.",
      };
    }
    const waiting = this.group.disagreement(entry.quote.quote_ref);
    if (waiting) {
      return { ok: false, code: "GROUP_NOT_AGREED", reason: waiting };
    }
    return { ok: true, dealer, quote: entry.quote };
  }

  /**
   * Approve a reservation after the farmer confirmed it in this page's dialog. This does
   * not reserve anything yet: it records the approval and gives the exact request for
   * the dealer, whose own window then asks the buyer again.
   *
   * @param {{dealer_id: string, quote_ref: string}} args The quote to reserve.
   * @returns {Promise<{ok: true, approved: NonNullable<ReturnType<FarmerPage["modelView"]>["approved_reservation"]>, next_step: string} | Refusal>} The approval, or why not.
   */
  async approveReservation(args) {
    const check = this.checkReservation(args);
    if (!check.ok) {
      return check;
    }
    const need = /** @type {Need} */ (this.need);
    const mandate = /** @type {Mandate} */ (this.mandate);
    const proposalId = `p-${(await sha256Hex(`${check.quote.quote_ref}|${need.version}|${mandate.version}`)).slice(0, 12)}`;
    if (!this.proposal || this.proposal.proposal_id !== proposalId) {
      this.proposal = {
        proposal_id: proposalId,
        idempotency_key: `k-${(await sha256Hex(proposalId)).slice(0, 16)}`,
        dealer_id: check.dealer.dealer_id,
        quote_ref: check.quote.quote_ref,
        items: need.items,
        delivery_by: need.delivery_by,
        total_ksh: check.quote.total_ksh,
        delivery_window: check.quote.delivery_window,
        need_version: need.version,
        mandate_version: mandate.version,
        approved_at: this.clock().toISOString(),
      };
      this.save("proposal", this.proposal);
      this.changed();
    }
    const approved = /** @type {NonNullable<ReturnType<FarmerPage["modelView"]>["approved_reservation"]>} */ (
      this.modelView().approved_reservation
    );
    return {
      ok: true,
      approved,
      next_step: `Ask ${check.dealer.name} with its partner tool ${check.dealer.network}, sending exactly: ${approved.dealer_request}`,
    };
  }

  /**
   * Readable details for the approval dialog.
   *
   * @param {{dealer_id: string, quote_ref: string}} args The quote.
   * @returns {Record<string, string> | {refusal: string}} Details by label, or the refusal.
   */
  reservationDetails(args) {
    const check = this.checkReservation(args);
    if (!check.ok) {
      return { refusal: check.reason };
    }
    const quote = check.quote;
    const share = this.group.ownShare(quote);
    return {
      Dealer: `${check.dealer.name}, ${check.dealer.town}`,
      Items: quote.lines.map((line) => `${line.quantity} × ${line.name}, ${formatKsh(line.line_total_ksh)}`).join("; "),
      Delivery: `${formatKsh(quote.delivery_ksh)}, ${quote.delivery_window}, by ${readableDate(quote.delivery_by)}`,
      Total: formatKsh(quote.total_ksh),
      ...(share ? { "Your share": `${formatKsh(share.total_ksh)}. Your neighbours agreed to pay the rest on delivery.` } : {}),
      "Your budget": "This fits your private budget. The dealer never sees it.",
      "What happens next": `${check.dealer.name} opens its own window, where you type your name and phone and confirm. You pay on delivery.`,
    };
  }

  /**
   * Record the dealer's reservation id. It must be the id the dealer derives from the
   * approved key, so a made up or mistyped id is refused.
   *
   * @param {{dealer_id: string, reservation_id: string}} args The dealer and its reservation id.
   * @returns {Promise<{ok: true, receipt: Receipt} | Refusal>} The receipt, or why not.
   */
  async recordReceipt(args) {
    const proposal = this.proposal;
    if (!proposal || proposal.dealer_id !== args.dealer_id) {
      return { ok: false, code: "NO_APPROVAL", reason: "There is no approved reservation with that dealer." };
    }
    const expected = await reservationId(proposal.dealer_id, proposal.idempotency_key);
    if (args.reservation_id !== expected) {
      return {
        ok: false,
        code: "RECEIPT_MISMATCH",
        reason: "That reservation id does not match the approved reservation. Use the id the dealer returned exactly.",
      };
    }
    if (this.receipt && this.receipt.reservation_id === expected) {
      return { ok: true, receipt: this.receipt };
    }
    const dealer = /** @type {Dealer} */ (this.dealers.find((item) => item.dealer_id === proposal.dealer_id));
    const quote = this.quotes[proposal.dealer_id]?.quote;
    this.receipt = {
      reservation_id: expected,
      dealer_id: dealer.dealer_id,
      dealer_name: dealer.name,
      dealer_origin: dealer.origin,
      quote_ref: proposal.quote_ref,
      items: (quote ? quote.lines : []).map((line) => ({
        sku: line.sku,
        name: line.name,
        quantity: line.quantity,
        line_total_ksh: line.line_total_ksh,
      })),
      total_ksh: proposal.total_ksh,
      delivery_window: proposal.delivery_window,
      recorded_at: this.clock().toISOString(),
    };
    this.save("receipt", this.receipt);
    if (quote) {
      this.group.settle(quote);
    }
    this.changed();
    return { ok: true, receipt: this.receipt };
  }

  // ----- Helpers -----

  /**
   * @param {Proposal} proposal The approval.
   * @returns {string} The reservation request for the dealer's assistant.
   */
  static reserveRequestText(proposal) {
    return `Reserve ${proposal.quote_ref} key ${proposal.idempotency_key}: ${proposal.items.map((item) => `${item.sku} x${item.quantity}`).join(", ")}, deliver by ${proposal.delivery_by}.`;
  }

  /** Withdraw an approval that no longer matches the need or the budget. */
  withdrawProposal() {
    if (this.proposal && !this.receipt) {
      this.proposal = null;
      this.storage?.removeItem(`${PREFIX}proposal`);
    }
  }

  /**
   * @param {NeedItem[]} items Items.
   * @returns {NeedItem[]} Sorted by code.
   */
  static sortedItems(items) {
    return [...items].sort((a, b) => (a.sku < b.sku ? -1 : a.sku > b.sku ? 1 : 0));
  }

  changed() {
    this.onChange();
  }

  /**
   * @param {string} key Storage key without the prefix.
   * @param {unknown} value JSON data.
   */
  save(key, value) {
    try {
      this.storage?.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // A full or refused storage only loses persistence across reloads.
    }
  }

  /**
   * @template T
   * @param {string} key Storage key without the prefix.
   * @param {(value: unknown) => T | null} read Checks the stored value.
   * @returns {T | null} The value, or null when absent or malformed.
   */
  load(key, read) {
    try {
      const text = this.storage?.getItem(PREFIX + key);
      return text ? read(JSON.parse(text)) : null;
    } catch {
      return null;
    }
  }

  /**
   * @param {unknown} value Stored need.
   * @returns {Need | null} The need, or null when malformed.
   */
  static readNeed(value) {
    const need = /** @type {Partial<Need> | null} */ (value && typeof value === "object" ? value : null);
    if (!need || typeof need.version !== "number" || !Array.isArray(need.items) || typeof need.delivery_by !== "string") {
      return null;
    }
    return /** @type {Need} */ (need);
  }

  /**
   * @param {unknown} value Stored quotes.
   * @returns {Record<string, RecordedQuote> | null} The quotes, or null when malformed.
   */
  static readQuotes(value) {
    return value && typeof value === "object" && !Array.isArray(value) ? /** @type {Record<string, RecordedQuote>} */ (value) : null;
  }
}
