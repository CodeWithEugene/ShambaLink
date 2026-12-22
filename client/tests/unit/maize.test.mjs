// The price of a quote in bags of maize: the partner's figure is checked, never trusted.

import assert from "node:assert/strict";
import test from "node:test";
import { bagsOfMaize, MAIZE_COUNTIES, ORACLE, readMaizePrice } from "../../farmer/js/maize.js";
import { DEALERS } from "../../farmer/js/dealers.js";
import { FarmerPage } from "../../farmer/js/farmer-page.js";
import { computeQuote } from "../../shared/quote.js";
import { MemoryStorage, NEED, NOW, TODAY, priceBook } from "../fixtures/data.mjs";

const data = (price = 52.76, date = "2026-10-01") => [
  { county: "Nakuru", latestDate: date, commodities: { maize_fao: { medianCloseKes: 62.58 } } },
  { county: "Uasin Gishu", latestDate: date, commodities: { maize_fao: { medianCloseKes: price } } },
];

/** A page with quotes from two dealers and a partner that answers with `answer`. */
async function quoted(answer = () => new Response(JSON.stringify(data())), storage = new MemoryStorage()) {
  const page = new FarmerPage({
    dealers: DEALERS,
    storage,
    clock: () => NOW,
    fetch: async (url) =>
      url === ORACLE.data ? answer() : new Response(JSON.stringify(priceBook(DEALERS.find((item) => item.price_book === url).dealer_id))),
  });
  page.setNeed(NEED);
  page.saveBudget("18000");
  const quotes = [];
  for (const dealer of DEALERS) {
    page.noteConsent(new URL(dealer.origin).host, "allow");
    quotes.push({ dealer_id: dealer.dealer_id, quote_ref: (await computeQuote(priceBook(dealer.dealer_id), NEED, TODAY)).quote_ref });
  }
  await page.recordQuotes({ quotes });
  return page;
}
const allow = (page) => page.noteConsent(new URL(ORACLE.origin).host, "allow");
const args = { county: "Uasin Gishu", ksh_per_kg: 52.76 };

test("M-02 a total becomes 90 kg bags, rounded up to a tenth", () => {
  assert.equal(bagsOfMaize(16600, 52.76), 3.5);
  assert.equal(bagsOfMaize(9000, 100), 1);
  assert.equal(bagsOfMaize(9001, 100), 1.1);
});

test("M-03 only a sane, recent price for a listed county is read from the partner's file", () => {
  assert.deepEqual(readMaizePrice(data(), "Uasin Gishu", TODAY), { county: "Uasin Gishu", ksh_per_kg: 52.76, date: "2026-10-01" });
  for (const bad of [
    null,
    {},
    [],
    [null],
    data("52"),
    data(0),
    data(1e9),
    data(NaN),
    data(50, "soon"),
    data(50, "2026-01-01"),
    data(50, "2027-02-01"),
  ]) {
    assert.equal(readMaizePrice(bad, "Uasin Gishu", TODAY), null);
  }
  assert.equal(readMaizePrice(data(), "Atlantis", TODAY), null);
  assert.equal(new Set(MAIZE_COUNTIES).size, 27);
});

test("M-03 the page keeps the published price and prices only complete, current quotes", async () => {
  const page = await quoted();
  allow(page);
  const result = await page.recordMaizePrice({ county: "Uasin Gishu", ksh_per_kg: 53 });
  assert.ok(result.ok);
  assert.equal(result.maize.ksh_per_kg, 52.76);
  assert.deepEqual(result.maize.quotes, [
    { dealer_id: "eldoret-farm", dealer_name: "Eldoret Farm Inputs", bags_90kg: 3.5 },
    { dealer_id: "kitale-agro", dealer_name: "Kitale Agro Supplies", bags_90kg: 3.7 },
  ]);
  assert.deepEqual(page.modelView().maize, result.maize);
  page.setNeed({ ...NEED, items: [NEED.items[0]] });
  assert.deepEqual(page.modelView().maize.quotes, []);
});

test("M-04 a figure the partner did not publish is refused with the published one", async () => {
  const page = await quoted();
  allow(page);
  const refused = await page.recordMaizePrice({ county: "Uasin Gishu", ksh_per_kg: 5.2 });
  assert.equal(refused.code, "PRICE_MISMATCH");
  assert.match(refused.reason, /52\.76/);
  assert.equal(page.modelView().maize, null);
});

test("M-05 the partner is never read before the farmer allows it, and a decline is respected", async () => {
  let reads = 0;
  const page = await quoted(() => {
    reads += 1;
    return new Response(JSON.stringify(data()));
  });
  assert.equal((await page.recordMaizePrice(args)).code, "CONSENT_MISSING");
  page.noteConsent(new URL(ORACLE.origin).host, "decline");
  assert.equal((await page.recordMaizePrice(args)).code, "CONSENT_DECLINED");
  assert.equal(reads, 0);
});

test("M-06 a partner that is down or answers nonsense leaves the quotes as they were", async () => {
  for (const answer of [
    () => new Response("no", { status: 503 }),
    () => new Response("<html>"),
    () => new Response("[]"),
    () => {
      throw new TypeError("offline");
    },
  ]) {
    const page = await quoted(answer);
    allow(page);
    const before = JSON.stringify(page.modelView().quotes);
    assert.equal((await page.recordMaizePrice(args)).code, "PEER_UNAVAILABLE");
    assert.equal(JSON.stringify(page.modelView().quotes), before);
    assert.equal(page.modelView().maize, null);
  }
});

test("M-07 the price stays for the tab, and Clear everything forgets it", async () => {
  const storage = new MemoryStorage();
  const page = await quoted(undefined, storage);
  allow(page);
  await page.recordMaizePrice(args);
  const reloaded = new FarmerPage({ dealers: DEALERS, storage, clock: () => NOW, fetch: async () => new Response("") });
  assert.equal(reloaded.modelView().maize.quotes[0].bags_90kg, 3.5);
  reloaded.clearSession();
  assert.equal(storage.length, 0);
  assert.equal(reloaded.modelView().maize, null);
});

test("M-02 a total that is an exact number of bags is not rounded up", () => {
  assert.equal(bagsOfMaize(2259, 5.02), 5);
  assert.equal(bagsOfMaize(2260, 5.02), 5.1);
});
