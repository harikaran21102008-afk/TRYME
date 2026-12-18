import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { PillarAudit } from './PillarAudit';
import { DeliverablesChecklist } from './DeliverablesChecklist';
import { ScoreBreakdown } from './ScoreBreakdown';
import { renderRoute } from '../entry-server';
import { SAMPLE_REQUESTS } from '../data/samples';
import { analyzeRequest } from '../utils/briefAnalyzer';

describe('ScopeGuard light interface', () => {
  it('prerenders the sample and actions without a graphics context', () => {
    const { appHtml } = renderRoute('/');
    expect(appHtml).toContain('Start an audit');
    expect(appHtml).toContain('Try this sample');
    expect(appHtml).toContain('class="poster"');
    expect(appHtml).toContain('<mark>booking form</mark>');
    expect(appHtml).not.toContain('<canvas');
  });

  it('opens the direct workspace empty without loading the homepage scene', () => {
    const { appHtml } = renderRoute('/workspace');
    expect(appHtml).toContain('client-request-input');
    expect(appHtml).toContain('Try the studio sample');
    expect(appHtml).not.toContain('scope-scene');
    expect(appHtml.match(/role="tab"/g)).toHaveLength(4);
  });

  it('keeps source offsets and missing data distinct in the demo', () => {
    const { text } = SAMPLE_REQUESTS.find(
      (item) => item.id === 'vague-startup',
    );
    const { spans, pillarAudit } = analyzeRequest(text);
    for (const [quote, type] of [
      ['booking form', 'confirmed'],
      ['quickly', 'unclear'],
    ]) {
      const span = spans.find((s) => s.quote === quote);
      expect(span.type).toBe(type);
      expect(text.slice(span.start, span.end)).toBe(quote);
    }
    const budget = pillarAudit.find((p) => p.id === 'budget');
    expect(budget.status).toBe('MISSING');
    expect(budget.findings).toEqual([]);
  });

  it('shows readiness as the percentage of confirmed areas', () => {
    const result = analyzeRequest(SAMPLE_REQUESTS[0].text);
    const html = renderToString(<ScoreBreakdown {...result} />);
    expect(html).toContain('17%');
    expect(html).toContain('1 of 6 areas confirmed');
  });

  it('retains the dial and all six areas during reanalysis', () => {
    const result = analyzeRequest(SAMPLE_REQUESTS[0].text);
    const html = renderToString(<ScoreBreakdown {...result} pending />);
    expect(html).toContain('Checking scope');
    expect(html.match(/<button/g)).toHaveLength(6);
    expect(html.match(/disabled=""/g)).toHaveLength(6);
    expect(html).toContain('17%');
  });

  it('links the highlighted phrase to its audit row without inventing a budget quote', () => {
    const result = analyzeRequest(SAMPLE_REQUESTS[0].text);
    const span = result.spans.find((item) => item.quote === 'booking form');
    const html = renderToString(
      <PillarAudit {...result} selectedSpanId={span.id} />,
    );
    expect(html).toContain('id="pillar-features"');
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(html).toContain('approved budget range');
  });

  it('shows progress for a partly completed checklist and handles zero items', () => {
    const items = [
      { id: 'a', label: 'Design', checked: true },
      { id: 'b', label: 'Build', checked: false },
    ];
    const progress = renderToString(<DeliverablesChecklist items={items} />);
    expect(progress).toContain('scaleX(0.5)');
    expect(renderToString(<DeliverablesChecklist items={[]} />)).toContain(
      'scaleX(0)',
    );
  });
});
