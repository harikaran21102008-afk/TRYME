import {
  HelpCircle,
  Copy,
  Download,
  FileDown,
  AlertCircle,
  Printer,
} from 'lucide-react';

const RISK_STYLES = {
  High: 'border-rose-200 bg-rose-50 text-rose-700',
  Medium: 'border-amber-200 bg-amber-50 text-amber-800',
  Low: 'border-slate-200 bg-slate-100 text-slate-700',
};

export function ClarificationQuestions({
  questions,
  onCopyQuestions,
  onCopyMarkdown,
  onDownloadMarkdown,
  onPrintBrief,
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-slate-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Prioritised Client Clarification Questions
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            Ranked by delivery risk (High &rarr; Medium &rarr; Low) from every unclear term and missing pillar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCopyQuestions}
            disabled={questions.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Questions for Client
          </button>
          <button
            type="button"
            onClick={onCopyMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <FileDown className="h-3.5 w-3.5" />
            Copy Full Brief (Markdown)
          </button>
          <button
            type="button"
            onClick={onDownloadMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <Download className="h-3.5 w-3.5" />
            Download .md
          </button>
          <button
            type="button"
            onClick={onPrintBrief}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
          No clarification questions generated yet. Paste a client request to audit missing scope.
        </div>
      ) : (
        <ol className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-xs">
          {questions.map((q, idx) => (
            <li key={q.id} className="flex items-start gap-3 p-4">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 font-mono text-xs font-semibold text-white">
                {idx + 1}
              </span>

              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      RISK_STYLES[q.risk] || RISK_STYLES.Medium
                    }`}
                  >
                    <AlertCircle className="h-2.5 w-2.5" />
                    {q.risk} Risk
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {q.pillar}
                  </span>
                  {q.sourceQuote && (
                    <span className="text-[11px] text-slate-500">
                      Trigger:{' '}
                      <code className="rounded bg-amber-50 px-1 py-0.5 text-amber-900 ring-1 ring-amber-200">
                        &ldquo;{q.sourceQuote}&rdquo;
                      </code>
                    </span>
                  )}
                </div>
                <p className="text-sm leading-relaxed text-slate-800">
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
