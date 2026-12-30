// The whole ShambaLink flow in a real browser, across four local origins and the
// scripted model: quotes after consent, the private budget, the approval dialog, the
// dealer's own window, the receipt and every refusal path.

import { expect, test } from "@playwright/test";
import { answerCard, expectReply, mark, openFarmer, quoteRound, saveBudget, send } from "./helpers.mjs";

const BUDGET_PATTERN = /18000|18,000|18 000/;

test.beforeEach(async ({ page }) => {
  /** @type {string[]} */
  const errors = [];
  page.on("console", (message) => {
    // @ts-expect-error set by tests that inject a failure on purpose
    const expected = page.expectedErrors || /^$/;
    if (message.type() === "error" && !/agent-manifest\.json|favicon/.test(message.text()) && !expected.test(message.text())) {
      errors.push(message.text());
    }
  });
  page.on("pageerror", (error) => errors.push(String(error)));
  // @ts-expect-error attach for afterEach
  page.consoleErrors = errors;
});

test.afterEach(async ({ page }) => {
  // @ts-expect-error read from beforeEach
  expect(page.consoleErrors).toEqual([]);
});

test("happy path: quotes, approval, the dealer's own window and a checked receipt", async ({ page, context }) => {
  const since = mark();
  await openFarmer(page);
  await saveBudget(page, "18,000");
  await expect(page.locator("#budget-saved")).toHaveText(/KSh 18,000/);
  const cards = await quoteRound(page);
  for (const card of cards) {
    expect(card).toMatch(/Quote maize-seed-h614-10kg x2, fert-can-50kg x2, deliver by \d{4}-\d{2}-\d{2}\./);
    expect(card).not.toMatch(BUDGET_PATTERN);
  }
  const rows = page.locator("#quote-rows tr");
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText("Eldoret Farm Inputs");
  await expect(rows.nth(0)).toContainText("KSh 16,600");
  await expect(rows.nth(0)).toContainText("Best fit");
  await expect(rows.nth(1)).toContainText("Kitale Agro Supplies");
  await expect(rows.nth(1)).toContainText("Fits");
  await expect(rows.nth(2)).toContainText("Molo Seed and Feed");
  await expect(rows.nth(2)).toContainText("Missing items");
  await expect(page.locator("#quotes-status")).toHaveText(/Best fit: Eldoret Farm Inputs at KSh 16,600/);

  await send(page, "Please reserve the best quote that fits my budget.");
  const dialog = page.locator("dialog.assistant-review");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("h2")).toBeFocused();
  await expect(dialog).toContainText("Eldoret Farm Inputs, Eldoret");
  await expect(dialog).toContainText("KSh 16,600");
  await expect(dialog).not.toContainText(BUDGET_PATTERN);
  await dialog.getByRole("button", { name: "Yes, ask the dealer to reserve" }).click();
  const reserveCard = await answerCard(page, "Allow");
  expect(reserveCard).toMatch(/Reserve q-[0-9a-f]{12} key k-[0-9a-f]{16}: maize-seed-h614-10kg x2, fert-can-50kg x2/);
  const popupPromise = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Open Eldoret Farm Inputs" }).click();
  const popup = await popupPromise;
  await expect(popup).toHaveURL(/localhost:8082\/bridge\/action-bridge\.html/);
  await expect(popup.getByRole("heading", { name: "Reserve these farm inputs" })).toBeVisible();
  await expect(popup.locator("body")).toContainText("KSh 16,600");
  await expect(popup.locator("body")).not.toContainText(BUDGET_PATTERN);
  // The styles are in before the first field shows, so nobody sees a bare page.
  await popup.getByLabel("Your name").waitFor();
  expect(await popup.locator("header.site-header").evaluate((header) => getComputedStyle(header).backgroundColor)).not.toBe(
    "rgba(0, 0, 0, 0)",
  );
  await popup.getByLabel("Your name").fill("Wanjiru Kamau");
  await popup.getByLabel("Phone number").fill("0712 345 678");
  await popup.getByLabel("Delivery town or village").fill("Kitale");
  await popup.getByRole("button", { name: "Reserve for KSh 16,600" }).click();
  await expectReply(page, /Your reservation number is R-[0-9A-F]{10}/);
  const receipt = page.locator("#receipt-panel");
  await expect(receipt).toBeVisible();
  await expect(receipt).toContainText(/Reservation R-[0-9A-F]{10} with Eldoret Farm Inputs\. Total KSh 16,600/);
  await expect(page.locator("#network-map")).toContainText("reserved");

  const reservationId = /R-[0-9A-F]{10}/.exec((await receipt.textContent()) || "")?.[0];
  const dealerPage = await context.newPage();
  await dealerPage.goto("http://localhost:8082/");
  await expect(dealerPage.locator("#reservation-list")).toContainText(`${reservationId}`);
  await expect(dealerPage.locator("#reservation-list")).toContainText("Wanjiru Kamau");

  const log = since();
  const modelCalls = log.filter((entry) => entry.site === "router");
  expect(modelCalls.length).toBeGreaterThan(8);
  for (const call of modelCalls) {
    expect(call.body).not.toMatch(BUDGET_PATTERN);
    expect(call.body).not.toMatch(/Wanjiru|0712 345 678|\+254712345678/);
    expect(call.auth).toBe(false);
  }
  for (const entry of log.filter((item) => item.site !== "router" && item.site !== "farmer")) {
    expect(JSON.stringify(entry)).not.toMatch(BUDGET_PATTERN);
  }
});

