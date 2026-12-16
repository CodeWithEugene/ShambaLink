// @ts-check
// The dealer's page: its price list and the reservations made in this browser. The page
// and its assistant share one DealerStore.

import { DealerStore } from "./dealer-store.js";
import { catalogueItem } from "../lib/catalogue.js";
import { formatKsh } from "../lib/money.js";
import { readableDate } from "../lib/dates.js";

export class DealerPage {
  /** @type {Promise<DealerStore>} */
  static ready = DealerPage.start();

  /**
   * Load the store and render the page.
   *
   * @returns {Promise<DealerStore>} The store.
   */
  static async start() {
    const store = await DealerStore.load(new URL("../price-book.json", import.meta.url).href, DealerPage.storage());
    DealerPage.render(store);
    window.addEventListener("storage", () => DealerPage.render(store));
    return store;
  }

  /** @returns {Storage | null} This origin's local storage, or null when the browser refuses it. */
  static storage() {
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  }

  /**
   * Render the price list and the reservations.
   *
   * @param {DealerStore} store The store.
   */
  static render(store) {
    const book = store.priceBook();
    const body = document.querySelector("#price-rows");
    if (body) {
      body.replaceChildren(
        ...book.items.map((item) => {
          const row = document.createElement("tr");
          const catalogue = catalogueItem(item.sku);
          row.append(
            DealerPage.cell("th", catalogue ? catalogue.name : item.sku, "row"),
            DealerPage.cell("td", item.price),
            DealerPage.cell("td", item.stock > 0 ? `${item.stock} ${catalogue ? catalogue.unit : ""}s` : "Out of stock"),
          );
          return row;
        }),
      );
    }
    DealerPage.text(
      "#delivery-terms",
      `Delivery ${formatKsh(book.delivery.fee_ksh)} per order, ${book.delivery.days_min} to ${book.delivery.days_max} days, to ${book.delivery.areas.join(", ")}.`,
    );
    DealerPage.text("#book-version", `Price list version ${book.version}, updated ${readableDate(book.updated_at.slice(0, 10))}.`);
    const list = document.querySelector("#reservation-list");
    const reservations = store.reservations();
    if (list) {
      list.replaceChildren(
        ...reservations.map((reservation) => {
          const item = document.createElement("li");
          item.textContent = `${reservation.reservation_id}: ${reservation.items.map((line) => `${line.quantity} × ${line.name}`).join(", ")}, ${formatKsh(reservation.total_ksh)}, for ${reservation.buyer.name}.`;
          return item;
        }),
      );
    }
    DealerPage.text("#reservation-empty", reservations.length ? "" : "No reservations in this browser yet.");
  }

  /**
   * @param {string} tag The cell tag.
   * @param {string} text The text.
   * @param {string} [scope] The header scope.
   * @returns {HTMLElement} The cell.
   */
  static cell(tag, text, scope) {
    const cell = document.createElement(tag);
    cell.textContent = text;
    if (scope) {
      cell.setAttribute("scope", scope);
    }
    return cell;
  }

  /**
   * @param {string} selector The element.
   * @param {string} text Its new text.
   */
  static text(selector, text) {
    const element = document.querySelector(selector);
    if (element) {
      element.textContent = text;
    }
  }
}
