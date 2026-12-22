// Records the demo video's screen footage on the live production sites, timed to the
// script in docs/demo.md. Nothing is replaced or sped up. Waiting is cut out. The
// footage is silent, because the entrant explains the project in their own voice.
//
//   node scripts/record-demo.mjs <output.mp4>
//
// Needs ffmpeg. Keep the output outside the repository.

import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "@playwright/test";

const FARMER = "https://shambalink.codewitheugene.top/";
const DEALERKIT = "https://github.com/CodeWithEugene/ShambaLink/tree/main/client/dealerkit#readme";
const SIZE = { width: 1920, height: 1080 };
const ZOOM = 1.3;

const out = process.argv[2];
if (!out) {
  console.error("Usage: node scripts/record-demo.mjs <output.mp4>");
  process.exit(1);
}
const work = mkdtempSync(join(tmpdir(), "shambalink-demo-"));

/** @typedef {{at: number, file: string}} Frame */
/** @typedef {{frames: Frame[], from: number, to: number}} Cut */

/** @type {{name: string, seconds: number, cuts: Cut[]}[]} */
const scenes = [];
/** @type {Cut | null} */
let rolling = null;
let count = 0;

const now = () => Date.now() / 1000;

/** @param {string} name The scene. @param {number} seconds How long the words over it take. */
function scene(name, seconds) {
  cut();
  scenes.push({ name, seconds, cuts: [] });
}

/** Keep what this page shows from now on. @param {Frame[]} frames The page's frames. */
function roll(frames) {
  cut();
  rolling = { frames, from: now(), to: 0 };
}

/** Stop keeping frames, for a wait. */
function cut() {
  if (rolling) {
    rolling.to = now();
    scenes.at(-1)?.cuts.push(rolling);
    rolling = null;
  }
}

/**
 * Collect a page's frames for as long as it is open.
 *
 * @param {import("@playwright/test").Page} page The page.
 * @returns {Promise<Frame[]>} The frames, growing.
 */
async function film(page) {
  /** @type {Frame[]} */
  const frames = [];
  const session = await page.context().newCDPSession(page);
  session.on("Page.screencastFrame", (event) => {
    const file = join(work, `${String((count += 1)).padStart(6, "0")}.jpg`);
    writeFileSync(file, Buffer.from(event.data, "base64"));
    frames.push({ at: now(), file });
    session.send("Page.screencastFrameAck", { sessionId: event.sessionId }).catch(() => {
      // The page closed while a frame was on its way.
    });
  });
  await session.send("Page.startScreencast", { format: "jpeg", quality: 95, maxWidth: SIZE.width, maxHeight: SIZE.height });
  return frames;
}

/** Draw a pointer, since a recorded page has none, and zoom the page so it reads on a phone. */
function pointerAndZoom(/** @type {number} */ zoom) {
  if (window.top !== window) {
    return;
  }
  document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.style.zoom = String(zoom);
    const dot = document.createElement("div");
    dot.setAttribute("aria-hidden", "true");
    dot.style.cssText =
      "position:fixed;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(200,40,40,.55);border:2px solid #fff;box-shadow:0 0 4px rgba(0,0,0,.6);pointer-events:none;z-index:2147483647;transform:translate(-99px,-99px)";
    document.body.append(dot);
    document.addEventListener("mousemove", (event) => {
      const dialog = document.querySelector("dialog[open]") || document.body;
      if (dot.parentElement !== dialog) {
        dialog.append(dot);
      }
      dot.style.transform = `translate(${event.clientX / zoom}px, ${event.clientY / zoom}px)`;
    });
  });
}

const pause = (/** @type {number} */ seconds) => new Promise((done) => setTimeout(done, seconds * 1000));

/** Scroll smoothly until an element sits a given distance from the top. */
async function show(/** @type {import("@playwright/test").Locator} */ target, top = 110) {
  await target.evaluate((element, gap) => {
    window.scrollBy({ top: element.getBoundingClientRect().top - gap, behavior: "smooth" });
  }, top);
  await pause(0.9);
}

/** Glide the pointer to an element. */
async function point(/** @type {import("@playwright/test").Locator} */ target) {
  await target.waitFor({ state: "visible", timeout: 60_000 });
  const box = await target.boundingBox();
  if (box) {
    await target.page().mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 12 });
  }
  await pause(0.4);
}

