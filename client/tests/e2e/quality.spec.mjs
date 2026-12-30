// Keys, accessibility, mobile, language, keyboard and page weight, in a real browser.

import AxeBuilder from "@axe-core/playwright";
import { execFile } from "node:child_process";
import { expect, test } from "@playwright/test";
import { decide, toSse } from "../../../server/router-proxy/src/scripted-guide.mjs";
import { answerCard, expectReply, mark, openFarmer, quoteRound, saveBudget, send } from "./helpers.mjs";

// A made up key, split so the secret scan does not read it as a real one.
const VISITOR_KEY = ["otk", "testkey_0123456789abcdefABCDEF"].join("_");

/**
 * Run axe with WCAG 2.2 AA rules and fail on any violation.
 *
 * @param {import("@playwright/test").Page} page The page.
 * @param {string} where A label for the report.
 */
async function expectAccessible(page, where) {
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  const problems = result.violations.map(
    (violation) => `${where}: ${violation.id} ${violation.help} (${violation.nodes.map((node) => node.target.join(" ")).join(", ")})`,
  );
  expect(problems).toEqual([]);
}

test("a visitor's own key goes only to their provider, never to the site's router or a dealer", async ({ page, context }) => {
  /** @type {{url: string, auth: string | null}[]} */
  const providerCalls = [];
  await context.route("https://api.otari.ai/**", async (route) => {
    const request = route.request();
    providerCalls.push({ url: request.url(), auth: request.headers().authorization || null });
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    };
    if (request.method() === "OPTIONS") {
      return route.fulfill({ status: 204, headers: cors });
    }
    if (request.url().endsWith("/models")) {
      return route.fulfill({
        status: 200,
        headers: { ...cors, "Content-Type": "application/json" },
        body: JSON.stringify({ data: [{ id: "alibaba/qwen3.8-flash" }] }),
      });
    }
    const body = JSON.parse(request.postData() || "{}");
    return route.fulfill({ status: 200, headers: { ...cors, "Content-Type": "text/event-stream" }, body: toSse(decide(body), body.model) });
  });
  await openFarmer(page);
  await page.getByText("⚙ AI model settings").click();
  await page.locator("#ns-key").fill(VISITOR_KEY);
  await page.locator("#ns-apply").click();
  await expect(page.locator("#agent-app")).toContainText(/In use: .*(otari|Otari)/, { timeout: 15_000 });
  const since = mark();
  await saveBudget(page, "18000");
  await quoteRound(page);
  const chatCalls = providerCalls.filter((call) => call.url.endsWith("/chat/completions"));
  expect(chatCalls.length).toBeGreaterThan(5);
  for (const call of chatCalls) {
    expect(call.auth).toBe(`Bearer ${VISITOR_KEY}`);
  }
  const log = since();
  expect(log.filter((entry) => entry.site === "router")).toEqual([]);
  expect(log.filter((entry) => entry.auth)).toEqual([]);
  const cookies = await context.cookies(["http://localhost:8081", "http://localhost:8082", "http://localhost:8083"]);
  expect(JSON.stringify(cookies)).not.toContain(VISITOR_KEY);
});

test("the farmer page, its dialog and the dealer's window meet WCAG 2.2 AA", async ({ page }) => {
  await openFarmer(page);
  await expectAccessible(page, "farmer page, empty");
  await saveBudget(page, "18000");
  await quoteRound(page);
  await expectAccessible(page, "farmer page, with quotes");
  await send(page, "Please reserve the best quote that fits my budget.");
  await expect(page.locator("dialog.assistant-review")).toBeVisible();
  await expectAccessible(page, "approval dialog");
  await page.locator("dialog.assistant-review").getByRole("button", { name: "Yes, ask the dealer to reserve" }).click();
  await answerCard(page, "Allow");
  const popupPromise = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Open Eldoret Farm Inputs" }).click();
  const popup = await popupPromise;
  await expect(popup.getByRole("heading", { name: "Reserve these farm inputs" })).toBeVisible();
  await expectAccessible(popup, "dealer reservation window");
  await popup.getByRole("button", { name: /Reserve for/ }).click();
  await expect(popup.locator("#reserve-name-error")).toBeVisible();
  await expect(popup.locator("#reserve-name")).toBeFocused();
  await expect(popup.locator("#reserve-name")).toHaveAttribute("aria-invalid", "true");
  await expectAccessible(popup, "dealer window with errors");
  await popup.getByRole("button", { name: "Don't reserve" }).click();
});

