import express from 'express';
import cors from 'cors';
import { pathToFileURL } from 'node:url';
import { handleApiRequest } from './apiCore.js';
import { DEFAULT_DB_PATH, readDb, writeDb } from './store.js';

export function createApp(dbPath = DEFAULT_DB_PATH) {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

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
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`ScopeGuard API listening on http://localhost:${PORT}`);
  });
}
