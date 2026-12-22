#!/usr/bin/env node
// Captures the submission screenshots from the live production origins. The live model
// router is out of credit, so the script answers the page's model requests in Playwright
// with the same scripted model the tests use. Everything else, the HTML, JavaScript,
// CORS headers, manifests, price books and dealer origins, is the real production site.
//
//   node scripts/screenshots-production.mjs

import { mkdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { decide, toSse } from "../../server/router-proxy/src/scripted-guide.mjs";

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/screenshots");
const FARMER = "https://shambalink.codewitheugene.top/";
const ELDORET = "https://eldoret.shambalink.codewitheugene.top/";
const ROUTER = "https://router.shambalink.codewitheugene.top/v1/**";

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();

/**
 * Answer the live funded router's model calls with the scripted model, keeping its CORS
 * behaviour, since the page is on a different origin from the router.
 *
 * @param {import("@playwright/test").BrowserContext} context The browser context.
 */
async function scriptModel(context) {
  await context.route(ROUTER, async (route) => {
    const request = route.request();
    const origin = request.headers().origin || "";
    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      Vary: "Origin",
    };
    if (request.method() === "OPTIONS") {
      return route.fulfill({ status: 204, headers });
    }
    if (request.url().endsWith("/v1/models")) {
      return route.fulfill({
        status: 200,
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ data: [{ id: "alibaba/qwen3.8-flash" }] }),
      });
    }
    const body = JSON.parse(request.postData() || "{}");
    return route.fulfill({
      status: 200,
      headers: { ...headers, "Content-Type": "text/event-stream" },
      body: toSse(decide(body), body.model),
    });
  });
}

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await scriptModel(context);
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
  await page.locator("#ns-msgs .ns-msg.bot", { hasText: "checked quotes" }).waitFor({ timeout: 30_000 });
  await page.locator("#quotes-heading").scrollIntoViewIfNeeded();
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

  const phoneContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  await scriptModel(phoneContext);
  const phone = await phoneContext.newPage();
  await phone.goto(FARMER);
  await phone.locator("#assistant-status").filter({ hasText: "Assistant ready" }).waitFor({ timeout: 30_000 });
  await phone.screenshot({ path: join(OUT, "mobile-home.png") });
  await phoneContext.close();

  // One real dealer page on production, so the dealer view is not only a screenshot of a popup.
  const dealerContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await scriptModel(dealerContext);
  const dealer = await dealerContext.newPage();
  await dealer.goto(ELDORET);
  await dealer.locator("#price-rows tr").first().waitFor({ timeout: 30_000 });
  await dealer.screenshot({ path: join(OUT, "dealer-page.png") });
  await dealerContext.close();
  console.log(`Production screenshots written to ${OUT}`);
} finally {
  await browser.close();
}