test("every dealer page meets WCAG 2.2 AA and shows its price list", async ({ page }) => {
  for (const [origin, name] of [
    ["http://localhost:8081/", "Kitale Agro Supplies"],
    ["http://localhost:8082/", "Eldoret Farm Inputs"],
    ["http://localhost:8083/", "Molo Seed and Feed"],
  ]) {
    await page.goto(origin);
    await expect(page.locator(".brand")).toHaveText(name);
    await expect(page.locator("#price-rows tr").first()).toBeVisible();
    await expect(page.locator("#assistant-status")).toHaveText(/Assistant ready/, { timeout: 20_000 });
    await expectAccessible(page, name);
  }
});

test("a phone sized screen shows everything without sideways scrolling", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await openFarmer(page);
  await saveBudget(page, "18000");
  await quoteRound(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  for (const selector of ["#need-form button[type=submit]", "#budget-form button[type=submit]", "#ask-quotes", ".lang-button"]) {
    const box = await page.locator(selector).first().boundingBox();
    expect(box && box.height >= 40 && box.width >= 44, `${selector} target size`).toBeTruthy();
  }
  await expectAccessible(page, "phone layout");
  await context.close();
});

test("Kiswahili switches the page's own text and stays for the visit", async ({ page }) => {
  await openFarmer(page);
  await page.getByRole("button", { name: "Kiswahili" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "sw");
  await expect(page.locator("#hero-heading")).toHaveText("Agizeni na majirani. Lipeni usafiri mmoja. Bajeti yako ni siri.");
  await expect(page.locator("label[for='qty-fert-can-50kg']")).toHaveText("Mbolea ya kukuzia CAN, mfuko wa kilo 50");
  await expect(page.getByRole("button", { name: "Kiswahili" })).toHaveAttribute("aria-pressed", "true");
  await saveBudget(page, "18000");
  await expect(page.locator("#budget-saved")).toHaveText(/Imehifadhiwa kwa siri/);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "sw");
  await expectAccessible(page, "Kiswahili page");
});

test("the forms work by keyboard alone and refuse bad input with their own message", async ({ page }) => {
  await openFarmer(page);
  await page.locator("#budget-input").focus();
  await page.keyboard.type("not a number");
  await page.keyboard.press("Enter");
  await expect(page.locator("#budget-error")).toHaveText(/whole number of shillings/);
  await expect(page.locator("#budget-input")).toHaveAttribute("aria-invalid", "true");
  await page.locator("#budget-input").fill("");
  await page.keyboard.type("18,000");
  await page.keyboard.press("Enter");
  await expect(page.locator("#budget-saved")).toHaveText(/KSh 18,000/);
  await page.locator("#qty-maize-seed-h614-10kg").fill("");
  await page.locator("#qty-maize-seed-h614-10kg").focus();
  await page.keyboard.type("2");
  await page.keyboard.press("Enter");
  await expect(page.locator("#need-summary")).toHaveText(/2 × Maize seed H614/);
  await page.locator("#qty-maize-seed-h614-10kg").fill("0");
  await page.locator("#need-form button[type=submit]").press("Enter");
  await expect(page.locator("#need-error")).toHaveText("Choose at least one item with a quantity.");
  await page.locator("#qty-fert-can-50kg").fill("1");
  await page.locator("#need-date").fill("2020-01-01");
  await page.locator("#need-form button[type=submit]").press("Enter");
  await expect(page.locator("#need-error")).toHaveText("The delivery date is in the past.");
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to the main content" })).toBeFocused();
});

test("clearing the tab forgets the budget, the need and the quotes", async ({ page }) => {
  await openFarmer(page);
  await saveBudget(page, "18000");
  await quoteRound(page);
  await page.getByRole("button", { name: "Clear everything in this tab" }).click();
  await expect(page.locator("#quote-rows tr")).toHaveCount(0);
  const stored = await page.evaluate(() =>
    Object.keys(sessionStorage).filter((key) => key.startsWith("shambalink.v1.") && key !== "shambalink.v1.lang"),
  );
  expect(stored).toEqual([]);
  await page.reload();
  await expect(page.locator("#budget-saved")).toHaveText(/No budget saved/);
});

test("the farmer page loads small: our own code and the runtime stay inside the budget", async ({ page }) => {
  /** @type {Map<string, number>} */
  const sizes = new Map();
  page.on("response", async (response) => {
    if (response.url().startsWith("http://127.0.0.1:8080/") && /\.(js|css|html|json)$|\/$/.test(new URL(response.url()).pathname)) {
      const body = await response.body().catch(() => Buffer.alloc(0));
      sizes.set(response.url(), body.length);
    }
  });
  const started = Date.now();
  await openFarmer(page);
  const ready = Date.now() - started;
  const total = [...sizes.values()].reduce((sum, size) => sum + size, 0);
  test.info().annotations.push({
    type: "measure",
    description: `${sizes.size} files, ${Math.round(total / 1024)} KB uncompressed, assistant ready in ${ready} ms locally`,
  });
  expect(total).toBeLessThan(1_200_000);
  const timing = await page.evaluate(() => {
    const nav = /** @type {PerformanceNavigationTiming} */ (performance.getEntriesByType("navigation")[0]);
    const paint = performance.getEntriesByName("first-contentful-paint")[0];
    return { domContentLoaded: nav.domContentLoadedEventEnd, fcp: paint ? paint.startTime : null };
  });
  expect(timing.fcp).not.toBeNull();
});

