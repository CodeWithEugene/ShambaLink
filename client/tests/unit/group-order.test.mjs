import assert from "node:assert/strict";
import test from "node:test";
import { DEALERS } from "../../farmer/js/dealers.js";
import { FarmerPage } from "../../farmer/js/farmer-page.js";
import { decodeMessage, encodeMessage, memberId, newMemberKeys, signAnswer } from "../../shared/group.js";
import { computeQuote, reservationId } from "../../shared/quote.js";
import { MemoryStorage, NEED, NOW, TODAY, priceBook } from "../fixtures/data.mjs";

const SMALL = { items: NEED.items.map((item) => ({ ...item, quantity: 1 })), delivery_by: NEED.delivery_by };
const EXTRA = { items: [{ sku: "fert-dap-50kg", quantity: 1 }], delivery_by: NEED.delivery_by };

/** One person's phone: its own tab storage and its own page. */
function phone(options = {}) {
  const tab = options.tab || new MemoryStorage();
  const books = options.books || {};
  const page = new FarmerPage({
    dealers: DEALERS,
    storage: tab,
    clock: () => NOW,
    fetch: async (url) => {
      const dealer = DEALERS.find((item) => item.price_book === url);
      return new Response(JSON.stringify(books[dealer.dealer_id] || priceBook(dealer.dealer_id)));
    },
  });
  return { page, group: page.group, tab, books };
}

const link = (message) => `https://shambalink.example/#group=${encodeMessage(message)}`;
const read = (text) => decodeMessage(text).message;

/** The organiser's phone with a need, a budget and an open group. */
function organiser(budget = "18000") {
  const one = phone();
  one.page.saveBudget(budget);
  one.page.setNeed(NEED);
  assert.ok(one.group.start("Eugene").ok);
  return one;
}

/** A neighbour who opened the invite and sent an order. */
async function neighbour(host, name, need, budget, options) {
  const one = phone(options);
  assert.ok((await one.group.join(read(link(host.group.invite())))).ok);
  one.page.setNeed(need);
  if (budget) {
    one.page.saveBudget(budget);
  }
  const order = one.group.order(name);
  assert.ok(order.ok);
  const accepted = await host.group.accept(link(order.message));
  assert.ok(accepted.ok, accepted.reason);
  return one;
}

/** Record every dealer's quote for the need on the page. */
async function quoteAll(host) {
  const quotes = [];
  for (const dealer of DEALERS) {
    host.page.noteConsent(new URL(dealer.origin).host, "allow");
    const { quote_ref } = await computeQuote(priceBook(dealer.dealer_id), host.page.need, TODAY);
    quotes.push({ dealer_id: dealer.dealer_id, quote_ref });
  }
  return host.page.recordQuotes({ quotes });
}

/** A neighbour opens the plan, answers, and the organiser takes the answer in. */
async function agree(host, one, yes = true) {
  const checked = await one.group.check(read(link(host.group.plan())));
  assert.ok(checked.ok, checked.reason);
  const answer = await one.group.answer(yes);
  assert.ok(answer.ok, answer.reason);
  return host.group.accept(link(answer.message));
}

const quantities = (page) => Object.fromEntries(page.need.items.map((item) => [item.sku, item.quantity]));

test("G-01 the need is always the sum of every order", async () => {
  const host = organiser();
  const first = await neighbour(host, "Achieng", SMALL, "9000");
  await neighbour(host, "Kiprop", EXTRA, "9000");
  assert.deepEqual(quantities(host.page), { "maize-seed-h614-10kg": 3, "fert-dap-50kg": 1, "fert-can-50kg": 3 });

  const before = host.group.open.revision;
  assert.ok((await host.group.accept(link(first.group.order("Achieng").message))).ok);
  assert.equal(host.group.open.revision, before, "the same reply twice changes nothing");

  first.page.setNeed(EXTRA);
  await host.group.accept(link(first.group.order("Achieng").message));
  assert.deepEqual(quantities(host.page), { "maize-seed-h614-10kg": 2, "fert-dap-50kg": 2, "fert-can-50kg": 2 });

  host.page.setNeed(SMALL);
  assert.deepEqual(quantities(host.page), { "maize-seed-h614-10kg": 1, "fert-dap-50kg": 2, "fert-can-50kg": 1 });
  assert.deepEqual(host.page.modelView().group.your_items, SMALL.items);

  host.group.remove(host.group.open.neighbours[0].id);
  assert.equal(quantities(host.page)["fert-dap-50kg"], 1);
  host.group.end();
  assert.deepEqual(quantities(host.page), { "maize-seed-h614-10kg": 1, "fert-can-50kg": 1 });
  assert.equal(host.page.modelView().group, null);
});

