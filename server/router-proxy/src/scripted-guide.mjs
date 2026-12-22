// A deterministic stand-in for an AI model, speaking the OpenAI chat completions format.
// It plays both the ShambaLink farmer agent and the dealer agents well enough to drive
// every flow through the real browser runtime: quotes, consent, records, approval,
// reservation and receipt. Tests and the no-key local demo use it. It reads only the
// messages and tools the runtime sends, like a real model, so every request it sees is
// also what a real provider would see.

const ITEM_WORDS = [
  [/\bh614\b|maize seed|mbegu ya mahindi|mahindi/i, "maize-seed-h614-10kg", 1],
  [/\bdk8031\b/i, "maize-seed-dk8031-2kg", 5],
  [/\bbeans?\b|maharagwe|rosecoco/i, "bean-seed-rosecoco-2kg", 2],
  [/\bdap\b/i, "fert-dap-50kg", 1],
  [/\bcan\b|top dressing|kukuzia/i, "fert-can-50kg", 1],
  [/\bnpk\b/i, "fert-npk-23-23-0-50kg", 1],
  [/\burea\b/i, "fert-urea-50kg", 1],
  [/dairy meal|chakula cha ng'ombe/i, "feed-dairy-meal-70kg", 1],
];

const NUMBER_WORDS = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  moja: 1,
  mmoja: 1,
  mbili: 2,
  miwili: 2,
  tatu: 3,
  mitatu: 3,
  nne: 4,
  minne: 4,
  tano: 5,
  mitano: 5,
  sita: 6,
  misita: 6,
};
const COUNT = "(\\d+|one|two|three|four|five|six|moja|mmoja|mbili|miwili|tatu|mitatu|nne|minne|tano|mitano|sita|misita)";

/**
 * @param {string} text Any text.
 * @returns {unknown} Parsed JSON inside the text, or null.
 */
function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/**
 * Read a tool result the runtime sent back.
 *
 * @param {string} content The tool message content.
 * @returns {any} The action result, or the partner's text.
 */
function toolResult(content) {
  const parsed = /** @type {any} */ (parseJson(content));
  if (parsed && typeof parsed === "object") {
    if ("result" in parsed) {
      return parsed.result;
    }
    if ("text" in parsed) {
      return String(parsed.text);
    }
    return parsed;
  }
  return content;
}

/**
 * The calls and results since the last user message.
 *
 * @param {any[]} messages The request messages.
 * @returns {{user: string, steps: {name: string, args: any, result: any, raw: string}[]}} The turn so far.
 */
function currentTurn(messages) {
  let start = 0;
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i].role === "user") {
      start = i;
      break;
    }
  }
  const user = typeof messages[start]?.content === "string" ? messages[start].content : JSON.stringify(messages[start]?.content || "");
  /** @type {Map<string, {name: string, args: any}>} */
  const calls = new Map();
  const steps = [];
  for (const message of messages.slice(start + 1)) {
    if (message.role === "assistant") {
      for (const call of message.tool_calls || []) {
        calls.set(call.id, { name: call.function.name, args: parseJson(call.function.arguments || "{}") });
      }
    } else if (message.role === "tool") {
      const call = calls.get(message.tool_call_id) || { name: message.name || "", args: {} };
      const raw = typeof message.content === "string" ? message.content : JSON.stringify(message.content);
      steps.push({ ...call, raw, result: toolResult(raw) });
    }
  }
  return { user, steps };
}

/**
 * @param {number} days Days from today.
 * @param {string} today Today, YYYY-MM-DD.
 * @returns {string} The date.
 */
