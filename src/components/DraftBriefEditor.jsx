import {
  RotateCcw,
  FileText,
  PencilLine,
  FileDown,
  Download,
  Printer,
} from 'lucide-react';

const BRIEF_SECTIONS = [
  { key: 'overview', label: 'Project Overview', rows: 2 },
  { key: 'deliverables', label: 'Confirmed Deliverables', rows: 2 },
  { key: 'functionalScope', label: 'Functional Scope', rows: 2 },
  { key: 'timeline', label: 'Timeline & Milestones', rows: 2 },
  { key: 'contentOwnership', label: 'Content & Asset Responsibilities', rows: 2 },
  { key: 'budgetConstraints', label: 'Budget & Constraints', rows: 2 },
  { key: 'acceptanceCriteria', label: 'Acceptance Criteria', rows: 2 },
  { key: 'outOfScope', label: 'Explicitly Out of Scope', rows: 2 },
];

export function DraftBriefEditor({
  draftBrief,
  editedSections,
  onEditSection,
  onResetSection,
  onResetAllSections,
  onCopyMarkdown,
  onDownloadMarkdown,
  onPrintBrief,
}) {
  const hasAnyEdits = Object.keys(editedSections).length > 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-slate-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Editable Zero-Assumption Draft Brief
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            Populated strictly from confirmed findings. Unresolved fields display{' '}
            <span className="font-semibold text-rose-700">To be confirmed</span>. Edit any section inline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {hasAnyEdits && (
            <button
              type="button"
              onClick={onResetAllSections}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            >
              <RotateCcw className="h-3 w-3" />
              Revert Edits
            </button>
          )}
          <button
            type="button"
            onClick={onCopyMarkdown}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
          >
            <FileDown className="h-3.5 w-3.5" />
            Copy .md
          </button>
          <button
            type="button"
            onClick={onDownloadMarkdown}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </button>
          <button
            type="button"
            onClick={onPrintBrief}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Printer className="h-3.5 w-3.5" />
            PDF
          </button>
        </div>
      </div>

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-xs">
        {BRIEF_SECTIONS.map((section) => {
          const isEdited = Object.prototype.hasOwnProperty.call(
            editedSections,
            section.key
          );
          const value = isEdited
            ? editedSections[section.key]
            : draftBrief[section.key];
          const isTbc = value.trim() === 'To be confirmed';

          return (
            <div key={section.key} className="p-4">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor={`brief-${section.key}`}
                    className="text-xs font-semibold uppercase tracking-wider text-slate-700"
                  >
                    {section.label}
                  </label>
                  {isTbc && (
                    <span className="rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                      To be confirmed
                    </span>
                  )}
                  {isEdited && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                      <PencilLine className="h-2.5 w-2.5" />
                      Edited
                    </span>
                  )}
                </div>

                {isEdited && (
                  <button
                    type="button"
                    onClick={() => onResetSection(section.key)}
                    className="text-[11px] font-medium text-slate-500 hover:text-slate-800"
                  >
                    Reset
                  </button>
                )}
              </div>

              <textarea
                id={`brief-${section.key}`}
                rows={section.rows}
                value={value}
                onChange={(e) => onEditSection(section.key, e.target.value)}
                className={`w-full resize-y rounded-lg border px-3 py-2 text-sm leading-relaxed transition-colors focus:border-slate-400 focus:bg-white focus:outline-none ${
                  isTbc
                    ? 'border-rose-200/80 bg-rose-50/30 font-medium text-rose-800'
                    : 'border-slate-200 bg-slate-50/50 text-slate-800'
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