test("a group needs a need and a name, and holds eight households", async () => {
  const empty = phone();
  assert.equal(empty.group.start("Eugene").code, "NEED_EMPTY");
  assert.equal(empty.group.invite(), null);
  const host = phone();
  host.page.setNeed(NEED);
  assert.equal(host.group.start(" <> ").code, "NAME_MISSING");
  assert.ok(host.group.start("Eugene").ok);
  for (let i = 0; i < 7; i += 1) {
    await neighbour(host, `N${i}`, SMALL);
  }
  const late = phone();
  await late.group.join(host.group.invite());
  late.page.setNeed(SMALL);
  assert.equal((await host.group.accept(link(late.group.order("Late").message))).code, "GROUP_FULL");
});

test("an order that takes the group over the limit changes nothing", async () => {
  const host = organiser();
  const one = phone();
  await one.group.join(host.group.invite());
  one.page.setNeed({ ...NEED, items: [{ sku: "fert-can-50kg", quantity: 499 }] });
  const refused = await host.group.accept(link(one.group.order("Big").message));
  assert.equal(refused.code, "GROUP_TOO_LARGE");
  assert.equal(host.group.open.neighbours.length, 0);
  assert.equal(quantities(host.page)["fert-can-50kg"], 2);
});

test("the organiser's budget is compared with their share, not the whole order", async () => {
  const host = organiser("17000");
  await neighbour(host, "Achieng", SMALL, "9000");
  await quoteAll(host);
  const best = host.page.currentAward().ranked[0];
  assert.equal(best.standing, "best");
  assert.ok(best.total_ksh > 17_000);
  assert.deepEqual(
    host.page.modelView().group.your_share.find((row) => row.dealer_id === "eldoret-farm"),
    {
      dealer_id: "eldoret-farm",
      share: "KSh 16,150",
      you_alone_save: "KSh 450",
      whole_group_saves: "KSh 900",
    },
  );
});

test("G-04 a neighbour's page works the plan out again and refuses a false one", async () => {
  const host = organiser();
  const one = await neighbour(host, "Achieng", SMALL, "9000");
  await quoteAll(host);
  const plan = host.group.plan();
  const good = await one.group.check(plan);
  assert.deepEqual(good.checked.share, { goods_ksh: 7850, delivery_ksh: 450, total_ksh: 8300, alone_ksh: 8750, saved_ksh: 450 });

  assert.equal((await one.group.check({ ...plan, quote_ref: "q-000000000000" })).code, "QUOTE_MISMATCH");
  assert.equal((await one.group.answer(true)).code, "PLAN_NOT_CHECKED");
  const more = plan.items.map((item) => ({ ...item, quantity: item.quantity + 1 }));
  assert.equal((await one.group.check({ ...plan, items: more })).code, "QUOTE_MISMATCH");
  assert.equal((await one.group.check({ ...plan, items: EXTRA.items })).code, "ORDER_NOT_IN_PLAN");
  assert.equal((await one.group.check({ ...plan, dealer_id: "evil-shop" })).code, "UNKNOWN_DEALER");
  assert.equal((await one.group.check({ ...plan, delivery_by: "2026-12-01" })).code, "NEED_INVALID");
  assert.equal((await one.group.check({ ...plan, tags: ["0".repeat(16)] })).code, "ORDER_NOT_IN_PLAN");
  assert.equal((await one.group.check({ ...plan, group: "0".repeat(16) })).code, "GROUP_UNKNOWN");
  one.books[plan.dealer_id] = { ...priceBook(plan.dealer_id), version: "raised" };
  assert.equal((await one.group.check(plan)).code, "QUOTE_MISMATCH");
});