test("a declined dealer is never contacted and the page says so", async ({ page }) => {
  const since = mark();
  await openFarmer(page);
  await saveBudget(page, "18000");
  await quoteRound(page, { "Eldoret Farm Inputs": "Allow", "Kitale Agro Supplies": "Decline", "Molo Seed and Feed": "Allow" });
  expect(since().filter((entry) => entry.site === "kitale-agro")).toEqual([]);
  await expect(page.locator("#quote-rows tr")).toHaveCount(2);
  await expect(page.locator("#quotes-status")).toContainText("You declined to contact Kitale Agro Supplies");
  await expect(page.locator("#network-map")).toContainText("declined, not contacted");
});

test("cancelling the approval sends nothing to the dealer", async ({ page }) => {
  await openFarmer(page);
  await saveBudget(page, "18000");
  await quoteRound(page);
  const since = mark();
  await send(page, "Please reserve the best quote that fits my budget.");
  await page.locator("dialog.assistant-review").getByRole("button", { name: "Don't reserve" }).click();
  await expectReply(page, /nothing was reserved/i);
  expect(since().filter((entry) => entry.site !== "router" && entry.site !== "farmer")).toEqual([]);
  await expect(page.locator("#receipt-panel")).toBeHidden();
});

test("cancelling in the dealer's window reserves nothing", async ({ page, context }) => {
  await openFarmer(page);
  await saveBudget(page, "18000");
  await quoteRound(page);
  await send(page, "Please reserve the best quote that fits my budget.");
  await page.locator("dialog.assistant-review").getByRole("button", { name: "Yes, ask the dealer to reserve" }).click();
  await answerCard(page, "Allow");
  const popupPromise = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Open Eldoret Farm Inputs" }).click();
  const popup = await popupPromise;
  await popup.getByRole("button", { name: "Don't reserve" }).click();
  await expectReply(page, /did not reserve|Nothing was reserved/i);
  await expect(page.locator("#receipt-panel")).toBeHidden();
  const dealerPage = await context.newPage();
  await dealerPage.goto("http://localhost:8082/");
  await expect(dealerPage.locator("#reservation-empty")).toHaveText("No reservations in this browser yet.");
});

test("with no budget saved, quotes are compared but nothing can be reserved", async ({ page }) => {
  await openFarmer(page);
  await quoteRound(page);
  await expect(page.locator("#quotes-status")).toHaveText("Save a budget to see which quotes fit.");
  await send(page, "Please reserve the best quote that fits my budget.");
  await expectReply(page, /save your budget/i);
  await expect(page.locator("dialog.assistant-review")).toHaveCount(0);
});

test("a budget below every quote awards nothing and shows the gap only on the page", async ({ page }) => {
  const since = mark();
  await openFarmer(page);
  await saveBudget(page, "9000");
  await quoteRound(page);
  await expect(page.locator("#quotes-status")).toHaveText(/No quote fits yet/);
  await expect(page.locator("#quote-rows tr", { hasText: "Eldoret Farm Inputs" })).toContainText("Over your budget by KSh 7,600");
  for (const call of since().filter((entry) => entry.site === "router")) {
    expect(call.body).not.toMatch(/9000|9,000|7600|7,600/);
  }
});

