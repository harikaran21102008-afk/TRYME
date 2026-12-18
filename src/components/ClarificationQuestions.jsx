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
  High: 'border-[#7140c3]/35 bg-[#7140c3]/10 text-[#542699]',
  Medium: 'border-amber-700/30 bg-amber-50/80 text-amber-950',
  Low: 'border-[#101f3b]/15 bg-[#eff5ff] text-[#435673]',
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
            <HelpCircle className="h-4 w-4 text-[#254de5]" />
            <h2 className="font-editorial opsz-label text-[19px] text-[#101f3b]">
              Client questions
            </h2>
          </div>
          <p className="text-xs font-light text-[#435673]">
            Highest priority first. Select a source to inspect the exact
            wording.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleCopyWithFeedback('questions', onCopyQuestions)}
            disabled={questions.length === 0}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#101f3b] bg-[#254de5] px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-[#ffffff] transition-colors hover:border-[#193bb3] hover:bg-[#193bb3] focus-visible:ring-2 focus-visible:ring-[#254de5] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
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
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#101f3b]/20 bg-[#ffffff] px-2.5 py-1 text-xs font-medium text-[#101f3b] transition-colors hover:border-[#254de5] hover:text-[#254de5] focus-visible:ring-2 focus-visible:ring-[#254de5] focus-visible:outline-none"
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
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#101f3b]/20 bg-[#ffffff] px-2.5 py-1 text-xs font-medium text-[#101f3b] transition-colors hover:border-[#254de5] hover:text-[#254de5]"
          >
            <Download className="h-3.5 w-3.5" />
            Download .md
          </button>
          <button
            type="button"
            onClick={onPrintBrief}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#101f3b]/20 bg-[#ffffff] px-2.5 py-1 text-xs font-medium text-[#101f3b] transition-colors hover:border-[#254de5] hover:text-[#254de5]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#101f3b]/20 bg-[#ffffff] p-6 text-center text-xs text-[#435673]">
          No clarification questions generated yet. Paste a client request to
          audit missing scope.
        </div>
      ) : (
        <ol className="divide-y divide-[#101f3b]/10 overflow-hidden rounded-xl border border-[#101f3b]/15 bg-[#ffffff]">
          {questions.map((q, idx) => (
            <li
              style={{ '--order': Math.min(idx, 5) }}
              key={q.id}
              className="flex items-start gap-3.5 p-4"
            >
              <span className="font-editorial opsz-label flex h-6 w-6 shrink-0 items-center justify-center border border-[#254de5]/40 text-xs italic text-[#254de5]">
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
                  <span className="rounded-md border border-[#101f3b]/15 bg-[#eff5ff] px-2 py-0.5 text-[11px] font-medium text-[#435673]">
                    {q.pillar}
                  </span>
                  {q.sourceQuote && (
                    <button
                      type="button"
                      onClick={() => onSelectQuote?.(q.sourceQuote)}
                      className="cursor-pointer text-left text-[11px] text-[#435673] hover:text-[#254de5] focus-visible:ring-2 focus-visible:ring-[#254de5] focus-visible:outline-none"
                    >
                      Source{' '}
                      <code className="rounded-md border border-amber-700/20 bg-amber-50 px-1.5 py-0.5 text-amber-950 hover:border-amber-700/50">
                        &ldquo;{q.sourceQuote}&rdquo;
                      </code>
                    </button>
                  )}
                </div>
                <p className="text-sm font-light leading-relaxed text-[#101f3b]">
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
