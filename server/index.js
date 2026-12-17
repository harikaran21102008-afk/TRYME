import express from 'express';
import cors from 'cors';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import { handleApiRequest } from './apiCore.js';
import { DEFAULT_DB_PATH, readDb, writeDb } from './store.js';

function getLanUrls(port) {
  const urls = [];
  const interfaces = os.networkInterfaces();
  for (const entries of Object.values(interfaces)) {
    for (const entry of entries || []) {
      if (entry.family === 'IPv4' && !entry.internal) {
        urls.push(`http://${entry.address}:${port}`);
      }
    }
  }
  return urls;
}

export function createApp(dbPath = DEFAULT_DB_PATH) {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.use((req, res, next) => {
    const host = (req.headers.host || '').split(':')[0].toLowerCase();
    const proto = req.headers['x-forwarded-proto'];
    if (host === 'www.scopeguard.app' || (host === 'scopeguard.app' && proto === 'http')) {
      return res.redirect(301, `https://scopeguard.app${req.originalUrl || req.url}`);
    }
    const isPreview =
      host.endsWith('.vercel.app') ||
      host.endsWith('.pages.dev') ||
      (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production');
    if (req.path.startsWith('/api') || isPreview) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    next();
  });

  const store = {
    readDb: () => readDb(dbPath),
    writeDb: (data) => writeDb(data, dbPath),
  };

  app.use(async (req, res, next) => {
    const pathname = (req.originalUrl || req.url || '').split('?')[0];
    if (!pathname.startsWith('/api')) {
      return next();
    }

    try {
      const result = await handleApiRequest({
        method: req.method,
        pathname,
        body: req.body,
        store,
        runtime: process.env.VERCEL ? 'vercel-node' : 'node-express',
        persistence: process.env.VERCEL ? 'tmp-file' : 'file',
        uptimeSec: Math.round(process.uptime()),
      });
      res.status(result.status).json(result.body);
    } catch (err) {
      next(err);
    }
  });

  return app;
}

const isMain =
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  const PORT = Number(process.env.PORT) || 3001;
  const HOST = process.env.HOST;
  const app = createApp();
  const onListening = (err) => {
    if (err) {
      console.error(`Failed to start ScopeGuard API on port ${PORT}:`, err);
      process.exit(1);
    }
    console.log(`ScopeGuard API listening on http://localhost:${PORT}`);
    for (const url of getLanUrls(PORT)) {
      console.log(`ScopeGuard API LAN URL: ${url}`);
    }
  };
  if (HOST) {
    app.listen(PORT, HOST, onListening);
  } else {
    app.listen(PORT, onListening);
  }
}
