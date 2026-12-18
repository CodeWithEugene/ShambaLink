// The publisher funded router: an OpenAI compatible chat completions proxy that adds the
// site's provider key, so a visitor can use ShambaLink with no key of their own. It is not
// an agent runtime. It never reads or stores what the messages say, and it logs only
// counts, statuses and a hashed address.

export interface Env {
  /** The provider key, a Worker secret. Never in a file. */
  PROVIDER_API_KEY?: string;
  /** The provider's OpenAI compatible base URL, such as https://api.otari.ai/api/v1. */
  PROVIDER_BASE_URL: string;
  /** Comma separated origins whose pages may call this router. */
  ALLOWED_ORIGINS: string;
  /** Comma separated model names the networks use. Anything else is refused. */
  ALLOWED_MODELS: string;
  /** Requests one address may make per UTC day. */
  DAILY_LIMIT_PER_IP: string;
  /** Requests the whole site may make per UTC day, the hard spending cap. */
  DAILY_LIMIT_TOTAL: string;
  /** The max_tokens this router sets on every request. */
  MAX_TOKENS: string;
  /** The largest request body accepted, in bytes. */
  MAX_BODY_BYTES: string;
}

/** A counter that survives between requests, such as Workers KV. */
export interface CounterStore {
  /** Add one to a counter and return the new value. */
  increment(key: string, ttlSeconds: number): Promise<number>;
  /** Store a short value under a key, when the store has one. */
  put?(key: string, value: string, ttlSeconds: number): Promise<void>;
  /** Read a value stored with put, when the store has one. */
  get?(key: string): Promise<string | null>;
}

export interface Deps {
  fetch: typeof fetch;
  store: CounterStore;
  now: () => Date;
  log: (line: Record<string, unknown>) => void;
}

export const LIMIT_MESSAGE =
  "Today's free allowance on ShambaLink is used up. To keep going, add your own key in ⚙ AI model settings, or come back tomorrow.";
export const OFF_MESSAGE =
  "ShambaLink's free allowance is switched off right now. Add your own key in ⚙ AI model settings to keep going.";
export const TROUBLE_MESSAGE =
  "The AI provider is having trouble right now. Try again in a minute, or add your own key in ⚙ AI model settings to keep going.";

const MAX_MESSAGES = 80;
const MAX_TOOLS = 32;

function ready(env: Env): number {
  return env.PROVIDER_API_KEY ? 1 : 0;
}

