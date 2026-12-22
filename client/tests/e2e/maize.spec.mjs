// Quotes in bags of maize, through another site's agent. The partner is the local stand-in.

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { answerCard, expectReply, mark, openFarmer, quoteRound, saveBudget, send } from "./helpers.mjs";

test("the partner's agent is asked after consent and each quote shows in bags, with no budget sent", async ({ page }) => {
  const since = mark();
  await openFarmer(page);
  await saveBudget(page, "18437");
  await expect(page.locator("#maize")).toBeHidden();
  await quoteRound(page);
  await page.locator("#ask-maize").click();
  await expect(page.locator("#ns-msgs .ns-consent").last()).toContainText("Mzigo Price Oracle");
  expect(since().filter((entry) => entry.site === "mzigo")).toEqual([]);
  await answerCard(page, "Allow");
  await expectReply(page, /At KSh 52\.76 a kilo in Uasin Gishu/);
  await expect(page.locator("#maize-line")).toHaveText("At KSh 52.76 a kilo in Uasin Gishu, October 2026, in 90 kg bags of maize.");
  await expect(page.locator("#maize-bags li")).toHaveText(["Eldoret Farm Inputs, 3.5 bags", "Kitale Agro Supplies, 3.7 bags"]);
  expect(JSON.stringify(since())).not.toMatch(/18,?437/);
  const axe = await new AxeBuilder({ page }).include("#maize").analyze();
  expect(axe.violations).toEqual([]);
  await send(page, "Please reserve the best quote that fits my budget.");
  await expect(page.locator("dialog.assistant-review")).toBeVisible();
});

test("a declined partner is never contacted and the quotes stay", async ({ page }) => {
  const since = mark();
  await openFarmer(page);
  await saveBudget(page, "18000");
  await quoteRound(page);
  await page.locator("#maize-county").selectOption("Nakuru");
  await page.locator("#ask-maize").click();
  await answerCard(page, "Decline");
  await expectReply(page, /could not get a maize price/);
  await expect(page.locator("#maize-bags li")).toHaveCount(0);
  await expect(page.locator("#quote-rows tr")).toHaveCount(3);
  expect(since().filter((entry) => entry.site === "mzigo")).toEqual([]);
});
