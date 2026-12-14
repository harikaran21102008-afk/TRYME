import express from 'express';
import cors from 'cors';
import { pathToFileURL } from 'node:url';
import { analyzeRequest } from '../src/utils/briefAnalyzer.js';
import { DEFAULT_DB_PATH, readDb, writeDb } from './store.js';

export function createApp(dbPath = DEFAULT_DB_PATH) {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'ScopeGuard API',
      uptimeSec: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/analyze', async (req, res) => {
    const { rawText = '', customRules } = req.body || {};
    const db = await readDb(dbPath);
    const activeRules = customRules || db.customRules;

    const t0 = performance.now();
    const analysis = analyzeRequest(rawText, activeRules);
    const serverTimeMs = Math.max(0.1, performance.now() - t0);

    res.json({
      analysis,
      serverTimeMs,
    });
  });

  app.get('/api/history', async (_req, res) => {
    const db = await readDb(dbPath);
    res.json({ items: db.history });
  });

  app.get('/api/history/:id', async (req, res) => {
    const { id } = req.params;
    const db = await readDb(dbPath);
    const item = db.history.find((entry) => entry.id === id);
    if (!item) {
      return res.status(404).json({ error: 'Brief not found' });
    }
    const analysis = analyzeRequest(item.rawText, db.customRules);
    res.json({ item, analysis });
  });

  app.post('/api/history', async (req, res) => {
    const {
      title,
      rawText,
      editedSections,
      checklistItems,
      clarityScore,
      riskLevel,
    } = req.body || {};

    if (!rawText || typeof rawText !== 'string' || !rawText.trim()) {
      return res.status(400).json({ error: 'rawText is required' });
    }

    const db = await readDb(dbPath);
    const entry = {
      id: `hist-${Date.now()}`,
      title: (title || 'Untitled Audit').trim(),
      rawText,
      editedSections: editedSections || {},
      checklistItems: Array.isArray(checklistItems) ? checklistItems : [],
      clarityScore: typeof clarityScore === 'number' ? clarityScore : 0,
      riskLevel: riskLevel || 'High',
      savedAt: new Date().toISOString(),
    };

    db.history = [entry, ...db.history].slice(0, 100);
    await writeDb(db, dbPath);
    res.status(201).json({ item: entry });
  });

  app.delete('/api/history/:id', async (req, res) => {
    const { id } = req.params;
    const db = await readDb(dbPath);
    const next = db.history.filter((item) => item.id !== id);
    db.history = next;
    await writeDb(db, dbPath);
    res.json({ ok: true, remaining: next.length });
  });

  app.get('/api/rules', async (_req, res) => {
    const db = await readDb(dbPath);
    res.json({ customRules: db.customRules });
  });

  app.put('/api/rules', async (req, res) => {
    const { customRules } = req.body || {};
    if (!customRules || typeof customRules !== 'object') {
      return res.status(400).json({ error: 'customRules object is required' });
    }

    const db = await readDb(dbPath);
    db.customRules = {
      confirmedKeywords: Array.isArray(customRules.confirmedKeywords)
        ? customRules.confirmedKeywords
        : [],
      unclearKeywords: Array.isArray(customRules.unclearKeywords)
        ? customRules.unclearKeywords
        : [],
    };
    await writeDb(db, dbPath);
    res.json({ customRules: db.customRules });
  });

  return app;
}

const isMain =
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  const PORT = Number(process.env.PORT) || 3001;
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`ScopeGuard API listening on http://localhost:${PORT}`);
  });
}
