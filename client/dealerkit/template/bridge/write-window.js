// @ts-check
// The reservation another site's assistant asks for. It runs in a window on this
// dealer's own origin. The buyer sees the items and the total, types their own name,
// phone and delivery town here, and confirms. The calling assistant gets back only the
// reservation id and what was reserved, never what the buyer typed.

import { DealerStore } from "../js/dealer-store.js";
import { NEED_SCHEMA } from "../js/actions.js";
import { CALLERS, DEALER } from "../js/config.js";
import { formatKsh } from "../lib/money.js";
import { readableDate } from "../lib/dates.js";

/** @typedef {import("../js/dealer-store.js").ReservationRequest} ReservationRequest */
/** @typedef {import("../lib/quote.js").Quote} Quote */

/**
 * @typedef {object} WindowState
 * @property {DealerStore} store The dealer's store, with this browser's reservations.
 * @property {ReservationRequest} request The request.
 * @property {Quote} quote The checked quote.
 * @property {string} caller The calling site's host.
 * @property {boolean} done True once confirmed or cancelled.
 * @property {(value: object) => void} [resolve] Ends the action.
 * @property {HTMLFormElement} [form] The details form.
 * @property {Record<string, HTMLElement>} [messages] Error lines by field.
 */

const FIELDS = [
  { name: "name", label: "Your name", type: "text", autocomplete: "name", maxLength: 80 },
  { name: "phone", label: "Phone number", type: "tel", autocomplete: "tel", maxLength: 20 },
  { name: "town", label: "Delivery town or village", type: "text", autocomplete: "address-level2", maxLength: 60 },
];

