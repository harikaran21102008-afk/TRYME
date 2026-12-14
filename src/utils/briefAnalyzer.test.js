import { describe, it, expect } from 'vitest';
import { analyzeRequest, segmentSentences } from './briefAnalyzer';
import { SAMPLE_REQUESTS } from '../data/samples';

describe('briefAnalyzer', () => {
  it('returns To be confirmed defaults for empty input', () => {
    const res = analyzeRequest('   ');
    expect(res.isEmpty).toBe(true);
    expect(res.spans).toEqual([]);
    expect(res.draftBrief.overview).toBe('To be confirmed');
    expect(res.draftBrief.timeline).toBe('To be confirmed');
    expect(res.draftBrief.budgetConstraints).toBe('To be confirmed');
    expect(res.stats.missingPillarsCount).toBe(6);
  });

  it('preserves exact non-overlapping substring indices across all sample presets', () => {
    for (const sample of SAMPLE_REQUESTS) {
      const res = analyzeRequest(sample.text);
      expect(res.isEmpty).toBe(false);

      for (let i = 0; i < res.spans.length; i++) {
        const span = res.spans[i];
        expect(sample.text.slice(span.start, span.end)).toBe(span.quote);
        if (i > 0) {
          expect(res.spans[i - 1].end).toBeLessThanOrEqual(span.start);
        }
      }
    }
  });

  it('detects negated deliverables as Out of Scope and omits them from checklist', () => {
    const text = 'Build a landing page. We do not need a blog and no user login.';
    const res = analyzeRequest(text);

    const excluded = res.spans.filter((s) => s.excluded);
    expect(excluded.length).toBe(2);
    expect(excluded.map((e) => e.quote)).toEqual([
      'do not need a blog',
      'no user login',
    ]);
    expect(res.draftBrief.outOfScope).toContain('do not need a blog');
    expect(res.draftBrief.outOfScope).toContain('no user login');

    const deliverableLabels = res.deliverablesChecklist.map((d) => d.label);
    expect(deliverableLabels).toContain('Landing page');
    expect(deliverableLabels).not.toContain('Blog');
    expect(deliverableLabels).not.toContain('User login functionality');
  });

  it('scopes negation to sentence boundaries so prior sentence "No." does not negate next sentence', () => {
    const text = 'No. We need a blog and booking form.';
    const sentences = segmentSentences(text);
    expect(sentences.length).toBe(2);

    const res = analyzeRequest(text);
    const blogSpan = res.spans.find((s) => s.quote.toLowerCase() === 'blog');
    expect(blogSpan).toBeDefined();
    expect(blogSpan.excluded).toBe(false);
  });

  it('applies pillar-aware custom rules for confirmed deliverables and unclear buzzwords', () => {
    const text = 'Needs SOC2 compliance and a viral launch.';
    const res = analyzeRequest(text, {
      confirmedKeywords: [{ keyword: 'SOC2', pillar: 'acceptance' }],
      unclearKeywords: [{ keyword: 'viral', pillar: 'scope' }],
    });

    const soc2 = res.spans.find((s) => s.quote === 'SOC2');
    expect(soc2).toBeDefined();
    expect(soc2.type).toBe('confirmed');
    expect(soc2.pillar).toBe('acceptance');

    const viral = res.spans.find((s) => s.quote === 'viral');
    expect(viral).toBeDefined();
    expect(viral.type).toBe('unclear');
    expect(viral.pillar).toBe('scope');
  });

  it('detects hourly budgets, SaaS integrations, and stakeholder sign-off cues', () => {
    const text =
      'Needs OAuth and HubSpot integration. Budget is $120/hr with legal review before launch.';
    const res = analyzeRequest(text);
    const quotes = res.spans.map((s) => s.quote);
    expect(quotes).toContain('OAuth');
    expect(quotes).toContain('HubSpot');
    expect(quotes.some((q) => q.includes('$120/hr'))).toBe(true);
    expect(quotes).toContain('legal review');
  });
});
