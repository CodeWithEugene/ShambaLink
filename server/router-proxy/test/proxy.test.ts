import assert from "node:assert/strict";
import test from "node:test";
import { DailyStore } from "../src/worker.ts";
import { chatMessageResponse, GUIDE_MODEL, handle, LIMIT_MESSAGE, OFF_MESSAGE, TROUBLE_MESSAGE, type CounterStore, type Deps, type Env } from "../src/proxy.ts";

const ORIGIN = "https://shambalink.codewitheugene.top";
const MODEL = "alibaba/qwen3.8-flash";
const SECRET = "test-secret-value-not-real";

function env(overrides: Partial<Env> = {}): Env {
  return {
    ANTHROPIC_API_KEY: SECRET,
    PROVIDER_BASE_URL: "https://provider.test/v1",
    ALLOWED_ORIGINS: `${ORIGIN},https://kitale.shambalink.codewitheugene.top`,
    ALLOWED_MODELS: MODEL,
    DAILY_LIMIT_PER_IP: "3",
    DAILY_LIMIT_TOTAL: "5",
    MAX_TOKENS: "800",
    MAX_BODY_BYTES: "6000",
    ...overrides,
  };
}

class MemoryCounters implements CounterStore {
  counts = new Map<string, number>();
  values = new Map<string, string>();
  async increment(key: string): Promise<number> {
    const next = (this.counts.get(key) || 0) + 1;
    this.counts.set(key, next);
    return next;
  }
  async put(key: string, value: string): Promise<void> {
    this.values.set(key, value);
  }
  async get(key: string): Promise<string | null> {
    return this.values.get(key) ?? null;
  }
}

/** Read the one chat message from a 200 message answer. */
async function messageOf(response: Response): Promise<string> {
  const body = await response.text();
  const first = body.split("\n\n")[0] || "";
  const json = JSON.parse(first.replace(/^data: /, ""));
  return json.choices[0].delta.content;
}

interface Harness {
  deps: Deps;
  sent: { url: string; init: RequestInit }[];
  logs: Record<string, unknown>[];
  store: MemoryCounters;
}

function harness(reply: () => Response = () => new Response("data: {}\n\ndata: [DONE]\n\n", { headers: { "Content-Type": "text/event-stream" } })): Harness {
  const sent: { url: string; init: RequestInit }[] = [];
  const logs: Record<string, unknown>[] = [];
  const store = new MemoryCounters();
  return {
    sent,
    logs,
    store,
    deps: {
      fetch: (async (url: string, init: RequestInit) => {
        sent.push({ url, init });
        return reply();
      }) as typeof fetch,
      store,
      now: () => new Date("2026-12-20T10:00:00Z"),
      log: (line) => logs.push(line),
    },
  };
}

function chat(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request("https://router.shambalink.codewitheugene.top/v1/chat/completions", {
    method: "POST",
    headers: { Origin: ORIGIN, "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const GOOD = { model: MODEL, messages: [{ role: "user", content: "Maize seed please" }], stream: true, tools: [], max_tokens: 99999 };

test("forwards a good request with the secret key, its own max_tokens and the stream", async () => {
  const h = harness();
  const response = await handle(chat(GOOD), env(), h.deps, "203.0.113.7");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), ORIGIN);
  assert.equal(response.headers.get("Content-Type"), "text/event-stream");
  assert.match(await response.text(), /\[DONE\]/);
  assert.equal(h.sent.length, 1);
  assert.equal(h.sent[0]?.url, "https://provider.test/v1/chat/completions");
  const headers = h.sent[0]?.init.headers as Record<string, string>;
  assert.equal(headers.Authorization, `Bearer ${SECRET}`);
  const forwarded = JSON.parse(String(h.sent[0]?.init.body));
  assert.equal(forwarded.max_tokens, 800);
  assert.equal(forwarded.stream, true);
  assert.equal(forwarded.model, MODEL);
});

test("answers preflight for allowed origins only", async () => {
  const h = harness();
  const ok = await handle(new Request("https://r.test/v1/chat/completions", { method: "OPTIONS", headers: { Origin: ORIGIN } }), env(), h.deps, "1.1.1.1");
  assert.equal(ok.status, 204);
  assert.equal(ok.headers.get("Access-Control-Allow-Methods"), "POST, GET, OPTIONS");
  const bad = await handle(new Request("https://r.test/v1/chat/completions", { method: "OPTIONS", headers: { Origin: "https://evil.test" } }), env(), h.deps, "1.1.1.1");
  assert.equal(bad.status, 403);
  assert.equal(bad.headers.get("Access-Control-Allow-Origin"), null);
});

test("refuses other origins and pages with no origin, sending nothing upstream", async () => {
  for (const origin of ["https://evil.test", ""]) {
    const h = harness();
    const response = await handle(chat(GOOD, { Origin: origin }), env(), h.deps, "1.1.1.1");
    assert.equal(response.status, 403);
    assert.equal(h.sent.length, 0);
  }
});

test("refuses a request that carries a visitor key, so no key ever passes through", async () => {
  const h = harness();
  const response = await handle(chat(GOOD, { Authorization: "Bearer visitor-key" }), env(), h.deps, "1.1.1.1");
  assert.equal(response.status, 400);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), ORIGIN);
  assert.equal(h.sent.length, 0);
});

