// Cloudflare Worker entry for the funded router. All logic is in proxy.ts.

import { handle, type CounterStore, type Env } from "./proxy.ts";

interface KVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

interface WorkerEnv extends Env {
  COUNTERS: KVNamespace;
}

/**
 * Counters in Workers KV. KV is eventually consistent, so a burst from many places can
 * pass a limit by a few requests. The provider key's own spending cap is the hard stop.
 */
class KVCounters implements CounterStore {
  private readonly kv: KVNamespace;

  constructor(kv: KVNamespace) {
    this.kv = kv;
  }

  async increment(key: string, ttlSeconds: number): Promise<number> {
    const next = Number((await this.kv.get(key)) || "0") + 1;
    await this.kv.put(key, String(next), { expirationTtl: ttlSeconds });
    return next;
  }

  async put(key: string, value: string, ttlSeconds: number): Promise<void> {
    await this.kv.put(key, value, { expirationTtl: ttlSeconds });
  }

  async get(key: string): Promise<string | null> {
    return this.kv.get(key);
  }
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    return handle(
      request,
      env,
      {
        fetch: (input, init) => fetch(input, init),
        store: new KVCounters(env.COUNTERS),
        now: () => new Date(),
        log: (line) => console.log(JSON.stringify(line)),
      },
      request.headers.get("CF-Connecting-IP") || "",
    );
  },
};
