import assert from "node:assert/strict";
import test from "node:test";
import { CATALOGUE, SKUS, catalogueItem } from "../../shared/catalogue.js";
import { addDays, daysBetween, isIsoDate, readableDate, todayIso } from "../../shared/dates.js";
import { canonicalJson, sha256Hex } from "../../shared/hash.js";
import { nextMandate, readMandate } from "../../shared/mandate.js";
import { formatKsh, MAX_KSH, parseKsh } from "../../shared/money.js";

test("catalogue codes are unique, named in both languages and findable", () => {
  assert.equal(new Set(SKUS).size, CATALOGUE.length);
  for (const item of CATALOGUE) {
    assert.match(item.sku, /^[a-z0-9-]+$/);
    assert.ok(item.name && item.name_sw && item.unit && item.use);
    assert.equal(catalogueItem(item.sku), item);
  }
  assert.equal(catalogueItem("unknown"), undefined);
});

test("parseKsh reads what farmers type and refuses everything else", () => {
  const good = [
    ["18000", 18000],
    ["18,000", 18000],
    ["KSh 18,000", 18000],
    ["ksh18000", 18000],
    ["KES 18 000", 18000],
    ["Sh. 500", 500],
    ["18000/=", 18000],
    [" 1 ", 1],
    [String(MAX_KSH), MAX_KSH],
    [42, 42],
  ];
  for (const [input, expected] of good) {
    assert.equal(parseKsh(input), expected, String(input));
  }
  const bad = [
    "",
    "0",
    "-5",
    "18.5",
    "1e5",
    "abc",
    "18000 shillings",
    "١٨٠٠٠",
    String(MAX_KSH + 1),
    "9999999999",
    0,
    -1,
    1.5,
    NaN,
    null,
    undefined,
    {},
  ];
  for (const input of bad) {
    assert.equal(parseKsh(input), null, String(input));
  }
});

test("formatKsh writes whole shillings with separators", () => {
  assert.equal(formatKsh(16600), "KSh 16,600");
  assert.equal(formatKsh(0), "KSh 0");
  assert.equal(formatKsh(10_000_000), "KSh 10,000,000");
});

test("dates use Nairobi time, check real calendar days and count days", () => {
  assert.equal(todayIso(new Date("2026-12-16T21:30:00Z")), "2026-12-17");
  assert.equal(todayIso(new Date("2026-12-16T20:59:59Z")), "2026-12-16");
  assert.ok(isIsoDate("2028-02-29"));
  for (const value of ["2027-02-29", "2026-13-01", "2026-1-1", "20261216", "", null, 20261216]) {
    assert.equal(isIsoDate(value), false, String(value));
  }
  assert.equal(addDays("2026-12-30", 3), "2027-01-02");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  assert.equal(daysBetween("2026-12-16", "2027-01-11"), 26);
  assert.equal(daysBetween("2026-12-16", "2026-12-15"), -1);
  assert.equal(readableDate("2026-12-24"), "Thu, 24 Dec 2026");
  assert.match(readableDate("2026-12-24", "sw"), /2026/);
});

test("canonicalJson sorts keys at every depth and drops undefined", () => {
  assert.equal(canonicalJson({ b: 1, a: [{ d: 2, c: 3 }], e: undefined }), '{"a":[{"c":3,"d":2}],"b":1}');
  assert.equal(canonicalJson({ a: 1, b: 2 }), canonicalJson({ b: 2, a: 1 }));
  assert.equal(canonicalJson("x"), '"x"');
  assert.equal(canonicalJson(null), "null");
});

test("sha256Hex matches the standard test vector", async () => {
  assert.equal(await sha256Hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});

test("nextMandate checks the budget and bumps the version", () => {
  const now = new Date("2026-12-20T08:00:00Z");
  const first = nextMandate("18,000", null, now);
  assert.ok(first.ok);
  assert.deepEqual(first.mandate, { budget_ksh: 18000, version: 1, saved_at: "2026-12-20T08:00:00.000Z" });
  const second = nextMandate("20000", first.mandate, now);
  assert.ok(second.ok);
  assert.equal(second.mandate.version, 2);
  const refused = nextMandate("lots", first.mandate, now);
  assert.equal(refused.ok, false);
  assert.equal(refused.field, "budget");
  assert.doesNotMatch(refused.reason, /lots/);
});

test("readMandate refuses anything malformed from storage", () => {
  assert.deepEqual(readMandate({ budget_ksh: 5000, version: 2, saved_at: "x" }), { budget_ksh: 5000, version: 2, saved_at: "x" });
  for (const value of [
    null,
    "x",
    {},
    { budget_ksh: -1, version: 1, saved_at: "x" },
    { budget_ksh: 5000, version: 0, saved_at: "x" },
    { budget_ksh: 5000, version: 1.5, saved_at: "x" },
    { budget_ksh: 5000, version: 1 },
  ]) {
    assert.equal(readMandate(value), null, JSON.stringify(value));
  }
});

test("every page string exists in Kiswahili, and placeholders are filled", async () => {
  const { STRINGS, t } = await import("../../farmer/js/i18n.js");
  assert.deepEqual(Object.keys(STRINGS.sw).sort(), Object.keys(STRINGS.en).sort());
  for (const [key, text] of Object.entries(STRINGS.en)) {
    const names = [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
    const swNames = [...STRINGS.sw[key].matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
    assert.deepEqual(swNames, names, key);
  }
  assert.equal(t("en", "quotesBest", { dealer: "Eldoret", total: "KSh 1" }), "Best fit: Eldoret at KSh 1.");
  assert.equal(t("sw", "quotesBest", { dealer: "Eldoret", total: "KSh 1" }), "Inayofaa zaidi: Eldoret kwa KSh 1.");
  assert.equal(t("en", "quotesBest"), "Best fit: {dealer} at {total}.");
});