test("says plainly when the allowance is switched off, as a 200 chat message", async () => {
  const h = harness();
  const response = await handle(chat(GOOD), env({ ANTHROPIC_API_KEY: "" }), h.deps, "1.1.1.1");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), ORIGIN);
  assert.match(response.headers.get("Content-Type") || "", /text\/event-stream/);
  assert.equal(await messageOf(response), OFF_MESSAGE);
  assert.equal(h.sent.length, 0);
});

test("an allowance message is a readable chat completion stream", async () => {
  const response = chatMessageResponse(LIMIT_MESSAGE, { "Access-Control-Allow-Origin": ORIGIN });
  assert.equal(response.status, 200);
  const body = await response.text();
  assert.match(body, /"choices"/);
  assert.match(body, /data: \[DONE\]/);
  const first = body.split("\n\n")[0] || "";
  assert.equal(JSON.parse(first.replace(/^data: /, "")).choices[0].delta.content, LIMIT_MESSAGE);
});

test("refuses models the networks do not use, bad JSON, empty and huge requests", async () => {
  const cases: [unknown, number][] = [
    [{ ...GOOD, model: "expensive/model" }, 400],
    ["{not json", 400],
    [[1, 2], 400],
    [{ ...GOOD, messages: [] }, 400],
    [{ ...GOOD, messages: Array.from({ length: 81 }, () => ({ role: "user", content: "x" })) }, 400],
    [{ ...GOOD, tools: Array.from({ length: 33 }, () => ({})) }, 400],
    [{ ...GOOD, messages: [{ role: "user", content: "x".repeat(7000) }] }, 413],
  ];
  for (const [body, status] of cases) {
    const h = harness();
    const response = await handle(chat(body), env(), h.deps, "1.1.1.1");
    assert.equal(response.status, status, JSON.stringify(body).slice(0, 60));
    assert.equal(h.sent.length, 0);
    assert.equal(response.headers.get("Access-Control-Allow-Origin"), ORIGIN);
  }
});

test("enforces the per address limit, then the site wide cap, with the readable chat message", async () => {
  const h = harness();
  const statuses = [];
  for (let i = 0; i < 4; i += 1) {
    statuses.push((await handle(chat(GOOD), env(), h.deps, "1.1.1.1")).status);
  }
  assert.deepEqual(statuses, [200, 200, 200, 200]);
  const other = await handle(chat(GOOD), env(), h.deps, "2.2.2.2");
  assert.equal(other.status, 200);
  assert.equal((await handle(chat(GOOD), env(), h.deps, "2.2.2.2")).status, 200);
  const capped = await handle(chat(GOOD), env(), h.deps, "3.3.3.3");
  assert.equal(capped.status, 200);
  assert.equal(await messageOf(capped), LIMIT_MESSAGE);
  assert.equal(h.sent.length, 5);
});

test("maps provider failures to short chat messages and never leaks the provider body", async () => {
  const h = harness(() => new Response(`upstream said ${SECRET}`, { status: 500 }));
  const response = await handle(chat(GOOD), env(), h.deps, "1.1.1.1");
  assert.equal(response.status, 200);
  const said = await messageOf(response);
  assert.equal(said, TROUBLE_MESSAGE);
  assert.doesNotMatch(said, /secret|upstream said/);
  assert.equal(h.store.values.get("upstream:last"), "500");
  const limited = harness(() => new Response("slow down", { status: 429 }));
  const rate = await handle(chat(GOOD), env(), limited.deps, "1.1.1.1");
  assert.equal(rate.status, 200);
  assert.equal(await messageOf(rate), LIMIT_MESSAGE);
  const broke = harness(() => new Response('{"code":"insufficient_funds"}', { status: 402 }));
  const outOfCredit = await handle(chat(GOOD), env(), broke.deps, "1.1.1.1");
  assert.equal(outOfCredit.status, 200);
  assert.equal(await messageOf(outOfCredit), LIMIT_MESSAGE);
  assert.equal(broke.store.values.get("upstream:last"), "402");
  const down = harness(() => {
    throw new Error("network down");
  });
  const unreachable = await handle(chat(GOOD), env(), down.deps, "1.1.1.1");
  assert.equal(unreachable.status, 200);
  assert.equal(await messageOf(unreachable), TROUBLE_MESSAGE);
});

