import assert from "node:assert/strict";
import test from "node:test";
import { STRINGS } from "../../farmer/js/i18n.js";
import { decide, needFromText } from "../../../server/router-proxy/src/scripted-guide.mjs";
import { TODAY } from "../fixtures/data.mjs";

const MAIZE = "maize-seed-h614-10kg";
const CAN = "fert-can-50kg";
const DAP = "fert-dap-50kg";
const need = (text) => {
  const items = needFromText(text, TODAY)?.items;
  return items ? Object.fromEntries(items.map((item) => [item.sku, item.quantity])) : null;
};

/** The guide's next step once it has read the page, for one message. */
function step(text) {
  const state = { today: TODAY, dealers: [], catalogue: [{ name: "Urea" }], quotes: [], need: null };
  return decide({
    tools: [{ function: { name: "website_get_need_state" } }],
    messages: [
      { role: "user", content: text },
      { role: "assistant", tool_calls: [{ id: "c", function: { name: "website_get_need_state", arguments: "{}" } }] },
      { role: "tool", tool_call_id: "c", content: JSON.stringify({ result: state }) },
    ],
  });
}

test("the word can is not CAN fertiliser", () => {
  assert.equal(need("What can I buy here, and which dealers do you ask?"), null);
  assert.deepEqual(need("Can I get 2 bags of DAP?"), { [DAP]: 2 });
  assert.deepEqual(need("I need 3 bags of can fertiliser"), { [CAN]: 3 });
});

test("each item takes the count beside it", () => {
  assert.deepEqual(need("Quote 2 bags of DAP and 1 bag of CAN"), { [DAP]: 2, [CAN]: 1 });
  assert.deepEqual(need("I need DAP 3 bags and CAN 2 bags"), { [DAP]: 3, [CAN]: 2 });
  assert.deepEqual(need("I need maize seed and CAN, 2 bags each"), { [MAIZE]: 2, [CAN]: 2 });
  assert.deepEqual(need("I need 2 bags of maize seed and CAN"), { [MAIZE]: 2, [CAN]: 2 });
  assert.deepEqual(need("Nahitaji mifuko miwili ya CAN na mifuko mitatu ya DAP"), { [CAN]: 2, [DAP]: 3 });
  assert.deepEqual(need("I need maize seed and CAN for two acres"), { [MAIZE]: 2, [CAN]: 2 });
});

test("a question sets no need, an order does", () => {
  for (const question of ["Do you sell DAP?", "What is urea used for?", "What can I buy here, and which dealers do you ask?"]) {
    assert.deepEqual(step(question).calls, [], question);
  }
  assert.equal(step("I need 2 bags of maize seed. Get me quotes.").calls[0]?.name, "website_set_need");
  assert.equal(step("Nahitaji magunia 2 ya CAN. Niulizie bei.").calls[0]?.name, "website_set_need");
});

test("the page's own maize question, in both languages, asks the partner", () => {
  for (const lang of ["en", "sw"]) {
    const text = STRINGS[lang].maizePrompt.replace("{county}", "Nakuru");
    assert.deepEqual(
      step(text).calls.map((call) => call.name),
      ["mzigo_oracle"],
      text,
    );
  }
});