test("a plan is expected only by the tab that sent the order, also after a reload", async () => {
  const host = organiser();
  const one = await neighbour(host, "Achieng", SMALL, "9000");
  await quoteAll(host);
  const plan = host.group.plan();
  const other = phone();
  assert.equal(other.group.expects(plan), false);
  assert.equal((await other.group.check(plan)).code, "GROUP_UNKNOWN");
  const reloaded = phone({ tab: one.tab });
  assert.equal(reloaded.group.expects(plan), true);
  assert.ok((await reloaded.group.check(plan)).ok);
  assert.ok((await reloaded.group.answer(true)).ok);
  assert.equal(host.group.expects(plan), false);
  assert.equal(host.group.expects(one.group.order("Achieng").message), true);
});

test("the newest plan wins when two checks overlap", async () => {
  const host = organiser();
  const one = await neighbour(host, "Achieng", SMALL, "9000");
  await quoteAll(host);
  const plan = host.group.plan();
  const [first, second] = await Promise.all([one.group.check({ ...plan, quote_ref: "q-000000000000" }), one.group.check(plan)]);
  assert.equal(first.code, "SUPERSEDED");
  assert.ok(second.ok);
  assert.ok(one.group.checked);
});

test("G-05 yes needs a budget the share fits, and the answer never says why", async () => {
  const host = organiser();
  const one = await neighbour(host, "Achieng", SMALL);
  await quoteAll(host);
  await one.group.check(host.group.plan());
  assert.equal((await one.group.answer(true)).code, "MANDATE_MISSING");
  one.page.saveBudget("8299");
  assert.equal((await one.group.answer(true)).code, "OVER_BUDGET");
  const no = await one.group.answer(false);
  assert.deepEqual(Object.keys(no.message).sort(), [
    "group",
    "households",
    "kind",
    "member",
    "quote_ref",
    "revision",
    "signature",
    "v",
    "yes",
  ]);
  one.page.saveBudget("8300");
  assert.ok((await one.group.answer(true)).ok);
});

test("G-07 nothing can be reserved until every neighbour said yes, then the receipt splits the cost", async () => {
  const host = organiser();
  const first = await neighbour(host, "Achieng", SMALL, "9000");
  const second = await neighbour(host, "Kiprop", EXTRA, "9000");
  await quoteAll(host);
  const pick = { dealer_id: host.group.plan().dealer_id, quote_ref: host.group.plan().quote_ref };
  assert.equal((await host.page.approveReservation(pick)).code, "GROUP_NOT_AGREED");
  assert.match(host.page.reservationDetails(pick).refusal, /2 of 2 neighbours have not agreed/);
  await agree(host, first);
  assert.equal(host.page.checkReservation(pick).code, "GROUP_NOT_AGREED");
  await agree(host, second, false);
  assert.match(host.page.checkReservation(pick).reason, /1 of 2 neighbours said no/);
  await agree(host, second);
  assert.equal(host.page.modelView().group.everyone_agreed, true);
  assert.match(host.page.reservationDetails(pick)["Your share"], /KSh 16,000/);
  const approved = await host.page.approveReservation(pick);
  assert.ok(approved.ok);
  const id = await reservationId(pick.dealer_id, approved.approved.idempotency_key);
  assert.ok((await host.page.recordReceipt({ dealer_id: pick.dealer_id, reservation_id: id })).ok);
  const settled = host.group.open.settled;
  assert.deepEqual(
    settled.map((row) => row.name),
    ["Eugene", "Achieng", "Kiprop"],
  );
  assert.equal(
    settled.reduce((sum, row) => sum + row.share.total_ksh, 0),
    host.page.receipt.total_ksh,
  );
});

test("G-08 a changed order voids every answer, and strangers cannot answer", async () => {
  const host = organiser();
  const one = await neighbour(host, "Achieng", SMALL, "9000");
  await quoteAll(host);
  await one.group.check(host.group.plan());
  const old = link((await one.group.answer(true)).message);
  const stranger = { ...read(old), member: "f".repeat(16) };
  assert.equal((await host.group.accept(link(stranger))).code, "NEIGHBOUR_UNKNOWN");
  assert.ok((await host.group.accept(old)).ok);
  assert.equal(host.group.disagreement(host.group.plan().quote_ref), null);
  await neighbour(host, "Kiprop", EXTRA, "9000");
  assert.equal(host.group.plan(), null, "quotes are out of date");
  assert.equal((await host.group.accept(old)).code, "ANSWER_OLD");
  await quoteAll(host);
  assert.match(host.group.disagreement(host.group.plan().quote_ref), /2 of 2/);
});

