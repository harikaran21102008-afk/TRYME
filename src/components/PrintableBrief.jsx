import { getResolvedSection } from '../utils/briefExport';

const PRINT_SECTIONS = [
  ['Project Overview', 'overview'],
  ['Confirmed Deliverables', 'deliverables'],
  ['Functional Scope', 'functionalScope'],
  ['Timeline & Milestones', 'timeline'],
  ['Content & Asset Responsibilities', 'contentOwnership'],
  ['Budget & Constraints', 'budgetConstraints'],
  ['Acceptance Criteria', 'acceptanceCriteria'],
  ['Explicitly Out of Scope', 'outOfScope'],
];

export function PrintableBrief({ analysis, editedSections, checklistItems }) {
  return (
    <div className="hidden bg-white p-8 text-slate-900 print:block">
      <div className="border-b border-slate-300 pb-4">
        <h1 className="text-2xl font-bold">ScopeGuard — Project Brief</h1>
        <p className="mt-1 text-xs text-slate-500">
          Zero-Assumption Scope Audit &bull; Clarity Score:{' '}
          {analysis.stats.clarityScore}/100 ({analysis.stats.riskLevel} Risk)
        </p>
      </div>

      <div className="mt-6 space-y-4 text-sm">
        {PRINT_SECTIONS.map(([title, key]) => (
          <div key={key}>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              {title}
            </h2>
            <p className="mt-1 whitespace-pre-wrap text-slate-900">
              {getResolvedSection(analysis.draftBrief, editedSections, key)}
            </p>
          </div>
        ))}

        <div className="pt-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Deliverables &amp; Verification Checklist
          </h2>
          <ul className="mt-1.5 list-disc space-y-1 pl-5">
            {checklistItems.map((item) => (
              <li key={item.id}>
                [{item.checked ? 'x' : ' '}] {item.label}
              </li>
            ))}
          </ul>
        </div>

        {analysis.questions.length > 0 && (
          <div className="pt-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Client Clarification Questions
            </h2>
            <ol className="mt-1.5 list-decimal space-y-1.5 pl-5">
              {analysis.questions.map((q) => (
                <li key={q.id}>
                  <strong>
                    [{q.risk} Risk — {q.pillar}]
                  </strong>{' '}
                  {q.question}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
