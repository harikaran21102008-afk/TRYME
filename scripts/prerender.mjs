import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import {
  PUBLIC_SITEMAP_ROUTES,
  ROUTE_META,
  getCanonicalUrl,
  getSiteUrl,
} from '../src/seo/routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

function applyHeadMeta(template, { meta, canonical, siteUrl, jsonLdScripts, escapeAttr }) {
  let html = template;

  html = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeAttr(meta.title)}</title>`
  );
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"[\s\S]*?\/>/i,
    `<meta name="robots" content="${escapeAttr(meta.robots)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/i,
    `<link rel="canonical" href="${escapeAttr(canonical)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"[\s\S]*?\/>/i,
    `<meta property="og:type" content="${escapeAttr(meta.ogType || 'website')}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/i,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/i,
    `<meta property="og:url" content="${escapeAttr(canonical)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"[\s\S]*?\/>/i,
    `<meta property="og:image" content="${escapeAttr(`${siteUrl}/og-image.png`)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/>/i,
    `<meta name="twitter:image" content="${escapeAttr(`${siteUrl}/og-image.png`)}" />`
  );
  html = html.replace('<!--ssr-head-->', jsonLdScripts);

  return html;
}

function buildSitemapXml(siteUrl) {
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = PUBLIC_SITEMAP_ROUTES.map((routePath) => {
    const loc = getCanonicalUrl(routePath, siteUrl);
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function buildRobotsTxt(siteUrl) {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /404',
    '',
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: Bingbot',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: Claude-SearchBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');
}

async function run() {
  const baseTemplate = await fs.readFile(path.join(DIST_DIR, 'index.html'), 'utf-8');
  const vite = await createServer({
    root: ROOT_DIR,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  try {
    const { renderRoute } = await vite.ssrLoadModule('/src/entry-server.jsx');
    const siteUrl = getSiteUrl();

    for (const routePath of Object.keys(ROUTE_META)) {
      const rendered = renderRoute(routePath);
      const withHead = applyHeadMeta(baseTemplate, rendered);
      const finalHtml = withHead.replace('<!--ssr-outlet-->', rendered.appHtml);

      let outFile;
      if (routePath === '/') {
        outFile = path.join(DIST_DIR, 'index.html');
      } else if (routePath === '/404') {
        outFile = path.join(DIST_DIR, '404.html');
      } else {
        const cleanSegment = routePath.replace(/^\/+/, '');
        outFile = path.join(DIST_DIR, cleanSegment, 'index.html');
      }

      await fs.mkdir(path.dirname(outFile), { recursive: true });
      await fs.writeFile(outFile, finalHtml, 'utf-8');
      console.log(`Pre-rendered ${routePath} -> ${path.relative(ROOT_DIR, outFile)}`);
    }

    const sitemap = buildSitemapXml(siteUrl);
    await fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemap, 'utf-8');
    await fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemap, 'utf-8');

    const robots = buildRobotsTxt(siteUrl);
    await fs.writeFile(path.join(PUBLIC_DIR, 'robots.txt'), robots, 'utf-8');
    await fs.writeFile(path.join(DIST_DIR, 'robots.txt'), robots, 'utf-8');
  } finally {
    await vite.close();
  }
}

run().catch((err) => {
  console.error('Pre-rendering failed:', err);
  process.exit(1);
});
