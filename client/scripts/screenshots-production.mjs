#!/usr/bin/env node
// Captures the submission screenshots from the live production sites, with nothing
// replaced. Whatever answers live, a model or the scripted guide, is what the pictures show.
//
//   node scripts/screenshots-production.mjs   # CHROME=1 uses the installed Chrome

import { mkdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/screenshots");
const FARMER = "https://shambalink.codewitheugene.top/";
const ELDORET = "https://eldoret.shambalink.codewitheugene.top/";

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch(process.env.CHROME ? { channel: "chrome" } : {});

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto(FARMER);
  await page.locator("#assistant-status").filter({ hasText: "Assistant ready" }).waitFor({ timeout: 30_000 });
  await page.screenshot({ path: join(OUT, "desktop-home.png") });

  await page.locator("#budget-input").fill("18,000");
  await page.locator("#budget-form button[type=submit]").click();
  await page.locator("#ns-input").fill("I need H614 maize seed and CAN top dressing for two acres within 7 days. Get me quotes.");
  await page.locator("#agent-app").getByRole("button", { name: "Send", exact: true }).click();
  const card = page.locator("#ns-msgs .ns-consent:has(.ns-consent-actions button)").last();
  await card.waitFor({ timeout: 30_000 });
  await card.scrollIntoViewIfNeeded();
  await page.locator("#assistant").screenshot({ path: join(OUT, "desktop-consent.png") });
  for (const answer of ["Allow", "Allow", "Decline"]) {
    const waiting = page.locator("#ns-msgs .ns-consent:has(.ns-consent-actions button)").last();
    await waiting.waitFor({ timeout: 30_000 });
    await waiting.getByRole("button", { name: answer, exact: true }).click();
  }
  await page.locator("#quote-rows tr").nth(1).waitFor({ timeout: 60_000 });
  await page.locator('[data-turn-active="false"]').waitFor({ timeout: 60_000 });
  await page.locator("#ask-maize").click();
  const maizeCard = page.locator("#ns-msgs .ns-consent:has(.ns-consent-actions button)").last();
  await maizeCard.waitFor({ timeout: 30_000 });
  await maizeCard.getByRole("button", { name: "Allow", exact: true }).click();
  await page.locator("#maize-bags li").first().waitFor({ timeout: 60_000 });
  await page.locator('[data-turn-active="true"]').waitFor({ state: "detached", timeout: 60_000 });
  await page.locator("#maize").scrollIntoViewIfNeeded();
  await page.screenshot({ path: join(OUT, "desktop-quotes.png") });

  await page.locator("#ns-input").fill("Please reserve the best quote that fits my budget.");
  await page.locator("#agent-app").getByRole("button", { name: "Send", exact: true }).click();
  await page.locator("dialog.assistant-review").getByRole("button", { name: "Yes, ask the dealer to reserve" }).click();
  const reserveCard = page.locator("#ns-msgs .ns-consent:has(.ns-consent-actions button)").last();
  await reserveCard.waitFor({ timeout: 30_000 });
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
  await page.locator("#receipt-panel").waitFor({ state: "visible", timeout: 30_000 });
  await page.locator("#receipt-panel").scrollIntoViewIfNeeded();
  await page.screenshot({ path: join(OUT, "desktop-receipt.png") });
  await context.close();

  const groupContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const group = await groupContext.newPage();
  await group.goto(FARMER);
  await group.locator("#assistant-status").filter({ hasText: "Assistant ready" }).waitFor({ timeout: 30_000 });
  await group.locator("#demo-group").click();
  for (let i = 0; i < 3; i += 1) {
    const waiting = group.locator("#ns-msgs .ns-consent:has(.ns-consent-actions button)").last();
    await waiting.waitFor({ timeout: 30_000 });
    await waiting.getByRole("button", { name: "Allow", exact: true }).click();
  }
  await group.locator("#group-status").filter({ hasText: "Everyone agreed" }).waitFor({ timeout: 60_000 });
  await group.locator("#group").screenshot({ path: join(OUT, "desktop-group.png") });
  await groupContext.close();

  const phoneContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const phone = await phoneContext.newPage();
  await phone.goto(FARMER);
  await phone.locator("#assistant-status").filter({ hasText: "Assistant ready" }).waitFor({ timeout: 30_000 });
  await phone.screenshot({ path: join(OUT, "mobile-home.png") });
  await phoneContext.close();

  // One real dealer page on production, so the dealer view is not only a screenshot of a popup.
  const dealerContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const dealer = await dealerContext.newPage();
  await dealer.goto(ELDORET);
  await dealer.locator("#price-rows tr").first().waitFor({ timeout: 30_000 });
  await dealer.screenshot({ path: join(OUT, "dealer-page.png") });
  await dealerContext.close();
  console.log(`Production screenshots written to ${OUT}`);
} finally {
  await browser.close();
}
