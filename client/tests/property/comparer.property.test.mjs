import assert from "node:assert/strict";
import test from "node:test";
import fc from "fast-check";
import { SKUS } from "../../shared/catalogue.js";
import { award, modelSafeAward } from "../../shared/comparer.js";
import { MAX_KSH, formatKsh, parseKsh } from "../../shared/money.js";
import { computeQuote, validatePriceBook, validateQuoteRequest } from "../../shared/quote.js";
import { NEED, TODAY, priceBook } from "../fixtures/data.mjs";

const RUNS = { numRuns: 300 };

const priceBookArb = fc
  .record({
    dealer_id: fc.stringMatching(/^[a-z][a-z0-9-]{0,12}$/),
    fee: fc.integer({ min: 0, max: 5000 }),
    daysMin: fc.integer({ min: 0, max: 10 }),
    extra: fc.integer({ min: 0, max: 10 }),
    items: fc.uniqueArray(
      fc.record({
        sku: fc.constantFrom(...SKUS),
        unit_price_ksh: fc.integer({ min: 1, max: 50_000 }),
        stock: fc.integer({ min: 0, max: 300 }),
      }),
      { minLength: 1, maxLength: SKUS.length, selector: (item) => item.sku },
    ),
  })
  .map(({ dealer_id, fee, daysMin, extra, items }) => ({
    protocol: "shambalink-quote/v1",
    dealer_id,
    dealer_name: `Dealer ${dealer_id}`,
    town: "Town",
    phone: "+254 700 000 000",
    version: "v1",
    updated_at: "2026-12-16T00:00:00Z",
    synthetic: true,
    delivery: { fee_ksh: fee, days_min: daysMin, days_max: daysMin + extra, areas: ["Town"] },
    items,
  }));

