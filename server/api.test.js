import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import { createApp } from './index.js';

/**
 * Dispatch a request directly through the Express app without opening a TCP socket.
 */
function dispatch(app, method, url, body = null) {
  return new Promise((resolve, reject) => {
    const req = new EventEmitter();
    req.method = method;
    req.url = url;
    req.originalUrl = url;
    req.headers = { 'content-type': 'application/json' };
    req.body = body;
    req.socket = {};
    req.connection = {};

    const chunks = [];
    const res = new EventEmitter();
    res.statusCode = 200;
    res.headers = {};
    res.setHeader = (k, v) => {
      res.headers[k.toLowerCase()] = v;
    };
    res.getHeader = (k) => res.headers[k.toLowerCase()];
    res.removeHeader = (k) => {
      delete res.headers[k.toLowerCase()];
    };
    res.writeHead = (code, hdrs = {}) => {
      res.statusCode = code;
      for (const [k, v] of Object.entries(hdrs)) res.setHeader(k, v);
    };
    res.write = (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      return true;
    };
    res.end = (chunk) => {
      if (chunk) res.write(chunk);
      const raw = Buffer.concat(chunks).toString('utf-8');
      let json = null;
      try {
        json = raw ? JSON.parse(raw) : null;
      } catch {
        json = raw;
      }
      resolve({ status: res.statusCode, body: json });
    };

    app.handle(req, res, (err) => {
      if (err) reject(err);
    });
  });
}

describe('ScopeGuard Express API', () => {
  let app;
  let tempDbPath;

  beforeAll(async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'scopeguard-test-'));
    tempDbPath = path.join(tempDir, 'db.json');
    app = createApp(tempDbPath);
  });

  afterAll(async () => {
    if (tempDbPath) {
      await fs.rm(path.dirname(tempDbPath), { recursive: true, force: true });
    }
  });

  it('responds ok on GET /api/health', async () => {
    const res = await dispatch(app, 'GET', '/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('ScopeGuard API');
  });

  it('analyzes requests via POST /api/analyze', async () => {
    const res = await dispatch(app, 'POST', '/api/analyze', {
      rawText: 'Build a landing page with HubSpot integration. Budget $120/hr.',
    });
    expect(res.status).toBe(200);
    expect(res.body.analysis.stats.confirmedCount).toBe(3);
    expect(typeof res.body.serverTimeMs).toBe('number');
  });

  it('persists, retrieves by id, and deletes history items', async () => {
    const createRes = await dispatch(app, 'POST', '/api/history', {
      title: 'API Test Brief',
      rawText: 'Build a 5 pages website with Stripe.',
      clarityScore: 45,
      riskLevel: 'Moderate',
    });
    expect(createRes.status).toBe(201);
    const { item } = createRes.body;
    expect(item.id).toMatch(/^hist-/);

    const getRes = await dispatch(app, 'GET', `/api/history/${item.id}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.item.title).toBe('API Test Brief');
    expect(getRes.body.analysis.stats.confirmedCount).toBeGreaterThanOrEqual(2);

    const patchRes = await dispatch(app, 'PATCH', `/api/history/${item.id}`, {
      clientAnswers: { 'q-1': 'Launch on April 1' },
    });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.item.clientAnswers['q-1']).toBe('Launch on April 1');

    const delRes = await dispatch(app, 'DELETE', `/api/history/${item.id}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.remaining).toBe(0);
  });

  it('persists custom rules via PUT and GET /api/rules', async () => {
    const rules = {
      confirmedKeywords: [{ keyword: 'WebSockets', pillar: 'features' }],
      unclearKeywords: [{ keyword: 'blazing fast', pillar: 'acceptance' }],
    };
    const putRes = await dispatch(app, 'PUT', '/api/rules', {
      customRules: rules,
    });
    expect(putRes.status).toBe(200);

    const getRes = await dispatch(app, 'GET', '/api/rules');
    expect(getRes.status).toBe(200);
    expect(getRes.body.customRules).toEqual(rules);
  });
});
