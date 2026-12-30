// Neighbours ordering together, in a real browser: one tab with the sample neighbours,
// and real links between tabs, each tab standing in for one person's phone.

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { addDays, todayIso } from "../../shared/dates.js";
import { decodeMessage, orderTag } from "../../shared/group.js";
import { answerCard, expectReply, mark, openFarmer, saveBudget, send } from "./helpers.mjs";

/** @param {import("@playwright/test").Page} page The page. */
async function expectAccessible(page) {
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(result.violations.map((item) => `${item.id} ${item.nodes.map((node) => node.target.join(" ")).join(", ")}`)).toEqual([]);
}

/** @param {import("@playwright/test").Page} page The page. @param {string} field The link field. */
const linkOf = (page, field) => page.locator(`#${field}-input`).inputValue();

/** Set quantities in the need form without saving. */
async function fillNeed(page, quantities) {
  for (const [sku, quantity] of Object.entries(quantities)) {
    await page.locator(`#qty-${sku}`).fill(String(quantity));
  }
}

/** Allow the three dealers. */
async function allowDealers(page) {
  for (let i = 0; i < 3; i += 1) {
    await answerCard(page, "Allow");
  }
}

test("one tab: two sample neighbours share a delivery, agree and the order is reserved", async ({ page }) => {
  const since = mark();
  await openFarmer(page);
  await page.locator("#demo-group").click();
  await allowDealers(page);
  await expectReply(page, /group panel shows what each household pays/);
  const rows = page.locator("#group-rows tr");
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText("You");
  await expect(rows.nth(0)).toContainText("KSh 16,000, saves KSh 600");
  await expect(rows.nth(1)).toContainText("Achieng, sample neighbour");
  await expect(rows.nth(1)).toContainText("KSh 8,150");
  await expect(rows.nth(1)).toContainText("Agreed");
  await expect(rows.nth(2)).toContainText("Agreed");
  await expect(page.locator("#group-status")).toContainText("Everyone agreed. One delivery saves the group KSh 1,800");
  const next = page.locator("#assistant-next");
  await expect(next).toContainText("Everyone agreed. One delivery saves the group KSh 1,800");
  await expect(next.getByRole("link", { name: "See what each household pays" })).toHaveAttribute("href", "#group");
  await expect(page.locator("#need-summary")).toContainText("3 × CAN top dressing");
  await expect(page.locator("#qty-fert-can-50kg")).toHaveValue("2");
  await expectAccessible(page);

  await send(page, "Please reserve the best quote that fits my budget.");
  const dialog = page.locator("dialog.assistant-review");
  await expect(dialog).toContainText("Your neighbours agreed to pay the rest");
  await dialog.getByRole("button", { name: "Yes, ask the dealer to reserve" }).click();
  await answerCard(page, "Allow");
  const opened = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Open Eldoret Farm Inputs" }).click();
  const popup = await opened;
  await popup.getByLabel("Your name").fill("Wanjiru Kamau");
  await popup.getByLabel("Phone number").fill("0712 345 678");
  await popup.getByLabel("Delivery town or village").fill("Kitale");
  await popup.getByRole("button", { name: /^Reserve for KSh/ }).click();
  await expectReply(page, /Your reservation number is R-[0-9A-F]{10}/);
  await expect(page.locator("#group-status")).toContainText("Reserved.");

  for (const entry of since()) {
    const text = JSON.stringify(entry);
    expect(text).not.toMatch(/Achieng|Kiprop|#group=/);
    expect(text).not.toMatch(/18000|18,000|9000\b|9,000|7,000\b/);
  }
});

test("sample neighbours: the assistant hears their answers with the quotes, however slow a price list is", async ({ page }) => {
  await openFarmer(page);
  await page.route("**/price-book.json", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    await route.continue();
  });
  // The page and its actions share one App, so this calls what the assistant calls.
  const heard = await page.evaluate(async () => {
    const { registerActions } = await import(new URL("site-actions.js", location.href).href);
    const { App } = await import(new URL("js/app.js", location.href).href);
    const { computeQuote } = await import(new URL("lib/quote.js", location.href).href);
    /** @type {Record<string, any>} */
    const actions = {};
    registerActions({ register: (/** @type {any} */ item) => (actions[item.name] = item) });
    const farmer = await App.ready;
    farmer.saveBudget("18000");
    farmer.setNeed({ items: [{ sku: "fert-can-50kg", quantity: 2 }], delivery_by: document.querySelector("#need-date").value });
    await App.group.startWithSamples();
    const dealer = farmer.dealers[0];
    farmer.noteConsent(new URL(dealer.origin).host, "allow");
    const book = (await farmer.priceBook(dealer)).book;
    const quote = await computeQuote(book, farmer.need, farmer.today());
    const recorded = await actions.record_quotes.execute({ quotes: [{ dealer_id: dealer.dealer_id, quote_ref: quote.quote_ref }] });
    return { recorded, state: await actions.get_need_state.execute({}) };
  });
  expect(heard.recorded).toMatchObject({ ok: true, recorded: [expect.any(String)], group: { everyone_agreed: true } });
  expect(heard.recorded.group.neighbours.map((/** @type {any} */ item) => item.answer)).toEqual(["yes", "yes"]);
  expect(heard.state.group.everyone_agreed).toBe(true);
});

