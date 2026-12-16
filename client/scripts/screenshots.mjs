#!/usr/bin/env node
// Captures the submission screenshots into docs/screenshots/ from the local build, with
// the scripted model, so they show a full quote round and a reservation window.
//
//   pnpm run build:local && node scripts/screenshots.mjs

import { mkdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { serveAll } from "./serve.mjs";

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/screenshots");
await mkdir(OUT, { recursive: true });
const running = await serveAll();
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(running.origins.farmer);
  await page.locator("#assistant-status").filter({ hasText: "Assistant ready" }).waitFor();
  await page.locator("#budget-input").fill("18,000");
  await page.locator("#budget-form button[type=submit]").click();
  await page.locator("#ns-input").fill("I need H614 maize seed and CAN top dressing for two acres within 7 days. Get me quotes.");
  await page.locator("#agent-app").getByRole("button", { name: "Send", exact: true }).click();
  const card = page.locator("#ns-msgs .ns-consent:has(.ns-consent-actions button)").last();
  await card.waitFor();
  await card.scrollIntoViewIfNeeded();
  await page.locator("#assistant").screenshot({ path: join(OUT, "desktop-consent.png") });
  for (const answer of ["Allow", "Allow", "Decline"]) {
    const waiting = page.locator("#ns-msgs .ns-consent:has(.ns-consent-actions button)").last();
    await waiting.waitFor();
    await waiting.getByRole("button", { name: answer, exact: true }).click();
  }
  await page.locator("#ns-msgs .ns-msg.bot", { hasText: "checked quotes" }).waitFor();
  await page.locator("#quotes-heading").scrollIntoViewIfNeeded();
  await page.screenshot({ path: join(OUT, "desktop-quotes.png") });
  await page.locator("#ns-input").fill("Please reserve the best quote that fits my budget.");
  await page.locator("#agent-app").getByRole("button", { name: "Send", exact: true }).click();
  await page.locator("dialog.assistant-review").getByRole("button", { name: "Yes, ask the dealer to reserve" }).click();
  const reserveCard = page.locator("#ns-msgs .ns-consent:has(.ns-consent-actions button)").last();
  await reserveCard.waitFor();
  await reserveCard.getByRole("button", { name: "Allow", exact: true }).click();
  const popupPromise = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Open Eldoret Farm Inputs" }).click();
  const popup = await popupPromise;
  await popup.setViewportSize({ width: 900, height: 900 });
  await popup.getByLabel("Your name").fill("Wanjiru Kamau");
  await popup.getByLabel("Phone number").fill("0712 345 678");
  await popup.getByLabel("Delivery town or village").fill("Kitale");
  await popup.screenshot({ path: join(OUT, "dealer-window.png") });
  await popup.getByRole("button", { name: /Reserve for/ }).click();
  await page.locator("#receipt-panel").waitFor({ state: "visible" });
  await page.locator("#receipt-panel").scrollIntoViewIfNeeded();
  await page.screenshot({ path: join(OUT, "desktop-receipt.png") });

  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await phone.goto(running.origins.farmer);
  await phone.locator("#assistant-status").filter({ hasText: "Assistant ready" }).waitFor();
  await phone.screenshot({ path: join(OUT, "mobile-home.png") });
  console.log(`Screenshots written to ${OUT}`);
} finally {
  await browser.close();
  await running.close();
}
