/**
 * ScopeGuard Deterministic NLP & Rule-Based Scope Auditor
 *
 * Epistemic Honesty Guarantee:
 * - Zero external API calls, 100% deterministic client-side parsing.
 * - Never invents unstated details.
 * - Every CONFIRMED and UNCLEAR finding cites an exact substring (`text.slice(start, end)`).
 * - Unresolved or unmentioned fields are explicitly labeled "To be confirmed".
 */

export const PILLARS = [
  {
    id: 'scope',
    title: 'Scope & Deliverables',
    shortTitle: 'Scope',
    description: 'Concrete artifacts, page counts, and deliverable boundaries.',
    missingRisk: 'High',
    missingQuestion:
      'What exact deliverables and page/screen counts are included in this phase (e.g., specific pages, components, or platforms)?',
  },
  {
    id: 'features',
    title: 'Features & Functionality',
    shortTitle: 'Features',
    description: 'Interactive capabilities, integrations, and user workflows.',
    missingRisk: 'High',
    missingQuestion:
      'Which specific functional features, third-party integrations, and user workflows must work at launch?',
  },
  {
    id: 'timeline',
    title: 'Timeline & Deadlines',
    shortTitle: 'Timeline',
    description: 'Target launch date, milestones, and review windows.',
    missingRisk: 'High',
    missingQuestion:
      'What is your target launch date, and are there any fixed external deadlines or intermediate review milestones?',
  },
  {
    id: 'content',
    title: 'Content & Assets Ownership',
    shortTitle: 'Content',
    description: 'Who provides copywriting, photography, branding, and designs.',
    missingRisk: 'Medium',
    missingQuestion:
      'Who is responsible for providing final copy, photography/media, brand guidelines, and any existing design files?',
  },
  {
    id: 'budget',
    title: 'Budget & Constraints',
    shortTitle: 'Budget',
    description: 'Approved budget range, tech stack, and compliance constraints.',
    missingRisk: 'High',
    missingQuestion:
      'What is the approved budget range, and are there required tech stack, hosting, or compliance constraints?',
  },
  {
    id: 'acceptance',
    title: 'Definition of Done / Acceptance',
    shortTitle: 'Sign-off',
    description: 'Testing, revision rounds, browser/device targets, and sign-off criteria.',
    missingRisk: 'Medium',
    missingQuestion:
      'What are the acceptance criteria for sign-off (e.g., revision rounds, device/browser support, performance targets, handoff docs)?',
  },
];

/**
 * Segment text into sentences while preserving exact `start` and `end` character indices.
 */
export function segmentSentences(text) {
  if (!text) return [];
  const sentences = [];
  // Match non-whitespace chunks ending with sentence punctuation or newline/end-of-string
  const regex = /[^\s][\s\S]*?(?:[.!?]+(?=\s|$)|[\r\n]+|$)/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    const raw = match[0];
    const trimmed = raw.trimEnd();
    if (!trimmed) continue;
    const start = match.index;
    const end = start + trimmed.length;
    sentences.push({
      text: text.slice(start, end),
      start,
      end,
    });
  }
  return sentences;
}

/**
 * Pattern rules for CONFIRMED facts (concrete, verifiable statements).
 * Priority helps resolve overlaps (higher priority wins).
 */