function list(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function whole(value: string, fallback: number): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

/** The CORS headers for an allowed origin, sent on every reply, errors too. */
export function corsHeaders(origin: string | null, env: Env): Record<string, string> {
  if (!origin || !list(env.ALLOWED_ORIGINS).includes(origin)) {
    return { Vary: "Origin" };
  }
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function text(status: number, message: string, cors: Record<string, string>): Response {
  return new Response(message, { status, headers: { ...cors, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}

/**
 * A chat completion delivered as one server sent event, answered with status 200.
 * Used for a message the visitor should read in the chat, such as the allowance running
 * out. A 200 answer keeps the site working in the official Stage One check, which treats a
 * 402, 408, 429 or 5xx from the site's own router as no answer, while a 200 with a message
 * is the documented way to ask for the visitor's own key.
 */
export function chatMessageResponse(message: string, cors: Record<string, string>): Response {
  const base = { id: "chatcmpl-shambalink", object: "chat.completion.chunk", created: 0, model: "shambalink" };
  const first = { ...base, choices: [{ index: 0, delta: { role: "assistant", content: message }, finish_reason: null }] };
  const last = { ...base, choices: [{ index: 0, delta: {}, finish_reason: "stop" }] };
  const body = `data: ${JSON.stringify(first)}\n\ndata: ${JSON.stringify(last)}\n\ndata: [DONE]\n\n`;
  return new Response(body, {
    status: 200,
    headers: { ...cors, "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store" },
  });
}

/** Remember the provider's last failure status for the health check, where the store keeps values. */
async function noteProvider(store: CounterStore, status: number): Promise<void> {
  try {
    await store.put?.("upstream:last", String(status), 3600);
  } catch {
    // A missing or failing store only loses the health hint.
  }
}

/** Hash an address with SHA-256 so logs and counters never hold the address itself. */
export async function hashAddress(address: string, day: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${day}:${address}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest).slice(0, 8), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Handle one request.
 *
 * @param request The incoming request.
 * @param env The configuration.
 * @param deps Fetch, the counter store, the clock and the logger.
 * @param address The caller's IP address, from the platform.
 */
export async function handle(request: Request, env: Env, deps: Deps, address: string): Promise<Response> {
  const url = new URL(request.url);
  const origin = request.headers.get("Origin");
  const cors = corsHeaders(origin, env);
  const started = deps.now().getTime();
  const day = deps.now().toISOString().slice(0, 10);
  const who = await hashAddress(address || "unknown", day);
  const finish = (response: Response, model = ""): Response => {
    deps.log({ t: deps.now().toISOString(), who, path: url.pathname, status: response.status, model, ms: deps.now().getTime() - started });
    return response;
  };

  if (request.method === "OPTIONS") {
    return finish(new Response(null, { status: cors["Access-Control-Allow-Origin"] ? 204 : 403, headers: cors }));
  }
  if (request.method === "GET" && url.pathname === "/v1/models") {
    return finish(
      new Response(JSON.stringify({ object: "list", data: list(env.ALLOWED_MODELS).map((id) => ({ id, object: "model", owned_by: "shambalink" })) }), {
        headers: { ...cors, "Content-Type": "application/json" },
      }),
    );
  }
  if (request.method === "GET" && url.pathname === "/health") {
    let upstream = "ok";
    try {
      const last = await deps.store.get?.("upstream:last");
      if (last === "402" || last === "429") {
        upstream = "out_of_credit";
      }
    } catch {
      upstream = "unknown";
    }
    return finish(
      new Response(JSON.stringify({ ok: upstream !== "out_of_credit", funded: ready(env) > 0, upstream }), {
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      }),
    );
  }
  if (request.method !== "POST" || url.pathname !== "/v1/chat/completions") {
    return finish(text(404, "Not found.", cors));
  }
  if (!cors["Access-Control-Allow-Origin"]) {
    return finish(text(403, "This router serves ShambaLink's own pages only.", cors));
  }
  if (request.headers.has("Authorization")) {
    return finish(text(400, "Send no key to this router. Your own key goes to the provider you choose in ⚙ AI model settings.", cors));
  }
  if (!env.PROVIDER_API_KEY) {
    return finish(chatMessageResponse(OFF_MESSAGE, cors));
  }
  const declared = Number(request.headers.get("Content-Length") || "0");
  const maxBytes = whole(env.MAX_BODY_BYTES, 120_000);
  if (declared > maxBytes) {
    return finish(text(413, "This conversation is too long for the free allowance. Start a new chat, or add your own key.", cors));
  }
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > maxBytes) {
    return finish(text(413, "This conversation is too long for the free allowance. Start a new chat, or add your own key.", cors));
  }
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("not an object");
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return finish(text(400, "The request is not valid JSON.", cors));
  }
  const model = typeof body.model === "string" ? body.model : "";
  if (!list(env.ALLOWED_MODELS).includes(model)) {
    return finish(text(400, `The free allowance covers ${list(env.ALLOWED_MODELS).join(", ")} only.`, cors), model);
  }
  if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > MAX_MESSAGES) {
    return finish(text(400, "The request has no messages, or too many.", cors), model);
  }
  if (body.tools !== undefined && (!Array.isArray(body.tools) || body.tools.length > MAX_TOOLS)) {
    return finish(text(400, "The request has too many tools.", cors), model);
  }
  const perAddress = await deps.store.increment(`ip:${day}:${who}`, 172_800);
  const total = await deps.store.increment(`total:${day}`, 172_800);
  if (perAddress > whole(env.DAILY_LIMIT_PER_IP, 120) || total > whole(env.DAILY_LIMIT_TOTAL, 4000)) {
    return finish(chatMessageResponse(LIMIT_MESSAGE, cors), model);
  }
  const forward = {
    model,
    messages: body.messages,
    stream: body.stream === true,
    max_tokens: whole(env.MAX_TOKENS, 800),
    ...(Array.isArray(body.tools) ? { tools: body.tools, tool_choice: body.tool_choice ?? "auto" } : {}),
  };
  let upstream: Response;
  try {
    upstream = await deps.fetch(`${env.PROVIDER_BASE_URL.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.PROVIDER_API_KEY}` },
      body: JSON.stringify(forward),
    });
  } catch {
    return finish(chatMessageResponse(TROUBLE_MESSAGE, cors), model);
  }
  if (!upstream.ok) {
    // 402 is the provider's "out of credit" and 429 its rate limit. Either way the site's
    // allowance cannot serve this visitor now, so point them to their own key. The answer
    // is a 200 chat message, as the organizers advised, so the chat shows it and the
    // official Stage One check reads the site's router as answering.
    await noteProvider(deps.store, upstream.status);
    const spent = upstream.status === 402 || upstream.status === 429;
    return finish(chatMessageResponse(spent ? LIMIT_MESSAGE : TROUBLE_MESSAGE, cors), model);
  }
  await noteProvider(deps.store, 200);
  const headers = new Headers(cors);
  headers.set("Content-Type", upstream.headers.get("Content-Type") || "text/event-stream");
  headers.set("Cache-Control", "no-store");
  return finish(new Response(upstream.body, { status: 200, headers }), model);
}