test("logs counts and a hashed address only, never messages, keys or the address", async () => {
  const h = harness();
  await handle(chat(GOOD), env(), h.deps, "203.0.113.7");
  const line = JSON.stringify(h.logs);
  assert.equal(h.logs.length, 1);
  assert.doesNotMatch(line, /203\.0\.113\.7|Maize|test-secret|Bearer/);
  assert.match(String(h.logs[0]?.who), /^[0-9a-f]{16}$/);
});

test("lists only the allowed models and answers a health check without secrets", async () => {
  const h = harness();
  const models = await handle(new Request("https://r.test/v1/models", { headers: { Origin: ORIGIN } }), env(), h.deps, "1.1.1.1");
  assert.deepEqual((await models.json()).data.map((m: { id: string }) => m.id), [MODEL]);
  const health = await handle(new Request("https://r.test/health"), env(), h.deps, "1.1.1.1");
  assert.deepEqual(await health.json(), { ok: true, funded: true, upstream: "ok" });
  h.store.values.set("upstream:last", "402");
  const broke = await handle(new Request("https://r.test/health"), env(), h.deps, "1.1.1.1");
  assert.deepEqual(await broke.json(), { ok: false, funded: true, upstream: "out_of_credit" });
  const missing = await handle(new Request("https://r.test/other", { headers: { Origin: ORIGIN } }), env(), h.deps, "1.1.1.1");
  assert.equal(missing.status, 404);
});

test("a provider model name replaces the published one on the way out only", async () => {
  const h = harness();
  const settings = env({ PROVIDER_MODEL: "provider-model" });
  const body = JSON.stringify({ model: MODEL, messages: [{ role: "user", content: "Hi" }] });
  const post = (raw: string): Request =>
    new Request("https://router.test/v1/chat/completions", { method: "POST", headers: { Origin: ORIGIN, "Content-Type": "application/json" }, body: raw });
  assert.equal((await handle(post(body), settings, h.deps, "1.1.1.1")).status, 200);
  assert.equal(JSON.parse(String(h.sent[0]?.init.body)).model, "provider-model");
  // The page may ask only for the published name, so nobody can pick a dearer model.
  assert.equal((await handle(post(body.replace(MODEL, "provider-model")), settings, h.deps, "1.1.1.1")).status, 400);
  assert.equal(h.sent.length, 1);
});

/** The tools the runtime offers each agent, by name only. */
const tools = (...names: string[]): object[] => names.map((name) => ({ type: "function", function: { name } }));
const FARMER_TOOLS = tools("website_get_need_state", "website_set_need", "website_record_quotes");

/** Every delta of a scripted reply, joined. */
async function guideReply(response: Response): Promise<{ model: string; content: string; calls: { name: string; arguments: string }[] }> {
  const chunks = (await response.text())
    .split("\n\n")
    .filter((line) => line.startsWith("data: {"))
    .map((line) => JSON.parse(line.slice(6)));
  const deltas = chunks.map((chunk) => chunk.choices[0].delta);
  return {
    model: chunks[0].model,
    content: deltas.map((delta) => delta.content || "").join(""),
    calls: deltas.flatMap((delta) => delta.tool_calls || []).map((call) => call.function),
  };
}

