import assert from "node:assert/strict";
import test from "node:test";
import { DEALERS } from "../../farmer/js/dealers.js";
import { FarmerPage } from "../../farmer/js/farmer-page.js";
import { computeQuote, reservationId } from "../../shared/quote.js";
import { MemoryStorage, NEED, NOW, TODAY, priceBook } from "../fixtures/data.mjs";

const BUDGET_STRINGS = ["18000", "18,000", "18 000"];

/**
 * @param {{storage?: MemoryStorage, books?: Record<string, any>, fail?: Set<string>}} [options] Options.
 */
function makePage(options = {}) {
  const storage = options.storage || new MemoryStorage();
  const fetched = [];
  const books = options.books || {};
  const page = new FarmerPage({
    dealers: DEALERS,
    storage,
    clock: () => NOW,
    fetch: async (url) => {
      fetched.push(url);
      const dealer = DEALERS.find((item) => item.price_book === url);
      if (!dealer || options.fail?.has(dealer.dealer_id)) {
        return new Response("down", { status: 503 });
      }
      return new Response(JSON.stringify(books[dealer.dealer_id] || priceBook(dealer.dealer_id)), {
        headers: { "Content-Type": "application/json" },
      });
    },
  });
  return { page, storage, fetched };
}

/** Allow every dealer on its consent card. */
function allowAll(page) {
  for (const dealer of DEALERS) {
    page.noteConsent(new URL(dealer.origin).host, "allow");
  }
}

async function refs() {
  const out = {};
  for (const dealer of DEALERS) {
    out[dealer.dealer_id] = (await computeQuote(priceBook(dealer.dealer_id), NEED, TODAY)).quote_ref;
  }
  return out;
}

/** @param {unknown} value Anything the model could see. */
function assertNoBudget(value) {
  const text = JSON.stringify(value);
  for (const needle of BUDGET_STRINGS) {
    assert.ok(!text.includes(needle), `found ${needle} in ${text.slice(0, 200)}`);
  }
  assert.doesNotMatch(text, /budget_ksh|over_by/);
}

test("a fresh page has no need, no budget and no quotes, and says so", () => {
  const { page } = makePage();
  const view = page.modelView();
  assert.equal(view.today, TODAY);
  assert.equal(view.need, null);
  assert.equal(view.budget_saved, false);
  assert.deepEqual(view.quotes, []);
  assert.equal(view.reason_code, "NO_QUOTES");
  assert.equal(view.dealers.length, 3);
  assert.ok(view.dealers.every((dealer) => dealer.consent === "not_asked"));
});

test("setNeed validates, versions only real changes, and gives the dealer request", () => {
  const { page } = makePage();
  const first = page.setNeed(NEED);
  assert.ok(first.ok);
  assert.equal(first.changed, true);
  assert.equal(first.need.version, 1);
  assert.equal(first.need.dealer_request, "Quote maize-seed-h614-10kg x2, fert-can-50kg x2, deliver by 2026-12-23.");
  const reordered = page.setNeed({ ...NEED, items: [...NEED.items].reverse() });
  assert.equal(reordered.changed, false);
  assert.equal(page.need.version, 1);
  const refused = page.setNeed({ items: [{ sku: "fert-can-50kg", quantity: 0 }], delivery_by: "2026-12-23" });
  assert.equal(refused.ok, false);
  assert.equal(refused.code, "NEED_INVALID");
  assert.equal(page.need.version, 1);
});

test("the budget is saved privately and never appears in anything the model reads", async () => {
  const { page } = makePage();
  assert.ok(page.saveBudget("18,000").ok);
  page.setNeed(NEED);
  allowAll(page);
  const r = await refs();
  const recorded = await page.recordQuotes({
    quotes: DEALERS.map((dealer) => ({ dealer_id: dealer.dealer_id, quote_ref: r[dealer.dealer_id] })),
  });
  assertNoBudget(recorded);
  assertNoBudget(page.modelView());
  const approved = await page.approveReservation({ dealer_id: "eldoret-farm", quote_ref: r["eldoret-farm"] });
  assertNoBudget(approved);
  assert.equal(page.pageView().budget_ksh, 18000);
  assert.equal(page.modelView().budget_saved, true);
});

