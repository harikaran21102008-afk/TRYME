/**
 * ScopeGuard Deterministic NLP & Rule-Based Scope Auditor
 *
 * Epistemic Honesty Guarantee:
 * - Zero external API calls, 100% deterministic client-side parsing.
 * - Never invents unstated details.
 * - Every CONFIRMED and UNCLEAR finding cites an exact substring (`text.slice(start, end)`).
 * - Unresolved or unmentioned fields are explicitly labeled "To be confirmed".
 */

import RULES_CONFIG from '../data/rules.json';

export const PILLARS = RULES_CONFIG.pillars;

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

function formatTemplate(template, matchText) {
  if (!template) return null;
  return template
    .replaceAll('{matchCap}', capitalizeFirst(matchText))
    .replaceAll('{match}', matchText);
}

/**
 * Pattern rules for CONFIRMED facts loaded from shared src/data/rules.json.
 * Priority helps resolve overlaps (higher priority wins).
 */
const CONFIRMED_RULES = RULES_CONFIG.confirmedRules.map((r) => ({
  pillar: r.pillar,
  priority: r.priority,
  regex: new RegExp(r.pattern, r.caseInsensitive ? 'gi' : 'g'),
  label: (m) => formatTemplate(r.labelTemplate, m),
  explanation: (m) => formatTemplate(r.explanationTemplate, m),
  deliverable: r.deliverableTemplate
    ? (m) => formatTemplate(r.deliverableTemplate, m)
    : null,
}));

/**
 * Pattern rules for UNCLEAR / VAGUE / UNRESOLVED wording loaded from shared src/data/rules.json.
 */
const UNCLEAR_RULES = RULES_CONFIG.unclearRules.map((r) => ({
  pillar: r.pillar,
  priority: r.priority,
  risk: r.risk,
  regex: new RegExp(r.pattern, r.caseInsensitive ? 'gi' : 'g'),
  label: (m) => formatTemplate(r.labelTemplate, m),
  explanation: (m) => formatTemplate(r.explanationTemplate, m),
  question: (m) => formatTemplate(r.questionTemplate, m),
}));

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

const NEGATION_PREFIX_REGEX = new RegExp(RULES_CONFIG.negationPattern, 'i');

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
