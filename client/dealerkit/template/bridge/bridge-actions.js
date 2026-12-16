// @ts-check
// What this dealer shares with other agent sites, through its action bridge. The build
// names this file in bridge/agent-manifest.json. Reads run in a hidden frame on this
// dealer's origin, with the public price list only. The reservation runs in this
// dealer's own window, where the buyer checks it and types their own details.

import { DealerStore } from "../js/dealer-store.js";
import { priceBookAction, quoteAction } from "../js/actions.js";
import { ReserveWindow } from "./write-window.js";

/** The price list and quotes are what the public page shows, so every site may read them. */
const EVERY_SITE = ["*"];

/** @type {Promise<DealerStore> | null} */
let shared = null;

/** @returns {Promise<DealerStore>} The store, loaded once per frame, with no reservations. */
function store() {
  shared ??= DealerStore.load(new URL("../price-book.json", import.meta.url).href, null);
  return shared;
}

/**
 * @param {{register: (definition: object) => void}} actions The bridge's registry.
 */
export function registerActions(actions) {
  actions.register({ ...priceBookAction(store), availability: "bridge", callerOrigins: EVERY_SITE });
  actions.register({ ...quoteAction(store), availability: "bridge", callerOrigins: EVERY_SITE });
  actions.register(ReserveWindow.definition());
}
