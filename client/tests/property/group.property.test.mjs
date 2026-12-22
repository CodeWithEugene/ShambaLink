import assert from "node:assert/strict";
import test from "node:test";
import fc from "fast-check";
import { SKUS } from "../../shared/catalogue.js";
import { MAX_HOUSEHOLDS, MAX_LINK, decodeMessage, encodeMessage, poolItems, shareOf } from "../../shared/group.js";
import { computeQuote } from "../../shared/quote.js";
import { TODAY } from "../fixtures/data.mjs";

const RUNS = { numRuns: 300 };
const itemsArb = fc.uniqueArray(fc.record({ sku: fc.constantFrom(...SKUS), quantity: fc.integer({ min: 1, max: 60 }) }), {
  minLength: 1,
  maxLength: SKUS.length,
  selector: (item) => item.sku,
});
const householdsArb = fc.array(itemsArb, { minLength: 2, maxLength: MAX_HOUSEHOLDS });

test("shares always add up to the quote, and nobody pays more than alone", async () => {
  await fc.assert(
    fc.asyncProperty(
      householdsArb,
      fc.integer({ min: 0, max: 5000 }),
      fc.array(fc.integer({ min: 1, max: 9000 }), { minLength: SKUS.length, maxLength: SKUS.length }),
      async (orders, fee, prices) => {
        const book = {
          protocol: "shambalink-quote/v1",
          dealer_id: "d",
          dealer_name: "D",
          town: "T",
          phone: "1",
          version: "1",
          updated_at: "x",
          synthetic: true,
          delivery: { fee_ksh: fee, days_min: 1, days_max: 2, areas: [] },
          items: SKUS.map((sku, i) => ({ sku, unit_price_ksh: prices[i], stock: 100_000 })),
        };
        const quote = await computeQuote(book, { items: poolItems(orders), delivery_by: TODAY }, TODAY);
        const shares = orders.map((items, i) => shareOf(quote, items, orders.length, i === 0));
        assert.equal(
          shares.reduce((sum, share) => sum + share.total_ksh, 0),
          quote.total_ksh,
        );
        for (const share of shares) {
          assert.ok(share.saved_ksh >= 0);
          assert.ok(fee < orders.length || share.saved_ksh > 0);
          assert.equal(share.alone_ksh - share.total_ksh, share.saved_ksh);
        }
      },
    ),
    RUNS,
  );
});

test("pooling does not depend on the order households joined", () => {
  fc.assert(
    fc.property(householdsArb, (orders) => {
      assert.deepEqual(poolItems(orders), poolItems([...orders].reverse()));
    }),
    RUNS,
  );
});

test("the largest plan still fits in one link", () => {
  const code = encodeMessage({
    v: 1,
    kind: "plan",
    group: "f".repeat(16),
    dealer_id: "d".repeat(40),
    quote_ref: "q-ffffffffffff",
    revision: 999_999,
    delivery_by: "2026-12-31",
    items: SKUS.map((sku) => ({ sku, quantity: 500 })),
    households: MAX_HOUSEHOLDS,
    tags: Array.from({ length: MAX_HOUSEHOLDS - 1 }, () => "f".repeat(16)),
  });
  assert.ok(code.length < MAX_LINK, String(code.length));
});

test("no text makes the reader throw", () => {
  fc.assert(
    fc.property(fc.oneof(fc.string(), fc.json(), fc.base64String()), (text) => {
      const read = decodeMessage(text);
      assert.equal(typeof read.ok, "boolean");
      const wrapped = decodeMessage(encodeMessage(/** @type {any} */ (text)));
      assert.equal(wrapped.ok, false);
    }),
    RUNS,
  );
});