const needArb = fc.record({
  items: fc.uniqueArray(fc.record({ sku: fc.constantFrom(...SKUS), quantity: fc.integer({ min: 1, max: 40 }) }), {
    minLength: 1,
    maxLength: 8,
    selector: (item) => item.sku,
  }),
  delivery_by: fc.integer({ min: 0, max: 30 }).map((days) => {
    const date = new Date(`${TODAY}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  }),
});

test("every generated price book and need is accepted, and the quote adds up", async () => {
  await fc.assert(
    fc.asyncProperty(priceBookArb, needArb, async (book, need) => {
      assert.ok(validatePriceBook(book).ok);
      assert.ok(validateQuoteRequest(need, TODAY).ok);
      const quote = await computeQuote(book, need, TODAY);
      const lines = quote.lines.reduce((sum, line) => sum + line.line_total_ksh, 0);
      assert.equal(quote.total_ksh, lines + quote.delivery_ksh);
      assert.equal(
        quote.complete,
        quote.lines.every((line) => line.available),
      );
      for (const line of quote.lines) {
        assert.equal(line.available, line.unit_price_ksh !== null && line.in_stock >= line.quantity);
        assert.equal(line.line_total_ksh, line.available ? /** @type {number} */ (line.unit_price_ksh) * line.quantity : 0);
      }
      assert.deepEqual(await computeQuote(book, need, TODAY), quote);
    }),
    RUNS,
  );
});

test("the award is deterministic, pure and independent of input order", async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.array(priceBookArb, { minLength: 1, maxLength: 5 }),
      needArb,
      fc.integer({ min: 1, max: 400_000 }),
      async (books, need, budget) => {
        const recorded = [];
        for (const [index, book] of books.entries()) {
          recorded.push({ quote: await computeQuote({ ...book, dealer_id: `${book.dealer_id}-${index}` }, need, TODAY), stale: false });
        }
        const copy = structuredClone(recorded);
        const forward = award(recorded, budget);
        const backward = award([...recorded].reverse(), budget);
        assert.deepEqual(forward, backward);
        assert.deepEqual(recorded, copy, "award must not change its input");
        const fits = forward.ranked.filter((item) => item.standing === "best" || item.standing === "fits");
        for (const item of fits) {
          assert.ok(item.total_ksh <= budget);
        }
        for (let i = 1; i < fits.length; i += 1) {
          const a = /** @type {any} */ (fits[i - 1]);
          const b = /** @type {any} */ (fits[i]);
          assert.ok(a.total_ksh < b.total_ksh || (a.total_ksh === b.total_ksh && a.dealer_id < b.dealer_id));
        }
        assert.equal(forward.best_quote_ref, fits[0] ? fits[0].quote_ref : null);
        assert.equal(forward.ranked.filter((item) => item.standing === "best").length, fits.length ? 1 : 0);
      },
    ),
    RUNS,
  );
});

test("raising the budget never removes a fitting quote, lowering it never adds one", async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.array(priceBookArb, { minLength: 1, maxLength: 4 }),
      needArb,
      fc.integer({ min: 1, max: 200_000 }),
      fc.integer({ min: 0, max: 200_000 }),
      async (books, need, low, rise) => {
        const recorded = [];
        for (const [index, book] of books.entries()) {
          recorded.push({ quote: await computeQuote({ ...book, dealer_id: `d${index}` }, need, TODAY), stale: false });
        }
        const fitting = (/** @type {number} */ budget) =>
          new Set(
            award(recorded, budget)
              .ranked.filter((item) => item.standing === "best" || item.standing === "fits")
              .map((item) => item.dealer_id),
          );
        const lower = fitting(low);
        const higher = fitting(low + rise);
        for (const id of lower) {
          assert.ok(higher.has(id));
        }
      },
    ),
    RUNS,
  );
});

test("nothing the model sees from the award depends on the budget except fit", async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.array(priceBookArb, { minLength: 1, maxLength: 4 }),
      needArb,
      fc.integer({ min: 1, max: 400_000 }),
      fc.integer({ min: 1, max: 400_000 }),
      async (books, need, a, b) => {
        const recorded = [];
        for (const [index, book] of books.entries()) {
          recorded.push({ quote: await computeQuote({ ...book, dealer_id: `d${index}` }, need, TODAY), stale: false });
        }
        const strip = (/** @type {number} */ budget) => {
          const safe = modelSafeAward(award(recorded, budget));
          return safe.ranked
            .map(({ dealer_id, total_ksh, quote_ref }) => ({ dealer_id, total_ksh, quote_ref }))
            .sort((x, y) => (x.dealer_id < y.dealer_id ? -1 : 1));
        };
        assert.deepEqual(strip(a), strip(b));
        assert.ok(!JSON.stringify(modelSafeAward(award(recorded, a))).includes("over_by"));
      },
    ),
    RUNS,
  );
});

test("parseKsh round trips every formatted amount and never accepts out of range", () => {
  fc.assert(
    fc.property(fc.integer({ min: 1, max: MAX_KSH }), (amount) => {
      assert.equal(parseKsh(formatKsh(amount)), amount);
      assert.equal(parseKsh(String(amount)), amount);
    }),
    RUNS,
  );
  fc.assert(
    fc.property(fc.string(), (text) => {
      const value = parseKsh(text);
      assert.ok(value === null || (Number.isInteger(value) && value >= 1 && value <= MAX_KSH));
    }),
    { numRuns: 2000 },
  );
});

test("validateQuoteRequest never throws on arbitrary input", () => {
  fc.assert(
    fc.property(fc.anything(), (value) => {
      const result = validateQuoteRequest(value, TODAY);
      assert.equal(typeof result.ok, "boolean");
    }),
    { numRuns: 2000 },
  );
  fc.assert(
    fc.property(fc.anything(), (value) => {
      assert.equal(typeof validatePriceBook(value).ok, "boolean");
    }),
    { numRuns: 2000 },
  );
});

test("a budget or a total that is not a finite number never fits", async () => {
  const quote = await computeQuote(priceBook("eldoret-farm"), NEED, TODAY);
  const recorded = [{ quote, stale: false }];
  assert.equal(award(recorded, quote.total_ksh).best_quote_ref, quote.quote_ref);
  for (const budget of [NaN, Infinity, -Infinity]) {
    assert.equal(award(recorded, budget).reason_code, "NO_FEASIBLE_QUOTE", String(budget));
  }
  for (const total of [NaN, Infinity, -Infinity]) {
    assert.equal(award(recorded, 1_000_000, () => total).best_quote_ref, null, String(total));
  }
});
