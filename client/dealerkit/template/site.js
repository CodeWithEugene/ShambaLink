// @ts-check
// Boots this dealer's assistant. The page works without it.

import { AssistantMount } from "./lib/assistant-mount.js";
import { DEALER } from "./js/config.js";

export const mount = new AssistantMount({
  greeting: `I can read ${DEALER.name}'s price list and quote farm inputs for delivery by a date. Reservations come from partner assistants such as ShambaLink, in a window on this site.`,
  dialogs: {},
  reviewDetails: async () => ({}),
});

if (typeof window !== "undefined") {
  await mount.start(new URL("./", import.meta.url).href);
}