const CONFIRMED_RULES = [
  // Scope & Deliverables
  {
    pillar: 'scope',
    priority: 95,
    regex: /\b\d+\s+(?:pages?|screens?|views?|templates?|sections?|sprints?|rounds?)\b/gi,
    label: (m) => `Explicit count: "${m}"`,
    explanation: (m) => `Confirmed explicit quantity "${m}" stated directly in the request.`,
    deliverable: (m) => `${m} (as specified)`,
  },
  {
    pillar: 'scope',
    priority: 90,
    regex:
      /\b(?:e-?commerce\s+store\s+redesign|website\s+redesign|web\s+app(?:lication)?|mobile\s+app(?:lication)?|landing\s+page|admin\s+panel|client\s+portal|dashboard|marketing\s+site|portfolio\s+site|blog|CMS)\b/gi,
    label: (m) => `Deliverable: ${m}`,
    explanation: (m) => `Confirmed deliverable "${m}" explicitly requested.`,
    deliverable: (m) => capitalizeFirst(m),
  },
  {
    pillar: 'scope',
    priority: 88,
    regex:
      /\b(?:Home|About(?:\s+Us)?|Services|Contact(?:\s+Us)?|Shop|Store|Product\s+Details?|Cart|Checkout|Pricing|FAQ|Blog|Portfolio|Case\s+Studies|Login|Signup)\b(?=\s*(?:,|and\b|or\b|so\b|for\b|page|view|\.|;|$))/g,
    label: (m) => `Named page: ${m}`,
    explanation: (m) => `Confirmed named page/section "${m}" listed in the request.`,
    deliverable: (m) => `${m} page`,
  },

  // Features & Functionality
  {
    pillar: 'features',
    priority: 92,
    regex:
      /\b(?:booking\s+form|contact\s+form|lead\s+capture\s+form|user\s+(?:login|auth(?:entication)?|signup|registration)|payment\s+(?:processing|integration)|product\s+filtering(?:\s+by\s+[\w\s]+)?|subscription\s+option(?:\s+for\s+[\w\s]+)?|recurring\s+orders|search\s+(?:and\s+)?filter(?:ing)?|calendar\s+sync|email\s+notifications?|push\s+notifications?|role-based\s+access|analytics|multi-?language|API\s+integration|CRM\s+integration|OAuth|SSO|GA4|Google\s+Analytics|HubSpot|Zapier|Stripe|PayPal|Shopify(?:\s+Plus)?|WordPress|Webflow)\b/gi,
    label: (m) => `Feature: ${m}`,
    explanation: (m) => `Confirmed functional requirement "${m}" explicitly requested.`,
    deliverable: (m) => `${capitalizeFirst(m)} functionality`,
  },

  // Timeline & Deadlines
  {
    pillar: 'timeline',
    priority: 94,
    regex:
      /\b(?:by\s+(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|end\s+of\s+(?:the\s+)?(?:week|month|year)|EOD|EOW|EOM|Q[1-4]|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s*\d{4})?)|(?:in|within)\s+\d+\s+(?:days?|weeks?|months?)|before\s+(?:the\s+)?[\w\s]{2,25}?\s+next\s+(?:week|month)|next\s+(?:Monday|Tuesday|Wednesday|Thursday|Friday)|on\s+\d{4}-\d{2}-\d{2}|Q[1-4]\s+\d{4})\b/gi,
    label: (m) => `Timeline: ${m}`,
    explanation: (m) => `Confirmed explicit timeframe or deadline "${m}".`,
  },

  // Budget & Constraints
  {
    pillar: 'budget',
    priority: 96,
    regex:
      /(?:[$£€]\s?\d{1,3}(?:,\d{3})*(?:\.\d{2})?(?:k|K)?(?:\s*\/\s*(?:hr|hour|mo|month))?|\b\d{1,3}(?:,\d{3})*\s?(?:USD|EUR|GBP|CAD|AUD)(?:\s*\/\s*(?:hr|hour|mo|month))?|\b\d+\s+hours?(?:\s*\/\s*(?:week|month))?|\bbudget\s+(?:is|of)\s+[$£€]?\d[\d,.kK]*(?:\s*\/\s*(?:hr|hour|mo|month))?)/gi,
    label: (m) => `Budget: ${m}`,
    explanation: (m) => `Confirmed explicit budget or capacity figure "${m}".`,
  },
  {
    pillar: 'budget',
    priority: 85,
    regex:
      /\b(?:WCAG\s*(?:2\.\d\s*)?AA|GDPR\s+compliant|HIPAA\s+compliant|hosted\s+on\s+[\w.-]+|built\s+(?:in|with|on)\s+(?:React|Next\.js|Webflow|WordPress|Shopify|Vue)|mobile-first)\b/gi,
    label: (m) => `Constraint: ${m}`,
    explanation: (m) => `Confirmed technical or compliance constraint "${m}".`,
  },

  // Content & Assets Ownership
  {
    pillar: 'content',
    priority: 91,
    regex:
      /\b(?:we(?:'ll|\s+will)?\s+(?:provide|supply|send)\s+(?:the\s+)?(?:copy|content|text|images|photos|photography|assets|logo|branding|designs?)|client\s+(?:provides|supplies)\s+[\w\s,]+|(?:we\s+)?already\s+have\s+(?:Figma(?:\s+designs?)?|a\s+logo|brand\s+guidelines|copy|photos)|need\s+you\s+to\s+(?:write\s+copy|create\s+(?:a\s+)?logo|source\s+photos)|brand\s+guidelines\s+attached)\b/gi,
    label: (m) => `Asset ownership: ${m}`,
    explanation: (m) => `Confirmed content or asset responsibility "${m}".`,
  },

  // Definition of Done / Acceptance
  {
    pillar: 'acceptance',
    priority: 91,
    regex:
      /\b(?:\d+\s+rounds?\s+of\s+revisions?|user\s+acceptance\s+testing|UAT|staging\s+(?:review|sign-?off)|legal\s+review|brand\s+team\s+approval|stakeholder\s+sign-?off|Lighthouse\s+score\s*(?:>|>=|above|of)\s*\d+|handoff\s+(?:documentation|session|training)|responsive\s+on\s+(?:mobile\s+and\s+desktop|desktop\s+and\s+mobile)|deployed\s+to\s+production)\b/gi,
    label: (m) => `Acceptance: ${m}`,
    explanation: (m) => `Confirmed acceptance or handoff criterion "${m}".`,
  },
];

/**
 * Pattern rules for UNCLEAR / VAGUE / UNRESOLVED wording.
 */
const UNCLEAR_RULES = [
  // Unresolved / deferred decisions (High risk)
  {
    pillar: 'features',
    priority: 98,
    risk: 'High',
    regex: /\bhaven't\s+decided\s+on\s+(?:the\s+)?[\w\s-]+?(?:\s+yet)?(?=[,.;]|$)/gi,
    label: (m) => `Unresolved decision: "${m}"`,
    explanation: (m) =>
      `Explicitly unresolved decision ("${m}") — blocks technical architecture and estimation until confirmed.`,
    question: (m) =>
      `You mentioned "${m}" — which specific option or provider should we plan to integrate?`,
  },
  {
    pillar: 'content',
    priority: 98,
    risk: 'High',
    regex: /\b(?:we'll|we\s+will)\s+figure\s+out\s+[\w\s,&-]+?(?:\s+later)?(?=[,.;]|$)/gi,
    label: (m) => `Deferred ownership: "${m}"`,
    explanation: (m) =>
      `Deferred responsibility ("${m}") — content and asset delays are the #1 cause of launch slippage.`,
    question: (m) =>
      `Regarding "${m}", who will own copywriting and photography, and when will final assets be delivered?`,
  },

  // Vague Design / Aesthetic Buzzwords (Medium risk)
  {
    pillar: 'scope',
    priority: 82,
    risk: 'Medium',
    regex: /\b(?:modern|clean\s+UI|clean|sleek|fresh|minimalist|stunning|professional|user-friendly|intuitive|nice|good-looking|pop|cutting-edge|world-class)\b/gi,
    label: (m) => `Vague term '${m}'`,
    explanation: (m) =>
      `Vague term '${m}' — subjective aesthetic descriptor that does not specify visual references, design system, layout density, or UI patterns.`,
    question: (m) =>
      `What does "${m}" mean for your brand? Can you share 2–3 reference sites or existing brand guidelines?`,
  },
  {
    pillar: 'scope',
    priority: 84,
    risk: 'Medium',
    regex: /\b(?:similar\s+to\s+[\w\s]+?(?=[,.;!]|$)|something\s+like\s+[\w\s]+?(?=[,.;!]|$))/gi,
    label: (m) => `Unbounded reference: "${m}"`,
    explanation: (m) =>
      `Unbounded comparison ("${m}") — does not specify which exact layouts, features, or quality bar to match.`,
    question: (m) =>
      `When you say "${m}", which specific examples or features from those sites do you want to replicate?`,
  },

  // Vague Timeline Buzzwords (High risk)
  {
    pillar: 'timeline',
    priority: 89,
    risk: 'High',
    regex: /\b(?:ASAP|as\s+soon\s+as\s+possible|quickly|fast|soon|urgent|rush|right\s+away|shortly)\b/gi,
    label: (m) => `Vague timeline '${m}'`,
    explanation: (m) =>
      `Vague urgency term '${m}' — gives no calendar date, sprint duration, or hard launch constraint.`,
    question: (m) =>
      `You noted "${m}" — what is the exact target calendar date for launch, and what drives that deadline?`,
  },

  // Vague Scope / Complexity Buzzwords (High risk)
  {
    pillar: 'scope',
    priority: 86,
    risk: 'High',
    regex: /\b(?:simple|basic|standard|nothing\s+crazy|a\s+few\s+pages|some\s+features|etc\.|and\s+more|things\s+like\s+that)\b/gi,
    label: (m) => `Ambiguous scope '${m}'`,
    explanation: (m) =>
      `Ambiguous scope phrase '${m}' — hides unstated pages, edge cases, or feature expectations that cause scope creep.`,
    question: (m) =>
      `Could you clarify what is included (and excluded) by "${m}" so we can lock down the exact deliverables list?`,
  },

  // Vague Budget Buzzwords (High risk)
  {
    pillar: 'budget',
    priority: 90,
    risk: 'High',
    regex: /\b(?:budget\s+is\s+flexible|flexible\s+budget|affordable|reasonable|cheap|ballpark|TBD|not\s+sure\s+yet)\b/gi,
    label: (m) => `Vague budget '${m}'`,
    explanation: (m) =>
      `Unclear budget signal '${m}' — provides no numeric ceiling or range to calibrate scope and architecture.`,
    question: (m) =>
      `You mentioned "${m}" — what is your target budget range so we can propose the right level of fidelity?`,
  },

  // Vague Acceptance / Responsiveness without targets (Low/Medium risk)
  {
    pillar: 'acceptance',
    priority: 78,
    risk: 'Low',
    regex: /\b(?:responsive|scalable|robust|seamless)\b/gi,
    label: (m) => `Unbounded quality '${m}'`,
    explanation: (m) =>
      `Unbounded technical adjective '${m}' — lacks measurable acceptance criteria (e.g., breakpoints, load targets, or browser matrix).`,
    question: (m) =>
      `For "${m}", are there specific devices, browsers, or performance benchmarks required for sign-off?`,
  },
];

function capitalizeFirst(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Resolve overlapping spans: sort by priority desc, then length desc, then start asc.
 * Keep only non-overlapping spans, then return sorted by start asc.
 */
function resolveOverlaps(candidates) {
  const sorted = [...candidates].sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    const lenDiff = b.end - b.start - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    return a.start - b.start;
  });

  const accepted = [];
  for (const cand of sorted) {
    const overlaps = accepted.some(
      (item) => !(cand.end <= item.start || cand.start >= item.end)
    );
    if (!overlaps) {
      accepted.push(cand);
    }
  }

  return accepted.sort((a, b) => a.start - b.start);
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const NEGATION_PREFIX_REGEX =
  /\b(?:no|not|don't\s+need|do\s+not\s+need|won't\s+need|without|exclude|excluding|skip)\s+(?:a\s+|an\s+|the\s+|any\s+)?$/i;

function getNegatedStart(text, matchStart, sentenceStart = 0) {
  const floor = Math.max(sentenceStart, matchStart - 32);
  const lookback = text.slice(floor, matchStart);
  const negMatch = lookback.match(NEGATION_PREFIX_REGEX);
  if (!negMatch) return null;
  return matchStart - negMatch[0].length;
}

function findSentenceStart(sentences, index) {
  for (const s of sentences) {
    if (index >= s.start && index <= s.end) return s.start;
  }
  return 0;
}

function normalizeCustomEntry(entry) {
  if (typeof entry === 'string') {
    return { keyword: entry.trim(), pillar: 'scope' };
  }
  return {
    keyword: (entry?.keyword || '').trim(),
    pillar: entry?.pillar || 'scope',
  };
}

/**
 * Main deterministic analyzer entry point.
 * @param {string} rawText
 * @param {{ confirmedKeywords?: Array<string | {keyword: string, pillar: string}>, unclearKeywords?: Array<string | {keyword: string, pillar: string}> }} [customRules]
 * @returns {object} Complete audit, highlights, zero-assumption draft brief, deliverables, and questions
 */
export function analyzeRequest(rawText, customRules = {}) {
  const text = typeof rawText === 'string' ? rawText : '';
  const trimmed = text.trim();

  if (!trimmed) {
    return buildEmptyAnalysis();
  }

  const sentences = segmentSentences(text);
  const candidates = [];
  let seq = 0;

  // Run confirmed rules (with sentence-bounded negation / out-of-scope detection)
  for (const rule of CONFIRMED_RULES) {
    const regex = new RegExp(rule.regex.source, rule.regex.flags);
    let match;
    while ((match = regex.exec(text)) !== null) {
      const sentenceStart = findSentenceStart(sentences, match.index);
      const negatedStart = getNegatedStart(text, match.index, sentenceStart);
      const start = negatedStart !== null ? negatedStart : match.index;
      const end = match.index + match[0].length;
      const quote = text.slice(start, end);
      const isExcluded = negatedStart !== null;

      candidates.push({
        id: `span-${++seq}`,
        start,
        end,
        quote,
        type: 'confirmed',
        excluded: isExcluded,
        pillar: rule.pillar,
        priority: isExcluded ? rule.priority + 3 : rule.priority,
        label: isExcluded ? `Out of Scope: "${quote}"` : rule.label(quote),
        explanation: isExcluded
          ? `Confirmed exclusion ("${quote}") — explicitly stated as NOT required in this scope.`
          : rule.explanation(quote),
        deliverable: isExcluded
          ? null
          : rule.deliverable
          ? rule.deliverable(quote)
          : null,
      });
    }
  }

  // Run custom confirmed keywords
  for (const rawEntry of customRules?.confirmedKeywords || []) {
    const { keyword, pillar } = normalizeCustomEntry(rawEntry);
    if (!keyword) continue;
    const regex = new RegExp(`\\b${escapeRegex(keyword)}\\b`, 'gi');
    let match;
    while ((match = regex.exec(text)) !== null) {
      const sentenceStart = findSentenceStart(sentences, match.index);
      const negatedStart = getNegatedStart(text, match.index, sentenceStart);
      const start = negatedStart !== null ? negatedStart : match.index;
      const end = match.index + match[0].length;
      const quote = text.slice(start, end);
      const isExcluded = negatedStart !== null;

      candidates.push({
        id: `span-${++seq}`,
        start,
        end,
        quote,
        type: 'confirmed',
        excluded: isExcluded,
        pillar,
        priority: isExcluded ? 99 : 97,
        label: isExcluded
          ? `Out of Scope: "${quote}"`
          : `Custom deliverable: ${quote}`,
        explanation: isExcluded
          ? `Confirmed exclusion ("${quote}") matched from your custom dictionary.`
          : `Matched custom confirmed term "${quote}" from your dictionary.`,
        deliverable: isExcluded ? null : capitalizeFirst(quote),
      });
    }
  }

  // Run unclear rules
  for (const rule of UNCLEAR_RULES) {
    const regex = new RegExp(rule.regex.source, rule.regex.flags);
    let match;
    while ((match = regex.exec(text)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      const quote = text.slice(start, end);
      candidates.push({
        id: `span-${++seq}`,
        start,
        end,
        quote,
        type: 'unclear',
        pillar: rule.pillar,
        priority: rule.priority,
        risk: rule.risk,
        label: rule.label(quote),
        explanation: rule.explanation(quote),
        question: rule.question(quote),
      });
    }
  }

  // Run custom unclear buzzwords
  for (const rawEntry of customRules?.unclearKeywords || []) {
    const { keyword, pillar } = normalizeCustomEntry(rawEntry);
    if (!keyword) continue;
    const regex = new RegExp(`\\b${escapeRegex(keyword)}\\b`, 'gi');
    let match;
    while ((match = regex.exec(text)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      const quote = text.slice(start, end);
      candidates.push({
        id: `span-${++seq}`,
        start,
        end,
        quote,
        type: 'unclear',
        pillar,
        priority: 97,
        risk: 'Medium',
        label: `Custom vague term '${quote}'`,
        explanation: `Flagged by your custom buzzword dictionary ("${quote}") — requires explicit client definition.`,
        question: `You used the term "${quote}" — could you define the exact requirements or measurable criteria behind it?`,
      });
    }
  }

  const spans = resolveOverlaps(candidates);

  // Build 6-Pillar Audit
  const pillarAudit = PILLARS.map((pillar) => {
    const pillarSpans = spans.filter((s) => s.pillar === pillar.id);
    const confirmed = pillarSpans.filter((s) => s.type === 'confirmed');
    const unclear = pillarSpans.filter((s) => s.type === 'unclear');

    let status = 'MISSING';
    if (confirmed.length > 0 && unclear.length === 0) {
      status = 'CONFIRMED';
    } else if (confirmed.length > 0 && unclear.length > 0) {
      status = 'UNCLEAR';
    } else if (unclear.length > 0) {
      status = 'UNCLEAR';
    }

    return {
      ...pillar,
      status,
      confirmed,
      unclear,
      findings: pillarSpans,
    };
  });

  // Build Zero-Assumption Draft Brief (strictly from CONFIRMED findings; otherwise "To be confirmed")
  const byPillar = Object.fromEntries(pillarAudit.map((p) => [p.id, p]));
  const formatConfirmedQuotes = (pillarId, fallback = 'To be confirmed') => {
    const items = byPillar[pillarId]?.confirmed || [];
    if (items.length === 0) return fallback;
    const unique = [];
    const seen = new Set();
    for (const item of items) {
      const key = item.quote.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(`"${item.quote}"`);
      }
    }
    return `Confirmed from request: ${unique.join(', ')}.`;
  };

  const scopeConfirmed = (byPillar.scope?.confirmed || []).filter((c) => !c.excluded);
  const excludedItems = spans.filter((s) => s.excluded);

  const draftBrief = {
    overview:
      scopeConfirmed.length > 0
        ? `Project focused on ${scopeConfirmed
            .slice(0, 3)
            .map((c) => `"${c.quote}"`)
            .join(', ')}. Unstated details remain To be confirmed.`
        : 'To be confirmed',
    deliverables: formatConfirmedQuotes('scope'),
    functionalScope: formatConfirmedQuotes('features'),
    timeline: formatConfirmedQuotes('timeline'),
    contentOwnership: formatConfirmedQuotes('content'),
    budgetConstraints: formatConfirmedQuotes('budget'),
    acceptanceCriteria: formatConfirmedQuotes('acceptance'),
    outOfScope:
      excludedItems.length > 0
        ? `Explicitly excluded by client: ${excludedItems
            .map((e) => `"${e.quote}"`)
            .join(', ')}.`
        : 'None explicitly stated (To be confirmed)',
  };

  // Build Interactive Deliverables Checklist strictly from confirmed deliverables + flagged verification items
  const deliverablesChecklist = [];
  const seenDeliverables = new Set();

  for (const span of spans) {
    if (span.type === 'confirmed' && span.deliverable) {
      const normalized = span.deliverable.toLowerCase();
      if (!seenDeliverables.has(normalized)) {
        seenDeliverables.add(normalized);
        deliverablesChecklist.push({
          id: `deliv-${span.id}`,
          label: span.deliverable,
          quote: span.quote,
          checked: false,
          status: 'confirmed',
        });
      }
    }
  }

  for (const pillar of pillarAudit) {
    if (pillar.status === 'MISSING') {
      deliverablesChecklist.push({
        id: `tbc-${pillar.id}`,
        label: `[To be confirmed] Define ${pillar.title}`,
        quote: null,
        checked: false,
        status: 'tbc',
      });
    } else if (pillar.status === 'UNCLEAR' && pillar.confirmed.length === 0) {
      deliverablesChecklist.push({
        id: `tbc-${pillar.id}`,
        label: `[To be confirmed] Clarify ${pillar.title} (${pillar.unclear
          .map((u) => `"${u.quote}"`)
          .slice(0, 2)
          .join(', ')})`,
        quote: pillar.unclear[0]?.quote || null,
        checked: false,
        status: 'tbc',
      });
    }
  }

  // Build Prioritised Client Clarification Questions (High -> Medium -> Low)
  const questions = [];
  const seenQuestions = new Set();

  // 1. Questions from every UNCLEAR span
  for (const span of spans) {
    if (span.type === 'unclear' && span.question) {
      const key = span.quote.toLowerCase();
      if (!seenQuestions.has(key)) {
        seenQuestions.add(key);
        questions.push({
          id: `q-${span.id}`,
          risk: span.risk || 'Medium',
          pillar: byPillar[span.pillar]?.shortTitle || span.pillar,
          sourceQuote: span.quote,
          question: span.question,
        });
      }
    }
  }

  // 2. Questions from every MISSING pillar
  for (const pillar of pillarAudit) {
    if (pillar.status === 'MISSING') {
      questions.push({
        id: `q-missing-${pillar.id}`,
        risk: pillar.missingRisk,
        pillar: pillar.shortTitle,
        sourceQuote: null,
        question: pillar.missingQuestion,
      });
    }
  }

  const riskOrder = { High: 0, Medium: 1, Low: 2 };
  questions.sort((a, b) => (riskOrder[a.risk] ?? 9) - (riskOrder[b.risk] ?? 9));

  // Summary metrics & Scope Risk Breakdown
  const confirmedCount = spans.filter((s) => s.type === 'confirmed').length;
  const unclearCount = spans.filter((s) => s.type === 'unclear').length;
  const missingPillarsCount = pillarAudit.filter((p) => p.status === 'MISSING').length;
  const confirmedPillarsCount = pillarAudit.filter((p) => p.status === 'CONFIRMED').length;
  const unclearPillarsCount = pillarAudit.filter((p) => p.status === 'UNCLEAR').length;

  const totalSignals = confirmedCount + unclearCount;
  const ambiguityRate =
    totalSignals > 0 ? Math.round((unclearCount / totalSignals) * 100) : 100;
  const clarityScore = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        ((confirmedPillarsCount * 1 + unclearPillarsCount * 0.35) / PILLARS.length) *
          100 -
          Math.min(25, unclearCount * 2)
      )
    )
  );
  const highRiskCount = questions.filter((q) => q.risk === 'High').length;
  const riskLevel =
    highRiskCount >= 3 || missingPillarsCount >= 3
      ? 'High'
      : highRiskCount >= 1 || unclearCount >= 2
      ? 'Moderate'
      : 'Low';

  return {
    isEmpty: false,
    text,
    sentences,
    spans,
    pillarAudit,
    draftBrief,
    deliverablesChecklist,
    questions,
    stats: {
      confirmedCount,
      unclearCount,
      missingPillarsCount,
      confirmedPillarsCount,
      unclearPillarsCount,
      totalPillars: PILLARS.length,
      readinessScore: Math.round((confirmedPillarsCount / PILLARS.length) * 100),
      clarityScore,
      ambiguityRate,
      riskLevel,
      highRiskCount,
    },
  };
}

function buildEmptyAnalysis() {
  return {
    isEmpty: true,
    text: '',
    sentences: [],
    spans: [],
    pillarAudit: PILLARS.map((p) => ({
      ...p,
      status: 'MISSING',
      confirmed: [],
      unclear: [],
      findings: [],
    })),
    draftBrief: {
      overview: 'To be confirmed',
      deliverables: 'To be confirmed',
      functionalScope: 'To be confirmed',
      timeline: 'To be confirmed',
      contentOwnership: 'To be confirmed',
      budgetConstraints: 'To be confirmed',
      acceptanceCriteria: 'To be confirmed',
      outOfScope: 'None explicitly stated (To be confirmed)',
    },
    deliverablesChecklist: [],
    questions: [],
    stats: {
      confirmedCount: 0,
      unclearCount: 0,
      missingPillarsCount: PILLARS.length,
      confirmedPillarsCount: 0,
      unclearPillarsCount: 0,
      totalPillars: PILLARS.length,
      readinessScore: 0,
      clarityScore: 0,
      ambiguityRate: 0,
      riskLevel: 'High',
      highRiskCount: 0,
    },
  };
}
