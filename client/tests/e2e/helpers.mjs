// Helpers for the browser tests: the chat, consent cards and the request log that the
// local servers write.

import { readFileSync } from "node:fs";
import { expect } from "@playwright/test";

export const LOG = new URL("../../test-logs/requests.log", import.meta.url);

/** @returns {any[]} Every request logged so far. */
export function requests() {
  try {
    return readFileSync(LOG, "utf8")
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  } catch {
    return [];
  }
}

/** @returns {() => any[]} A function giving the requests logged since this call. */
export function mark() {
  const start = requests().length;
  return () => requests().slice(start);
}

/**
 * Open the farmer page with an empty tab and wait for the assistant.
 *
 * @param {import("@playwright/test").Page} page The page.
 */
export async function openFarmer(page) {
  await page.goto("/");
  await expect(page.locator("#assistant-status")).toHaveText(/Assistant ready/, { timeout: 20_000 });
}

/**
 * Save a budget in the page's private form.
 *
 * @param {import("@playwright/test").Page} page The page.
 * @param {string} amount What the farmer types.
 */
export async function saveBudget(page, amount) {
  await page.locator("#budget-input").fill(amount);
  await page.locator("#budget-form button[type=submit]").click();
}

/**
 * Send a chat message.
 *
 * @param {import("@playwright/test").Page} page The page.
 * @param {string} text The message.
 */
export async function send(page, text) {
  await page.locator("#ns-input").fill(text);
  await page.locator("#agent-app").getByRole("button", { name: "Send", exact: true }).click();
}

/**
 * Answer the next waiting consent card.
 *
 * @param {import("@playwright/test").Page} page The page.
 * @param {"Allow" | "Always allow" | "Decline"} label The button.
 * @returns {Promise<string>} The card's text.
 */
export async function answerCard(page, label) {
  const card = page.locator("#ns-msgs .ns-consent:has(.ns-consent-actions button)").last();
  await expect(card).toBeVisible({ timeout: 20_000 });
  const text = (await card.textContent()) || "";
  await card.getByRole("button", { name: label, exact: true }).click();
  return text;
}

/**
 * Wait for the newest bot reply that is not a status line.
 *
 * @param {import("@playwright/test").Page} page The page.
 * @param {RegExp} pattern What it should say.
 */
export async function expectReply(page, pattern) {
  await expect(page.locator("#ns-msgs .ns-msg.bot:not(.ns-turn-status):not(.ns-consent)").last()).toHaveText(pattern, { timeout: 30_000 });
}

/**
 * Run the quote round: budget, need through the chat, and a card per dealer.
 *
 * @param {import("@playwright/test").Page} page The page.
 * @param {Record<string, "Allow" | "Always allow" | "Decline">} answers The answer for each dealer, by label.
 * @returns {Promise<string[]>} The cards' texts.
 */
export async function quoteRound(
  page,
  answers = { "Eldoret Farm Inputs": "Allow", "Kitale Agro Supplies": "Allow", "Molo Seed and Feed": "Allow" },
) {
  await send(page, "I need H614 maize seed and CAN top dressing for two acres within 7 days. Get me quotes.");
  const cards = [];
  for (let i = 0; i < 3; i += 1) {
    const card = page.locator("#ns-msgs .ns-consent:has(.ns-consent-actions button)").last();
    await expect(card).toBeVisible({ timeout: 20_000 });
    const text = (await card.textContent()) || "";
    const dealer = Object.keys(answers).find((name) => text.includes(name));
    if (!dealer) {
      throw new Error(`Unexpected card: ${text}`);
    }
    cards.push(await answerCard(page, /** @type {any} */ (answers[dealer])));
  }
  await expectReply(page, /checked quotes/);
  return cards;
}