test("G-08 a swapped order with the same total still voids the answers", async () => {
  const host = organiser();
  const one = await neighbour(host, "Achieng", SMALL, "9000");
  await quoteAll(host);
  await agree(host, one);
  // One neighbour leaves and another joins with the same items, so the combined order is unchanged.
  host.group.remove(host.group.open.neighbours[0].id);
  await neighbour(host, "Kiprop", SMALL, "9000");
  await quoteAll(host);
  assert.match(host.group.disagreement(host.group.plan().quote_ref), /1 of 1/);
});

test("replies for another group, wrong kinds and an own invite are refused plainly", async () => {
  const host = organiser();
  const other = organiser();
  const one = phone();
  await one.group.join(other.group.invite());
  one.page.setNeed(SMALL);
  assert.equal((await host.group.accept(link(one.group.order("Achieng").message))).code, "GROUP_UNKNOWN");
  assert.equal((await host.group.accept(link(host.group.invite()))).code, "LINK_WRONG_KIND");
  assert.equal((await host.group.accept("hello")).code, "LINK_INVALID");
  assert.equal((await host.group.join(host.group.invite())).code, "OWN_GROUP");
  assert.equal((await host.group.join(other.group.invite())).code, "GROUP_OPEN");
  one.group.leave();
  assert.equal(one.group.member, null);
  assert.ok(one.page.need);
  assert.equal(phone().group.order("A").code, "NOT_INVITED");
  const fresh = phone();
  await fresh.group.join(host.group.invite());
  assert.equal(fresh.group.order("A").code, "NEED_EMPTY");
  fresh.page.setNeed(SMALL);
  assert.equal(fresh.group.order("").code, "NAME_MISSING");
});

test("a group survives a reload, and clearing the tab forgets it everywhere", async () => {
  const host = organiser();
  const one = await neighbour(host, "Achieng", SMALL, "9000");
  const again = phone({ tab: host.tab });
  assert.equal(again.group.open.neighbours[0].name, "Achieng");
  again.page.clearSession();
  assert.equal(host.tab.getItem("shambalink.v1.group"), null);
  one.page.clearSession();
  assert.equal(one.tab.length, 0);
  const broken = new MemoryStorage();
  broken.setItem("shambalink.v1.group", "{");
  assert.equal(phone({ tab: broken }).group.open, null);
});

test("G-04 a plan that leaves out a neighbour's goods, or miscounts households, is refused", async () => {
  const host = organiser();
  const one = await neighbour(host, "Achieng", { ...NEED, items: [{ sku: "fert-can-50kg", quantity: 1 }] }, "9000");
  await quoteAll(host);
  const plan = read(link(host.group.plan()));
  assert.ok((await one.group.check(plan)).ok);
  const less = { items: [{ sku: "fert-dap-50kg", quantity: 1 }], delivery_by: plan.delivery_by };
  const { quote_ref } = await computeQuote(priceBook(plan.dealer_id), less, TODAY);
  assert.equal((await one.group.check({ ...plan, items: less.items, quote_ref })).code, "ORDER_NOT_IN_PLAN");
  assert.equal((await one.group.check({ ...plan, households: 3 })).code, "ORDER_NOT_IN_PLAN");
  assert.equal(one.group.checked, null);
});

test("a neighbour who lost their tab and ordered again is not counted twice", async () => {
  const host = organiser();
  await neighbour(host, "Wanjiku", SMALL, "9000");
  const before = quantities(host.page);
  const again = phone();
  await again.group.join(read(link(host.group.invite())));
  again.page.setNeed(SMALL);
  const second = link(again.group.order("wanjiku").message);
  assert.equal((await host.group.accept(second)).code, "NAME_TAKEN");
  assert.deepEqual(quantities(host.page), before);
  host.group.remove(host.group.open.neighbours[0].id);
  assert.ok((await host.group.accept(second)).ok);
  assert.deepEqual(quantities(host.page), before);
});