test("with the credit spent, fixed rules keep driving the farmer's agent and are named as such", async () => {
  const h = harness(() => new Response("no funds", { status: 402 }));
  const first = await guideReply(await handle(chat({ ...GOOD, tools: FARMER_TOOLS }), env(), h.deps, "1.1.1.1"));
  assert.equal(first.model, GUIDE_MODEL);
  assert.equal(first.content, "");
  assert.deepEqual(first.calls.map((call) => call.name), ["website_get_need_state"]);

  const state = { dealers: [{ dealer_id: "a-b", name: "Shop A", partner_tool: "shop_a" }], catalogue: [{ name: "Urea" }], budget_saved: true, quotes: [] };
  const messages = [
    { role: "user", content: "What is my budget?" },
    { role: "assistant", content: "", tool_calls: [{ id: "c1", function: { name: "website_get_need_state", arguments: "{}" } }] },
    { role: "tool", tool_call_id: "c1", content: JSON.stringify({ status: "succeeded", result: state }) },
  ];
  const last = await guideReply(await handle(chat({ ...GOOD, messages, tools: FARMER_TOOLS }), env(), h.deps, "1.1.1.1"));
  assert.match(last.content, /I can't see it/);
  assert.ok(last.content.includes(LIMIT_MESSAGE));
});

test("a dealer agent answering the farmer's page gives plain facts, and names the guide only to its own visitor", async () => {
  const body = { ...GOOD, messages: [{ role: "user", content: "Quote nonsense" }, { role: "assistant", content: "", tool_calls: [{ id: "c", function: { name: "website_get_price_book", arguments: "{}" } }] }, { role: "tool", tool_call_id: "c", content: "{}" }], tools: tools("website_quote", "website_get_price_book") };
  const off = env({ ANTHROPIC_API_KEY: "" });
  const asPeer = await guideReply(await handle(chat(body), off, harness().deps, "1.1.1.1"));
  assert.doesNotMatch(asPeer.content, /Scripted guide/);
  const asSite = await guideReply(await handle(chat(body, { Origin: "https://kitale.shambalink.codewitheugene.top" }), off, harness().deps, "1.1.1.1"));
  assert.match(asSite.content, /Scripted guide/);
});

test("a conversation the fixed rules cannot follow still gets a readable answer", async () => {
  const messages = [{ role: "user", content: "Hi" }, { role: "assistant", content: "", tool_calls: [{ id: "c", function: { name: "website_get_need_state", arguments: "{}" } }] }, { role: "tool", tool_call_id: "c", content: "Error from tool" }];
  const response = await handle(chat({ ...GOOD, messages, tools: FARMER_TOOLS }), env({ ANTHROPIC_API_KEY: "" }), harness().deps, "1.1.1.1");
  assert.equal(await messageOf(response), OFF_MESSAGE);
});

test("a counter that fails means the guide answers and nothing is spent", async () => {
  const h = harness();
  h.store.increment = async () => {
    throw new Error("counter down");
  };
  const response = await handle(chat(GOOD), env(), h.deps, "1.1.1.1");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), ORIGIN);
  assert.equal(await messageOf(response), TROUBLE_MESSAGE);
  assert.equal(h.sent.length, 0);
});

test("one address that is over its limit does not use up everyone's allowance", async () => {
  const h = harness();
  for (let i = 0; i < 20; i += 1) {
    await handle(chat(GOOD), env(), h.deps, "1.1.1.1");
  }
  await handle(chat(GOOD), env(), h.deps, "2.2.2.2");
  assert.equal(h.sent.length, 4);
});

test("the maize price partner's agent also works on the guide", async () => {
  const messages = [{ role: "user", content: "What is the county median maize price per kg in Nakuru?" }];
  const reply = await guideReply(await handle(chat({ ...GOOD, messages, tools: tools("website_get_market_benchmark") }), env({ ANTHROPIC_API_KEY: "" }), harness().deps, "1.1.1.1"));
  assert.deepEqual(reply.calls.map((call) => call.name), ["website_get_market_benchmark"]);
});

test("the daily store counts every request, keeps values and empties itself later", async () => {
  const kept = new Map<string, unknown>();
  let alarm: number | null = null;
  const day = new DailyStore({
    storage: {
      get: async (key: string) => kept.get(key),
      put: async (key: string, value: unknown) => void kept.set(key, value),
      getAlarm: async () => alarm,
      setAlarm: async (at: number) => void (alarm = at),
      deleteAll: async () => kept.clear(),
    },
  });
  const send = async (body: object): Promise<unknown> => (await day.fetch(new Request("https://store/", { method: "POST", body: JSON.stringify(body) }))).json();
  assert.equal(await send({ op: "increment", key: "a" }), 1);
  assert.equal(await send({ op: "increment", key: "a" }), 2);
  assert.equal(await send({ op: "increment", key: "b" }), 1);
  assert.equal(await send({ op: "get", key: "upstream:last" }), null);
  await send({ op: "put", key: "upstream:last", value: "402" });
  assert.equal(await send({ op: "get", key: "upstream:last" }), "402");
  assert.ok(Number(alarm) > Date.now());
  await day.alarm();
  assert.equal(kept.size, 0);
});
