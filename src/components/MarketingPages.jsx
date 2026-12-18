import { ArrowRight, CheckCircle2, FileText, Share2, SlidersHorizontal } from 'lucide-react';
import { PILLARS } from '../utils/briefAnalyzer';
import { SAMPLE_REQUESTS } from '../data/samples';
import { SiteFooter, SiteHeader, shouldInterceptLinkClick } from './SiteChrome';

const PILLAR_LABELS = {
  acceptance: 'Launch & Sign-off',
};

const CAPABILITIES = [
  {
    icon: CheckCircle2,
    title: 'Exact Verbatim Highlighting',
    body: 'Every confirmed requirement and vague buzzword links directly to exact character offsets in the client message.',
  },
  {
    icon: FileText,
    title: 'Editable Project Summary',
    body: 'Auto-populates confirmed scope while leaving unstated timelines, budgets, or asset owners marked To be confirmed.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Custom Keyword Rules',
    body: 'Add agency-specific deliverables or red-flag phrases mapped to any of the six scope pillars.',
  },
  {
    icon: Share2,
    title: 'Shareable Client Q&A Links',
    body: 'Send a calm read-only link where clients can answer prioritized follow-up questions inline and save or copy replies.',
  },
];

const FAQS = [
  {
    q: 'Does ScopeGuard use AI to guess missing project details?',
    a: 'No. ScopeGuard uses deterministic pattern matching anchored to exact character offsets in the source text and explicitly marks unstated requirements To be confirmed.',
  },
  {
    q: 'What are the six scope pillars?',
    a: 'ScopeGuard evaluates Scope & Deliverables, Features & Functionality, Timeline & Deadlines, Content & Assets Ownership, Budget & Constraints, and Launch & Sign-off.',
  },
  {
    q: 'Can clients reply to follow-up questions directly?',
    a: 'Yes. Shared brief links include inline answer inputs so clients can fill in target dates, budgets, or links and save or copy their replies.',
  },
];

