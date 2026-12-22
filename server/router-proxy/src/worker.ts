// Cloudflare Worker entry for the funded router. All logic is in proxy.ts.

import { handle, type CounterStore, type Env } from "./proxy.ts";

/** The part of a Durable Object's storage this file uses. */
interface Storage {
  get(key: string): Promise<unknown>;
  put(key: string, value: unknown): Promise<void>;
  getAlarm(): Promise<number | null>;
  setAlarm(at: number): Promise<void>;
  deleteAll(): Promise<void>;
}

interface Namespace {
  idFromName(name: string): unknown;
  get(id: unknown): { fetch(url: string, init: RequestInit): Promise<Response> };
}

interface WorkerEnv extends Env {
  DAILY: Namespace;
}

const TWO_DAYS_MS = 172_800_000;

/**
 * One day's counters, in one Durable Object. Its storage calls hold back other requests
 * until they finish, so two requests can never read the same count. It empties itself
 * after two days.
 */
export class DailyStore {
  private readonly storage: Storage;

  constructor(state: { storage: Storage }) {
    this.storage = state.storage;
  }

  async fetch(request: Request): Promise<Response> {
    const { op, key, value } = (await request.json()) as { op: string; key: string; value?: string };
    if (op === "get") {
      return Response.json((await this.storage.get(key)) ?? null);
    }
    const next = op === "increment" ? Number((await this.storage.get(key)) || 0) + 1 : value;
    await this.storage.put(key, next);
    if ((await this.storage.getAlarm()) === null) {
      await this.storage.setAlarm(Date.now() + TWO_DAYS_MS);
    }
    return Response.json(next);
  }

  async alarm(): Promise<void> {
    await this.storage.deleteAll();
  }
}

/** Talks to today's DailyStore. */
class DailyCounters implements CounterStore {
  private readonly days: Namespace;

  constructor(days: Namespace) {
    this.days = days;
  }

  private async send(body: { op: string; key: string; value?: string }): Promise<unknown> {
    const today = this.days.idFromName(new Date().toISOString().slice(0, 10));
    const response = await this.days.get(today).fetch("https://store/", { method: "POST", body: JSON.stringify(body) });
    return response.json();
  }

  async increment(key: string): Promise<number> {
    return Number(await this.send({ op: "increment", key }));
  }

  async put(key: string, value: string): Promise<void> {
    await this.send({ op: "put", key, value });
  }

  async get(key: string): Promise<string | null> {
    return (await this.send({ op: "get", key })) as string | null;
  }
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    return handle(
      request,
      env,
      {
        fetch: (input, init) => fetch(input, init),
        store: new DailyCounters(env.DAILY),
        now: () => new Date(),
        log: (line) => console.log(JSON.stringify(line)),
      },
      request.headers.get("CF-Connecting-IP") || "",
    );
  },
};