test("real links: a neighbour joins, checks the plan on their own page and answers, in their own tab", async ({ page, context }) => {
  await openFarmer(page);
  await saveBudget(page, "18000");
  await fillNeed(page, { "maize-seed-h614-10kg": 2, "fert-can-50kg": 2 });
  await page.getByRole("button", { name: "Save my need" }).click();
  await page.locator("#group-name").fill("Eugene");
  await page.getByRole("button", { name: "Create a group" }).click();
  await expect(page.locator("#group-status")).toContainText("Send the invite link");

  const phone = await context.newPage();
  await phone.goto(await linkOf(page, "group-invite"));
  await expect(phone.locator("#group-status")).toContainText("Eugene invites you to order together");
  await expect(phone.locator("#group-heading")).toBeFocused();
  expect(phone.url()).not.toContain("#group=");
  await expectAccessible(phone);
  // In the order the page asks for. Saving the budget must not wipe quantities not saved yet.
  await fillNeed(phone, { "maize-seed-h614-10kg": 1, "fert-can-50kg": 1 });
  await saveBudget(phone, "8000");
  await expect(phone.locator("#qty-fert-can-50kg")).toHaveValue("1");
  await phone.locator("#group-member-name").fill("Achieng");
  await phone.getByRole("button", { name: "Make my reply" }).click();
  await page.locator("#group-reply-input").fill(`Here you go ${await linkOf(phone, "group-order-link")}`);
  await page.getByRole("button", { name: "Add the reply" }).click();
  await expect(page.locator("#group-rows tr").nth(1)).toContainText("Achieng");
  await expect(page.locator("#need-summary")).toContainText("3 × Maize seed H614");

  await send(page, "Get quotes for our whole group order.");
  await allowDealers(page);
  await expectReply(page, /checked quotes/);
  await send(page, "Please reserve the best quote that fits my budget.");
  await expectReply(page, /neighbours have not agreed/);
  await expect(page.locator("dialog.assistant-review")).toHaveCount(0);

  // A messaging app opens the plan in a new tab, which hands it to the tab with the order.
  const opened = await context.newPage();
  await opened.goto(await linkOf(page, "group-plan"));
  await expect(opened.locator("#group-status")).toContainText("The plan is open in your other tab");
  await phone.getByRole("button", { name: "Check the plan with Eldoret Farm Inputs" }).click();
  await expect(phone.locator("#group-share")).toContainText("You pay KSh 8,300. Alone from this dealer it would be KSh 8,750.");
  await expect(phone.locator("#group-fit")).toContainText("over your private budget");
  await phone.getByRole("button", { name: "Yes, count me in" }).click();
  await expect(phone.locator("#group-error")).toContainText("over your private budget");
  await expect(phone.locator("#group-answer")).toBeHidden();
  await saveBudget(phone, "8500");
  await expect(phone.locator("#group-fit")).toContainText("fits your private budget");
  await expectAccessible(phone);
  await phone.getByRole("button", { name: "Yes, count me in" }).click();

  const reply = await context.newPage();
  await reply.goto(await linkOf(phone, "group-answer"));
  await expect(reply.locator("#group-status")).toContainText("added to your group in the other tab");
  await expect(page.locator("#group-rows tr").nth(1)).toContainText("Agreed");
  await send(page, "Please reserve the best quote that fits my budget.");
  await expect(page.locator("dialog.assistant-review")).toBeVisible();
});