test("nothing joins or leaves a group after its order is reserved", async () => {
  const host = organiser();
  const one = await neighbour(host, "Achieng", SMALL, "9000");
  await quoteAll(host);
  const quote = Object.values(host.page.quotes)[0].quote;
  host.group.settle(quote);
  const before = quantities(host.page);
  one.page.setNeed(EXTRA);
  assert.equal((await host.group.accept(link(one.group.order("Achieng").message))).code, "GROUP_SETTLED");
  host.group.remove(host.group.open.neighbours[0].id);
  assert.deepEqual(quantities(host.page), before);
  host.group.end();
  assert.equal(host.group.open, null);
});

test("G-08 the order link is not enough to say yes for a neighbour", async () => {
  const host = organiser();
  const one = await neighbour(host, "Achieng", SMALL, "9000");
  await quoteAll(host);
  const plan = host.group.plan();
  const order = one.group.order("Achieng").message;
  assert.ok(!JSON.stringify(order).includes(one.group.member.private_key.d), "the private key never travels");
  const { group, quote_ref, revision, households } = plan;
  const yes = { v: 1, kind: "answer", group, member: await memberId(order.key), quote_ref, revision, households, yes: true };
  const forged = await signAnswer(yes, (await newMemberKeys()).private_key);
  assert.equal((await host.group.accept(link(forged))).code, "ANSWER_FORGED");

  await one.group.check(plan);
  const no = (await one.group.answer(false)).message;
  assert.equal((await host.group.accept(link({ ...no, yes: true }))).code, "ANSWER_FORGED", "a no cannot be turned into a yes");
  assert.match(host.group.disagreement(quote_ref), /1 of 1 neighbours have not agreed/);
  assert.ok((await host.group.accept(link(no))).ok);
});

test("G-04 a plan that comes late or moves the date is refused, until the neighbour takes the new invite", async () => {
  const host = organiser();
  const one = await neighbour(host, "Achieng", SMALL, "9000");
  await quoteAll(host);
  const plan = host.group.plan();
  const moved = async (/** @type {string} */ delivery_by) => {
    const { quote_ref } = await computeQuote(priceBook(plan.dealer_id), { items: plan.items, delivery_by }, TODAY);
    return { ...plan, delivery_by, quote_ref };
  };
  const later = await moved("2027-01-05");
  assert.equal((await one.group.check(later)).code, "DATE_CHANGED");
  const invite = { ...host.group.invite(), delivery_by: "2027-01-05" };
  assert.equal(one.group.expects(invite), true);
  const key = one.group.member.key;
  assert.ok((await one.group.join(invite)).ok);
  assert.equal(one.group.member.key, key, "the same neighbour, not a new one");
  assert.ok((await one.group.check(later)).ok);

  await one.group.join({ ...invite, delivery_by: TODAY });
  assert.equal((await one.group.check(await moved(TODAY))).code, "PLAN_LATE");
  assert.equal(one.group.checked, null);
});

test("G-04 households cannot be inflated to make a share look smaller", async () => {
  const host = organiser();
  const one = await neighbour(host, "Achieng", SMALL, "9000");
  await quoteAll(host);
  const plan = host.group.plan();
  assert.equal((await one.group.check({ ...plan, households: 8, tags: Array(7).fill(plan.tags[0]) })).code, "ORDER_NOT_IN_PLAN");
  // Invented tags look like real ones, but the yes is signed for eight households and the group has two.
  const invented = Array.from({ length: 6 }, (_, i) => String(i).repeat(16));
  assert.ok((await one.group.check({ ...plan, households: 8, tags: [...plan.tags, ...invented] })).ok);
  const answer = (await one.group.answer(true)).message;
  assert.equal((await host.group.accept(link(answer))).code, "ANSWER_OLD");
  assert.equal((await host.group.accept(link({ ...answer, households: 2 }))).code, "ANSWER_FORGED");
  assert.match(host.group.disagreement(plan.quote_ref), /1 of 1 neighbours have not agreed/);
});

test("an answer is dropped when the plan or the answer changes while it is signed", async () => {
  const host = organiser();
  const one = await neighbour(host, "Achieng", SMALL, "9000");
  await quoteAll(host);
  await one.group.check(host.group.plan());
  const [first, second] = await Promise.all([one.group.answer(true), one.group.answer(false)]);
  assert.equal(first.code, "SUPERSEDED");
  assert.equal(second.message.yes, false);
  const pending = one.group.answer(true);
  one.group.leave();
  assert.equal((await pending).code, "SUPERSEDED");
});