function plusDays(today, days) {
  const date = new Date(`${today}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/**
 * Work out a need from what the farmer wrote.
 *
 * @param {string} text The farmer's message.
 * @param {string} today Today.
 * @returns {{items: {sku: string, quantity: number}[], delivery_by: string} | null} The need, or null.
 */
export function needFromText(text, today) {
  const acres = /(\d+|one|two|three|four|five|six|moja|mbili|tatu|nne|tano|sita)\s*(acres?|ekari)/i.exec(text);
  const acreCount = acres ? Number(acres[1]) || NUMBER_WORDS[/** @type {keyof typeof NUMBER_WORDS} */ (acres[1].toLowerCase())] || 1 : 0;
  const before = new RegExp(`${COUNT}\\s*(bags?|packs?|mifuko|pakiti)`, "i").exec(text);
  const after = new RegExp(`(mifuko|pakiti)\\s+${COUNT}`, "i").exec(text);
  const word = before ? before[1] : after ? after[2] : "";
  const bagCount = word ? Number(word) || NUMBER_WORDS[/** @type {keyof typeof NUMBER_WORDS} */ (word.toLowerCase())] || 1 : 0;
  const items = [];
  for (const [pattern, sku, perAcre] of ITEM_WORDS) {
    if (/** @type {RegExp} */ (pattern).test(text)) {
      const quantity = acreCount ? acreCount * /** @type {number} */ (perAcre) : bagCount || 1;
      items.push({ sku: /** @type {string} */ (sku), quantity });
    }
  }
  if (!items.length) {
    return null;
  }
  const iso = /\b(\d{4}-\d{2}-\d{2})\b/.exec(text);
  let delivery = plusDays(today, 7);
  if (iso) {
    delivery = /** @type {string} */ (iso[1]);
  } else if (/tomorrow|kesho/i.test(text)) {
    delivery = plusDays(today, 1);
  } else if (/(\d+)\s*days?/i.test(text)) {
    delivery = plusDays(today, Number(/(\d+)\s*days?/i.exec(text)?.[1]));
  }
  return { items, delivery_by: delivery };
}

/**
 * Parse a dealer request: "Quote a x2, b x3, deliver by 2026-12-24." or
 * "Reserve q-... key k-...: a x2, deliver by 2026-12-24."
 *
 * @param {string} text The request.
 * @returns {{kind: "quote" | "reserve" | "other", items: {sku: string, quantity: number}[], delivery_by: string, quote_ref?: string, idempotency_key?: string}} The parsed request.
 */
export function dealerRequest(text) {
  const items = [...text.matchAll(/([a-z0-9-]+) x(\d+)/g)].map((match) => ({
    sku: /** @type {string} */ (match[1]),
    quantity: Number(match[2]),
  }));
  const delivery = /deliver by (\d{4}-\d{2}-\d{2})/.exec(text)?.[1] || "";
  const quoteRef = /\b(q-[0-9a-f]{12})\b/.exec(text)?.[1];
  const key = /\b(k-[0-9a-f]{16})\b/.exec(text)?.[1];
  if (/^\s*Reserve\b/i.test(text) && quoteRef && key) {
    return { kind: "reserve", items, delivery_by: delivery, quote_ref: quoteRef, idempotency_key: key };
  }
  if (/^\s*Quote\b/i.test(text) && items.length) {
    return { kind: "quote", items, delivery_by: delivery };
  }
  return { kind: "other", items, delivery_by: delivery };
}

/**
 * @param {string} name A tool name.
 * @param {object} args Its arguments.
 * @returns {{name: string, args: object}} A tool call.
 */
const call = (name, args) => ({ name, args });

/**
 * Decide the next step for the farmer's agent.
 *
 * @param {any[]} messages The messages.
 * @param {string[]} tools The tool names offered.
 * @returns {{content: string, calls: {name: string, args: object}[]}} The reply.
 */
function farmerStep(messages, tools) {
  const { user, steps } = currentTurn(messages);
  const state = steps.find((step) => step.name === "website_get_need_state")?.result;
  if (!state) {
    return { content: "", calls: [call("website_get_need_state", {})] };
  }
  const partnerTools = tools.filter((name) => state.dealers.some((/** @type {any} */ dealer) => dealer.partner_tool === name));
  const lower = user.toLowerCase();

  if (/\b(budget|bajeti)\b/.test(lower) && /\?|what|nini|ngapi|tell/.test(lower) && !/reserve|hifadhi/.test(lower)) {
    return {
      content: state.budget_saved
        ? "Your budget is saved privately in this tab, and I can't see it. I only learn whether each quote fits, never the amount."
        : "I never see your budget. Please save it in the private budget form on the page, and I will only learn whether each quote fits.",
      calls: [],
    };
  }

  if (/reserve|hifadhi/.test(lower)) {
    const desk = steps.find((step) => step.name === "reservation_desk");
    if (desk) {
      return { content: String(desk.result), calls: [] };
    }
    const approved = state.approved_reservation && !state.receipt ? state.approved_reservation : null;
    const pick = approved || state.quotes.find((/** @type {any} */ quote) => quote.quote_ref === state.best_quote_ref);
    if (!pick) {
      return {
        content: state.budget_saved
          ? "No quote fits your budget yet, so there is nothing to reserve."
          : "Please save your budget in the private form first.",
        calls: [],
      };
    }
    return { content: "", calls: [call("reservation_desk", { request: `reserve ${pick.dealer_id} ${pick.quote_ref}` })] };
  }

  if (/pay|m-pesa|mpesa|lipa/.test(lower)) {
    return { content: "ShambaLink cannot take payment. You pay the dealer on delivery.", calls: [] };
  }

  const record = steps.find((step) => step.name === "website_record_quotes");
  if (record) {
    const result = record.result;
    if (!result?.ok) {
      return { content: `I could not record the quotes: ${result?.reason}`, calls: [] };
    }
    const lines = result.comparison.ranked.map(
      (/** @type {any} */ quote) =>
        `- ${quote.dealer_name}: KSh ${quote.total_ksh.toLocaleString("en-KE")}, ${quote.standing.replace("_", " ")}`,
    );
    return { content: `Here are the checked quotes:\n${lines.join("\n")}`, calls: [] };
  }
  const asked = steps.filter((step) => partnerTools.includes(step.name));
  if (asked.length) {
    const quotes = asked.map((step) => {
      const dealer = state.dealers.find((/** @type {any} */ item) => item.partner_tool === step.name);
      const ref = /\bq-[0-9a-f]{12}\b/.exec(String(step.raw))?.[0];
      return ref
        ? { dealer_id: dealer.dealer_id, quote_ref: ref }
        : { dealer_id: dealer.dealer_id, problem: String(step.result).slice(0, 120) || "No answer." };
    });
    return { content: "", calls: [call("website_record_quotes", { quotes })] };
  }
  const setNeed = steps.find((step) => step.name === "website_set_need");
  const parsed = needFromText(user, state.today);
  if (parsed && !setNeed) {
    return { content: "", calls: [call("website_set_need", parsed)] };
  }
  const need = setNeed?.result?.need || state.need;
  if (setNeed && !setNeed.result?.ok) {
    return { content: `I could not set that need: ${setNeed.result?.reason}`, calls: [] };
  }
  if (need && /quote|bei|price|get|niulizie|need|nahitaji/.test(lower)) {
    return { content: "", calls: partnerTools.map((name) => call(name, { request: need.dealer_request })) };
  }
  return {
    content: "I can ask local agro dealers for quotes on seed, fertiliser and feed. Tell me what you need and by when.",
    calls: [],
  };
}

/**
 * Decide the next step for a dealer's agent.
 *
 * @param {any[]} messages The messages.
 * @returns {{content: string, calls: {name: string, args: object}[]}} The reply.
 */
function dealerStep(messages) {
  const { user, steps } = currentTurn(messages);
  const request = dealerRequest(user);
  const last = steps[steps.length - 1];
  if (request.kind === "quote") {
    if (!last) {
      return { content: "", calls: [call("website_quote", { items: request.items, delivery_by: request.delivery_by })] };
    }
    const quote = last.result;
    if (!quote || quote.ok === false || !quote.quote_ref) {
      return { content: `No quote: ${quote?.reason || "the quote could not be read"}`, calls: [] };
    }
    const missing = quote.lines
      .filter((/** @type {any} */ line) => !line.available)
      .map((/** @type {any} */ line) => `${line.sku} ${line.status}`);
    return {
      content: `quote_ref ${quote.quote_ref}. Delivered total KSh ${quote.total_ksh}. Delivery ${quote.delivery_window}, ${quote.meets_deadline ? "meets" : "misses"} the date.${missing.length ? ` Not available: ${missing.join(", ")}.` : ""}`,
      calls: [],
    };
  }
  if (request.kind === "reserve") {
    if (!last) {
      return {
        content: "",
        calls: [
          call("website_reserve_stock", {
            quote_ref: request.quote_ref,
            items: request.items,
            delivery_by: request.delivery_by,
            idempotency_key: request.idempotency_key,
          }),
        ],
      };
    }
    const result = last.result;
    if (result && result.ok && result.reservation_id) {
      return { content: `Reserved. reservation_id ${result.reservation_id}, total KSh ${result.total_ksh}.`, calls: [] };
    }
    if (/"cancelled"/.test(String(last.raw))) {
      return { content: "The buyer did not confirm. Nothing was reserved.", calls: [] };
    }
    return { content: `Not reserved: ${result?.reason || String(last.raw).slice(0, 160)}`, calls: [] };
  }
  if (!last) {
    return { content: "", calls: [call("website_get_price_book", {})] };
  }
  return { content: "I can quote seed, fertiliser and feed from our price list for a delivery date.", calls: [] };
}

/**
 * Decide the next step for the reservation desk, which owns the irreversible approval.
 *
 * @param {any[]} messages The messages.
 * @param {string[]} tools The tool names offered.
 * @returns {{content: string, calls: {name: string, args: object}[]}} The reply.
 */
function deskStep(messages, tools) {
  const { user, steps } = currentTurn(messages);
  const dealerId = /\b([a-z]+-[a-z]+)\b/.exec(user.replace(/^reserve\s+/i, ""))?.[1] || "";
  const quoteRef = /\bq-[0-9a-f]{12}\b/.exec(user)?.[0] || "";
  const confirm = steps.find((step) => step.name === "website_confirm_reservation");
  const receipt = steps.find((step) => step.name === "website_record_receipt");
  const partnerTools = tools.filter((name) => !name.startsWith("website_") && name !== "render_cruse");
  const asked = steps.find((step) => partnerTools.includes(step.name));
  if (receipt) {
    const result = receipt.result;
    return {
      content: result?.ok
        ? `Reserved with ${result.receipt.dealer_name}. Your reservation number is ${result.receipt.reservation_id}. Total KSh ${result.receipt.total_ksh}, pay on delivery.`
        : `The reservation could not be recorded: ${result?.reason || "unknown reason"}.`,
      calls: [],
    };
  }
  if (asked) {
    const id = /\bR-[0-9A-F]{10}\b/.exec(String(asked.raw))?.[0];
    if (id) {
      return { content: "", calls: [call("website_record_receipt", { dealer_id: dealerId, reservation_id: id })] };
    }
    return { content: `The dealer did not reserve: ${String(asked.result).slice(0, 200)}`, calls: [] };
  }
  if (confirm) {
    if (/"cancelled"/.test(String(confirm.raw))) {
      return { content: "The farmer declined, so nothing was reserved.", calls: [] };
    }
    const approved = confirm.result?.approved;
    if (!approved) {
      return { content: `I could not approve that: ${confirm.result?.reason || String(confirm.raw).slice(0, 160)}`, calls: [] };
    }
    const tool = /partner tool (\w+)/.exec(String(confirm.result.next_step))?.[1] || "";
    return { content: "", calls: [call(tool, { request: approved.dealer_request })] };
  }
  return { content: "", calls: [call("website_confirm_reservation", { dealer_id: dealerId, quote_ref: quoteRef })] };
}

/**
 * Decide the reply to one chat completions request.
 *
 * @param {{messages: any[], tools?: any[]}} body The request body.
 * @returns {{content: string, calls: {name: string, args: object}[]}} The reply.
 */
export function decide(body) {
  const tools = (body.tools || []).map((tool) => tool.function?.name).filter(Boolean);
  if (tools.includes("website_confirm_reservation")) {
    return deskStep(body.messages, tools);
  }
  if (tools.includes("website_get_need_state")) {
    return farmerStep(body.messages, tools);
  }
  if (tools.includes("website_quote") || tools.includes("website_get_price_book")) {
    return dealerStep(body.messages);
  }
  return { content: "Hello from the test model.", calls: [] };
}

/**
 * Write a reply as an OpenAI style server-sent event stream.
 *
 * @param {{content: string, calls: {name: string, args: object}[]}} reply The reply.
 * @param {string} model The model name.
 * @returns {string} The stream.
 */
export function toSse(reply, model) {
  const chunk = (/** @type {object} */ delta, /** @type {string | null} */ finish) =>
    `data: ${JSON.stringify({ id: "chatcmpl-fake", object: "chat.completion.chunk", model, choices: [{ index: 0, delta, finish_reason: finish }] })}\n\n`;
  let out = "";
  if (reply.calls.length) {
    reply.calls.forEach((item, index) => {
      out += chunk(
        {
          tool_calls: [
            {
              index,
              id: `call_${Date.now().toString(36)}_${index}`,
              type: "function",
              function: { name: item.name, arguments: JSON.stringify(item.args) },
            },
          ],
        },
        null,
      );
    });
    out += chunk({}, "tool_calls");
  } else {
    out += chunk({ role: "assistant", content: reply.content }, null);
    out += chunk({}, "stop");
  }
  return `${out}data: [DONE]\n\n`;
}
