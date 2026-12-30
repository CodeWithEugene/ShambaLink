// @ts-check
// Boots the farmer page: one FarmerPage, the page's own forms, and rendering. site.js
// and site-actions.js import App from this file, by this same URL, so the page and the
// assistant share one FarmerPage.

import { CATALOGUE, catalogueItem } from "../lib/catalogue.js";
import { addDays, readableDate, todayIso } from "../lib/dates.js";
import { formatKsh } from "../lib/money.js";
import { DEALERS } from "./dealers.js";
import { MAIZE_COUNTIES } from "./maize.js";
import { FarmerPage } from "./farmer-page.js";
import { GroupView } from "./group-view.js";
import { STRINGS, t } from "./i18n.js";

/** @typedef {import("./i18n.js").Lang} Lang */
/** @typedef {import("./i18n.js").StringKey} StringKey */

export class App {
  /** @type {Lang} */
  static lang = "en";

  /** True while the labelled dealer view is open. */
  static dealerViewOpen = false;

  /** The saved need the form last showed, so a redraw leaves quantities being typed alone. */
  static shownNeed = "";

  /** @type {[StringKey, StringKey][]} Label and request for each suggested prompt chip. */
  static CHIP_KEYS = [
    ["chip1Label", "chip1"],
    ["chip2Label", "chip2"],
    ["chip3Label", "chip3"],
    ["chip4Label", "chip4"],
    ["chip5Label", "chip5"],
  ];

  /** @type {FarmerPage | null} */
  static page = null;

  /** @type {GroupView | null} */
  static group = null;

  /** @type {Promise<FarmerPage>} */
  static ready = typeof document === "undefined" ? new Promise(() => {}) : App.start();

  /**
   * Use this page instead of booting the DOM. For tests in Node, which have no document.
   *
   * @param {FarmerPage} page The page.
   */
  static attach(page) {
    App.page = page;
    App.ready = Promise.resolve(page);
  }

  /**
   * The page for the assistant, once the sample neighbours have answered the current plan.
   *
   * @returns {Promise<FarmerPage>} The page. A slow price list delays it 5 seconds at most.
   */
  static async settled() {
    const page = await App.ready;
    if (App.group?.samples.length) {
      await Promise.race([App.group.answerForSamples(), new Promise((resolve) => setTimeout(resolve, 5000))]);
    }
    return page;
  }

  /** @returns {string[]} The dealer ids, for action schemas. */
  static dealerIds() {
    return DEALERS.map((dealer) => dealer.dealer_id);
  }

  /** @returns {Promise<FarmerPage>} The page, once its forms are wired. */
  static async start() {
    if (document.readyState === "loading") {
      await new Promise((resolve) => document.addEventListener("DOMContentLoaded", resolve, { once: true }));
    }
    const page = new FarmerPage({
      dealers: DEALERS,
      storage: App.storage(),
      fetch: (url) => fetch(url, { cache: "no-store", credentials: "omit" }),
      onChange: () => App.render(),
    });
    App.page = page;
    App.lang = App.storage()?.getItem("shambalink.v1.lang") === "sw" ? "sw" : "en";
    App.group = new GroupView({ page, lang: () => App.lang, itemName: App.itemName, saveNeed: App.saveNeedForm });
    App.buildNeedForm();
    App.wire();
    App.group.start();
    App.render();
    return page;
  }

  /** @returns {Storage | null} The tab's sessionStorage, or null when refused. */
  static storage() {
    try {
      return window.sessionStorage;
    } catch {
      return null;
    }
  }

  /** Make one quantity field per catalogue item. */
  static buildNeedForm() {
    const box = document.querySelector("#need-items");
    if (!box) {
      return;
    }
    box.replaceChildren(
      ...CATALOGUE.map((item) => {
        const row = document.createElement("div");
        row.className = "need-row";
        const label = document.createElement("label");
        label.htmlFor = `qty-${item.sku}`;
        label.dataset.sku = item.sku;
        const input = document.createElement("input");
        input.id = `qty-${item.sku}`;
        input.name = item.sku;
        input.type = "number";
        input.inputMode = "numeric";
        input.min = "0";
        input.max = "500";
        input.step = "1";
        input.value = "0";
        row.append(label, input);
        return row;
      }),
    );
    const date = /** @type {HTMLInputElement | null} */ (document.querySelector("#need-date"));
    if (date) {
      const today = todayIso();
      date.min = today;
      date.max = addDays(today, 60);
      date.value = addDays(today, 7);
    }
  }