test("another site can call ShambaLink and each dealer, as the skill's own partner check reads them", async () => {
  const script = new URL("../../../docs/reference/agentic-web/skills/agentify-website/scripts/check_partner.mjs", import.meta.url).pathname;
  const checks = [
    ["http://127.0.0.1:8080/shambalink", "https://caller.example", /get_public_dealer_reference/],
    ["http://localhost:8081/kitale_agro", "http://127.0.0.1:8080", /reserve_stock/],
    ["http://localhost:8082/eldoret_farm_inputs", "http://127.0.0.1:8080", /reserve_stock/],
    ["http://localhost:8083/molo_seed_feed", "http://127.0.0.1:8080", /reserve_stock/],
    ["http://localhost:8082/eldoret_farm_inputs", "https://caller.example", /quote/],
  ];
  for (const [url, origin, shares] of checks) {
    const { stdout, stderr, code } = await new Promise((resolve) => {
      execFile(process.execPath, [script, url, "--origin", origin], { encoding: "utf8" }, (error, out, err) =>
        resolve({ stdout: out, stderr: err, code: error ? error.code : 0 }),
      );
    });
    expect(code, `${url} from ${origin}\n${stdout}\n${stderr}`).toBe(0);
    expect(stdout).toMatch(shares);
    expect(stdout).not.toMatch(/18000|18,000|budget_ksh/);
  }
  const fromStranger = await new Promise((resolve) => {
    execFile(
      process.execPath,
      [script, "http://localhost:8082/eldoret_farm_inputs", "--origin", "https://caller.example"],
      { encoding: "utf8" },
      (_error, out) => resolve(out),
    );
  });
  expect(fromStranger).not.toMatch(/reserve_stock.*shared with this site/i);
});

test("the farmer can still ask a question in Kiswahili and get an answer", async ({ page }) => {
  await openFarmer(page);
  await send(page, "Nahitaji mbolea ya DAP mifuko mitatu. Niulizie bei.");
  await answerCard(page, "Allow");
  await answerCard(page, "Allow");
  await answerCard(page, "Allow");
  await expectReply(page, /checked quotes/);
  await expect(page.locator("#need-summary")).toContainText("3 × DAP");
});

test("on a throttled mobile network the page paints and the assistant is ready inside the budgets", async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  // Chrome's "Slow 4G" preset: 150 ms latency, 1.6 Mbps down, 750 Kbps up.
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const started = Date.now();
  await page.goto("/");
  const fcp = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const entry = performance.getEntriesByName("first-contentful-paint")[0];
        if (entry) {
          resolve(entry.startTime);
          return;
        }
        new PerformanceObserver((list) => resolve(list.getEntries()[0]?.startTime ?? null)).observe({ type: "paint", buffered: true });
      }),
  );
  await expect(page.locator("#assistant-status")).toHaveText(/Assistant ready/, { timeout: 30_000 });
  const ready = Date.now() - started;
  const transferred = await page.evaluate(() =>
    performance.getEntriesByType("resource").reduce((sum, entry) => sum + /** @type {PerformanceResourceTiming} */ (entry).transferSize, 0),
  );
  test.info().annotations.push({
    type: "measure",
    description: `Slow 4G, 4x CPU: first contentful paint ${Math.round(Number(fcp))} ms, assistant ready ${ready} ms, ${Math.round(transferred / 1024)} KB transferred uncompressed`,
  });
  console.log(`MEASURE fcp=${Math.round(Number(fcp))} ready=${ready} kb=${Math.round(transferred / 1024)}`);
  expect(Number(fcp)).toBeLessThan(1800);
  expect(ready).toBeLessThan(15_000);
});

/**
 * WCAG relative luminance contrast between two CSS rgb() colours.
 *
 * @param {string} a A colour.
 * @param {string} b A colour.
 * @returns {number} The contrast ratio.
 */
