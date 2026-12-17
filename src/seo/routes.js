export const SITE_NAME = 'ScopeGuard';

export const DEFAULT_SITE_URL = 'https://scopeguard.app';

export function getSiteUrl() {
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SITE_URL) {
    return String(import.meta.env.VITE_SITE_URL).replace(/\/+$/, '');
  }
  if (typeof process !== 'undefined' && process.env?.VITE_SITE_URL) {
    return String(process.env.VITE_SITE_URL).replace(/\/+$/, '');
  }
  return DEFAULT_SITE_URL;
}

export const ROUTE_META = {
  '/': {
    path: '/',
    title: 'ScopeGuard — Turn Client Messages Into Quote-Backed Briefs',
    description:
      'Turn raw client messages into quote-backed project briefs and prioritized follow-up questions before kickoff. Works offline or synced with zero assumptions.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/features': {
    path: '/features',
    title: 'Features & 6-Pillar Scope Audit | ScopeGuard Briefs',
    description:
      'Explore deterministic source highlighting, 6-pillar brief readiness checks, custom keyword dictionaries, Markdown exports, and shareable client Q&A links.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/samples': {
    path: '/samples',
    title: 'Real Client Brief Samples & Audits — ScopeGuard Helper',
    description:
      'Inspect real startup emails, e-commerce redesign requests, and Slack threads audited line-by-line for confirmed scope, vague buzzwords, and open gaps.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/how-it-works': {
    path: '/how-it-works',
    title: 'How ScopeGuard Works — Verbatim Brief & Scope Method',
    description:
      'Learn how ScopeGuard separates quoted facts from subjective buzzwords across six scope pillars using deterministic matching and zero hallucinated details.',
    robots: 'index, follow',
    ogType: 'article',
  },
  '/workspace': {
    path: '/workspace',
    title: 'Project Brief Workspace & Live Auditor — ScopeGuard',
    description:
      'Paste any client email or chat thread to highlight confirmed deliverables, flag unclear asks, edit your project summary, and share follow-up questions.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/404': {
    path: '/404',
    title: 'Page Not Found (404) — ScopeGuard Project Brief Helper',
    description:
      'The requested ScopeGuard page could not be found. Return to the home page, browse brief features, inspect sample briefs, or open the live workspace.',
    robots: 'noindex, nofollow',
    ogType: 'website',
  },
};

export const PUBLIC_SITEMAP_ROUTES = [
  '/',
  '/features',
  '/samples',
  '/how-it-works',
  '/workspace',
];

export function normalizePathname(pathname = '/') {
  if (!pathname || pathname === '/') return '/';
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned || '/';
}

export function resolveRoutePath(pathname = '/', search = '') {
  const params = new URLSearchParams(search || '');
  if (params.get('brief') || params.get('page') === 'workspace') {
    return '/workspace';
  }
  const normalized = normalizePathname(pathname);
  if (Object.prototype.hasOwnProperty.call(ROUTE_META, normalized)) {
    return normalized;
  }
  return '/404';
}

export function getCanonicalUrl(routePath, siteUrl = getSiteUrl()) {
  const meta = ROUTE_META[routePath] || ROUTE_META['/404'];
  return meta.path === '/' ? `${siteUrl}/` : `${siteUrl}${meta.path}`;
}

export function buildJsonLd(routePath, siteUrl = getSiteUrl()) {
  const meta = ROUTE_META[routePath] || ROUTE_META['/'];
  const canonical = getCanonicalUrl(routePath, siteUrl);

  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: `${siteUrl}/`,
    logo: `${siteUrl}/favicon.svg`,
  };

  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: `${siteUrl}/`,
    description: ROUTE_META['/'].description,
  };

  const softwareApp = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE_NAME,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: `${siteUrl}/workspace`,
    description: meta.description,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  if (routePath === '/') {
    return [website, organization, softwareApp];
  }

  if (routePath === '/how-it-works') {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Does ScopeGuard use AI to guess missing project details?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No. ScopeGuard uses deterministic pattern matching anchored to exact character offsets in the source text and explicitly marks unstated requirements To be confirmed.',
            },
          },
          {
            '@type': 'Question',
            name: 'What are the six scope pillars?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'ScopeGuard evaluates Scope & Deliverables, Features & Functionality, Timeline & Deadlines, Content & Assets Ownership, Budget & Constraints, and Launch & Sign-off.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can clients reply to follow-up questions directly?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Shared brief links include inline answer inputs so clients can fill in target dates, budgets, or links and save or copy their replies.',
            },
          },
        ],
      },
      softwareApp,
    ];
  }

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: meta.title,
      description: meta.description,
      url: canonical,
      isPartOf: {
        '@type': 'WebSite',
        name: SITE_NAME,
        url: `${siteUrl}/`,
      },
    },
    softwareApp,
  ];
}
