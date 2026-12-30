import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { SKUS } from "../../shared/catalogue.js";
import {
  MAX_LINK,
  cleanName,
  decodeMessage,
  encodeMessage,
  memberId,
  newMemberKeys,
  orderTag,
  poolItems,
  shareOf,
  signAnswer,
  verifyAnswer,
} from "../../shared/group.js";
import { computeQuote } from "../../shared/quote.js";
import { NEED, TODAY, priceBook } from "../fixtures/data.mjs";

const GROUP = "0123456789abcdef";
const KEYS = await newMemberKeys();
const KEY = KEYS.key;
const INVITE = { v: 1, kind: "invite", group: GROUP, from: "Eugene", delivery_by: "2026-12-23" };
const ORDER = { v: 1, kind: "order", group: GROUP, key: KEY, name: "Achieng", items: NEED.items };
const PLAN = {
  v: 1,
  kind: "plan",
  group: GROUP,
  dealer_id: "eldoret-farm",
  quote_ref: "q-0123456789ab",
  revision: 3,
  delivery_by: "2026-12-23",
  items: NEED.items,
  households: 2,
  tags: ["0123456789abcdef"],
};
const ANSWER = {
  v: 1,
  kind: "answer",
  group: GROUP,
  member: GROUP,
  quote_ref: "q-0123456789ab",
  revision: 3,
  households: 2,
  yes: true,
  signature: "A".repeat(86),
};

test("every message survives a round trip, as a code and as a whole link", () => {
  for (const message of [INVITE, ORDER, PLAN, ANSWER]) {
    const code = encodeMessage(message);
    assert.match(code, /^[A-Za-z0-9_-]+$/);
    assert.deepEqual(decodeMessage(code), { ok: true, message });
    assert.deepEqual(decodeMessage(` Hi! https://shambalink.example/#group=${code} \n`), { ok: true, message });
  }
});

test("names keep letters of any language and lose everything else", () => {
  assert.equal(cleanName("  Wanjikũ   Kamau "), "Wanjikũ Kamau");
  assert.equal(cleanName("<img src=x onerror=alert(1)>"), "img srcx onerroralert1");
  assert.equal(cleanName("a".repeat(80)).length, 24);
  assert.equal(cleanName(42), "");
});

test("broken, changed and hostile messages are refused", () => {
  const bad = [
    "",
    "hello",
    "#group=%%%",
    encodeMessage(INVITE).slice(0, -9),
    "A".repeat(MAX_LINK + 1),
    encodeMessage(/** @type {any} */ ([1])),
    encodeMessage(/** @type {any} */ ({ ...INVITE, v: 2 })),
    encodeMessage(/** @type {any} */ ({ ...INVITE, kind: "pay" })),
    encodeMessage(/** @type {any} */ ({ ...INVITE, kind: "constructor" })),
    encodeMessage(/** @type {any} */ ({ ...INVITE, budget: 18000 })),
    encodeMessage(/** @type {any} */ ({ ...INVITE, group: "../../x" })),
    encodeMessage(/** @type {any} */ ({ ...INVITE, delivery_by: "2026-02-31" })),
    encodeMessage(/** @type {any} */ ({ ...INVITE, from: "<b>" })),
    encodeMessage(/** @type {any} */ ({ ...ORDER, items: [] })),
    encodeMessage(/** @type {any} */ ({ ...ORDER, items: [{ sku: "gold", quantity: 1 }] })),
    encodeMessage(/** @type {any} */ ({ ...ORDER, items: [{ sku: SKUS[0], quantity: -1 }] })),
    encodeMessage(/** @type {any} */ ({ ...ORDER, items: [{ sku: SKUS[0], quantity: 1, price: 1 }] })),
    encodeMessage(/** @type {any} */ ({ ...ORDER, items: [NEED.items[0], NEED.items[0]] })),
    encodeMessage(/** @type {any} */ ({ ...PLAN, households: 1 })),
    encodeMessage(/** @type {any} */ ({ ...PLAN, households: 9 })),
    encodeMessage(/** @type {any} */ ({ ...PLAN, tags: [] })),
    encodeMessage(/** @type {any} */ ({ ...PLAN, tags: ["x"] })),
    encodeMessage(/** @type {any} */ ({ ...ORDER, key: "x" })),
    encodeMessage(/** @type {any} */ ({ ...ANSWER, signature: "" })),
    encodeMessage(/** @type {any} */ ({ ...ANSWER, households: 9 })),
    encodeMessage(/** @type {any} */ ({ ...ANSWER, yes: "yes" })),
    encodeMessage(/** @type {any} */ ({ ...ANSWER, reason: "too dear" })),
  ];
  for (const text of bad) {
    const read = decodeMessage(text);
    assert.equal(read.ok, false, text.slice(0, 60));
    assert.ok(read.reason);
  }
  assert.equal(decodeMessage(null).ok, false);
});