test("a refused budget changes nothing", () => {
  const { page } = makePage();
  page.saveBudget("18000");
  const refused = page.saveBudget("a lot");
  assert.equal(refused.ok, false);
  assert.equal(refused.code, "MANDATE_INVALID");
  assert.equal(page.pageView().budget_ksh, 18000);
});

test("recordQuotes keeps only quotes that match the dealer's published prices", async () => {
  const { page } = makePage();
  page.saveBudget("18000");
  page.setNeed(NEED);
  allowAll(page);
  const r = await refs();
  const result = await page.recordQuotes({
    quotes: [
      { dealer_id: "eldoret-farm", quote_ref: r["eldoret-farm"] },
      { dealer_id: "kitale-agro", quote_ref: "q-000000000000" },
    ],
  });
  assert.ok(result.ok);
  assert.deepEqual(result.recorded, ["eldoret-farm"]);
  assert.equal(result.refused[0].code, "QUOTE_MISMATCH");
  assert.equal(result.comparison.best_quote_ref, r["eldoret-farm"]);
});

test("recordQuotes refuses dealers the farmer declined or never allowed, without contacting them", async () => {
  const { page, fetched } = makePage();
  page.setNeed(NEED);
  page.noteConsent(new URL(DEALERS[0].origin).host, "decline");
  const r = await refs();
  const result = await page.recordQuotes({
    quotes: DEALERS.map((dealer) => ({ dealer_id: dealer.dealer_id, quote_ref: r[dealer.dealer_id] })),
  });
  assert.deepEqual(result.recorded, []);
  assert.deepEqual(
    result.refused.map((item) => item.code),
    ["CONSENT_DECLINED", "CONSENT_MISSING", "CONSENT_MISSING"],
  );
  assert.deepEqual(fetched, []);
  assert.equal(page.modelView().dealers[0].problem.code, "CONSENT_DECLINED");
});

test("recordQuotes reports an unreachable or invalid price list and an unknown dealer", async () => {
  const { page } = makePage({ fail: new Set(["kitale-agro"]), books: { "molo-seed": { protocol: "nope" } } });
  page.setNeed(NEED);
  allowAll(page);
  const r = await refs();
  const result = await page.recordQuotes({
    quotes: [
      { dealer_id: "kitale-agro", quote_ref: r["kitale-agro"] },
      { dealer_id: "molo-seed", quote_ref: r["molo-seed"] },
      { dealer_id: "nobody", quote_ref: "q-000000000000" },
    ],
  });
  assert.deepEqual(
    result.refused.map((item) => item.code),
    ["PEER_UNAVAILABLE", "PEER_INVALID", "UNKNOWN_DEALER"],
  );
});

test("recordQuotes needs a need first", async () => {
  const { page } = makePage();
  const result = await page.recordQuotes({ quotes: [{ dealer_id: "kitale-agro", quote_ref: "q-000000000000" }] });
  assert.equal(result.code, "NEED_EMPTY");
});

test("changing the need makes old quotes stale and they cannot be reserved", async () => {
  const { page } = makePage();
  page.saveBudget("18000");
  page.setNeed(NEED);
  allowAll(page);
  const r = await refs();
  await page.recordQuotes({ quotes: [{ dealer_id: "eldoret-farm", quote_ref: r["eldoret-farm"] }] });
  page.setNeed({ ...NEED, delivery_by: "2026-12-24" });
  const view = page.modelView();
  assert.equal(view.quotes[0].standing, "stale");
  assert.equal(view.best_quote_ref, null);
  const approve = await page.approveReservation({ dealer_id: "eldoret-farm", quote_ref: r["eldoret-farm"] });
  assert.equal(approve.code, "QUOTE_STALE");
});

