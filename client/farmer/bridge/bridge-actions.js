// @ts-check
// What ShambaLink shares with other agent sites, through its action bridge. One public
// read: the dealer directory and the shared catalogue. Nothing a farmer typed, no need,
// no budget and no reservation is reachable from here, because the bridge frame has no
// page and this module reads none.

import { CATALOGUE } from "../lib/catalogue.js";
import { QUOTE_PROTOCOL } from "../lib/quote.js";
import { DEALERS } from "../js/dealers.js";

/**
 * @param {{register: (definition: object) => void}} actions The bridge's registry.
 */
export function registerActions(actions) {
  actions.register({
    name: "get_public_dealer_reference",
    description:
      "Read ShambaLink's public directory: the agro dealers it connects, each with town, website, agent network URL and public price list, and the shared catalogue of product codes they price. Changes nothing and holds no farmer's data. Call it when another site's visitor asks which dealers or products ShambaLink covers.",
    effect: "read",
    availability: "bridge",
    callerOrigins: ["*"],
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => ({
      quote_protocol: QUOTE_PROTOCOL,
      dealers: DEALERS.map(({ dealer_id, name, town, origin, network_url, price_book, synthetic }) => ({
        dealer_id,
        name,
        town,
        site: `${origin}/`,
        network_url,
        price_book,
        synthetic,
      })),
      catalogue: CATALOGUE.map(({ sku, name, unit, use }) => ({ sku, name, unit, use })),
      how_to_buy: "Open ShambaLink's own page to compare quotes privately and reserve.",
    }),
  });
}
