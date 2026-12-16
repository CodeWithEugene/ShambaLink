// @ts-check
// The dealer page's own actions. agent-manifest.json loads this module through
// "actions.module". Reservations are not made here: they come from a partner site's
// assistant through the bridge, in this dealer's own window.

import { DealerPage } from "./js/page.js";
import { priceBookAction, quoteAction } from "./js/actions.js";

const store = () => DealerPage.ready;

/**
 * @param {{register: (definition: object) => void}} actions The runtime's registry.
 */
export function registerActions(actions) {
  actions.register(priceBookAction(store));
  actions.register(quoteAction(store));
}