export class ReserveWindow {
  /** @returns {object} The shared write's definition. */
  static definition() {
    return {
      name: "reserve_stock",
      description:
        "Reserve the items of a quote the farmer approved, in one call. Use the quote_ref, items, delivery_by and idempotency_key from the request exactly. A window opens on this dealer's site where the buyer checks the reservation and types their own name, phone and town, so never ask for them. Returns the reservation_id and what was reserved, or ok false with the dealer's reason, such as changed prices, missing stock or the buyer cancelling. Repeating the same idempotency_key returns the same reservation.",
      effect: "irreversible",
      availability: "bridge",
      callerOrigins: CALLERS,
      confirmsInWindow: true,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["quote_ref", "items", "delivery_by", "idempotency_key"],
        properties: {
          quote_ref: {
            type: "string",
            minLength: 14,
            maxLength: 14,
            description: "The approved quote's reference, such as q-0123456789ab.",
          },
          items: NEED_SCHEMA.properties.items,
          delivery_by: NEED_SCHEMA.properties.delivery_by,
          idempotency_key: {
            type: "string",
            minLength: 18,
            maxLength: 18,
            description: "The key from the farmer's approval, such as k-0123456789abcdef.",
          },
        },
      },
      execute: ReserveWindow.start,
    };
  }

  /**
   * Check the request, return an existing reservation at once, or ask the buyer.
   *
   * @param {ReservationRequest} args The validated request.
   * @param {{callerOrigin?: string}} [context] The bridge's call details.
   * @returns {Promise<object>} The receipt, or the reason.
   */
  static async start(args, context) {
    const store = await DealerStore.load(new URL("../price-book.json", import.meta.url).href, window.localStorage);
    const check = await store.checkReservation(args);
    if (!check.ok) {
      return check;
    }
    if (check.existing) {
      return store.publicReceipt(check.existing, true);
    }
    /** @type {WindowState} */
    const state = { store, request: args, quote: check.quote, caller: ReserveWindow.hostOf(context?.callerOrigin), done: false };
    await ReserveWindow.styled();
    return new Promise((resolve) => ReserveWindow.show(state, resolve));
  }

  /** Load the site's styles first, so the buyer never sees a bare page. A slow or failed file holds nothing up. */
  static async styled() {
    const sheet = document.createElement("link");
    sheet.rel = "stylesheet";
    sheet.href = new URL("../styles.css", import.meta.url).href;
    await new Promise((resolve) => {
      sheet.addEventListener("load", resolve);
      sheet.addEventListener("error", resolve);
      setTimeout(resolve, 3000);
      document.head.append(sheet);
    });
  }

  /**
   * @param {WindowState} state The window's state.
   * @param {(value: object) => void} resolve Ends the action.
   */
  static show(state, resolve) {
    state.resolve = resolve;
    document.title = `Reserve with ${DEALER.name}`;
    const header = document.createElement("header");
    header.className = "site-header";
    header.append(ReserveWindow.element("p", DEALER.name, "brand"));
    const main = ReserveWindow.element("main", "", "window-main");
    main.append(
      ReserveWindow.element("h1", "Reserve these farm inputs"),
      ReserveWindow.element(
        "p",
        `The ShambaLink assistant on ${state.caller} asked ${DEALER.name} to reserve this for you. Type your details here, not in the chat. The chat gets the reservation number and what was reserved, never your details.`,
      ),
      ReserveWindow.summary(state),
      ReserveWindow.form(state, main),
    );
    document.body.append(header, main);
    const first = state.form?.elements.namedItem("name");
    if (first instanceof HTMLInputElement) {
      first.focus();
    }
  }

  /**
   * @param {WindowState} state The window's state.
   * @returns {HTMLElement} What the buyer is confirming.
   */
  static summary(state) {
    const card = ReserveWindow.element("section", "", "panel");
    card.setAttribute("aria-label", "What you are reserving");
    const table = document.createElement("table");
    const caption = ReserveWindow.element("caption", "Items");
    const body = document.createElement("tbody");
    for (const line of state.quote.lines) {
      const row = document.createElement("tr");
      const name = ReserveWindow.element("th", `${line.quantity} × ${line.name}`);
      name.setAttribute("scope", "row");
      row.append(name, ReserveWindow.element("td", formatKsh(line.line_total_ksh)));
      body.append(row);
    }
    const delivery = document.createElement("tr");
    const deliveryLabel = ReserveWindow.element("th", "Delivery");
    deliveryLabel.setAttribute("scope", "row");
    delivery.append(deliveryLabel, ReserveWindow.element("td", formatKsh(state.quote.delivery_ksh)));
    const total = document.createElement("tr");
    total.className = "total";
    const totalLabel = ReserveWindow.element("th", "Total");
    totalLabel.setAttribute("scope", "row");
    total.append(totalLabel, ReserveWindow.element("td", formatKsh(state.quote.total_ksh)));
    body.append(delivery, total);
    table.append(caption, body);
    card.append(
      table,
      ReserveWindow.element(
        "p",
        `Delivery in ${state.quote.delivery_window}, by ${readableDate(state.quote.delivery_by)}. Pay on delivery. Quote ${state.quote.quote_ref}.`,
      ),
      ReserveWindow.element("p", "This is a demonstration dealer with sample prices. Nothing is charged and nothing is delivered.", "note"),
    );
    return card;
  }

  /**
   * @param {WindowState} state The window's state.
   * @param {HTMLElement} box The window's content.
   * @returns {HTMLFormElement} The details form.
   */
  static form(state, box) {
    const form = document.createElement("form");
    form.className = "panel";
    form.noValidate = true;
    state.form = form;
    /** @type {Record<string, HTMLElement>} */
    const messages = {};
    state.messages = messages;
    messages.request = ReserveWindow.message("request");
    messages.request.setAttribute("role", "alert");
    const fieldset = document.createElement("fieldset");
    fieldset.append(ReserveWindow.element("legend", "Your details"));
    for (const field of FIELDS) {
      const id = `reserve-${field.name}`;
      const wrap = ReserveWindow.element("div", "", "field");
      const label = ReserveWindow.element("label", field.label);
      label.setAttribute("for", id);
      const input = document.createElement("input");
      input.id = id;
      input.name = field.name;
      input.type = field.type;
      input.autocomplete = /** @type {AutoFill} */ (field.autocomplete);
      input.maxLength = field.maxLength;
      input.required = true;
      const message = ReserveWindow.message(field.name);
      messages[field.name] = message;
      input.setAttribute("aria-describedby", message.id);
      wrap.append(label, input, message);
      fieldset.append(wrap);
    }
    const confirm = ReserveWindow.element("button", `Reserve for ${formatKsh(state.quote.total_ksh)}`);
    confirm.setAttribute("type", "submit");
    const cancel = ReserveWindow.element("button", "Don't reserve", "secondary");
    cancel.setAttribute("type", "button");
    const actions = ReserveWindow.element("div", "", "actions");
    actions.append(confirm, cancel);
    form.append(messages.request, fieldset, actions);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      void ReserveWindow.submit(state, box);
    });
    cancel.addEventListener("click", () => ReserveWindow.cancel(state, box));
    return form;
  }

  /**
   * @param {WindowState} state The window's state.
   * @param {HTMLElement} box The window's content.
   */
  static async submit(state, box) {
    if (state.done || !state.form || !state.messages) {
      return;
    }
    const value = (/** @type {string} */ name) => {
      const input = state.form?.elements.namedItem(name);
      return input instanceof HTMLInputElement ? input.value : "";
    };
    const details = { name: value("name"), phone: value("phone"), town: value("town") };
    const errors = state.store.detailErrors(details);
    ReserveWindow.showErrors(state, errors);
    if (Object.keys(errors).length) {
      return;
    }
    state.done = true;
    const result = await state.store.reserve(state.request, details);
    if (!result.ok) {
      state.done = false;
      ReserveWindow.showErrors(state, { request: result.reason });
      if (result.code !== "DETAILS_INVALID") {
        state.done = true;
        state.resolve?.(result);
      }
      return;
    }
    const done = ReserveWindow.element("section", "", "panel confirmation");
    done.append(
      ReserveWindow.element("h2", "Reserved"),
      ReserveWindow.element(
        "p",
        `Your reservation number is ${result.reservation_id}. ${DEALER.name} will call ${details.phone.trim()} to arrange delivery.`,
      ),
      ReserveWindow.element("p", `This window closes now. The chat on ${state.caller} shows the reservation number too.`),
    );
    box.replaceChildren(done);
    state.resolve?.({
      ...result,
      note: "Reserved. The buyer checked it and typed their details in the dealer's window, which has now closed.",
    });
  }

  /**
   * @param {WindowState} state The window's state.
   * @param {HTMLElement} box The window's content.
   */
  static cancel(state, box) {
    if (state.done) {
      return;
    }
    state.done = true;
    const notice = ReserveWindow.element("section", "", "panel");
    notice.append(
      ReserveWindow.element("h2", "Not reserved"),
      ReserveWindow.element("p", `Nothing was reserved. This window closes now, and the chat on ${state.caller} carries on.`),
    );
    box.replaceChildren(notice);
    state.resolve?.({
      ok: false,
      code: "RESERVATION_REFUSED",
      reason: "The buyer chose not to reserve in the dealer's window. Nothing was reserved.",
    });
  }

  /**
   * @param {WindowState} state The window's state.
   * @param {Record<string, string>} errors Messages by field.
   */
  static showErrors(state, errors) {
    /** @type {HTMLInputElement | null} */
    let first = null;
    for (const [name, line] of Object.entries(state.messages || {})) {
      const text = errors[name] || "";
      line.textContent = text;
      line.hidden = !text;
      const input = state.form?.elements.namedItem(name);
      if (input instanceof HTMLInputElement) {
        input.setAttribute("aria-invalid", text ? "true" : "false");
        if (text && !first) {
          first = input;
        }
      }
    }
    /** @type {HTMLInputElement | null} */ (first)?.focus();
  }

  /**
   * @param {string | undefined} origin The caller's origin.
   * @returns {string} Its host, or "another site".
   */
  static hostOf(origin) {
    try {
      return new URL(String(origin)).host;
    } catch {
      return "another site";
    }
  }

  /**
   * @param {string} tag Tag name.
   * @param {string} text Text.
   * @param {string} [className] Class.
   * @returns {HTMLElement} The element.
   */
  static element(tag, text, className = "") {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) {
      element.className = className;
    }
    return element;
  }

  /**
   * @param {string} name Field name.
   * @returns {HTMLElement} A hidden error line.
   */
  static message(name) {
    const line = ReserveWindow.element("p", "", "field-error");
    line.id = `reserve-${name}-error`;
    line.hidden = true;
    return line;
  }
}