export function FeaturesPage({
  onNavigate,
  historyCount,
  onOpenHistory,
  backendOnline,
}) {
  const handleLink = (e, href) => {
    if (onNavigate && shouldInterceptLinkClick(e)) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  return (
    <div className="secondary-page min-h-screen bg-[#ffffff] text-[#101f3b]">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <SiteHeader
        currentPath="/features"
        onNavigate={onNavigate}
        historyCount={historyCount}
        onOpenHistory={onOpenHistory}
        backendOnline={backendOnline}
      />

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-16 sm:px-8">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#254de5]">
          Capabilities &amp; Framework
        </p>
        <h1 className="font-editorial opsz-hero mt-4 max-w-3xl text-4xl font-light tracking-[-0.025em] text-[#101f3b] sm:text-5xl">
          Six scope pillars, zero guesswork.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#435673]">
          Inspect what a client actually confirmed, spot risky ambiguity early, and export a clean brief before quoting.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a
            href="/workspace"
            onClick={(e) => handleLink(e, '/workspace')}
            className="btn-submit min-h-[46px]"
          >
            Open workspace
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
          <a
            href="/samples"
            onClick={(e) => handleLink(e, '/samples')}
            className="link-quiet text-xs font-medium uppercase tracking-[0.16em] text-[#435673]"
          >
            Browse sample audits
          </a>
        </div>

        <section aria-labelledby="pillars-heading" className="mt-16">
          <h2
            id="pillars-heading"
            className="font-editorial opsz-label text-2xl font-light text-[#101f3b] sm:text-3xl"
          >
            The 6-Pillar Audit Checklist
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((pillar, idx) => (
              <article
                key={pillar.id}
                className="rounded-xl border border-[#101f3b]/15 bg-[#eff5ff]/35 p-5"
              >
                <span className="font-mono text-xs text-[#254de5]">
                  {`0${idx + 1}`}
                </span>
                <h3 className="font-editorial mt-2 text-xl text-[#101f3b]">
                  {PILLAR_LABELS[pillar.id] || pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#435673]">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="workflow-tools-heading" className="mt-16">
          <h2
            id="workflow-tools-heading"
            className="font-editorial opsz-label text-2xl font-light text-[#101f3b] sm:text-3xl"
          >
            Built for Fast Brief Handoff
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <article
                  key={cap.title}
                  className="rounded-xl border border-[#101f3b]/15 bg-[#ffffff] p-6"
                >
                  <Icon className="h-5 w-5 text-[#254de5]" />
                  <h3 className="font-editorial mt-3 text-xl text-[#101f3b]">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#435673]">
                    {cap.body}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
}

export function SamplesPage({
  onNavigate,
  onTrySample,
  historyCount,
  onOpenHistory,
  backendOnline,
}) {
  const handleLink = (e, href) => {
    if (onNavigate && shouldInterceptLinkClick(e)) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  return (
    <div className="secondary-page min-h-screen bg-[#ffffff] text-[#101f3b]">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <SiteHeader
        currentPath="/samples"
        onNavigate={onNavigate}
        historyCount={historyCount}
        onOpenHistory={onOpenHistory}
        backendOnline={backendOnline}
      />

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-16 sm:px-8">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#254de5]">
          Sample Audits
        </p>
        <h1 className="font-editorial opsz-hero mt-4 max-w-3xl text-4xl font-light tracking-[-0.025em] text-[#101f3b] sm:text-5xl">
          Real client messages, audited line by line.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#435673]">
          Load any built-in email or Slack thread directly into the workspace to inspect confirmed deliverables and open questions.
        </p>

        <section aria-labelledby="sample-list-heading" className="mt-12">
          <h2 id="sample-list-heading" className="sr-only">
            Built-in Client Brief Examples
          </h2>
          <div className="space-y-4">
            {SAMPLE_REQUESTS.map((sample, idx) => (
              <article
                key={sample.id}
                className="rounded-xl border border-[#101f3b]/15 bg-[#eff5ff]/35 p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#254de5]">
                      {`0${idx + 1}`} &middot; {sample.source}
                    </span>
                    <h3 className="font-editorial mt-1 text-2xl text-[#101f3b]">
                      {sample.label}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTrySample(sample)}
                    className="sg-arrow-link btn-submit min-h-[42px]"
                  >
                    Audit sample
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-2 text-sm text-[#435673]">{sample.description}</p>
                <blockquote className="mt-4 rounded-lg border border-[#101f3b]/10 bg-[#ffffff] p-4 text-sm italic leading-relaxed text-[#101f3b]">
                  &ldquo;{sample.text}&rdquo;
                </blockquote>
              </article>
            ))}
          </div>
        </section>

        <div className="mt-10">
          <a
            href="/workspace"
            onClick={(e) => handleLink(e, '/workspace')}
            className="link-quiet text-xs font-medium uppercase tracking-[0.16em] text-[#254de5]"
          >
            Open workspace
          </a>
        </div>
      </main>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
}

export function HowItWorksPage({
  onNavigate,
  historyCount,
  onOpenHistory,
  backendOnline,
}) {
  const handleLink = (e, href) => {
    if (onNavigate && shouldInterceptLinkClick(e)) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  return (
    <div className="secondary-page min-h-screen bg-[#ffffff] text-[#101f3b]">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <SiteHeader
        currentPath="/how-it-works"
        onNavigate={onNavigate}
        historyCount={historyCount}
        onOpenHistory={onOpenHistory}
        backendOnline={backendOnline}
      />

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-16 sm:px-8">
        <p className="font-editorial sr-only">Methodology</p>
        <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#254de5]">
          Methodology
        </p>
        <h1 className="font-editorial opsz-hero mt-4 max-w-3xl text-4xl font-light tracking-[-0.025em] text-[#101f3b] sm:text-5xl">
          From messy thread to sign-off in three passes.
        </h1>

        <section aria-labelledby="steps-heading" className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          <h2 id="steps-heading" className="sr-only">
            Three-Step Audit Workflow
          </h2>
          <article className="rounded-xl border border-[#101f3b]/15 bg-[#ffffff] p-6">
            <span className="font-mono text-xs text-[#254de5]">01</span>
            <h3 className="font-editorial mt-2 text-2xl text-[#101f3b]">Paste</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#435673]">
              Drop in raw emails, Slack threads, or notes without rewriting them. Sentence boundaries and character offsets stay intact.
            </p>
          </article>
          <article className="rounded-xl border border-[#101f3b]/15 bg-[#ffffff] p-6">
            <span className="font-mono text-xs text-[#254de5]">02</span>
            <h3 className="font-editorial mt-2 text-2xl text-[#101f3b]">Audit</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#435673]">
              Deterministic rules separate explicit deliverables and exclusions from vague buzzwords across six pillars.
            </p>
          </article>
          <article className="rounded-xl border border-[#101f3b]/15 bg-[#ffffff] p-6">
            <span className="font-mono text-xs text-[#254de5]">03</span>
            <h3 className="font-editorial mt-2 text-2xl text-[#101f3b]">Confirm</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#435673]">
              Share a read-only brief link where clients fill in missing answers inline, or export to Markdown and PDF.
            </p>
          </article>
        </section>

        <section aria-labelledby="faq-heading" className="mt-16">
          <h2
            id="faq-heading"
            className="font-editorial opsz-label text-2xl font-light text-[#101f3b] sm:text-3xl"
          >
            Frequently Asked Questions
          </h2>
          <div className="mt-6 space-y-4">
            {FAQS.map((item) => (
              <article
                key={item.q}
                className="rounded-xl border border-[#101f3b]/15 bg-[#eff5ff]/35 p-6"
              >
                <h3 className="font-editorial text-lg text-[#101f3b]">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#435673]">
                  {item.a}
                </p>
              </article>
            ))}
          </div>
        </section>

        <div className="mt-12">
          <a
            href="/workspace"
            onClick={(e) => handleLink(e, '/workspace')}
            className="btn-submit min-h-[46px]"
          >
            Try the workspace
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </main>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
}