  /**
   * Save the need from the page's form.
   *
   * @returns {boolean} Whether it was saved.
   */
  static saveNeedForm() {
    const items = [];
    for (const item of CATALOGUE) {
      const input = /** @type {HTMLInputElement | null} */ (document.querySelector(`#qty-${item.sku}`));
      const quantity = Number(input?.value || 0);
      if (quantity > 0) {
        items.push({ sku: item.sku, quantity: Math.trunc(quantity) });
      }
    }
    const date = /** @type {HTMLInputElement | null} */ (document.querySelector("#need-date"));
    const result = items.length
      ? /** @type {FarmerPage} */ (App.page).setNeed({ items, delivery_by: date?.value || "" })
      : { ok: false, reason: t(App.lang, "needNone") };
    App.fieldError("#need-error", result.ok ? "" : result.reason);
    if (!result.ok) {
      date?.focus();
    }
    return result.ok;
  }

  /** Connect the page's forms and buttons to the page's operations. */
  static wire() {
    const page = /** @type {FarmerPage} */ (App.page);
    document.querySelector("#need-form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      App.saveNeedForm();
    });
    document.querySelector("#budget-form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = /** @type {HTMLInputElement | null} */ (document.querySelector("#budget-input"));
      const result = page.saveBudget(input?.value || "");
      App.fieldError("#budget-error", result.ok ? "" : result.reason);
      if (result.ok && input) {
        input.value = "";
      }
    });
    document.querySelector("#clear-session")?.addEventListener("click", () => {
      App.shownNeed = "";
      page.clearSession();
      App.fieldError("#budget-error", "");
      App.announce("#budget-saved", t(App.lang, "cleared"));
    });
    document.querySelector("#ask-quotes")?.addEventListener("click", () => App.ask(t(App.lang, "promptQuotes")));
    document.querySelector("#ask-reserve")?.addEventListener("click", () => App.ask(t(App.lang, "promptReserve")));
    const county = /** @type {HTMLSelectElement | null} */ (document.querySelector("#maize-county"));
    county?.replaceChildren(...MAIZE_COUNTIES.map((name) => new Option(name, name, name === "Uasin Gishu", name === "Uasin Gishu")));
    document
      .querySelector("#ask-maize")
      ?.addEventListener("click", () => App.ask(t(App.lang, "maizePrompt", { county: county?.value || "Uasin Gishu" })));
    document.querySelector("#demo-run")?.addEventListener("click", () => App.runDemo());
    document.querySelector("#demo-group")?.addEventListener("click", () => App.runDemo(true));
    document.querySelector("#view-dealer")?.addEventListener("click", () => App.showDealerView(true));
    document.querySelector("#view-farmer")?.addEventListener("click", () => App.showDealerView(false));
    document.querySelector("#dealer-view-back")?.addEventListener("click", () => App.showDealerView(false));
    for (const button of document.querySelectorAll(".lang-button")) {
      button.addEventListener("click", () => {
        App.lang = /** @type {HTMLElement} */ (button).dataset.lang === "sw" ? "sw" : "en";
        App.storage()?.setItem("shambalink.v1.lang", App.lang);
        App.render();
      });
    }
  }

  /**
   * Put a ready-made request in the chat box and move focus there. The farmer sends it.
   *
   * @param {string} text The request.
   */
  static prompt(text) {
    const input = document.querySelector("#ns-input");
    if (input instanceof HTMLTextAreaElement || input instanceof HTMLInputElement) {
      input.value = text;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      document.querySelector("#assistant")?.scrollIntoView({ block: "start" });
      input.focus();
    } else {
      document.querySelector("#assistant")?.scrollIntoView({ block: "start" });
    }
  }

  /**
   * Put a ready-made request in the chat box and send it, one click.
   *
   * @param {string} text The request.
   */
  static ask(text) {
    App.prompt(text);
    const send = document.querySelector("#ns-send");
    if (send instanceof HTMLButtonElement && !send.disabled) {
      send.click();
    }
  }

  /**
   * The demonstration: a sample need, an 18,000 KSh private budget and one request in the chat.
   *
   * @param {boolean} [together] True to order with two sample neighbours.
   */
  static async runDemo(together = false) {
    const page = App.page;
    if (!page) {
      return;
    }
    page.group.end();
    page.saveBudget("18000");
    page.setNeed({
      items: [
        { sku: "maize-seed-h614-10kg", quantity: 2 },
        { sku: "fert-can-50kg", quantity: 2 },
      ],
      delivery_by: addDays(todayIso(), 7),
    });
    if (together && !(await App.group?.startWithSamples())) {
      return;
    }
    App.render();
    App.ask(t(App.lang, together ? "demoGroupPrompt" : "demoPrompt"));
  }

  /**
   * Show or hide the labelled dealer view.
   *
   * @param {boolean} show Whether to show it.
   */
  static showDealerView(show) {
    App.dealerViewOpen = show;
    const panel = /** @type {HTMLElement | null} */ (document.querySelector("#dealer-view"));
    if (!panel) {
      return;
    }
    panel.hidden = !show;
    document.querySelector("#view-dealer")?.setAttribute("aria-pressed", String(show));
    document.querySelector("#view-farmer")?.setAttribute("aria-pressed", String(!show));
    App.renderDealerView();
    if (show) {
      panel.scrollIntoView({ block: "start" });
    }
  }

  /** Fill the dealer view with one card per dealer, on the current language. */
  static renderDealerView() {
    const list = document.querySelector("#dealer-view-list");
    if (!list) {
      return;
    }
    list.replaceChildren(
      ...DEALERS.map((dealer) => {
        const item = document.createElement("li");
        item.className = "dealer-card";
        const name = document.createElement("strong");
        name.textContent = dealer.name;
        const town = document.createElement("span");
        town.className = "dealer-town";
        town.textContent = `, ${dealer.town}`;
        const open = document.createElement("a");
        open.href = `${dealer.origin}/`;
        open.target = "_blank";
        open.rel = "noopener";
        open.textContent = t(App.lang, "dealerOpen");
        const price = document.createElement("a");
        price.href = dealer.price_book;
        price.target = "_blank";
        price.rel = "noopener";
        price.textContent = t(App.lang, "dealerPriceBook");
        item.append(name, town, document.createElement("br"), open, document.createTextNode(" · "), price);
        return item;
      }),
    );
  }

  /** Render the suggested request chips, in the current language. */
  static renderPrompts() {
    const box = document.querySelector("#prompt-chips");
    if (!box) {
      return;
    }
    box.setAttribute("aria-label", t(App.lang, "promptsLabel"));
    box.replaceChildren(
      ...App.CHIP_KEYS.map(([labelKey, promptKey]) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "chip";
        button.textContent = t(App.lang, labelKey);
        button.addEventListener("click", () => App.ask(t(App.lang, promptKey)));
        return button;
      }),
    );
  }

  /**
   * @param {string} selector The error line.
   * @param {string} message The error, or "" to hide it.
   */
  static fieldError(selector, message) {
    const line = /** @type {HTMLElement | null} */ (document.querySelector(selector));
    if (!line) {
      return;
    }
    line.textContent = message;
    line.hidden = !message;
    const input = line.id === "budget-error" ? document.querySelector("#budget-input") : document.querySelector("#need-date");
    input?.setAttribute("aria-invalid", message ? "true" : "false");
  }

  /**
   * @param {string} selector The element.
   * @param {string} text The text.
   */
  static announce(selector, text) {
    const element = document.querySelector(selector);
    if (element) {
      element.textContent = text;
    }
  }

  /** Render every part of the page from the page's state. */
  static render() {
    const page = App.page;
    if (!page) {
      return;
    }
    const lang = App.lang;
    const view = page.pageView();
    document.documentElement.lang = lang;
    for (const element of document.querySelectorAll("[data-i18n]")) {
      const key = /** @type {StringKey} */ (/** @type {HTMLElement} */ (element).dataset.i18n);
      if (key in STRINGS.en) {
        element.textContent = t(lang, key);
      }
    }
    for (const button of document.querySelectorAll(".lang-button")) {
      button.setAttribute("aria-pressed", String(/** @type {HTMLElement} */ (button).dataset.lang === lang));
    }
    for (const label of document.querySelectorAll("#need-items label")) {
      const item = catalogueItem(/** @type {HTMLElement} */ (label).dataset.sku || "");
      label.textContent = item ? (lang === "sw" ? item.name_sw : item.name) : "";
    }
    App.renderNeed(view);
    App.renderBudget(view);
    App.renderQuotes(view);
    App.renderReceipt(view);
    App.renderMap(view);
    App.group?.render();
    App.renderNext(view);
    App.renderPrompts();
    App.renderDealerView();
    document.querySelector("#view-dealer")?.setAttribute("aria-pressed", String(App.dealerViewOpen));
    document.querySelector("#view-farmer")?.setAttribute("aria-pressed", String(!App.dealerViewOpen));
  }

  /** @param {ReturnType<FarmerPage["pageView"]>} view The page view. */
  static renderNeed(view) {
    const need = view.model.need;
    const own = view.own_items;
    const shown = JSON.stringify([need?.version, own]);
    const changed = shown !== App.shownNeed;
    App.shownNeed = shown;
    for (const item of CATALOGUE) {
      const input = /** @type {HTMLInputElement | null} */ (document.querySelector(`#qty-${item.sku}`));
      if (input && changed && document.activeElement !== input) {
        input.value = String(own.find((line) => line.sku === item.sku)?.quantity || 0);
      }
    }
    const date = /** @type {HTMLInputElement | null} */ (document.querySelector("#need-date"));
    if (date && need && changed && document.activeElement !== date) {
      date.value = need.delivery_by;
    }
    App.announce(
      "#need-summary",
      need
        ? t(App.lang, own === view.need_items ? "needSaved" : "needTogether", {
            items: need.items.map((item) => `${item.quantity} × ${App.itemName(item.sku)}`).join(", "),
            date: readableDate(need.delivery_by, App.lang),
          })
        : t(App.lang, "needEmpty"),
    );
  }

  /** @param {ReturnType<FarmerPage["pageView"]>} view The page view. */
  static renderBudget(view) {
    App.announce(
      "#budget-saved",
      view.budget_ksh === null ? t(App.lang, "budgetNone") : t(App.lang, "budgetSaved", { amount: formatKsh(view.budget_ksh) }),
    );
  }

  /** @param {ReturnType<FarmerPage["pageView"]>} view The page view. */
  static renderQuotes(view) {
    const body = document.querySelector("#quote-rows");
    if (!body) {
      return;
    }
    const rows = view.award.ranked.map((ranked) => {
      const entry = view.quotes[ranked.dealer_id];
      const dealer = view.dealers.find((item) => item.dealer_id === ranked.dealer_id);
      const quote = entry?.quote;
      const row = document.createElement("tr");
      row.className = `standing-${ranked.standing}`;
      const name = document.createElement("th");
      name.scope = "row";
      const link = document.createElement("a");
      link.href = dealer ? `${dealer.origin}/` : "#";
      link.textContent = ranked.dealer_name;
      const ref = document.createElement("details");
      ref.className = "ref-details";
      const summary = document.createElement("summary");
      summary.textContent = t(App.lang, "refSummary");
      const code = document.createElement("span");
      code.className = "ref";
      code.textContent = ranked.quote_ref;
      ref.append(summary, code);
      name.append(link, ref);
      const total = document.createElement("td");
      total.textContent = formatKsh(ranked.total_ksh);
      const delivery = document.createElement("td");
      delivery.textContent = quote
        ? t(App.lang, "deliveryLine", { fee: formatKsh(quote.delivery_ksh), window: quote.delivery_window })
        : "";
      const standing = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = App.standingText(ranked.standing, ranked.over_by_ksh, view.budget_ksh !== null);
      standing.append(badge);
      for (const line of quote ? quote.lines.filter((item) => !item.available) : []) {
        const missing = document.createElement("span");
        missing.className = "missing";
        missing.textContent = t(App.lang, "missingItem", {
          name: App.itemName(line.sku),
          status: line.status === "short" ? t(App.lang, "statusShort", { stock: line.in_stock }) : t(App.lang, "statusNotSold"),
        });
        standing.append(missing);
      }
      total.dataset.label = t(App.lang, "colTotal");
      delivery.dataset.label = t(App.lang, "colDelivery");
      standing.dataset.label = t(App.lang, "colStanding");
      row.append(name, total, delivery, standing);
      return row;
    });
    body.replaceChildren(...rows);
    const best = view.award.ranked.find((item) => item.standing === "best");
    let status = t(App.lang, "quotesNone");
    if (best) {
      status = t(App.lang, "quotesBest", { dealer: best.dealer_name, total: formatKsh(best.total_ksh) });
    } else if (view.award.ranked.length && view.budget_ksh === null) {
      status = t(App.lang, "quotesNoBudget");
    } else if (view.award.ranked.length) {
      status = t(App.lang, "quotesNoFit");
    }
    for (const dealer of view.model.dealers) {
      if (dealer.problem) {
        status += ` ${dealer.name}: ${dealer.problem.reason}`;
      }
    }
    App.announce("#quotes-status", status);
    App.renderMaize(view);
  }

  /**
   * Repeat the result under the chat, with a link to the part of the page that holds it.
   *
   * @param {ReturnType<FarmerPage["pageView"]>} view The page view.
   */
  static renderNext(view) {
    const line = /** @type {HTMLElement | null} */ (document.querySelector("#assistant-next"));
    const link = line?.querySelector("a");
    if (!line || !link) {
      return;
    }
    const together = App.page !== null && App.page.group.households() > 1;
    line.hidden = !view.award.ranked.length;
    App.announce("#assistant-next span", document.querySelector(together ? "#group-status" : "#quotes-status")?.textContent || "");
    link.href = together ? "#group" : "#quotes";
    link.textContent = t(App.lang, together ? "nextGroup" : "nextQuotes");
  }

  /** @param {ReturnType<FarmerPage["pageView"]>} view The page view. */
  static renderMaize(view) {
    const box = /** @type {HTMLElement | null} */ (document.querySelector("#maize"));
    const list = document.querySelector("#maize-bags");
    if (!box || !list) {
      return;
    }
    const maize = view.model.maize;
    const shown = maize?.quotes.length ? maize : null;
    box.hidden = !view.award.ranked.some((ranked) => ranked.standing !== "stale" && ranked.standing !== "incomplete");
    const month = shown
      ? new Intl.DateTimeFormat(App.lang === "sw" ? "sw-KE" : "en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(
          new Date(shown.date),
        )
      : "";
    App.announce("#maize-line", shown ? t(App.lang, "maizeLine", { price: String(shown.ksh_per_kg), county: shown.county, month }) : "");
    list.replaceChildren(
      ...(shown?.quotes || []).map((quote) => {
        const item = document.createElement("li");
        item.textContent = t(App.lang, "maizeBags", { dealer: quote.dealer_name, bags: String(quote.bags_90kg) });
        return item;
      }),
    );
  }

  /**
   * @param {string} standing Where a quote stands.
   * @param {number} overBy How far over the budget.
   * @param {boolean} hasBudget Whether a budget is saved.
   * @returns {string} The label.
   */
  static standingText(standing, overBy, hasBudget) {
    switch (standing) {
      case "best":
        return `★ ${t(App.lang, "standingBest")}`;
      case "fits":
        return `✓ ${t(App.lang, "standingFits")}`;
      case "over_budget":
        return hasBudget ? `✕ ${t(App.lang, "standingOver", { amount: formatKsh(overBy) })}` : t(App.lang, "standingOverNoBudget");
      case "incomplete":
        return `✕ ${t(App.lang, "standingIncomplete")}`;
      case "late":
        return `✕ ${t(App.lang, "standingLate")}`;
      default:
        return `↻ ${t(App.lang, "standingStale")}`;
    }
  }

  /** @param {ReturnType<FarmerPage["pageView"]>} view The page view. */
  static renderReceipt(view) {
    const panel = /** @type {HTMLElement | null} */ (document.querySelector("#receipt-panel"));
    const box = document.querySelector("#receipt");
    const receipt = view.model.receipt;
    if (!panel || !box) {
      return;
    }
    panel.hidden = !receipt;
    if (!receipt) {
      box.replaceChildren();
      return;
    }
    const line = document.createElement("p");
    line.className = "receipt-line";
    line.textContent = t(App.lang, "receiptLine", {
      id: receipt.reservation_id,
      dealer: receipt.dealer_name,
      total: formatKsh(receipt.total_ksh),
      window: receipt.delivery_window,
    });
    const list = document.createElement("ul");
    for (const item of receipt.items) {
      const entry = document.createElement("li");
      entry.textContent = `${item.quantity} × ${App.itemName(item.sku)}, ${formatKsh(item.line_total_ksh)}`;
      list.append(entry);
    }
    const check = document.createElement("p");
    check.className = "note";
    check.textContent = t(App.lang, "receiptCheck", { ref: receipt.quote_ref });
    const link = document.createElement("a");
    link.href = `${receipt.dealer_origin}/`;
    link.textContent = t(App.lang, "receiptLink");
    box.replaceChildren(line, list, check, link);
  }

  /**
   * A host name as text with a line break chance after each dot, so long names wrap between labels.
   *
   * @param {string} host The host name.
   * @returns {(string | HTMLElement)[]} Nodes to append.
   */
  static breakableHost(host) {
    return host.split(/(?<=\.)/).flatMap((part) => [part, document.createElement("wbr")]);
  }

  /** @param {ReturnType<FarmerPage["pageView"]>} view The page view. */
  static renderMap(view) {
    const map = document.querySelector("#network-map");
    if (map) {
      const you = document.createElement("li");
      you.className = "node you";
      const youName = document.createElement("strong");
      youName.className = "name";
      youName.textContent = t(App.lang, "mapYou");
      const youHost = document.createElement("span");
      youHost.className = "host";
      youHost.append(...App.breakableHost(location.host));
      you.append(youName, youHost);
      const nodes = view.model.dealers.map((dealer) => {
        const item = document.createElement("li");
        let state = t(App.lang, "mapNotAsked");
        let cls = "not-asked";
        if (dealer.consent === "declined") {
          state = t(App.lang, "mapDeclined");
          cls = "declined";
        } else if (view.model.receipt?.dealer_id === dealer.dealer_id) {
          state = t(App.lang, "mapReserved");
          cls = "reserved";
        } else if (view.quotes[dealer.dealer_id] && dealer.consent === "allowed") {
          state = t(App.lang, "mapQuoted");
          cls = "quoted";
        } else if (dealer.consent === "allowed") {
          state = t(App.lang, "mapAllowed");
          cls = "allowed";
        }
        item.className = `node dealer ${cls}`;
        const name = document.createElement("strong");
        name.className = "name";
        name.textContent = dealer.name;
        const host = document.createElement("span");
        host.className = "host";
        host.append(...App.breakableHost(new URL(dealer.site).host));
        const status = document.createElement("span");
        status.className = "state";
        status.textContent = state;
        item.append(name, host, status);
        return item;
      });
      map.replaceChildren(you, ...nodes);
    }
    const json = document.querySelector("#connected-json");
    if (json) {
      json.textContent = JSON.stringify(
        view.dealers.map((dealer) => ({ dealer_id: dealer.dealer_id, network_url: dealer.network_url, price_book: dealer.price_book })),
        null,
        2,
      );
    }
  }

  /**
   * @param {string} sku A catalogue code.
   * @returns {string} Its name in the page's language.
   */
  static itemName(sku) {
    const item = catalogueItem(sku);
    return item ? (App.lang === "sw" ? item.name_sw : item.name) : sku;
  }
}
