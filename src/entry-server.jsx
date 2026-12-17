import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import {
  ROUTE_META,
  buildJsonLd,
  getCanonicalUrl,
  getSiteUrl,
} from './seo/routes.js';

function escapeAttr(val) {
  return String(val)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function renderRoute(routePath) {
  const siteUrl = getSiteUrl();
  const meta = ROUTE_META[routePath] || ROUTE_META['/404'];
  const canonical = getCanonicalUrl(routePath, siteUrl);
  const schemas = buildJsonLd(routePath, siteUrl);

  const appHtml = renderToString(
    <StrictMode>
      <App initialPath={routePath} />
    </StrictMode>
  );

  const jsonLdScripts = schemas
    .map(
      (schema) =>
        `<script type="application/ld+json">${JSON.stringify(schema)}</script>`
    )
    .join('\n    ');

  return {
    appHtml,
    meta,
    canonical,
    siteUrl,
    jsonLdScripts,
    escapeAttr,
  };
}