test("approval needs a saved budget and a quote that fits it", async () => {
  const { page } = makePage();
  page.setNeed(NEED);
  allowAll(page);
  const r = await refs();
  await page.recordQuotes({ quotes: DEALERS.map((dealer) => ({ dealer_id: dealer.dealer_id, quote_ref: r[dealer.dealer_id] })) });
  assert.equal((await page.approveReservation({ dealer_id: "eldoret-farm", quote_ref: r["eldoret-farm"] })).code, "MANDATE_MISSING");
  page.saveBudget("17000");
  const over = await page.approveReservation({ dealer_id: "kitale-agro", quote_ref: r["kitale-agro"] });
  assert.equal(over.code, "NO_FEASIBLE_QUOTE");
  assert.match(over.reason, /over/);
  assertNoBudget(over);
  assert.equal((await page.approveReservation({ dealer_id: "molo-seed", quote_ref: r["molo-seed"] })).code, "NO_FEASIBLE_QUOTE");
  assert.equal((await page.approveReservation({ dealer_id: "eldoret-farm", quote_ref: "q-000000000000" })).code, "QUOTE_UNKNOWN");
  assert.deepEqual(page.reservationDetails({ dealer_id: "kitale-agro", quote_ref: r["kitale-agro"] }), { refusal: over.reason });
});

test("approval is idempotent, a budget change withdraws it, and the dialog shows real details", async () => {
  const { page } = makePage();
  page.saveBudget("18000");
  page.setNeed(NEED);
  allowAll(page);
  const r = await refs();
  await page.recordQuotes({ quotes: DEALERS.map((dealer) => ({ dealer_id: dealer.dealer_id, quote_ref: r[dealer.dealer_id] })) });
  const details = page.reservationDetails({ dealer_id: "eldoret-farm", quote_ref: r["eldoret-farm"] });
  assert.equal(details.Total, "KSh 16,600");
  assert.match(details.Items, /2 × Maize seed H614, 10 kg bag, KSh 5,900; 2 × CAN top dressing fertiliser, 50 kg bag, KSh 9,800/);
  assert.match(details.Delivery, /KSh 900, 1 to 2 days, by Wed, 23 Dec 2026/);
  assertNoBudget(details);
  const first = await page.approveReservation({ dealer_id: "eldoret-farm", quote_ref: r["eldoret-farm"] });
  const again = await page.approveReservation({ dealer_id: "eldoret-farm", quote_ref: r["eldoret-farm"] });
  assert.ok(first.ok && again.ok);
  assert.equal(first.approved.idempotency_key, again.approved.idempotency_key);
  assert.match(first.approved.idempotency_key, /^k-[0-9a-f]{16}$/);
  assert.equal(
    first.approved.dealer_request,
    `Reserve ${r["eldoret-farm"]} key ${first.approved.idempotency_key}: maize-seed-h614-10kg x2, fert-can-50kg x2, deliver by 2026-12-23.`,
  );
  assert.match(first.next_step, /eldoret_farm_inputs/);
  page.saveBudget("19000");
  assert.equal(page.modelView().approved_reservation, null);
  const third = await page.approveReservation({ dealer_id: "eldoret-farm", quote_ref: r["eldoret-farm"] });
  assert.notEqual(third.approved.idempotency_key, first.approved.idempotency_key);
});

