import assert from "node:assert/strict";
import test from "node:test";
import { award, modelSafeAward } from "../../shared/comparer.js";
import { computeQuote, quoteRef, quoteRequestText, reservationId, validatePriceBook, validateQuoteRequest } from "../../shared/quote.js";
import { NEED, TODAY, priceBook } from "../fixtures/data.mjs";

test("every seeded price book is valid", () => {
  for (const id of ["kitale-agro", "eldoret-farm", "molo-seed"]) {
    const checked = validatePriceBook(priceBook(id));
    assert.ok(checked.ok, id);
  }
});

test("validatePriceBook refuses wrong protocol, unknown or repeated items, bad prices and delivery", () => {
  const base = priceBook("eldoret-farm");
  const broken = [
    null,
    { ...base, protocol: "other/v1" },
    { ...base, dealer_name: "" },
    { ...base, phone: "x".repeat(121) },
    { ...base, delivery: { ...base.delivery, days_max: 0, days_min: 2 } },
    { ...base, delivery: { ...base.delivery, fee_ksh: -1 } },
    { ...base, delivery: { ...base.delivery, areas: "Eldoret" } },
    { ...base, items: [] },
    { ...base, items: [{ sku: "gold-bars", unit_price_ksh: 1, stock: 1 }] },
    { ...base, items: [base.items[0], base.items[0]] },
    { ...base, items: [{ ...base.items[0], unit_price_ksh: 0 }] },
    { ...base, items: [{ ...base.items[0], unit_price_ksh: 10.5 }] },
    { ...base, items: [{ ...base.items[0], stock: -1 }] },
  ];
  for (const book of broken) {
    assert.equal(validatePriceBook(book).ok, false, JSON.stringify(book)?.slice(0, 80));
  }
});

test("validateQuoteRequest accepts a good need and names the field of each problem", () => {
  assert.deepEqual(validateQuoteRequest(NEED, TODAY), { ok: true, request: NEED });
  const cases = [
    [null, "items"],
    [{ items: [], delivery_by: "2026-12-20" }, "items"],
    [{ items: Array.from({ length: 9 }, (_, i) => ({ sku: `x${i}`, quantity: 1 })), delivery_by: "2026-12-20" }, "items"],
    [{ items: [{ sku: "gold", quantity: 1 }], delivery_by: "2026-12-20" }, "items"],
    [
      {
        items: [
          { sku: "fert-can-50kg", quantity: 1 },
          { sku: "fert-can-50kg", quantity: 2 },
        ],
        delivery_by: "2026-12-20",
      },
      "items",
    ],
    [{ items: [{ sku: "fert-can-50kg", quantity: 0 }], delivery_by: "2026-12-20" }, "items"],
    [{ items: [{ sku: "fert-can-50kg", quantity: 1.5 }], delivery_by: "2026-12-20" }, "items"],
    [{ items: [{ sku: "fert-can-50kg", quantity: 501 }], delivery_by: "2026-12-20" }, "items"],
    [{ items: [{ sku: "fert-can-50kg", quantity: 1 }], delivery_by: "next week" }, "delivery_by"],
    [{ items: [{ sku: "fert-can-50kg", quantity: 1 }], delivery_by: "2026-12-15" }, "delivery_by"],
    [{ items: [{ sku: "fert-can-50kg", quantity: 1 }], delivery_by: "2027-02-15" }, "delivery_by"],
  ];
  for (const [request, field] of cases) {
    const result = validateQuoteRequest(request, TODAY);
    assert.equal(result.ok, false, JSON.stringify(request)?.slice(0, 90));
    assert.equal(result.field, field);
  }
  assert.ok(validateQuoteRequest({ items: [{ sku: "fert-can-50kg", quantity: 500 }], delivery_by: TODAY }, TODAY).ok);
  assert.ok(validateQuoteRequest({ items: [{ sku: "fert-can-50kg", quantity: 1 }], delivery_by: "2027-02-14" }, TODAY).ok);
});

test("computeQuote prices the demonstration need exactly as worked out by hand", async () => {
  const eldoret = await computeQuote(priceBook("eldoret-farm"), NEED, TODAY);
  assert.equal(eldoret.total_ksh, 2 * 2950 + 2 * 4900 + 900);
  assert.equal(eldoret.total_ksh, 16600);
  assert.ok(eldoret.complete);
  assert.equal(eldoret.latest_delivery, "2026-12-18");
  assert.ok(eldoret.meets_deadline);
  assert.equal(eldoret.delivery_window, "1 to 2 days");
  assert.match(eldoret.quote_ref, /^q-[0-9a-f]{12}$/);

  const kitale = await computeQuote(priceBook("kitale-agro"), NEED, TODAY);
  assert.equal(kitale.total_ksh, 2 * 2800 + 2 * 5200 + 1500);

  const molo = await computeQuote(priceBook("molo-seed"), NEED, TODAY);
  assert.equal(molo.complete, false);
  assert.deepEqual(
    molo.lines.map((line) => [line.sku, line.status, line.line_total_ksh]),
    [
      ["maize-seed-h614-10kg", "ok", 5400],
      ["fert-can-50kg", "short", 0],
    ],
  );
  assert.equal(molo.total_ksh, 5400 + 2000);
});