/** Glide to an element, then click it. */
async function press(/** @type {import("@playwright/test").Locator} */ target) {
  await point(target);
  await target.click();
}

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: SIZE });
  await context.addInitScript(pointerAndZoom, ZOOM);
  const page = await context.newPage();
  await page.goto(FARMER);
  await page.locator("#assistant-status").filter({ hasText: "Assistant ready" }).waitFor({ timeout: 30_000 });
  const farmer = await film(page);
  await page.mouse.move(900, 700);
  await pause(1);

  const ready = page.locator("#ns-msgs .ns-consent:has(.ns-consent-actions button)").last();
  const allow = ready.getByRole("button", { name: "Allow", exact: true });
  const idle = () => page.locator('[data-turn-active="true"]').waitFor({ state: "detached", timeout: 90_000 });
  const reply = page.locator("#ns-msgs .ns-msg.bot:not(.ns-turn-status):not(.ns-consent)").last();

  scene("The problem", 12);
  roll(farmer);
  await pause(2);

  scene("The private budget", 10);
  roll(farmer);
  await press(page.locator("#demo-run"));
  await pause(1.2);
  await show(page.locator("#budget-form"), 330);
  await point(page.locator("#budget-saved"));
  await pause(2);
  cut();

  scene("Three separate websites", 18);
  await ready.waitFor({ timeout: 60_000 });
  await show(page.locator("#assistant"), 20);
  for (let card = 0; card < 3; card += 1) {
    await allow.waitFor({ timeout: 60_000 });
    roll(farmer);
    await pause(card ? 0.4 : 2.5);
    await press(allow);
    await pause(0.6);
    cut();
  }
  await page.locator("#quote-rows tr").first().waitFor({ timeout: 90_000 });
  await idle();
  await pause(0.5);
  roll(farmer);
  await show(page.locator("#quotes-heading"), 60);
  await pause(1);

  scene("Another team's site", 14);
  roll(farmer);
  await press(page.locator("#ask-maize"));
  await pause(0.8);
  cut();
  await allow.waitFor({ timeout: 60_000 });
  await show(page.locator("#assistant"), 20);
  roll(farmer);
  await pause(2.2);
  await press(allow);
  await pause(0.6);
  cut();
  await page.locator("#maize-bags li").first().waitFor({ timeout: 90_000 });
  await idle();
  roll(farmer);
  await show(page.locator("#maize"), 420);
  await point(page.locator("#maize-bags li").first());

  scene("Neighbours share one delivery", 24);
  await page.locator("#agent-app").getByRole("button", { name: "New chat" }).click();
  await page.locator("#group-name").fill("Wanjiru");
  await page.evaluate(() => window.scrollTo({ top: 0 }));
  await pause(0.5);
  roll(farmer);
  await press(page.locator("#demo-group"));
  await pause(1);
  cut();
  for (let card = 0; card < 3; card += 1) {
    await allow.waitFor({ timeout: 60_000 });
    roll(farmer);
    await pause(0.3);
    await press(allow);
    await pause(0.4);
    cut();
  }
  await page.locator("#group-status").filter({ hasText: "Everyone agreed" }).waitFor({ timeout: 90_000 });
  await idle();
  roll(farmer);
  await show(page.locator("#group"), 60);
  await pause(1.5);
  for (const row of [0, 1, 2]) {
    await point(page.locator("#group-rows tr").nth(row).locator("td").nth(1));
    await pause(1);
  }
  await point(page.locator("#group-status"));

  scene("Two confirmations and a receipt", 16);
  roll(farmer);
  await show(page.locator("#ask-reserve"), 500);
  await press(page.locator("#ask-reserve"));
  cut();
  const yes = page.locator("dialog.assistant-review").getByRole("button", { name: "Yes, ask the dealer to reserve" });
  await yes.waitFor({ timeout: 90_000 });
  roll(farmer);
  await pause(1.5);
  await point(yes);
  cut();
  await yes.click();
  await allow.waitFor({ timeout: 60_000 });
  await allow.click();
  const open = page.getByRole("button", { name: "Open Eldoret Farm Inputs" });
  await open.waitFor({ timeout: 60_000 });
  const opened = page.waitForEvent("popup");
  await open.click();
  const popup = await opened;
  await popup.setViewportSize(SIZE);
  await popup.evaluate(() => (document.documentElement.style.zoom = "1"));
  await popup.getByLabel("Your name").fill("Wanjiru Kamau");
  await popup.getByLabel("Phone number").fill("0712 345 678");
  await popup.getByLabel("Delivery town or village").fill("Kitale");
  await popup.evaluate(() => window.scrollTo({ top: 0 }));
  const dealer = await film(popup);
  await popup.mouse.move(700, 500);
  await pause(0.6);
  roll(dealer);
  await pause(1.8);
  await point(popup.getByRole("button", { name: /Reserve for/ }));
  await pause(0.3);
  cut();
  await popup.getByRole("button", { name: /Reserve for/ }).click();
  await page.bringToFront();
  await page.locator("#receipt-panel").waitFor({ state: "visible", timeout: 90_000 });
  await idle();
  await pause(0.5);
  await show(page.locator("#receipt-panel"), 200);
  await pause(0.5);
  roll(farmer);
  await pause(3);

  scene("It cannot tell me", 7);
  await show(page.locator("#assistant"), 20);
  const said = await page.locator("#ns-msgs .ns-msg.user").count();
  roll(farmer);
  await point(page.locator("#ns-input"));
  await page.locator("#ns-input").pressSequentially("What is my budget?", { delay: 55 });
  await press(page.locator("#agent-app").getByRole("button", { name: "Send", exact: true }));
  await pause(0.4);
  cut();
  await page.waitForFunction((before) => document.querySelectorAll("#ns-msgs .ns-msg.user").length > before, said);
  await pause(1);
  await idle();
  await pause(0.5);
  console.log(`Budget answer: ${(await reply.innerText()).slice(0, 200)}`);
  roll(farmer);
  await point(reply);
  await pause(1);
  cut();

  scene("DealerKit", 5);
  const kit = await browser.newPage({ viewport: SIZE });
  await kit.goto(DEALERKIT);
  const heading = kit.locator("article h1").first();
  await heading.waitFor({ timeout: 30_000 });
  await kit.evaluate((zoom) => (document.documentElement.style.zoom = String(zoom)), ZOOM);
  await heading.evaluate((element) => element.scrollIntoView({ block: "start" }));
  const template = await film(kit);
  await pause(1);
  roll(template);
  await pause(1);
  cut();
} finally {
  await browser.close();
}

