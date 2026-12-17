import { createDefaultDb, handleApiRequest } from '../server/apiCore.js';
import { createWorkerStore } from './store.js';

const WORKER_STARTED_AT = Date.now();
const fallbackMemoryDb = createDefaultDb();

export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
    },
  });
}

async function parseJsonBody(request) {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'DELETE') {
    return { ok: true, body: null };
  }

  const text = await request.text();
  if (!text.trim()) {
    return { ok: true, body: null };
  }

  try {
    return { ok: true, body: JSON.parse(text) };
  } catch {
    return { ok: false, body: null };
  }
}

const PRIMARY_HOST = 'scopeguard.app';

function isPreviewHost(hostname) {
  return (
    hostname.endsWith('.workers.dev') ||
    hostname.endsWith('.pages.dev') ||
    hostname.endsWith('.vercel.app') ||
    hostname.endsWith('.netlify.app')
  );
}

function withRobotsHeader(response, hostname, pathname) {
  if (!pathname.startsWith('/api') && !isPreviewHost(hostname)) {
    return response;
  }
  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function createWorkerHandler(memoryDb = fallbackMemoryDb) {
  return {
    async fetch(request, env = {}) {
      const url = new URL(request.url);
      const hostname = url.hostname.toLowerCase();

      if (
        hostname === `www.${PRIMARY_HOST}` ||
        (hostname === PRIMARY_HOST && url.protocol === 'http:')
      ) {
        const canonical = new URL(request.url);
        canonical.hostname = PRIMARY_HOST;
        canonical.protocol = 'https:';
        return Response.redirect(canonical.toString(), 301);
      }

      if (url.pathname.startsWith('/api')) {
        if (request.method.toUpperCase() === 'OPTIONS') {
          return new Response(null, { status: 204, headers: CORS_HEADERS });
        }

        const parsed = await parseJsonBody(request);
        if (!parsed.ok) {
          return withRobotsHeader(
            jsonResponse({ error: 'Invalid JSON request body' }, 400),
            hostname,
            url.pathname
          );
        }

        const store = createWorkerStore(env, memoryDb);
        const result = await handleApiRequest({
          method: request.method,
          pathname: url.pathname,
          body: parsed.body,
          store,
          runtime: 'cloudflare-workers',
          persistence: store.mode,
          uptimeSec: Math.round((Date.now() - WORKER_STARTED_AT) / 1000),
        });

        return withRobotsHeader(
          jsonResponse(result.body, result.status),
          hostname,
          url.pathname
        );
      }

      if (env?.ASSETS && typeof env.ASSETS.fetch === 'function') {
        const assetRes = await env.ASSETS.fetch(request);
        return withRobotsHeader(assetRes, hostname, url.pathname);
      }

      return new Response('Not Found', { status: 404 });
    },
  };
}

export default createWorkerHandler();
