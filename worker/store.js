import { createDefaultDb, normalizeDb } from '../server/apiCore.js';

const KV_KEY = 'scopeguard:db';

/**
 * Create a persistence store for Cloudflare Workers.
 * Uses Workers KV (`env.SCOPEGUARD_KV`) when bound and falls back to an
 * isolated in-memory store so zero-config deployments work immediately.
 */
export function createWorkerStore(env = {}, memoryFallback = createDefaultDb()) {
  const kv = env?.SCOPEGUARD_KV;

  if (kv && typeof kv.get === 'function' && typeof kv.put === 'function') {
    return {
      mode: 'cloudflare-kv',
      async readDb() {
        const raw = await kv.get(KV_KEY, 'json');
        if (!raw) {
          const initial = createDefaultDb();
          await kv.put(KV_KEY, JSON.stringify(initial));
          return initial;
        }
        return normalizeDb(raw);
      },
      async writeDb(data) {
        const normalized = normalizeDb(data);
        await kv.put(KV_KEY, JSON.stringify(normalized));
      },
    };
  }

  return {
    mode: 'memory',
    async readDb() {
      return normalizeDb(structuredClone(memoryFallback));
    },
    async writeDb(data) {
      const normalized = normalizeDb(data);
      memoryFallback.history = normalized.history;
      memoryFallback.customRules = normalized.customRules;
    },
  };
}