test("orders add up by product, in catalogue order", () => {
  assert.deepEqual(
    poolItems([
      [{ sku: "fert-can-50kg", quantity: 2 }],
      [
        { sku: "fert-can-50kg", quantity: 1 },
        { sku: "maize-seed-h614-10kg", quantity: 1 },
      ],
    ]),
    [
      { sku: "maize-seed-h614-10kg", quantity: 1 },
      { sku: "fert-can-50kg", quantity: 3 },
    ],
  );
});

test("a share is the household's own goods and its part of one delivery fee", async () => {
  const quote = await computeQuote(priceBook("eldoret-farm"), { ...NEED, items: [{ sku: "fert-can-50kg", quantity: 7 }] }, TODAY);
  const own = [{ sku: "fert-can-50kg", quantity: 2 }];
  assert.deepEqual(shareOf(quote, own, 7, false), {
    goods_ksh: 9800,
    delivery_ksh: 128,
    total_ksh: 9928,
    alone_ksh: 10_700,
    saved_ksh: 772,
  });
  // 900 = 6 x 128 + 132, and the organiser pays the remainder.
  assert.equal(shareOf(quote, own, 7, true).delivery_ksh, 132);
});

test("an id and an order tag come from the public key, and a changed order changes the tag", async () => {
  assert.match(await memberId(KEY), /^[0-9a-f]{16}$/);
  assert.notEqual(await memberId(KEY), await memberId((await newMemberKeys()).key));
  const tag = await orderTag(KEY, NEED.items);
  assert.match(tag, /^[0-9a-f]{16}$/);
  assert.equal(await orderTag(KEY, [...NEED.items].reverse()), tag);
  assert.notEqual(await orderTag(KEY, [{ sku: "fert-can-50kg", quantity: 1 }]), tag);
});

test("a signature holds for one answer from one key, and a bad key proves nothing", async () => {
  const { signature: _none, ...unsigned } = ANSWER;
  const signed = await signAnswer(unsigned, KEYS.private_key);
  assert.deepEqual(decodeMessage(encodeMessage(signed)), { ok: true, message: signed });
  assert.equal(await verifyAnswer(signed, KEY), true);
  const other = { group: "f".repeat(16), member: "f".repeat(16), quote_ref: "q-ffffffffffff", revision: 4, households: 3, yes: false };
  for (const [name, value] of Object.entries(other)) {
    assert.equal(await verifyAnswer({ ...signed, [name]: value }, KEY), false, name);
  }
  assert.equal(await verifyAnswer(signed, (await newMemberKeys()).key), false);
  assert.equal(await verifyAnswer(signed, `B${"A".repeat(86)}`), false);
});

test("the worked example on the first screen matches the sample dealer's price list", async () => {
  const read = (/** @type {string} */ path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const book = JSON.parse(read("../../dealers/eldoret-farm/price-book.json"));
  const orders = [
    [
      { sku: "maize-seed-h614-10kg", quantity: 2 },
      { sku: "fert-can-50kg", quantity: 2 },
    ],
    [
      { sku: "maize-seed-h614-10kg", quantity: 1 },
      { sku: "fert-can-50kg", quantity: 1 },
    ],
    [{ sku: "fert-dap-50kg", quantity: 1 }],
  ];
  const quote = await computeQuote(book, { ...NEED, items: poolItems(orders) }, TODAY);
  const sums = orders.flatMap((items, index) => {
    const share = shareOf(quote, items, orders.length, index === 0);
    return [share.alone_ksh, share.total_ksh];
  });
  const table = /<table class="example">[\s\S]*?<\/table>/.exec(read("../../farmer/index.html"))?.[0] || "";
  const shown = [...table.matchAll(/<td>([\d,]+)<\/td>/g)].map((cell) => Number(cell[1]?.replace(",", "")));
  assert.deepEqual(shown, sums);
  assert.equal(quote.delivery_ksh, 900);
  assert.equal(quote.delivery_ksh * 2, 1800);
});

test("no visible button reads like a start button to the official check, which presses one before the chat has loaded", () => {
  const read = (/** @type {string} */ path) => readFileSync(new URL(path, import.meta.url), "utf8");
  // The words are START_WORDS and LAUNCHER_WORDS in upstream conformance/driver_scripts.mjs.
  const words = /\b(run|start|ask|generate|analy[sz]e|audit|plan|try|check|go|begin|search|chat|assistant|help|talk|support)\b/i;
  const always = [...read("../../farmer/index.html").matchAll(/<(button|a)\b[^>]*data-i18n="(\w+)"[^>]*>([^<]*)</g)].filter(
    ([, , key]) => !["groupPlanOpen", "groupSayNo"].includes(key),
  ); // Hidden until a neighbour opens a link.
  assert.ok(always.length > 12);
  assert.deepEqual(
    always.filter(([, , , text]) => words.test(text)).map(([, , , text]) => text),
    [],
  );
});
