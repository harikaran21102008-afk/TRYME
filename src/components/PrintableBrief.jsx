import { getResolvedSection } from '../utils/briefExport';
import { ScopeGuardLogoMark } from './ScopeGuardLogo';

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

const CLIENT_STATUS_LABELS = {
  High: 'Open Items Remaining',
  Moderate: 'Partial Scope Confirmed',
  Low: 'Ready for Sign-off',
};

export function PrintableBrief({ analysis, editedSections, checklistItems }) {
  const friendlyStatus =
    CLIENT_STATUS_LABELS[analysis.stats.riskLevel] || 'Open Items Remaining';

  return (
    <div className="hidden bg-white p-8 text-slate-900 print:block">
      <div className="border-b border-slate-300 pb-4">
        <div className="flex items-center gap-2.5">
          <ScopeGuardLogoMark size={26} theme="mono" className="text-slate-900" />
          <h2 className="text-2xl font-bold">ScopeGuard — Project Brief</h2>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Zero-Assumption Scope Brief &bull;{' '}
          {analysis.stats.confirmedPillarsCount}/{analysis.stats.totalPillars}{' '}
          Pillars Confirmed ({friendlyStatus})
        </p>
      </div>

      <div className="mt-6 space-y-4 text-sm">
        {PRINT_SECTIONS.map(([title, key]) => (
          <div key={key}>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              {title}
            </h3>
            <p className="mt-1 whitespace-pre-wrap text-slate-900">
              {getResolvedSection(analysis.draftBrief, editedSections, key)}
            </p>
          </div>
        ))}

        <div className="pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Deliverables &amp; Verification Checklist
          </h3>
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
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Client Clarification Questions
            </h3>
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
