import assert from "node:assert/strict";
import test from "node:test";
import { DealerStore } from "../../dealerkit/template/js/dealer-store.js";
import { computeQuote, reservationId } from "../../shared/quote.js";
import { MemoryStorage, NEED, NOW, TODAY, priceBook } from "../fixtures/data.mjs";

const KEY = "k-0123456789abcdef";
const BUYER = { name: "  Wanjiru Kamau ", phone: "0712 345 678", town: "Kitale" };

async function makeStore(id = "eldoret-farm", storage = new MemoryStorage()) {
  const store = new DealerStore(priceBook(id), storage, () => NOW);
  const quote = await computeQuote(priceBook(id), NEED, TODAY);
  return {
    store,
    storage,
    request: { quote_ref: quote.quote_ref, items: NEED.items, delivery_by: NEED.delivery_by, idempotency_key: KEY },
    quote,
  };
}

test("quote validates the request and prices it like the shared rule", async () => {
  const { store, quote } = await makeStore();
  assert.deepEqual(await store.quote(NEED), quote);
  const refused = await store.quote({ items: [{ sku: "gold", quantity: 1 }], delivery_by: "2026-12-23" });
  assert.equal(refused.ok, false);
  assert.equal(refused.code, "REQUEST_INVALID");
});

test("the price list shows readable prices, stock after reservations and today", async () => {
  const { store, request } = await makeStore();
  const before = store.priceBook();
  assert.equal(before.today, TODAY);
  assert.equal(before.items.find((item) => item.sku === "fert-can-50kg").stock, 90);
  assert.equal(before.items[0].price, "KSh 2,950");
  await store.reserve(request, BUYER);
  assert.equal(store.priceBook().items.find((item) => item.sku === "fert-can-50kg").stock, 88);
});

test("a reservation stores the buyer for the dealer, returns only public facts, and repeats safely", async () => {
  const { store, storage, request } = await makeStore();
  const receipt = await store.reserve(request, BUYER);
  assert.ok(receipt.ok);
  assert.equal(receipt.reservation_id, await reservationId("eldoret-farm", KEY));
  assert.equal(receipt.total_ksh, 16600);
  assert.equal(receipt.repeat, false);
  assert.doesNotMatch(JSON.stringify(receipt), /Wanjiru|712|Kitale/);
  const stored = store.reservations();
  assert.equal(stored.length, 1);
  assert.deepEqual(stored[0].buyer, { name: "Wanjiru Kamau", phone: "+254712345678", town: "Kitale" });
  const again = await store.reserve(request, { name: "x", phone: "bad", town: "y" });
  assert.equal(again.reservation_id, receipt.reservation_id);
  assert.equal(again.repeat, true);
  assert.equal(store.reservations().length, 1);
  const reopened = new DealerStore(priceBook("eldoret-farm"), storage, () => NOW);
  assert.equal((await reopened.checkReservation(request)).existing.reservation_id, receipt.reservation_id);
});

test("checkReservation refuses a stale quote, a bad key, missing stock and a missed date", async () => {
  const { store, request } = await makeStore();
  assert.equal((await store.checkReservation({ ...request, quote_ref: "q-000000000000" })).code, "QUOTE_STALE");
  assert.equal((await store.checkReservation({ ...request, idempotency_key: "nope" })).code, "REQUEST_INVALID");
  assert.equal((await store.checkReservation({ ...request, items: [{ sku: "gold", quantity: 1 }] })).code, "REQUEST_INVALID");

  const molo = await makeStore("molo-seed");
  assert.equal((await molo.store.checkReservation(molo.request)).code, "OUT_OF_STOCK");

  const late = await makeStore("kitale-agro");
  const lateQuote = await computeQuote(priceBook("kitale-agro"), { ...NEED, delivery_by: "2026-12-17" }, TODAY);
  const lateResult = await late.store.checkReservation({ ...late.request, delivery_by: "2026-12-17", quote_ref: lateQuote.quote_ref });
  assert.equal(lateResult.code, "TOO_LATE");
});

test("stock reserved in this browser is counted before a second reservation", async () => {
  const book = priceBook("molo-seed");
  book.items.find((item) => item.sku === "fert-can-50kg").stock = 3;
  const storage = new MemoryStorage();
  const store = new DealerStore(book, storage, () => NOW);
  const quote = await computeQuote(book, NEED, TODAY);
  const request = { quote_ref: quote.quote_ref, items: NEED.items, delivery_by: NEED.delivery_by, idempotency_key: KEY };
  assert.ok((await store.reserve(request, BUYER)).ok);
  const second = await store.checkReservation({ ...request, idempotency_key: "k-fedcba9876543210" });
  assert.equal(second.code, "OUT_OF_STOCK");
  assert.match(second.reason, /Only 1 of CAN/);
});

test("buyer details are checked as the form checks them", async () => {
  const { store, request } = await makeStore();
  assert.deepEqual(store.detailErrors(BUYER), {});
  const errors = store.detailErrors({ name: "x", phone: "12345", town: "" });
  assert.deepEqual(Object.keys(errors).sort(), ["name", "phone", "town"]);
  const refused = await store.reserve(request, { name: "x", phone: "0712345678", town: "Kitale" });
  assert.equal(refused.code, "DETAILS_INVALID");
  assert.equal(store.reservations().length, 0);
  for (const phone of ["+254712345678", "254712345678", "0112345678", "0712-345-678", "(0712) 345678"]) {
    assert.ok(DealerStore.normalPhone(phone), phone);
  }
  for (const phone of ["0812345678", "071234567", "+1 212 555 0100", "07123456789", "phone"]) {
    assert.equal(DealerStore.normalPhone(phone), null, phone);
  }
});

test("a store with no storage or broken storage still quotes", async () => {
  const store = new DealerStore(priceBook("kitale-agro"), null, () => NOW);
  assert.deepEqual(store.reservations(), []);
  assert.equal(store.reservedQuantity("fert-can-50kg"), 0);
  const storage = new MemoryStorage();
  storage.setItem("dealerkit.v1.kitale-agro.reservations", "{broken");
  assert.deepEqual(new DealerStore(priceBook("kitale-agro"), storage, () => NOW).reservations(), []);
  storage.setItem("dealerkit.v1.kitale-agro.reservations", JSON.stringify({ not: "a list" }));
  assert.deepEqual(new DealerStore(priceBook("kitale-agro"), storage, () => NOW).reservations(), []);
});

test("load fetches and checks the published price list", async () => {
  const realFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response(JSON.stringify(priceBook("kitale-agro")));
    const store = await DealerStore.load("https://kitale.example/price-book.json", null);
    assert.equal(store.book.dealer_id, "kitale-agro");
    globalThis.fetch = async () => new Response("nope", { status: 404 });
    await assert.rejects(DealerStore.load("https://kitale.example/price-book.json", null), /404/);
    globalThis.fetch = async () => new Response(JSON.stringify({ protocol: "x" }));
    await assert.rejects(DealerStore.load("https://kitale.example/price-book.json", null), /protocol/);
  } finally {
    globalThis.fetch = realFetch;
  }
});
