import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_DB_PATH = path.join(__dirname, 'data', 'db.json');
const VERCEL_DB_PATH = path.join(os.tmpdir(), 'scopeguard-db.json');

function resolveDbPath(dbPath) {
  if (dbPath !== DEFAULT_DB_PATH) return dbPath;
  return process.env.VERCEL ? VERCEL_DB_PATH : DEFAULT_DB_PATH;
}

const DEFAULT_DB = {
  history: [],
  customRules: {
    confirmedKeywords: [],
    unclearKeywords: [],
  },
};

export async function readDb(dbPath = DEFAULT_DB_PATH) {
  const targetPath = resolveDbPath(dbPath);
  try {
    const raw = await fs.readFile(targetPath, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      history: Array.isArray(parsed.history) ? parsed.history : [],
      customRules: parsed.customRules || DEFAULT_DB.customRules,
    };
  } catch {
    let seed = structuredClone(DEFAULT_DB);
    if (process.env.VERCEL && dbPath === DEFAULT_DB_PATH) {
      try {
        const seedRaw = await fs.readFile(DEFAULT_DB_PATH, 'utf-8');
        const parsedSeed = JSON.parse(seedRaw);
        seed = {
          history: Array.isArray(parsedSeed.history) ? parsedSeed.history : [],
          customRules: parsedSeed.customRules || DEFAULT_DB.customRules,
        };
      } catch {
        // Fall back to empty DEFAULT_DB if bundled seed is missing
      }
    }
    await writeDb(seed, targetPath);
    return seed;
  }
}

export async function writeDb(data, dbPath = DEFAULT_DB_PATH) {
  const targetPath = resolveDbPath(dbPath);
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.writeFile(targetPath, JSON.stringify(data, null, 2), 'utf-8');
}
