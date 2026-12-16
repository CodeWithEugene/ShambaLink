// @ts-check
// The ShambaLink dealer directory. client/scripts/build.mjs checks this file against
// client/sites.json and each dealer's dealer.json, and swaps the origins for loopback
// ones in a local build.

/** @type {import("./farmer-page.js").Dealer[]} */
export const DEALERS = [
  {
    dealer_id: "eldoret-farm",
    name: "Eldoret Farm Inputs",
    town: "Eldoret",
    origin: "https://eldoret.shambalink.codewitheugene.top",
    network: "eldoret_farm_inputs",
    network_url: "https://eldoret.shambalink.codewitheugene.top/eldoret_farm_inputs",
    price_book: "https://eldoret.shambalink.codewitheugene.top/price-book.json",
    synthetic: true,
  },
  {
    dealer_id: "kitale-agro",
    name: "Kitale Agro Supplies",
    town: "Kitale",
    origin: "https://kitale.shambalink.codewitheugene.top",
    network: "kitale_agro",
    network_url: "https://kitale.shambalink.codewitheugene.top/kitale_agro",
    price_book: "https://kitale.shambalink.codewitheugene.top/price-book.json",
    synthetic: true,
  },
  {
    dealer_id: "molo-seed",
    name: "Molo Seed and Feed",
    town: "Molo",
    origin: "https://molo.shambalink.codewitheugene.top",
    network: "molo_seed_feed",
    network_url: "https://molo.shambalink.codewitheugene.top/molo_seed_feed",
    price_book: "https://molo.shambalink.codewitheugene.top/price-book.json",
    synthetic: true,
  },
];