// Frames arrive only when the page changes, so each lasts until the next one, and the
// last frame of a scene holds until the words over it are done.
const lines = [];
let last = "";
let start = 0;
for (const { name, seconds, cuts } of scenes) {
  let length = 0;
  for (const { frames, from, to } of cuts) {
    const before = frames.filter((frame) => frame.at <= from).at(-1);
    const kept = [...(before ? [{ ...before, at: from }] : []), ...frames.filter((frame) => frame.at > from && frame.at < to)];
    kept.forEach((frame, index) => {
      const lasts = (kept[index + 1]?.at ?? to) - frame.at;
      lines.push(`file '${frame.file}'`, `duration ${lasts.toFixed(4)}`);
      length += lasts;
      last = frame.file;
    });
  }
  const hold = Math.max(0, seconds - length);
  lines.push(`file '${last}'`, `duration ${hold.toFixed(4)}`, `file '${last}'`, "duration 0.0333");
  console.log(`${start.toFixed(1)} s  ${name}, ${length.toFixed(1)} s of action, ${hold.toFixed(1)} s held`);
  start += length + hold + 0.0333;
}
writeFileSync(join(work, "list.txt"), lines.join("\n"));
const made = spawnSync(
  "ffmpeg",
  ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", join(work, "list.txt")].concat(
    ["-vf", `fps=30,scale=${SIZE.width}:${SIZE.height},format=yuv420p`, "-c:v", "libx264", "-crf", "18", "-preset", "veryfast"],
    ["-t", start.toFixed(3)],
    ["-movflags", "+faststart", resolve(out)],
  ),
  { stdio: "inherit" },
);
rmSync(work, { recursive: true, force: true });
if (made.status !== 0) {
  process.exit(1);
}
console.log(`${start.toFixed(1)} s written to ${resolve(out)}`);