test("computeQuote marks items a dealer does not sell, and charges no delivery for nothing", async () => {
  const quote = await computeQuote(
    priceBook("molo-seed"),
    { items: [{ sku: "fert-dap-50kg", quantity: 1 }], delivery_by: "2026-12-30" },
    TODAY,
  );
  assert.equal(quote.lines[0].status, "not_sold");
  assert.equal(quote.lines[0].unit_price_ksh, null);
  assert.equal(quote.delivery_ksh, 0);
  assert.equal(quote.total_ksh, 0);
});

test("delivery deadline is met on the last day and missed the day before", async () => {
  const kitale = priceBook("kitale-agro");
  const onTime = await computeQuote(kitale, { ...NEED, delivery_by: "2026-12-19" }, TODAY);
  const late = await computeQuote(kitale, { ...NEED, delivery_by: "2026-12-18" }, TODAY);
  assert.ok(onTime.meets_deadline);
  assert.equal(late.meets_deadline, false);
});

test("quote references change with any price, quantity, version or date, and not with today", async () => {
  const book = priceBook("eldoret-farm");
  const base = await computeQuote(book, NEED, TODAY);
  const tomorrow = await computeQuote(book, NEED, "2026-12-17");
  assert.equal(base.quote_ref, tomorrow.quote_ref);
  const variants = [
    await computeQuote({ ...book, version: "2026-12-16.2" }, NEED, TODAY),
    await computeQuote(
      { ...book, items: book.items.map((item) => (item.sku === "fert-can-50kg" ? { ...item, unit_price_ksh: 4901 } : item)) },
      NEED,
      TODAY,
    ),
    await computeQuote(book, { ...NEED, items: [{ ...NEED.items[0], quantity: 3 }, NEED.items[1]] }, TODAY),
    await computeQuote(book, { ...NEED, delivery_by: "2026-12-24" }, TODAY),
    await computeQuote({ ...book, dealer_id: "other" }, NEED, TODAY),
  ];
  for (const variant of variants) {
    assert.notEqual(variant.quote_ref, base.quote_ref);
  }
  assert.equal(await quoteRef(base), base.quote_ref);
});

test("reservation ids are stable per key and dealer", async () => {
  const id = await reservationId("eldoret-farm", "k-0123456789abcdef");
  assert.match(id, /^R-[0-9A-F]{10}$/);
  assert.equal(await reservationId("eldoret-farm", "k-0123456789abcdef"), id);
  assert.notEqual(await reservationId("kitale-agro", "k-0123456789abcdef"), id);
  assert.notEqual(await reservationId("eldoret-farm", "k-0123456789abcdee"), id);
});

test("the dealer request carries codes, quantities and date only, under 140 characters", () => {
  const text = quoteRequestText(NEED);
  assert.equal(text, "Quote maize-seed-h614-10kg x2, fert-can-50kg x2, deliver by 2026-12-23.");
  assert.ok(text.length < 140);
});

test("award ranks fitting quotes by total, breaks ties by dealer id and explains the rest", async () => {
  const quotes = await Promise.all(["kitale-agro", "eldoret-farm", "molo-seed"].map((id) => computeQuote(priceBook(id), NEED, TODAY)));
  const recorded = quotes.map((quote) => ({ quote, stale: false }));
  const result = award(recorded, 18000);
  assert.deepEqual(
    result.ranked.map((item) => [item.dealer_id, item.standing]),
    [
      ["eldoret-farm", "best"],
      ["kitale-agro", "fits"],
      ["molo-seed", "incomplete"],
    ],
  );
  assert.equal(result.best_quote_ref, quotes[1].quote_ref);
  assert.equal(result.reason_code, null);

  const tight = award(recorded, 17000);
  assert.equal(tight.ranked.find((item) => item.dealer_id === "kitale-agro").standing, "over_budget");
  assert.equal(tight.ranked.find((item) => item.dealer_id === "kitale-agro").over_by_ksh, 500);

  const none = award(recorded, 5000);
  assert.equal(none.best_quote_ref, null);
  assert.equal(none.reason_code, "NO_FEASIBLE_QUOTE");

  assert.equal(award(recorded, null).reason_code, "NO_MANDATE");
  assert.equal(award([], 18000).reason_code, "NO_QUOTES");

  const tie = award(
    [
      { quote: { ...quotes[1], dealer_id: "zz" }, stale: false },
      { quote: { ...quotes[1], dealer_id: "aa" }, stale: false },
    ],
    18000,
  );
  assert.deepEqual(
    tie.ranked.map((item) => item.dealer_id),
    ["aa", "zz"],
  );

  const stale = award([{ quote: quotes[1], stale: true }], 18000);
  assert.equal(stale.ranked[0].standing, "stale");
  assert.equal(stale.best_quote_ref, null);
});

test("the model safe award holds no amount that depends on the budget", async () => {
  const quote = await computeQuote(priceBook("kitale-agro"), NEED, TODAY);
  const safe = modelSafeAward(award([{ quote, stale: false }], 17000));
  const text = JSON.stringify(safe);
  assert.doesNotMatch(text, /over_by|\b17000\b|17,000|:500[,}]/);
  assert.equal(safe.ranked[0].standing, "over_budget");
});
