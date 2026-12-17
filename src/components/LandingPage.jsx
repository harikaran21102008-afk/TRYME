import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SAMPLE_REQUESTS } from '../data/samples';
import { SiteFooter, SiteHeader, shouldInterceptLinkClick } from './SiteChrome';

const PREVIEW_FINDINGS = {
  modern: {
    id: 'modern',
    quote: 'modern',
    type: 'unclear',
    pillar: 'Scope & Design',
    detail: 'Subjective aesthetic — ask for 2–3 reference sites.',
  },
  quickly: {
    id: 'quickly',
    quote: 'quickly',
    type: 'unclear',
    pillar: 'Timeline',
    detail: 'No target date — confirm launch window before quoting.',
  },
  'booking form': {
    id: 'booking form',
    quote: 'booking form',
    type: 'confirmed',
    pillar: 'Features & Flows',
    detail: 'Explicit functional deliverable quoted verbatim.',
  },
  'clean UI': {
    id: 'clean UI',
    quote: 'clean UI',
    type: 'unclear',
    pillar: 'Definition of Done',
    detail: 'Unbounded expectation — confirm design review rounds.',
  },
};

const HERO_PILLAR_INDEX = [
  { num: '01', name: 'Scope & Deliverables', hint: 'Pages, artifacts & bounds' },
  { num: '02', name: 'Features & Flows', hint: 'Booking, auth & integrations' },
  { num: '03', name: 'Timeline & Deadlines', hint: 'Launch window & milestones' },
  { num: '04', name: 'Content & Assets', hint: 'Copy, brand & media owner' },
  { num: '05', name: 'Budget & Constraints', hint: 'Approved spend & stack' },
  { num: '06', name: 'Launch & Sign-off', hint: 'Approval & revision rounds' },
];

