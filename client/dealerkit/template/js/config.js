// @ts-check
// This dealer's settings. dealerkit/build.mjs writes this file from dealer.json and
// client/sites.json. The values below are the kit's example.

export const DEALER = {
  id: "example-dealer",
  network: "example_dealer",
  agent: "example_dealer_desk",
  name: "Example Agro Dealer",
  town: "Kitale",
  phone: "+254 700 000 000",
  tagline: "Seed and fertiliser for local farmers.",
};

/** The sites allowed to make a reservation through this dealer's bridge. Never "*". */
export const CALLERS = ["https://shambalink.codewitheugene.top"];
