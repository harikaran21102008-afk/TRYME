import { useState } from 'react';
import {
  HelpCircle,
  Copy,
  Download,
  FileDown,
  AlertCircle,
  Printer,
  Check,
} from 'lucide-react';

const RISK_LABELS = {
  High: 'Key Question',
  Medium: 'Follow-up',
  Low: 'Optional',
};

const RISK_STYLES = {
  High: 'border-[#7b2d3b]/35 bg-[#7b2d3b]/10 text-[#5e1f2b]',
  Medium: 'border-amber-700/30 bg-amber-50/80 text-amber-950',
  Low: 'border-[#1c1815]/15 bg-[#f3ecdf] text-[#54493f]',
};

export function ClarificationQuestions({
  questions,
  onCopyQuestions,
  onCopyMarkdown,
  onDownloadMarkdown,
  onPrintBrief,
  onSelectQuote,
}) {
  const [copiedTarget, setCopiedTarget] = useState(null);

  const handleCopyWithFeedback = async (target, fn) => {
    await fn();
    setCopiedTarget(target);
    setTimeout(() => {
      setCopiedTarget((prev) => (prev === target ? null : prev));
    }, 1800);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-[#0f766e]" />
            <h2 className="font-editorial opsz-label text-[19px] text-[#1c1815]">
              Quick Follow-up Questions
            </h2>
          </div>
          <p className="text-xs font-light text-[#54493f]">
            Sorted by what matters most to lock in the plan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleCopyWithFeedback('questions', onCopyQuestions)}
            disabled={questions.length === 0}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#1c1815] bg-[#1c1815] px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-[#faf6ef] transition-colors hover:border-[#115e59] hover:bg-[#115e59] focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copiedTarget === 'questions' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-300" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Questions
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => handleCopyWithFeedback('markdown', onCopyMarkdown)}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#1c1815]/20 bg-[#faf6ef] px-2.5 py-1 text-xs font-medium text-[#1c1815] transition-colors hover:border-[#0f766e] hover:text-[#0f766e] focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none"
          >
            {copiedTarget === 'markdown' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                Copied!
              </>
            ) : (
              <>
                <FileDown className="h-3.5 w-3.5" />
                Copy Full Brief
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onDownloadMarkdown}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#1c1815]/20 bg-[#faf6ef] px-2.5 py-1 text-xs font-medium text-[#1c1815] transition-colors hover:border-[#0f766e] hover:text-[#0f766e]"
          >
            <Download className="h-3.5 w-3.5" />
            Download .md
          </button>
          <button
            type="button"
            onClick={onPrintBrief}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#1c1815]/20 bg-[#faf6ef] px-2.5 py-1 text-xs font-medium text-[#1c1815] transition-colors hover:border-[#0f766e] hover:text-[#0f766e]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#1c1815]/20 bg-[#faf6ef] p-6 text-center text-xs text-[#54493f]">
          No clarification questions generated yet. Paste a client request to audit missing scope.
        </div>
      ) : (
        <ol className="divide-y divide-[#1c1815]/10 overflow-hidden rounded-xl border border-[#1c1815]/15 bg-[#faf6ef]">
          {questions.map((q, idx) => (
            <li key={q.id} className="flex items-start gap-3.5 p-4">
              <span className="font-editorial opsz-label flex h-6 w-6 shrink-0 items-center justify-center border border-[#0f766e]/40 text-xs italic text-[#0f766e]">
                {idx + 1}
              </span>

              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      RISK_STYLES[q.risk] || RISK_STYLES.Medium
                    }`}
                  >
                    <AlertCircle className="h-2.5 w-2.5" />
                    {RISK_LABELS[q.risk] || q.risk}
                  </span>
                  <span className="rounded-md border border-[#1c1815]/15 bg-[#f3ecdf] px-2 py-0.5 text-[11px] font-medium text-[#54493f]">
                    {q.pillar}
                  </span>
                  {q.sourceQuote && (
                    <button
                      type="button"
                      onClick={() => onSelectQuote?.(q.sourceQuote)}
                      className="cursor-pointer text-left text-[11px] text-[#54493f] hover:text-[#0f766e] focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none"
                    >
                      Trigger:{' '}
                      <code className="rounded-md border border-amber-700/20 bg-amber-50 px-1.5 py-0.5 text-amber-950 hover:border-amber-700/50">
                        &ldquo;{q.sourceQuote}&rdquo;
                      </code>
                    </button>
                  )}
                </div>
                <p className="text-sm font-light leading-relaxed text-[#1c1815]">
                  {q.question}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
