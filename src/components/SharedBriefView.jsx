import { useEffect, useState } from 'react';
import { ArrowLeft, Check, CheckCircle2, Copy, FileText, Printer, Save } from 'lucide-react';
import { copyTextToClipboard, getResolvedSection } from '../utils/briefExport';
import { ScopeGuardLogoMark } from './ScopeGuardLogo';
import { shouldInterceptLinkClick } from './SiteChrome';

const BRIEF_SECTIONS = [
  ['Project Overview', 'overview'],
  ['Confirmed Deliverables', 'deliverables'],
  ['Functional Scope', 'functionalScope'],
  ['Timeline & Milestones', 'timeline'],
  ['Content & Asset Responsibilities', 'contentOwnership'],
  ['Budget & Constraints', 'budgetConstraints'],
  ['Launch & Sign-off', 'acceptanceCriteria'],
  ['Not Included', 'outOfScope'],
];

const CLIENT_STATUS_LABELS = {
  High: 'Open Items Remaining',
  Moderate: 'Partial Scope Confirmed',
  Low: 'Ready for Sign-off',
};

export function SharedBriefView({
  item,
  analysis,
  onOpenEditor,
  onGoHome,
  onSaveAnswers,
}) {
  const [answers, setAnswers] = useState(() => item.clientAnswers || {});
  const [copiedAnswers, setCopiedAnswers] = useState(false);
  const [savedAnswers, setSavedAnswers] = useState(false);

  useEffect(() => {
    setAnswers(item.clientAnswers || {});
  }, [item.id, item.clientAnswers]);
  const editedSections = item.editedSections || {};
  const checklistItems =
    item.checklistItems || analysis.deliverablesChecklist || [];
  const confirmedPillars = analysis.stats.confirmedPillarsCount;
  const totalPillars = analysis.stats.totalPillars;
  const friendlyStatus =
    CLIENT_STATUS_LABELS[analysis.stats.riskLevel] || 'Open Items Remaining';

  return (
    <main className="grain min-h-screen bg-[#faf6ef] px-4 py-8 text-[#1c1815] sm:px-6">
      <div className="mx-auto max-w-4xl">
        {/* Top utility bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2.5">
            {onGoHome ? (
              <a
                href="/"
                onClick={(e) => {
                  if (shouldInterceptLinkClick(e)) {
                    e.preventDefault();
                    onGoHome();
                  }
                }}
                className="inline-flex items-center gap-2.5 rounded-md p-1 transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none"
                title="Return to ScopeGuard Home"
              >
                <ScopeGuardLogoMark size={26} theme="light" />
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#54493f]">
                  Shared Read-Only Brief &middot; ScopeGuard
                </span>
              </a>
            ) : (
              <>
                <ScopeGuardLogoMark size={26} theme="light" />
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#54493f]">
                  Shared Read-Only Brief &middot; ScopeGuard
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#1c1815]/20 bg-[#faf6ef] px-3 py-1.5 text-xs font-medium text-[#1c1815] transition-colors hover:bg-[#f3ecdf]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / PDF
            </button>
            <button
              type="button"
              onClick={onOpenEditor}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#1c1815] px-3.5 py-1.5 text-xs font-medium text-[#faf6ef] transition-colors hover:bg-[#115e59]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Open in ScopeGuard Editor
            </button>
          </div>
        </div>

        <article className="rounded-xl border border-[#1c1815]/15 bg-[#faf6ef] p-6 shadow-[0_12px_36px_-24px_rgba(28,24,21,0.35)] sm:p-10">
          <header className="border-b border-[#1c1815]/12 pb-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#0f766e]">
                  <FileText className="h-3.5 w-3.5" />
                  Zero-Assumption Project Brief
                </span>
                <h1 className="font-editorial opsz-label mt-2 text-2xl font-light text-[#1c1815] sm:text-3xl">
                  {item.title || 'Project Scope Brief'}
                </h1>
                {item.savedAt && (
                  <p className="mt-1 text-xs text-[#54493f]">
                    Saved {new Date(item.savedAt).toLocaleString()}
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-[#1c1815]/12 bg-[#f3ecdf]/70 px-4 py-2.5 text-right">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#54493f]">
                  Scope Status
                </p>
                <p className="mt-1 text-sm font-medium text-[#1c1815]">
                  <span className="text-[#0f766e]">
                    {confirmedPillars}/{totalPillars} Pillars Confirmed
                  </span>{' '}
                  &bull; {friendlyStatus}
                </p>
              </div>
            </div>
          </header>

          {/* Draft Brief Sections */}
          <section className="mt-8 space-y-6">
            {BRIEF_SECTIONS.map(([title, key]) => {
              const content = getResolvedSection(
                analysis.draftBrief,
                editedSections,
                key
              );
              const isTbc = content.includes('To be confirmed');

              return (
                <div
                  key={key}
                  className="border-b border-[#1c1815]/8 pb-5 last:border-b-0"
                >
                  <h2 className="ed-label">{title}</h2>
                  <p
                    className={`mt-2 whitespace-pre-wrap text-sm leading-relaxed ${
                      isTbc ? 'font-medium text-[#7b2d3b]' : 'text-[#1c1815]'
                    }`}
                  >
                    {content}
                  </p>
                </div>
              );
            })}
          </section>

          <div className="rule my-8" />

          {/* Deliverables & Verification Checklist */}
          <section>
            <h2 className="ed-label">
              Deliverables &amp; Verification Checklist
            </h2>
            <ul className="mt-3 space-y-2">
              {checklistItems.map((entry) => {
                const isPending = entry.label.includes('To be confirmed');
                return (
                  <li
                    key={entry.id}
                    className="flex items-start gap-2.5 rounded-lg border border-[#1c1815]/10 bg-[#f3ecdf]/35 px-3.5 py-2.5 text-sm"
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        entry.checked ? 'text-[#0f766e]' : 'text-[#54493f]/50'
                      }`}
                    />
                    <span
                      className={
                        isPending
                          ? 'font-medium text-[#7b2d3b]'
                          : 'text-[#1c1815]'
                      }
                    >
                      {entry.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Client Clarification Questions */}
          {analysis.questions.length > 0 && (
            <>
              <div className="rule my-8" />
              <section>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="ed-label">
                      Quick Follow-up Questions
                    </h2>
                    <p className="mt-0.5 text-xs text-[#54493f] print:hidden">
                      Type your answers below and copy them back to your team.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 print:hidden">
                    {onSaveAnswers && (
                      <button
                        type="button"
                        onClick={async () => {
                          await onSaveAnswers(item.id, answers);
                          setSavedAnswers(true);
                          setTimeout(() => setSavedAnswers(false), 1800);
                        }}
                        className="sg-pill inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#0f766e]/40 bg-[#faf6ef] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#0f766e] transition-colors hover:border-[#0f766e] hover:bg-[#0f766e]/10 focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none"
                      >
                        {savedAnswers ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-700" />
                            Saved
                          </>
                        ) : (
                          <>
                            <Save className="h-3.5 w-3.5" />
                            Save Answers
                          </>
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        const lines = analysis.questions.map((q, idx) => {
                          const ans = (answers[q.id] || '').trim();
                          return `${idx + 1}. [${q.pillar}] ${q.question}\n   Answer: ${ans || 'To be confirmed'}`;
                        });
                        const ok = await copyTextToClipboard(
                          `${item.title || 'Project Brief'} — Client Answers\n\n${lines.join('\n\n')}`
                        );
                        if (ok) {
                          setCopiedAnswers(true);
                          setTimeout(() => setCopiedAnswers(false), 1800);
                        }
                      }}
                      className="sg-pill inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#1c1815] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#faf6ef] transition-colors hover:bg-[#115e59] focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none"
                    >
                      {copiedAnswers ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#5eead4]" />
                          Copied Answers
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy My Answers
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <ol className="mt-4 space-y-3">
                  {analysis.questions.map((q, index) => (
                    <li
                      key={q.id}
                      className="rounded-lg border border-[#7b2d3b]/20 bg-[#7b2d3b]/[0.04] px-4 py-3 text-sm"
                    >
                      <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#7b2d3b]">
                        {index + 1}. {q.pillar}
                      </span>
                      <p className="mt-1 text-[#1c1815]">{q.question}</p>
                      <input
                        type="text"
                        aria-label={`Answer for question ${index + 1}`}
                        value={answers[q.id] || ''}
                        onChange={(e) =>
                          setAnswers((prev) => ({
                            ...prev,
                            [q.id]: e.target.value,
                          }))
                        }
                        placeholder="Type your answer (date, budget, links, or owner)..."
                        className="underline-input mt-2.5 text-sm print:hidden"
                      />
                      {answers[q.id]?.trim() && (
                        <p className="mt-1.5 hidden text-sm font-medium text-[#0f766e] print:block">
                          Answer: {answers[q.id]}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </section>
            </>
          )}
        </article>
      </div>
    </main>
  );
}
