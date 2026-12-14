import { FileCheck2, ArrowLeft, Printer, CheckSquare, Square } from 'lucide-react';
import { getResolvedSection } from '../utils/briefExport';

const BRIEF_FIELDS = [
  ['Project Overview', 'overview'],
  ['Confirmed Deliverables', 'deliverables'],
  ['Functional Scope', 'functionalScope'],
  ['Timeline & Milestones', 'timeline'],
  ['Content & Asset Responsibilities', 'contentOwnership'],
  ['Budget & Constraints', 'budgetConstraints'],
  ['Acceptance Criteria', 'acceptanceCriteria'],
  ['Explicitly Out of Scope', 'outOfScope'],
];

export function SharedBriefView({ item, analysis, onOpenEditor }) {
  const editedSections = item.editedSections || {};
  const checklistItems =
    Array.isArray(item.checklistItems) && item.checklistItems.length > 0
      ? item.checklistItems
      : analysis.deliverablesChecklist;

  return (
    <div className="min-h-screen bg-[#F6F8FC] px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <button
            type="button"
            onClick={onOpenEditor}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Open in ScopeGuard Editor
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>

        <article className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-950 text-white">
                <FileCheck2 className="h-5 w-5 text-indigo-300" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  {item.title}
                </h1>
                <p className="text-xs text-slate-500">
                  Zero-Assumption Project Brief &bull; Saved{' '}
                  {new Date(item.savedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="rounded-lg border border-indigo-100 bg-indigo-50/50 px-3 py-1.5 text-right">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-indigo-700">
                Clarity Score
              </div>
              <div className="font-mono text-sm font-bold text-slate-900">
                {analysis.stats.clarityScore}/100 ({analysis.stats.riskLevel} Risk)
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            {BRIEF_FIELDS.map(([label, key]) => {
              const val = getResolvedSection(analysis.draftBrief, editedSections, key);
              const isTbc = val.trim() === 'To be confirmed';
              return (
                <section key={key}>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {label}
                  </h2>
                  <p
                    className={`mt-1.5 rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed ${
                      isTbc
                        ? 'border-rose-200 bg-rose-50/40 font-medium text-rose-800'
                        : 'border-slate-200 bg-slate-50/50 text-slate-800'
                    }`}
                  >
                    {val}
                  </p>
                </section>
              );
            })}

            <section>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Deliverables &amp; Verification Checklist
              </h2>
              <ul className="mt-2 space-y-1.5 rounded-lg border border-slate-200 bg-slate-50/40 p-3.5">
                {checklistItems.map((c) => (
                  <li key={c.id} className="flex items-center gap-2 text-sm text-slate-800">
                    {c.checked ? (
                      <CheckSquare className="h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <Square className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <span className={c.checked ? 'text-slate-400 line-through' : ''}>
                      {c.label}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {analysis.questions.length > 0 && (
              <section>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Open Client Clarification Questions
                </h2>
                <ol className="mt-2 list-decimal space-y-2 rounded-lg border border-amber-200 bg-amber-50/30 p-4 pl-8 text-sm text-slate-800">
                  {analysis.questions.map((q) => (
                    <li key={q.id}>
                      <span className="font-semibold text-slate-900">
                        [{q.risk} Risk &mdash; {q.pillar}]
                      </span>{' '}
                      {q.question}
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
