import { analyzeRequest } from '../src/utils/briefAnalyzer.js';

export const DEFAULT_CUSTOM_RULES = {
  confirmedKeywords: [],
  unclearKeywords: [],
};

export function createDefaultDb() {
  return {
    history: [],
    customRules: {
      confirmedKeywords: [],
      unclearKeywords: [],
    },
  };
}

/**
 * Normalize parsed persistence payload into a valid ScopeGuard DB object.
 */
export function normalizeDb(parsed) {
  const source = parsed && typeof parsed === 'object' ? parsed : {};
  const rules =
    source.customRules && typeof source.customRules === 'object'
      ? source.customRules
      : DEFAULT_CUSTOM_RULES;
  return {
    history: Array.isArray(source.history) ? source.history : [],
    customRules: {
      confirmedKeywords: Array.isArray(rules.confirmedKeywords)
        ? rules.confirmedKeywords
        : [],
      unclearKeywords: Array.isArray(rules.unclearKeywords)
        ? rules.unclearKeywords
        : [],
    },
  };
}

function decodeId(rawId) {
  try {
    return decodeURIComponent(rawId);
  } catch {
    return null;
  }
}

async function handleHistoryItemRoute(method, rawId, body, store) {
  const id = decodeId(rawId);
  if (!id) {
    return { status: 400, body: { error: 'Invalid brief ID' } };
  }

  const db = await store.readDb();
  if (method === 'GET') {
    const item = db.history.find((entry) => entry.id === id);
    if (!item) {
      return { status: 404, body: { error: 'Brief not found' } };
    }
    const analysis = analyzeRequest(item.rawText, db.customRules);
    return { status: 200, body: { item, analysis } };
  }

  if (method === 'PATCH') {
    const idx = db.history.findIndex((entry) => entry.id === id);
    if (idx === -1) {
      return { status: 404, body: { error: 'Brief not found' } };
    }
    const current = db.history[idx];
    const nextItem = {
      ...current,
      ...(body?.clientAnswers &&
      typeof body.clientAnswers === 'object' &&
      !Array.isArray(body.clientAnswers)
        ? { clientAnswers: body.clientAnswers }
        : {}),
      ...(body?.editedSections &&
      typeof body.editedSections === 'object' &&
      !Array.isArray(body.editedSections)
        ? { editedSections: body.editedSections }
        : {}),
      ...(Array.isArray(body?.checklistItems)
        ? { checklistItems: body.checklistItems }
        : {}),
      updatedAt: new Date().toISOString(),
    };
    db.history[idx] = nextItem;
    await store.writeDb(db);
    return { status: 200, body: { item: nextItem } };
  }

  if (method === 'DELETE') {
    const next = db.history.filter((item) => item.id !== id);
    db.history = next;
    await store.writeDb(db);
    return { status: 200, body: { ok: true, remaining: next.length } };
  }

  return { status: 405, body: { error: 'Method not allowed' } };
}

/**
 * Runtime-agnostic ScopeGuard API dispatcher shared by Express and Cloudflare Workers.
 */
export async function handleApiRequest({
  method,
  pathname,
  body = null,
  store,
  runtime = 'node',
  persistence = 'file',
  uptimeSec = 0,
}) {
  const normalizedMethod = (method || 'GET').toUpperCase();
  const cleanPath =
    pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname;

  if (normalizedMethod === 'GET' && cleanPath === '/api/health') {
    return {
      status: 200,
      body: {
        status: 'ok',
        service: 'ScopeGuard API',
        runtime,
        persistence,
        uptimeSec,
        timestamp: new Date().toISOString(),
      },
    };
  }

  if (normalizedMethod === 'POST' && cleanPath === '/api/analyze') {
    const { rawText = '', customRules } = body || {};
    const activeRules = customRules || (await store.readDb()).customRules;

    const t0 = performance.now();
    const analysis = analyzeRequest(rawText, activeRules);
    const serverTimeMs = Math.max(0.1, performance.now() - t0);

    return {
      status: 200,
      body: { analysis, serverTimeMs },
    };
  }

  if (cleanPath === '/api/history') {
    if (normalizedMethod === 'GET') {
      const db = await store.readDb();
      return { status: 200, body: { items: db.history } };
    }

    if (normalizedMethod === 'POST') {
      const {
        id,
        title,
        rawText,
        editedSections,
        checklistItems,
        clientAnswers,
        clarityScore,
        riskLevel,
      } = body || {};

      if (!rawText || typeof rawText !== 'string' || !rawText.trim()) {
        return { status: 400, body: { error: 'rawText is required' } };
      }

      const db = await store.readDb();
      const safeId =
        typeof id === 'string' && id.trim() && !db.history.some((h) => h.id === id.trim())
          ? id.trim()
          : `hist-${Date.now()}`;
      const entry = {
        id: safeId,
        title: (typeof title === 'string' && title.trim()) || 'Untitled Audit',
        rawText,
        editedSections: editedSections || {},
        checklistItems: Array.isArray(checklistItems) ? checklistItems : [],
        clientAnswers:
          clientAnswers && typeof clientAnswers === 'object' && !Array.isArray(clientAnswers)
            ? clientAnswers
            : {},
        clarityScore: typeof clarityScore === 'number' ? clarityScore : 0,
        riskLevel: riskLevel || 'High',
        savedAt: new Date().toISOString(),
      };

      db.history = [entry, ...db.history].slice(0, 100);
      await store.writeDb(db);
      return { status: 201, body: { item: entry } };
    }

    return { status: 405, body: { error: 'Method not allowed' } };
  }

  if (cleanPath.startsWith('/api/history/')) {
    const rawId = cleanPath.slice('/api/history/'.length);
    if (!rawId || rawId.includes('/')) {
      return { status: 404, body: { error: 'Not found' } };
    }
    return handleHistoryItemRoute(normalizedMethod, rawId, body, store);
  }

  if (cleanPath === '/api/rules') {
    if (normalizedMethod === 'GET') {
      const db = await store.readDb();
      return { status: 200, body: { customRules: db.customRules } };
    }

    if (normalizedMethod === 'PUT') {
      const { customRules } = body || {};
      if (
        !customRules ||
        typeof customRules !== 'object' ||
        Array.isArray(customRules)
      ) {
        return {
          status: 400,
          body: { error: 'customRules object is required' },
        };
      }

      const db = await store.readDb();
      db.customRules = {
        confirmedKeywords: Array.isArray(customRules.confirmedKeywords)
          ? customRules.confirmedKeywords
          : [],
        unclearKeywords: Array.isArray(customRules.unclearKeywords)
          ? customRules.unclearKeywords
          : [],
      };
      await store.writeDb(db);
      return { status: 200, body: { customRules: db.customRules } };
    }

    return { status: 405, body: { error: 'Method not allowed' } };
  }

  return { status: 404, body: { error: 'Not found' } };
}