function contrast(a, b) {
  const lum = (/** @type {string} */ color) => {
    const [r, g, bl] = (color.match(/[\d.]+/g) || ["0", "0", "0"]).slice(0, 3).map((value) => {
      const c = Number(value) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * /** @type {number} */ (r) + 0.7152 * /** @type {number} */ (g) + 0.0722 * /** @type {number} */ (bl);
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return /** @type {number} */ (hi + 0.05) / /** @type {number} */ (lo + 0.05);
}

test("every button keeps readable text when hovered, the assistant's own buttons included", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await openFarmer(page);
  const width = await page.locator("main").evaluate((element) => element.getBoundingClientRect().width);
  expect(width).toBeGreaterThan(1500);
  const selectors = [
    "a.button",
    "#need-form button[type=submit]",
    "#budget-form button[type=submit]",
    "#clear-session",
    "#ask-quotes",
    "#ask-reserve",
    ".lang-button[aria-pressed=false]",
    "#agent-app button:visible",
  ];
  for (const selector of selectors) {
    const buttons = page.locator(selector);
    const count = Math.min(await buttons.count(), 6);
    for (let i = 0; i < count; i += 1) {
      const button = buttons.nth(i);
      await button.scrollIntoViewIfNeeded();
      await button.hover();
      const colours = await button.evaluate((element) => {
        let node = /** @type {Element | null} */ (element);
        let background = "rgba(0, 0, 0, 0)";
        while (node && /rgba\(0, 0, 0, 0\)|transparent/.test(background)) {
          background = getComputedStyle(node).backgroundColor;
          node = node.parentElement;
        }
        return { color: getComputedStyle(element).color, background, text: element.textContent?.trim() };
      });
      expect(contrast(colours.color, colours.background), `${selector} "${colours.text}" on hover`).toBeGreaterThanOrEqual(4.5);
    }
  }
});

/**
 * List every element whose content spills past its own box without a scroll area to hold it.
 *
 * @param {import("@playwright/test").Page} page The page.
 */
function spills(page) {
  return page.evaluate(() => {
    const found = [];
    for (const el of document.querySelectorAll("body *")) {
      const style = getComputedStyle(el);
      if (style.display === "inline" || style.display === "none" || el.clientWidth === 0) continue;
      if (["auto", "scroll", "hidden", "clip"].includes(style.overflowX)) continue;
      if (el.closest("details:not([open])")) continue;
      // Skip text hidden for screen readers only, which sits in a one pixel box on purpose.
      let hidden = false;
      for (let up = el; up && up !== document.body; up = up.parentElement) {
        if (up.clientWidth <= 1 && getComputedStyle(up).overflow === "hidden") hidden = true;
      }
      if (hidden) continue;
      if (el.scrollWidth > el.clientWidth + 1) {
        found.push(
          `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}.${[...el.classList].join(".")} +${el.scrollWidth - el.clientWidth}px`,
        );
      }
    }
    const doc = document.documentElement;
    if (doc.scrollWidth > doc.clientWidth) found.push(`page +${doc.scrollWidth - doc.clientWidth}px`);
    return found;
  });
}

const WIDTHS = [320, 390, 768, 1024, 1280, 1440, 1920, 2560];

test("every page fits every screen from a small phone to a wide monitor, with nothing spilling out of its box", async ({ page }) => {
  test.setTimeout(120_000);
  await openFarmer(page);
  await saveBudget(page, "18000");
  await quoteRound(page);
  // Local builds use short localhost hosts, so put the longer production names in before measuring.
  await page.evaluate(() => {
    for (const host of document.querySelectorAll("#network-map .host")) host.textContent = "eldoret.shambalink.codewitheugene.top";
  });
  const dealerPages = ["http://localhost:8081/", "http://localhost:8082/", "http://localhost:8083/"];
  /** @type {string[]} */
  const problems = [];
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    problems.push(...(await spills(page)).map((what) => `farmer at ${width}: ${what}`));
  }
  for (const url of dealerPages) {
    await page.goto(url);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      problems.push(...(await spills(page)).map((what) => `${url} at ${width}: ${what}`));
    }
  }
  expect(problems).toEqual([]);
});

test("when the AI credit is spent, the scripted guide answers and is never called an AI model", async ({ page }) => {
  await page.route("http://127.0.0.1:8787/v1/chat/completions", (route) =>
    route.fulfill({
      status: 200,
      headers: { "Content-Type": "text/event-stream", "Access-Control-Allow-Origin": "http://127.0.0.1:8080" },
      body: toSse(decide(JSON.parse(route.request().postData() || "{}")), "shambalink-scripted-guide"),
    }),
  );
  await openFarmer(page);
  await quoteRound(page);
  await expect(page.locator("#agent-app .ns-llmbadge")).toHaveText("Scripted guide, no AI model");
});