test("recordReceipt accepts only the id the dealer derives from the approved key, once", async () => {
  const { page } = makePage();
  page.saveBudget("18000");
  page.setNeed(NEED);
  allowAll(page);
  const r = await refs();
  await page.recordQuotes({ quotes: [{ dealer_id: "eldoret-farm", quote_ref: r["eldoret-farm"] }] });
  assert.equal((await page.recordReceipt({ dealer_id: "eldoret-farm", reservation_id: "R-0000000000" })).code, "NO_APPROVAL");
  const approved = await page.approveReservation({ dealer_id: "eldoret-farm", quote_ref: r["eldoret-farm"] });
  assert.equal((await page.recordReceipt({ dealer_id: "eldoret-farm", reservation_id: "R-0000000000" })).code, "RECEIPT_MISMATCH");
  assert.equal((await page.recordReceipt({ dealer_id: "kitale-agro", reservation_id: "R-0000000000" })).code, "NO_APPROVAL");
  const id = await reservationId("eldoret-farm", approved.approved.idempotency_key);
  const receipt = await page.recordReceipt({ dealer_id: "eldoret-farm", reservation_id: id });
  assert.ok(receipt.ok);
  assert.equal(receipt.receipt.total_ksh, 16600);
  assert.equal(receipt.receipt.items.length, 2);
  const repeat = await page.recordReceipt({ dealer_id: "eldoret-farm", reservation_id: id });
  assert.deepEqual(repeat.receipt, receipt.receipt);
  page.setNeed({ ...NEED, delivery_by: "2026-12-24" });
  assert.ok(page.modelView().approved_reservation, "a reserved approval stays after the need changes");
});

test("state survives a reload in the same tab, consent does not, and clearing forgets everything", async () => {
  const storage = new MemoryStorage();
  const { page } = makePage({ storage });
  page.saveBudget("18000");
  page.setNeed(NEED);
  allowAll(page);
  const r = await refs();
  await page.recordQuotes({ quotes: [{ dealer_id: "eldoret-farm", quote_ref: r["eldoret-farm"] }] });
  const reloaded = makePage({ storage }).page;
  assert.equal(reloaded.pageView().budget_ksh, 18000);
  assert.equal(reloaded.modelView().quotes.length, 1);
  assert.equal(reloaded.consentOf("eldoret-farm"), "not_asked");
  reloaded.clearSession();
  assert.equal(storage.length, 0);
  assert.equal(makePage({ storage }).page.modelView().need, null);
});

test("malformed storage is ignored rather than trusted", () => {
  const storage = new MemoryStorage();
  storage.setItem("shambalink.v1.need", "{not json");
  storage.setItem("shambalink.v1.mandate", JSON.stringify({ budget_ksh: "lots", version: 1, saved_at: "x" }));
  storage.setItem("shambalink.v1.quotes", JSON.stringify([1, 2]));
  const { page } = makePage({ storage });
  assert.equal(page.need, null);
  assert.equal(page.mandate, null);
  assert.deepEqual(page.quotes, {});
});

test("a broken storage loses persistence, not the page", () => {
  const storage = new MemoryStorage();
  storage.setItem = () => {
    throw new Error("QuotaExceededError");
  };
  const { page } = makePage({ storage });
  assert.ok(page.saveBudget("18000").ok);
  assert.equal(page.pageView().budget_ksh, 18000);
});

test("noteConsent ignores hosts that are not dealers, and a later allow clears a problem", () => {
  const { page } = makePage();
  page.noteConsent("evil.example", "allow");
  assert.deepEqual(page.consent, {});
  const host = new URL(DEALERS[1].origin).host;
  page.noteConsent(host, "decline");
  assert.equal(page.problems[DEALERS[1].dealer_id].code, "CONSENT_DECLINED");
  page.noteConsent(host, "always");
  assert.equal(page.consentOf(DEALERS[1].dealer_id), "allowed");
  assert.equal(page.problems[DEALERS[1].dealer_id], undefined);
});

test("noteDealerProblem records a failed dealer but never hides a decline", () => {
  const { page } = makePage();
  assert.equal(page.noteDealerProblem({ dealer_id: "nobody", reason: "x" }).code, "UNKNOWN_DEALER");
  page.noteDealerProblem({ dealer_id: "kitale-agro", reason: "Error from kitale: timeout ".repeat(20) });
  assert.equal(page.problems["kitale-agro"].code, "PEER_UNAVAILABLE");
  assert.ok(page.problems["kitale-agro"].reason.length <= 200);
  page.noteConsent(new URL(DEALERS[2].origin).host, "decline");
  page.noteDealerProblem({ dealer_id: "molo-seed", reason: "declined" });
  assert.equal(page.problems["molo-seed"].code, "CONSENT_DECLINED");
});
