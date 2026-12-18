import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  CircleHelp,
  Ellipsis,
  FileCheck2,
  FolderOpen,
  Layers3,
  Mail,
  Play,
  ScanLine,
  Wallet,
  Workflow,
} from 'lucide-react';
import { SAMPLE_REQUESTS } from '../data/samples';
import { analyzeRequest } from '../utils/briefAnalyzer';
import { SiteFooter, SiteHeader, shouldInterceptLinkClick } from './SiteChrome';
import { ScopeScene } from './ScopeScene';

const sample = SAMPLE_REQUESTS.find((item) => item.id === 'vague-startup');
const audit = analyzeRequest(sample.text);
const excerpt = sample.text.split('. ')[0] + '.';
const feature = audit.spans.find(
  (s) => s.type === 'confirmed' && s.quote === 'booking form',
);
const time = audit.spans.find(
  (s) => s.type === 'unclear' && s.quote === 'quickly',
);
const budget = audit.pillarAudit.find(
  (p) => p.id === 'budget' && p.status === 'MISSING',
);
const findings = [
  feature && {
    title: 'Booking form',
    span: feature,
    state: 'Confirmed',
    icon: Check,
    pillar: 'Features',
    result: feature.deliverable,
  },
  time && {
    title: 'Quickly',
    span: time,
    state: 'Unclear',
    icon: CircleHelp,
    pillar: 'Timeline',
    result: time.question,
  },
  budget && {
    title: 'Budget',
    state: 'Missing',
    icon: Ellipsis,
    pillar: 'Budget',
    result: budget.missingQuestion,
  },
].filter(Boolean);
const icons = [Layers3, Workflow, CalendarDays, FolderOpen, Wallet, FileCheck2];

export function LandingPage({
  onNavigate,
  onOpenBlankSheet,
  onTrySample,
  hasDraft,
  ...header
}) {
  const [index, select] = useState(0);
  const choice = findings[index];
  const Icon = choice?.icon;
  const span = choice?.span;
  const open = (e) => {
    if (!shouldInterceptLinkClick(e)) return;
    e.preventDefault();
    if (hasDraft) onNavigate('/workspace');
    else onOpenBlankSheet();
  };
  return (
    <div className="home">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <SiteHeader {...header} onNavigate={onNavigate} />
      <main id="main-content">
        <section
          className="hero-wrap"
          data-phase={choice?.state || 'Confirmed'}
        >
          <div className="page-width">
            <div className="hero">
              <div className="pitch">
                <div className="kicker">
                  <ScanLine size={17} />
                  Client scope audit
                </div>
                <h1>
                  Clear scope.
                  <br />
                  <em>Fewer surprises.</em>
                </h1>
                <p>
                  Turn a client message into a project brief. See what’s agreed,
                  what’s vague and what to ask next.
                </p>
                <div className="actions">
                  <a className="primary" href="/workspace" onClick={open}>
                    {hasDraft ? 'Resume audit' : 'Start an audit'}{' '}
                    <ArrowRight size={18} />
                  </a>
                  <button
                    className="secondary"
                    onClick={() => onTrySample(sample)}
                  >
                    <Play size={15} />
                    Try this sample
                  </button>
                </div>
                <div className="mail">
                  <div className="micro">
                    <Mail size={15} />
                    Sample email <span>/</span> Wellness studio
                  </div>
                  <blockquote>
                    “
                    {span ? (
                      <>
                        {excerpt.slice(0, span.start)}
                        <mark key={span.id}>{span.quote}</mark>
                        {excerpt.slice(span.end)}
                      </>
                    ) : (
                      excerpt
                    )}
                    ”
                  </blockquote>
                </div>
              </div>
              <div className="stage">
                <ScopeScene phase={choice?.state || 'Confirmed'} />
                {choice && (
                  <div className="finding" role="status" aria-atomic="true">
                    <div key={choice.state} className="animate-pop-in">
                      <div>
                        <strong>
                          <Icon size={17} />
                          {choice.state}
                        </strong>
                        <span className="micro">{choice.pillar}</span>
                      </div>
                      <p>{choice.result}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div
              className="examples"
              role="group"
              aria-label="Explore the sample findings"
            >
              {findings.map((item, i) => (
                <button
                  key={item.title}
                  data-phase={item.state}
                  aria-pressed={index === i}
                  onClick={() => select(i)}
                >
                  <span className="micro">0{i + 1}</span>
                  <span>
                    {item.title}
                    <small>{item.state}</small>
                  </span>
                  <ArrowUpRight size={19} />
                </button>
              ))}
            </div>
          </div>
        </section>
        <section className="page-width pillars">
          <div className="kicker">The scope check</div>
          <h2>
            Six things to settle <em>before kickoff.</em>
          </h2>
          <div className="pillar-grid">
            {audit.pillarAudit.map((pillar, i) => {
              const Glyph = icons[i] || Layers3;
              return (
                <article key={pillar.id}>
                  <Glyph />
                  <h3>{pillar.title}</h3>
                  <p>{pillar.description}</p>
                </article>
              );
            })}
          </div>
          <div className="endcap">
            <div>
              <h2>Ready to check a request?</h2>
              <p>
                Paste your message, review the evidence and edit your brief.
              </p>
            </div>
            <a className="primary" href="/workspace" onClick={open}>
              Open workspace <ArrowRight size={17} />
            </a>
          </div>
        </section>
      </main>
      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
}
