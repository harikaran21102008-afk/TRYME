import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  AlertTriangle,
  CheckCircle2,
  X,
  MessageSquareQuote,
  Zap,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Highlights' },
  { id: 'confirmed', label: 'Confirmed Only' },
  { id: 'unclear', label: 'Unclear Only' },
];

export function SourceInspector({
  rawText,
  onChangeText,
  onAnalyzeNow,
  analysis,
  selectedSpanId,
  onSelectSpan,
  analysisTimeMs,
  backendOnline,
}) {
  const [filter, setFilter] = useState('all');
  const [isEditorOpen, setIsEditorOpen] = useState(true);
  const calloutRef = useRef(null);

  useEffect(() => {
    if (selectedSpanId && calloutRef.current) {
      calloutRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [selectedSpanId]);

  const visibleSpans = useMemo(() => {
    if (!analysis?.spans) return [];
    if (filter === 'all') return analysis.spans;
    return analysis.spans.filter((s) => s.type === filter);
  }, [analysis?.spans, filter]);

  const selectedSpan = useMemo(() => {
    if (!selectedSpanId || !analysis?.spans) return null;
    return analysis.spans.find((s) => s.id === selectedSpanId) || null;
  }, [analysis?.spans, selectedSpanId]);

  // Build exact text segments from non-overlapping spans so character indices never misalign
  const segments = useMemo(() => {
    if (!rawText) return [];
    if (!visibleSpans.length) {
      return [{ type: 'plain', text: rawText, key: 'plain-0' }];
    }

    const result = [];
    let cursor = 0;

    for (const span of visibleSpans) {
      if (span.start > cursor) {
        result.push({
          type: 'plain',
          text: rawText.slice(cursor, span.start),
          key: `plain-${cursor}`,
        });
      }
      result.push({
        type: 'span',
        span,
        text: rawText.slice(span.start, span.end),
        key: span.id,
      });
      cursor = span.end;
    }

    if (cursor < rawText.length) {
      result.push({
        type: 'plain',
        text: rawText.slice(cursor),
        key: `plain-${cursor}`,
      });
    }

    return result;
  }, [rawText, visibleSpans]);

  return (
    <div className="flex flex-col gap-4">
      {/* Raw Request Input Card */}
      <section className="rounded-xl border border-indigo-100 bg-white shadow-xs">
        <div className="flex items-center justify-between gap-2 border-b border-indigo-50 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <MessageSquareQuote className="h-4 w-4 shrink-0 text-indigo-600" />
            <h2 className="whitespace-nowrap text-sm font-semibold text-slate-900">
              Client Request
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {analysisTimeMs !== null && (
              <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
                <Zap className="h-3 w-3 text-emerald-600" />
                {analysisTimeMs.toFixed(1)}ms
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsEditorOpen((prev) => !prev)}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            >
              {isEditorOpen ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  Hide
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  Edit
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onAnalyzeNow}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
            >
              <Search className="h-3.5 w-3.5" />
              Analyze
            </button>
          </div>
        </div>

        {isEditorOpen && (
          <div className="p-4">
            <textarea
              value={rawText}
              onChange={(e) => onChangeText(e.target.value)}
              rows={5}
              placeholder="Paste a vague email, Slack thread, or WhatsApp message from a client..."
              className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none"
            />
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
              <span>
                {backendOnline
                  ? 'Live analysis • Connected to ScopeGuard API'
                  : 'Live analysis • 100% client-side'}
              </span>
              <span className="font-mono">{rawText.length} chars</span>
            </div>
          </div>
        )}
      </section>

      {/* Quoted Original Wording Panel (Inline Highlighting) */}
      <section className="rounded-xl border border-indigo-100 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-50 px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Quoted Original Wording
            </h2>
            <p className="text-xs text-slate-500">
              Click any highlighted phrase to inspect its epistemic audit
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                  filter === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4">
          {/* Legend */}
          <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-4 rounded-xs border-b-2 border-emerald-500 bg-emerald-100" />
              Confirmed fact ({analysis?.stats?.confirmedCount || 0})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-4 rounded-xs border-b-2 border-amber-500 bg-amber-100" />
              Unclear / Vague ({analysis?.stats?.unclearCount || 0})
            </span>
          </div>

          {!rawText.trim() ? (
            <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
              Paste a client request above or pick a sample preset to inspect inline highlights.
            </div>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-slate-50/40 p-4 text-sm leading-7 whitespace-pre-wrap text-slate-800">
              {segments.map((seg) => {
                if (seg.type === 'plain') {
                  return <span key={seg.key}>{seg.text}</span>;
                }

                const isConfirmed = seg.span.type === 'confirmed';
                const isSelected = selectedSpanId === seg.span.id;

                return (
                  <button
                    key={seg.key}
                    type="button"
                    onClick={() =>
                      onSelectSpan(isSelected ? null : seg.span.id)
                    }
                    className={`inline cursor-pointer rounded-xs px-0.5 text-left transition-all ${
                      isConfirmed
                        ? 'border-b-2 border-emerald-500 bg-emerald-100 text-emerald-950 hover:bg-emerald-200/80'
                        : 'border-b-2 border-amber-500 bg-amber-100 text-amber-950 hover:bg-amber-200/80'
                    } ${isSelected ? 'ring-2 ring-indigo-600 ring-offset-1' : ''}`}
                    title={seg.span.label}
                  >
                    {seg.text}
                  </button>
                );
              })}
            </div>
          )}

          {/* Inline Inspection Callout */}
          {selectedSpan && (
            <div
              ref={calloutRef}
              key={selectedSpan.id}
              className={`animate-pop-in mt-3 rounded-lg border p-3.5 text-xs ${
                selectedSpan.type === 'confirmed'
                  ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
                  : 'border-amber-200 bg-amber-50/80 text-amber-950'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold">
                  {selectedSpan.type === 'confirmed' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                  )}
                  <span>{selectedSpan.label}</span>
                  <span className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-slate-600">
                    {selectedSpan.pillar}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectSpan(null)}
                  className="rounded p-0.5 text-slate-500 hover:bg-white/60 hover:text-slate-800"
                  aria-label="Close inspection callout"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1.5 leading-relaxed text-slate-700">
                {selectedSpan.explanation}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                <span className="font-medium">Exact quote:</span>
                <code className="rounded bg-white px-1.5 py-0.5 text-slate-800 ring-1 ring-slate-200">
                  &ldquo;{selectedSpan.quote}&rdquo;
                </code>
                <span className="font-mono text-slate-400">
                  [{selectedSpan.start}..{selectedSpan.end}]
                </span>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
