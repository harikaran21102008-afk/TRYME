import { describe, it, expect } from 'vitest';
import { createDefaultDb } from '../server/apiCore.js';
import { createWorkerHandler } from './index.js';

function createMockKv() {
  const store = new Map();
  return {
    async get(key, type) {
      const value = store.get(key);
      if (value === undefined) return null;
      return type === 'json' ? JSON.parse(value) : value;
    },
    async put(key, value) {
      store.set(key, String(value));
    },
  };
}

describe('ScopeGuard Cloudflare Worker', () => {
  it('handles CORS preflight and GET /api/health without KV', async () => {
    const worker = createWorkerHandler(createDefaultDb());

    const preflight = await worker.fetch(
      new Request('https://scopeguard.example.workers.dev/api/analyze', {
        method: 'OPTIONS',
      }),
      {}
    );
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get('Access-Control-Allow-Origin')).toBe('*');

    const healthRes = await worker.fetch(
      new Request('https://scopeguard.example.workers.dev/api/health'),
      {}
    );
    expect(healthRes.status).toBe(200);
    const health = await healthRes.json();
    expect(health.status).toBe('ok');
    expect(health.service).toBe('ScopeGuard API');
    expect(health.runtime).toBe('cloudflare-workers');
    expect(health.persistence).toBe('memory');
  });

  it('analyzes requests and rejects malformed JSON on POST /api/analyze', async () => {
    const worker = createWorkerHandler(createDefaultDb());

    const badRes = await worker.fetch(
      new Request('https://scopeguard.example.workers.dev/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{invalid json',
      }),
      {}
    );
    expect(badRes.status).toBe(400);

    const okRes = await worker.fetch(
      new Request('https://scopeguard.example.workers.dev/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText: 'Build a landing page with Stripe integration. Budget $120/hr.',
        }),
      }),
      {}
    );
    expect(okRes.status).toBe(200);
    const data = await okRes.json();
    expect(data.analysis.stats.confirmedCount).toBe(3);
    expect(typeof data.serverTimeMs).toBe('number');
  });

  it('persists history and custom rules in Workers KV across requests', async () => {
    const kv = createMockKv();
    const env = { SCOPEGUARD_KV: kv };

    // Separate handler instances verify persistence flows through KV rather than isolate memory
    const workerA = createWorkerHandler(createDefaultDb());
    const workerB = createWorkerHandler(createDefaultDb());

    const healthRes = await workerA.fetch(
      new Request('https://scopeguard.example.workers.dev/api/health'),
      env
    );
    expect((await healthRes.json()).persistence).toBe('cloudflare-kv');

    const rulesRes = await workerA.fetch(
      new Request('https://scopeguard.example.workers.dev/api/rules', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customRules: {
            confirmedKeywords: [{ keyword: 'Cloudflare Workers', pillar: 'budget' }],
            unclearKeywords: [{ keyword: 'lightning quick', pillar: 'timeline' }],
          },
        }),
      }),
      env
    );
    expect(rulesRes.status).toBe(200);

    const createRes = await workerA.fetch(
      new Request('https://scopeguard.example.workers.dev/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Cloudflare Brief',
          rawText: 'Deploy on Cloudflare Workers and launch lightning quick.',
          clarityScore: 55,
          riskLevel: 'Moderate',
        }),
      }),
      env
    );
    expect(createRes.status).toBe(201);
    const { item } = await createRes.json();

    const readRes = await workerB.fetch(
      new Request(
        `https://scopeguard.example.workers.dev/api/history/${encodeURIComponent(item.id)}`
      ),
      env
    );
    expect(readRes.status).toBe(200);
    const readData = await readRes.json();
    expect(readData.item.title).toBe('Cloudflare Brief');
    expect(readData.analysis.stats.confirmedCount).toBeGreaterThanOrEqual(1);
    expect(readData.analysis.stats.unclearCount).toBeGreaterThanOrEqual(1);

    const delRes = await workerB.fetch(
      new Request(
        `https://scopeguard.example.workers.dev/api/history/${encodeURIComponent(item.id)}`,
        { method: 'DELETE' }
      ),
      env
    );
    expect(delRes.status).toBe(200);
    expect((await delRes.json()).remaining).toBe(0);
  });

  it('delegates non-API requests to env.ASSETS', async () => {
    const worker = createWorkerHandler(createDefaultDb());
    const env = {
      ASSETS: {
        async fetch(req) {
          return new Response(`asset:${new URL(req.url).pathname}`, { status: 200 });
        },
      },
    };

    const res = await worker.fetch(
      new Request('https://scopeguard.example.workers.dev/dashboard'),
      env
    );
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('asset:/dashboard');
  });
});