test("a broken link and a link for another tab change nothing and say what to do", async ({ page }) => {
  await page.goto("/#group=eyJ2IjoxfQ");
  await expect(page.locator("#group-error")).toContainText("not complete");
  await expect(page.locator("#group-start")).toBeVisible();
  const code = Buffer.from(
    JSON.stringify({
      v: 1,
      kind: "answer",
      group: "0".repeat(16),
      member: "0".repeat(16),
      quote_ref: "q-000000000000",
      revision: 1,
      households: 2,
      yes: true,
      signature: "A".repeat(86),
    }),
  ).toString("base64url");
  await page.goto("/");
  await page.goto(`/#group=${code}`);
  await expect(page.locator("#group-error")).toContainText("paste it on the page where you started the group");
});

test("a plan with a moved date is refused until the neighbour pastes the new invite", async ({ page }) => {
  const encode = (/** @type {object} */ message) => `#group=${Buffer.from(JSON.stringify(message)).toString("base64url")}`;
  const invite = { v: 1, kind: "invite", group: "a".repeat(16), from: "Eugene", delivery_by: addDays(todayIso(), 7) };
  const moved = addDays(todayIso(), 14);
  await page.goto(`/${encode(invite)}`);
  await fillNeed(page, { "fert-can-50kg": 1 });
  await page.locator("#group-member-name").fill("Achieng");
  await page.getByRole("button", { name: "Make my reply" }).click();
  const { key, items } = decodeMessage(await linkOf(page, "group-order-link")).message;
  const plan = {
    v: 1,
    kind: "plan",
    group: invite.group,
    dealer_id: "eldoret-farm",
    quote_ref: "q-000000000000",
    revision: 2,
    delivery_by: moved,
    items,
    households: 2,
    tags: [await orderTag(key, items)],
  };
  const paste = async (/** @type {object} */ message) => {
    await page.locator("#group-plan-paste-input").fill(encode(message));
    await page.getByRole("button", { name: "Open the plan" }).click();
  };
  const check = page.getByRole("button", { name: "Check the plan with Eldoret Farm Inputs" });
  await paste(plan);
  await check.click();
  await expect(page.locator("#group-error")).toContainText("new invite link and paste it here");
  await paste({ ...invite, delivery_by: moved });
  await expect(page.locator("#group-error")).toBeHidden();
  await check.click();
  // The date is accepted now, so the check goes on to the made up quote reference.
  await expect(page.locator("#group-error")).toContainText("does not match Eldoret Farm Inputs's published prices");
});

test("clearing the tab also forgets a neighbour's reply link", async ({ page }) => {
  const invite = (/** @type {string} */ id) =>
    `/#group=${Buffer.from(JSON.stringify({ v: 1, kind: "invite", group: id.repeat(16), from: "Eugene", delivery_by: addDays(todayIso(), 7) })).toString("base64url")}`;
  await page.goto(invite("a"));
  await fillNeed(page, { "fert-can-50kg": 1 });
  await page.locator("#group-member-name").fill("Achieng");
  await page.getByRole("button", { name: "Make my reply" }).click();
  await expect(page.locator("#group-order-link")).toBeVisible();
  await page.getByRole("button", { name: "Clear everything in this tab" }).click();
  await page.goto(invite("b"));
  await expect(page.locator("#group-status")).toContainText("Eugene invites you");
  await expect(page.locator("#group-order-link")).toBeHidden();
});

test("asking what can be bought changes nothing the farmer saved", async ({ page }) => {
  await openFarmer(page);
  await page.getByRole("button", { name: "What can I buy here?" }).click();
  await expectReply(page, /You can buy/);
  await expect(page.locator("#need-summary")).not.toContainText("CAN");
});

test("the group panel works in Kiswahili on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await openFarmer(page);
  await page.getByRole("button", { name: "Kiswahili" }).click();
  await page.locator("#demo-group").click();
  await allowDealers(page);
  await expect(page.locator("#group-status")).toContainText("Wote wamekubali", { timeout: 30_000 });
  await expect(page.locator("#group-rows")).toContainText("jirani wa mfano");
  await expectAccessible(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
