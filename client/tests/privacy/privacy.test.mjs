// The budget never leaves the page: not to the model, not to a dealer, not into a
// result, a receipt or a stored record a dealer could read.

import assert from "node:assert/strict";
import test from "node:test";
import fc from "fast-check";
import { DEALERS } from "../../farmer/js/dealers.js";
import { FarmerPage } from "../../farmer/js/farmer-page.js";
import { encodeMessage } from "../../shared/group.js";
import { formatKsh } from "../../shared/money.js";
import { computeQuote, reservationId } from "../../shared/quote.js";
import { MemoryStorage, NEED, NOW, TODAY, priceBook } from "../fixtures/data.mjs";

/**
 * Every way a budget could be written.
 *
 * @param {number} budget The budget.
 * @returns {string[]} Its spellings.
 */
function spellings(budget) {
  return [String(budget), formatKsh(budget), budget.toLocaleString("en-KE"), budget.toLocaleString("en-KE").replace(/,/g, " ")];
}

test("for any budget, nothing the model or a dealer receives contains it", async () => {
  const refs = {};
  for (const dealer of DEALERS) {
    refs[dealer.dealer_id] = (await computeQuote(priceBook(dealer.dealer_id), NEED, TODAY)).quote_ref;
  }
  const totals = new Set([16600, 17500, 7400]);
  await fc.assert(
    fc.asyncProperty(
      fc.integer({ min: 10_000, max: 10_000_000 }).filter((budget) => !totals.has(budget)),
      async (budget) => {
        /** @type {string[]} */
        const dealerRequests = [];
        const page = new FarmerPage({
          dealers: DEALERS,
          storage: new MemoryStorage(),
          clock: () => NOW,
          fetch: async (url) => {
            dealerRequests.push(url);
            const dealer = DEALERS.find((item) => item.price_book === url);
            return new Response(JSON.stringify(priceBook(dealer.dealer_id)));
          },
        });
        page.saveBudget(String(budget));
        const seen = [page.setNeed(NEED)];
        for (const dealer of DEALERS) {
          page.noteConsent(new URL(dealer.origin).host, "allow");
        }
        seen.push(
          await page.recordQuotes({
            quotes: DEALERS.map((dealer) => ({ dealer_id: dealer.dealer_id, quote_ref: refs[dealer.dealer_id] })),
          }),
        );
        seen.push(page.modelView());
        const best = page.modelView().best_quote_ref;
        if (best) {
          const dealerId = page.modelView().quotes.find((quote) => quote.quote_ref === best).dealer_id;
          const approved = await page.approveReservation({ dealer_id: dealerId, quote_ref: best });
          seen.push(approved, page.reservationDetails({ dealer_id: dealerId, quote_ref: best }));
          seen.push(
            await page.recordReceipt({
              dealer_id: dealerId,
              reservation_id: await reservationId(dealerId, approved.approved.idempotency_key),
            }),
          );
        }
        const text = JSON.stringify(seen) + dealerRequests.join(" ");
        for (const spelling of spellings(budget)) {
          assert.ok(!text.includes(spelling), `budget ${spelling} leaked`);
        }
      },
    ),
    { numRuns: 60, seed: 20261216 },
  );
});

test("the budget lives only under the page's own sessionStorage key", () => {
  const storage = new MemoryStorage();
  const page = new FarmerPage({ dealers: DEALERS, storage, clock: () => NOW, fetch: async () => new Response("{}") });
  page.saveBudget("23456");
  page.setNeed(NEED);
  const holding = [...storage.map.entries()].filter(([, value]) => value.includes("23456")).map(([key]) => key);
  assert.deepEqual(holding, ["shambalink.v1.mandate"]);
});

test("G-06 in a group, no budget, key or neighbour's name reaches the model, a dealer or a link it does not belong in", async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.integer({ min: 200_001, max: 9_999_999 }),
      fc.integer({ min: 100_001, max: 200_000 }),
      async (hostBudget, guestBudget) => {
        const urls = [];
        const make = (/** @type {number} */ budget) => {
          const page = new FarmerPage({
            dealers: DEALERS,
            storage: new MemoryStorage(),
            clock: () => NOW,
            fetch: async (url) => {
              urls.push(url);
              return new Response(JSON.stringify(priceBook(DEALERS.find((item) => item.price_book === url).dealer_id)));
            },
          });
          page.setNeed(NEED);
          page.saveBudget(String(budget));
          return page;
        };
        const host = make(hostBudget);
        const guest = make(guestBudget);
        host.group.start("Eugene");
        const invite = host.group.invite();
        await guest.group.join(invite);
        const order = guest.group.order("Achieng").message;
        await host.group.accept(encodeMessage(order));
        const quotes = [];
        for (const dealer of DEALERS) {
          host.noteConsent(new URL(dealer.origin).host, "allow");
          quotes.push({
            dealer_id: dealer.dealer_id,
            quote_ref: (await computeQuote(priceBook(dealer.dealer_id), host.need, TODAY)).quote_ref,
          });
        }
        const recorded = await host.recordQuotes({ quotes });
        const plan = host.group.plan();
        await guest.group.check(plan);
        const answer = (await guest.group.answer(true)).message;
        await host.group.accept(encodeMessage(answer));
        const approved = await host.approveReservation({ dealer_id: plan.dealer_id, quote_ref: plan.quote_ref });
        assert.ok(approved.ok);
        const model = JSON.stringify([recorded, approved, host.modelView(), guest.modelView()]) + urls.join(" ");
        const links = JSON.stringify([invite, order, plan, answer]);
        for (const spelling of [...spellings(hostBudget), ...spellings(guestBudget)]) {
          assert.ok(!model.includes(spelling) && !links.includes(spelling), `budget ${spelling} leaked`);
        }
        assert.doesNotMatch(model, /Achieng|Eugene/);
        assert.ok(!model.includes(order.key));
        assert.ok(!`${model}${links}`.includes(guest.group.member.private_key.d), "private key leaked");
        assert.ok(!JSON.stringify(plan).includes(order.key) && !JSON.stringify(plan).includes("Achieng"));
      },
    ),
    { numRuns: 40 },
  );
});
