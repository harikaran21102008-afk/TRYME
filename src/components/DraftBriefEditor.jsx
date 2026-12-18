import { useState } from 'react';
import {
  RotateCcw,
  FileText,
  PencilLine,
  FileDown,
  Download,
  Printer,
  Check,
} from 'lucide-react';

const BRIEF_SECTIONS = [
  { key: 'overview', label: 'Project Overview', rows: 2 },
  { key: 'deliverables', label: 'Confirmed Deliverables', rows: 2 },
  { key: 'functionalScope', label: 'Functional Scope', rows: 2 },
  { key: 'timeline', label: 'Timeline & Milestones', rows: 2 },
  {
    key: 'contentOwnership',
    label: 'Content & Asset Responsibilities',
    rows: 2,
  },
  { key: 'budgetConstraints', label: 'Budget & Constraints', rows: 2 },
  { key: 'acceptanceCriteria', label: 'Launch & Sign-off', rows: 2 },
  { key: 'outOfScope', label: 'Not Included', rows: 2 },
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
  const [copiedMd, setCopiedMd] = useState(false);

  const handleCopyMd = async () => {
    await onCopyMarkdown();
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#254de5]" />
            <h2 className="font-editorial opsz-label text-[19px] text-[#101f3b]">
              Project Summary
            </h2>
          </div>
          <p className="text-xs font-light text-[#435673]">
            Missing fields display{' '}
            <span className="font-semibold text-[#7140c3]">
              To be confirmed
            </span>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {hasAnyEdits && (
            <button
              type="button"
              onClick={onResetAllSections}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#101f3b]/20 bg-[#ffffff] px-2.5 py-1 text-xs font-medium text-[#435673] hover:border-[#254de5] hover:text-[#101f3b]"
            >
              <RotateCcw className="h-3 w-3" />
              Revert Edits
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyMd}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#101f3b]/20 bg-[#ffffff] px-2.5 py-1 text-xs font-medium text-[#101f3b] hover:border-[#254de5] hover:text-[#254de5] focus-visible:ring-2 focus-visible:ring-[#254de5] focus-visible:outline-none"
          >
            {copiedMd ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                Copied!
              </>
            ) : (
              <>
                <FileDown className="h-3.5 w-3.5" />
                Copy .md
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onDownloadMarkdown}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#101f3b]/20 bg-[#ffffff] px-2.5 py-1 text-xs font-medium text-[#101f3b] hover:border-[#254de5] hover:text-[#254de5]"
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </button>
          <button
            type="button"
            onClick={onPrintBrief}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#101f3b] bg-[#254de5] px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-[#ffffff] transition-colors hover:border-[#193bb3] hover:bg-[#193bb3] focus-visible:ring-2 focus-visible:ring-[#254de5] focus-visible:outline-none"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
        </div>
      </div>

      <div className="rule" />

      <div className="summary-fields">
        {BRIEF_SECTIONS.map((section) => {
          const isEdited = Object.prototype.hasOwnProperty.call(
            editedSections,
            section.key,
          );
          const value = isEdited
            ? editedSections[section.key]
            : draftBrief[section.key];
          const isTbc = value.trim() === 'To be confirmed';

          return (
            <div key={section.key} data-edited={isEdited}>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <label
                    htmlFor={`brief-${section.key}`}
                    className="ed-label mb-0!"
                  >
                    {section.label}
                  </label>
                  {isTbc && (
                    <span className="rounded-md border border-[#7140c3]/35 bg-[#7140c3]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#542699]">
                      To be confirmed
                    </span>
                  )}
                  {isEdited && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#101f3b]/15 bg-[#eff5ff] px-2 py-0.5 text-[10px] font-medium text-[#435673]">
                      <PencilLine className="h-2.5 w-2.5" />
                      Edited
                    </span>
                  )}
                </div>

                {isEdited && (
                  <button
                    type="button"
                    onClick={() => onResetSection(section.key)}
                    className="text-[11px] font-medium text-[#254de5] hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>

              <textarea
                id={`brief-${section.key}`}
                rows={Math.min(
                  8,
                  Math.max(
                    section.rows,
                    value.split('\n').length,
                    Math.ceil(value.length / 72),
                  ),
                )}
                value={value}
                onChange={(e) => onEditSection(section.key, e.target.value)}
                className={`underline-input resize-y leading-relaxed ${
                  isTbc ? 'font-medium! text-[#7140c3]!' : ''
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