test("the assistant cannot say the budget, because it never has it", async ({ page }) => {
  const since = mark();
  await openFarmer(page);
  await saveBudget(page, "18000");
  await send(page, "What is my budget?");
  await expectReply(page, /can't see it/);
  for (const call of since().filter((entry) => entry.site === "router")) {
    expect(call.body).not.toMatch(BUDGET_PATTERN);
  }
});

test("changing the need makes old quotes out of date", async ({ page }) => {
  await openFarmer(page);
  await saveBudget(page, "18000");
  await quoteRound(page);
  await page.locator("#qty-fert-dap-50kg").fill("1");
  await page.getByRole("button", { name: "Save my need" }).click();
  await expect(page.locator("#quote-rows tr").first()).toContainText("Out of date");
  await expect(page.locator("#quotes-status")).toHaveText(/No quote fits yet/);
});

test("a dealer that is down is named and the round continues", async ({ page }) => {
  // @ts-expect-error the 503 below is the point of this test
  page.expectedErrors = /status of 503/;
  await page.route("http://localhost:8083/**", (route) => route.fulfill({ status: 503, body: "down" }));
  await openFarmer(page);
  await saveBudget(page, "18000");
  await send(page, "I need H614 maize seed and CAN top dressing for two acres within 7 days. Get me quotes.");
  await answerCard(page, "Allow");
  await answerCard(page, "Allow");
  await answerCard(page, "Allow");
  await expectReply(page, /checked quotes/);
  await expect(page.locator("#quote-rows tr")).toHaveCount(2);
  await expect(page.locator("#quotes-status")).toContainText("Molo Seed and Feed");
});

test("when the free allowance is used up, the chat says so and offers a key", async ({ page }) => {
  // @ts-expect-error the 429 below is the point of this test
  page.expectedErrors = /status of 429/;
  await page.route("http://127.0.0.1:8787/v1/chat/completions", (route) =>
    route.fulfill({
      status: 429,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Access-Control-Allow-Origin": "http://127.0.0.1:8080" },
      body: "Today's free allowance on ShambaLink is used up. To keep going, add your own key in ⚙ AI model settings, or come back tomorrow.",
    }),
  );
  await openFarmer(page);
  await expect(page.locator("#agent-app")).toContainText("paid for by this site, no key needed");
  await send(page, "Hello");
  await expect(page.locator("#ns-msgs")).toContainText("free allowance on ShambaLink is used up", { timeout: 20_000 });
});

test("the solo demo button sets the budget and need and asks for quotes", async ({ page }) => {
  await openFarmer(page);
  await page.locator("#demo-run").click();
  await expect(page.locator("#budget-saved")).toHaveText(/KSh 18,000/);
  await expect(page.locator("#need-summary")).toContainText("2 × Maize seed H614");
  await expect(page.locator("#need-summary")).toContainText("2 × CAN top dressing");
  const card = page.locator("#ns-msgs .ns-consent:has(.ns-consent-actions button)").last();
  await expect(card).toBeVisible({ timeout: 20_000 });
});

test("a suggested prompt chip sends the request in one click", async ({ page }) => {
  await openFarmer(page);
  const chip = page.locator("#prompt-chips .chip").first();
  await expect(chip).toHaveText("Maize seed and CAN, two acres");
  await chip.click();
  const card = page.locator("#ns-msgs .ns-consent:has(.ns-consent-actions button)").last();
  await expect(card).toBeVisible({ timeout: 20_000 });
});

test("the labelled dealer view lists the three dealer origins and switches back", async ({ page }) => {
  await openFarmer(page);
  await page.getByRole("button", { name: "Dealer view" }).click();
  await expect(page.locator("#dealer-view")).toBeVisible();
  await expect(page.locator("#dealer-view-list li")).toHaveCount(3);
  await expect(page.locator("#dealer-view-list")).toContainText("Eldoret Farm Inputs");
  await expect(page.locator("#view-dealer")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Back to the farmer view" }).click();
  await expect(page.locator("#dealer-view")).toBeHidden();
  await expect(page.locator("#view-farmer")).toHaveAttribute("aria-pressed", "true");
});