export function LandingPage({
  onNavigate,
  onOpenBlankSheet,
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
  const featuredSamples = SAMPLE_REQUESTS.slice(0, 3);
  const firstSample = featuredSamples[0];
  const [activeMarkId, setActiveMarkId] = useState('booking form');
  const activeFinding = PREVIEW_FINDINGS[activeMarkId] || PREVIEW_FINDINGS['booking form'];
  const mainRef = useRef(null);
  const washRef = useRef(null);

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return undefined;

    const targets = Array.from(root.querySelectorAll('[data-reveal]'));
    if (!targets.length) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.05, rootMargin: '0px' }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleHeroPointerMove = (e) => {
    const wash = washRef.current;
    if (!wash) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    ) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    wash.style.transform = `translate3d(${x - 320}px, ${y - 320}px, 0)`;
  };

  const handleHeroPointerLeave = () => {
    const wash = washRef.current;
    if (!wash) return;
    wash.style.transform = '';
  };

  return (
    <div className="min-h-screen bg-[#faf6ef] text-[#1c1815]">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <SiteHeader
        currentPath="/"
        onNavigate={onNavigate}
        historyCount={historyCount}
        onOpenHistory={onOpenHistory}
        backendOnline={backendOnline}
      />

      <main id="main-content" ref={mainRef}>
        {/* Asymmetric Editorial Split Hero with Cursor Wash */}
        <section
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
          className="relative overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            <div
              ref={washRef}
              className="hero-cursor-wash absolute top-0 left-0 h-[640px] w-[640px] rounded-full"
            />
          </div>

          <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-8 sm:pt-20 sm:pb-24">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="animate-fade-up font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#0f766e]">
                Project Brief Helper
              </p>

              <h1
                className="animate-word-reveal font-editorial opsz-hero mt-5 font-light tracking-[-0.025em] text-[#1c1815]"
                style={{
                  fontSize: 'clamp(2.55rem, 5vw, 4.35rem)',
                  lineHeight: 1.03,
                }}
              >
                Briefs that read like a{' '}
                <em className="italic text-[#0f766e]">letter</em>, not a guess.
              </h1>

              <p className="animate-fade-up mt-6 max-w-xl text-base leading-relaxed text-[#54493f] sm:text-lg">
                Turn raw client messages into quoted facts&mdash;and flag every
                gap{' '}
                <span className="font-medium text-[#7b2d3b]">
                  To be confirmed
                </span>
                .
              </p>

              <div className="animate-fade-up mt-8 flex flex-wrap items-center gap-6">
                <a
                  href="/workspace"
                  onClick={(e) => handleLink(e, '/workspace')}
                  className="btn-submit min-h-[46px]"
                >
                  Begin the audit
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>

                <a
                  href="/samples"
                  onClick={(e) => handleLink(e, '/samples')}
                  className="link-quiet inline-flex min-h-[44px] items-center py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#54493f]"
                >
                  See samples
                </a>
              </div>
            </div>

            {/* Right Column: Hairline 6-Pillar Audit Index */}
            <aside
              aria-label="Six-pillar scope index"
              className="animate-fade-up border-t border-[#1c1815]/15 pt-5 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
            >
              <div className="flex items-baseline justify-between border-b border-[#1c1815]/15 pb-3">
                <span className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#54493f]">
                  Audit Framework
                </span>
                <a
                  href="/features"
                  onClick={(e) => handleLink(e, '/features')}
                  className="link-quiet font-mono text-xs text-[#0f766e]"
                >
                  06 Pillars
                </a>
              </div>

              <ol className="divide-y divide-[#1c1815]/10">
                {HERO_PILLAR_INDEX.map((pillar) => (
                  <li key={pillar.num}>
                    <a
                      href="/features"
                      onClick={(e) => handleLink(e, '/features')}
                      className="sg-pillar-row flex w-full items-baseline justify-between gap-4 py-2.5 text-left text-sm focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none"
                    >
                      <span className="flex items-baseline gap-3">
                        <span className="font-mono text-xs text-[#0f766e]">
                          {pillar.num}
                        </span>
                        <span className="font-medium text-[#1c1815]">
                          {pillar.name}
                        </span>
                      </span>
                      <span className="sg-pillar-hint text-right text-xs text-[#54493f]">
                        {pillar.hint}
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </aside>
            </div>
          </div>
        </section>

        {/* Chapter 01 · The Audit */}
        <section className="mx-auto max-w-6xl border-t border-[#1c1815]/10 px-4 py-20 sm:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#0f766e]">
              01 &mdash; The Audit
            </p>
            <span className="font-mono text-xs text-[#54493f]">
              Verbatim inspection
            </span>
          </div>

          <div data-reveal className="rule rule-draw my-6" />

          <div
            data-reveal
            className="reveal-soft grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start"
          >
            <div className="lg:col-span-5">
              <h2 className="font-editorial opsz-label text-3xl leading-[1.12] font-light text-[#1c1815] sm:text-4xl">
                Spot hidden scope before you quote.
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-[#54493f]">
                Flag vague asks alongside concrete deliverables in one view.
              </p>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => firstSample && onTrySample(firstSample)}
                  className="btn-submit min-h-[46px]"
                >
                  Try this sample
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-lg border border-[#1c1815]/14 bg-[#f3ecdf]/40 p-6 sm:p-8">
                <div className="flex items-center justify-between border-b border-[#1c1815]/12 pb-3 font-mono text-xs uppercase tracking-[0.14em] text-[#54493f]">
                  <span>Client Email</span>
                  <span>Click any highlight</span>
                </div>

                <blockquote className="font-editorial mt-5 text-lg leading-relaxed text-[#1c1815] sm:text-xl">
                  &ldquo;Hey team, we need to build a{' '}
                  <button
                    type="button"
                    onClick={() => setActiveMarkId('modern')}
                    onMouseEnter={() => setActiveMarkId('modern')}
                    className={`sg-mark inline rounded-sm bg-[#7b2d3b]/12 px-1.5 py-0.5 text-[#5e1f2b] underline decoration-[#7b2d3b]/50 decoration-dotted underline-offset-4 ${
                      activeMarkId === 'modern' ? 'sg-mark-active-burgundy' : ''
                    }`}
                  >
                    modern
                  </button>{' '}
                  website{' '}
                  <button
                    type="button"
                    onClick={() => setActiveMarkId('quickly')}
                    onMouseEnter={() => setActiveMarkId('quickly')}
                    className={`sg-mark inline rounded-sm bg-[#7b2d3b]/12 px-1.5 py-0.5 text-[#5e1f2b] underline decoration-[#7b2d3b]/50 decoration-dotted underline-offset-4 ${
                      activeMarkId === 'quickly' ? 'sg-mark-active-burgundy' : ''
                    }`}
                  >
                    quickly
                  </button>{' '}
                  with a{' '}
                  <button
                    type="button"
                    onClick={() => setActiveMarkId('booking form')}
                    onMouseEnter={() => setActiveMarkId('booking form')}
                    className={`sg-mark inline rounded-sm border-b-2 border-emerald-700 bg-emerald-100/80 px-1.5 py-0.5 text-emerald-950 ${
                      activeMarkId === 'booking form' ? 'sg-mark-active-brand' : ''
                    }`}
                  >
                    booking form
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() => setActiveMarkId('clean UI')}
                    onMouseEnter={() => setActiveMarkId('clean UI')}
                    className={`sg-mark inline rounded-sm bg-[#7b2d3b]/12 px-1.5 py-0.5 text-[#5e1f2b] underline decoration-[#7b2d3b]/50 decoration-dotted underline-offset-4 ${
                      activeMarkId === 'clean UI' ? 'sg-mark-active-burgundy' : ''
                    }`}
                  >
                    clean UI
                  </button>{' '}
                  for our new wellness studio.&rdquo;
                </blockquote>

                <div className="rule my-6" />

                <div className="flex flex-wrap items-baseline justify-between gap-3 text-xs transition-opacity duration-150">
                  <div>
                    <p
                      className={`font-mono font-medium uppercase tracking-[0.14em] ${
                        activeFinding.type === 'confirmed'
                          ? 'text-emerald-700'
                          : 'text-[#7b2d3b]'
                      }`}
                    >
                      {activeFinding.type === 'confirmed'
                        ? 'Confirmed'
                        : 'To be confirmed'}{' '}
                      &middot; {activeFinding.pillar}
                    </p>
                    <p className="mt-1.5 text-sm text-[#1c1815]">
                      &ldquo;{activeFinding.quote}&rdquo; &mdash;{' '}
                      {activeFinding.detail}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Full-bleed dark band: Editorial Sample Index (rows over equal cards) */}
        <section className="bg-[#1c1815] py-20 text-[#faf6ef]">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <div className="flex flex-col justify-between gap-6 pb-8 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#5eead4]">
                  02 &mdash; Samples
                </p>
                <h2 className="font-editorial opsz-label mt-3 text-3xl font-light tracking-tight sm:text-4xl">
                  Try a real client message.
                </h2>
              </div>

              <a
                href="/workspace"
                onClick={(e) => {
                  if (onOpenBlankSheet && shouldInterceptLinkClick(e)) {
                    e.preventDefault();
                    onOpenBlankSheet();
                  }
                }}
                className="sg-arrow-link inline-flex min-h-[44px] items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#5eead4] transition-colors hover:text-[#faf6ef] focus-visible:ring-2 focus-visible:ring-[#5eead4] focus-visible:outline-none"
              >
                Open blank sheet
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="divide-y divide-[#faf6ef]/14 border-y border-[#faf6ef]/14">
              {featuredSamples.map((sample, index) => (
                <article
                  key={sample.id}
                  className="sg-sample-row grid grid-cols-1 gap-5 py-7 hover:bg-[#faf6ef]/[0.025] lg:grid-cols-12 lg:items-center lg:gap-8"
                >
                  <div className="flex items-baseline gap-4 lg:col-span-4">
                    <span className="font-mono text-sm text-[#5eead4]">
                      0{index + 1}
                    </span>
                    <div>
                      <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#faf6ef]/65">
                        {sample.source}
                      </span>
                      <h3 className="font-editorial mt-1 text-2xl font-normal text-[#faf6ef]">
                        {sample.label}
                      </h3>
                    </div>
                  </div>

                  <p className="line-clamp-3 border-l border-[#5eead4]/35 pl-4 text-sm italic leading-relaxed text-[#faf6ef]/85 lg:col-span-5">
                    &ldquo;{sample.text}&rdquo;
                  </p>

                  <div className="flex lg:col-span-3 lg:justify-end">
                    <button
                      type="button"
                      onClick={() => onTrySample(sample)}
                      className="sg-arrow-link sg-pill inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border border-[#5eead4]/40 px-4 py-2 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#5eead4] transition-colors hover:border-[#5eead4] hover:bg-[#5eead4]/10 hover:text-[#faf6ef] focus-visible:ring-2 focus-visible:ring-[#5eead4] focus-visible:outline-none"
                    >
                      Audit
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Light cream 3-step Process */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#0f766e]">
              03 &mdash; Process
            </p>
            <a
              href="/how-it-works"
              onClick={(e) => handleLink(e, '/how-it-works')}
              className="link-quiet font-mono text-xs text-[#0f766e]"
            >
              Read methodology
            </a>
          </div>
          <h2 className="font-editorial opsz-label mt-3 max-w-xl text-3xl font-light text-[#1c1815] sm:text-4xl">
            From messy thread to sign-off.
          </h2>

          <div data-reveal className="rule rule-draw my-8" />

          <div
            data-reveal
            className="reveal-soft grid grid-cols-1 gap-10 md:grid-cols-3"
          >
            <div>
              <h3 className="font-editorial text-xl font-normal text-[#0f766e]">
                i. Paste
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#54493f]">
                Drop in any raw email or chat.
              </p>
            </div>
            <div>
              <h3 className="font-editorial text-xl font-normal text-[#0f766e]">
                ii. Audit
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#54493f]">
                Separate quoted facts from gaps.
              </p>
            </div>
            <div>
              <h3 className="font-editorial text-xl font-normal text-[#0f766e]">
                iii. Confirm
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#54493f]">
                Export brief and client questions.
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
}
