// @ts-check
// Boots ShambaLink's assistant in the page. The page works without it.

import { AssistantMount } from "./lib/assistant-mount.js";
import { App } from "./js/app.js";

export const mount = new AssistantMount({
  greeting:
    "Habari! I can get one price for your order and your neighbours' orders together, or for yours alone. I ask local agro dealers after you approve each one, this page checks the quotes against your private budget, and I reserve after you confirm. What do you need, and by when? Unaweza kuandika kwa Kiswahili.",
  dialogs: {
    confirm_reservation: {
      title: "Reserve this quote?",
      sentence:
        "ShambaLink will ask the dealer to reserve these items. The dealer's own site then opens, where you type your name and phone and confirm again.",
      confirm: "Yes, ask the dealer to reserve",
      decline: "Don't reserve",
    },
  },
  reviewDetails: async (action, args) => {
    const page = await App.ready;
    if (action === "confirm_reservation") {
      return page.reservationDetails(/** @type {{dealer_id: string, quote_ref: string}} */ (args));
    }
    return {};
  },
  onConsentDecision: (info, decision) => {
    void App.ready.then((page) => page.noteConsent(info.peerOrigin, decision));
  },
});

if (typeof window !== "undefined") {
  await App.ready;
  await mount.start(new URL("./", import.meta.url).href);
}
