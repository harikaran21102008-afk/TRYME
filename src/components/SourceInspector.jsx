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
  activeSampleId,
}) {
  const [filter, setFilter] = useState('all');
  const [isEditorOpen, setIsEditorOpen] = useState(() => !rawText.trim());
  const calloutRef = useRef(null);
  const spanRefs = useRef({});

  useEffect(() => {
    if (!rawText.trim()) {
      setIsEditorOpen(true);
    } else if (activeSampleId) {
      setIsEditorOpen(false);
    }
  }, [activeSampleId, rawText]);

  useEffect(() => {
    if (!selectedSpanId) return;
    const spanEl = spanRefs.current[selectedSpanId];
    if (spanEl) {
      spanEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (calloutRef.current) {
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
    <div className="flex flex-col gap-5">
      {/* Raw Request Input */}
      <section className="overflow-hidden rounded-xl border border-[#1c1815]/15 bg-[#faf6ef] shadow-[0_1px_2px_rgba(28,24,21,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#1c1815]/10 bg-[#f3ecdf]/50 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <MessageSquareQuote className="h-4 w-4 shrink-0 text-[#0f766e]" />
            <h2 className="font-editorial opsz-label text-[16px] text-[#1c1815]">
              Client Request
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {analysisTimeMs !== null && (
              <span className="inline-flex items-center gap-1 rounded-md border border-[#1c1815]/15 bg-[#faf6ef] px-2 py-0.5 font-mono text-xs text-[#54493f]">
                <Zap className="h-3 w-3 text-[#0f766e]" />
                {analysisTimeMs.toFixed(1)}ms
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsEditorOpen((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-md border border-[#1c1815]/20 bg-[#faf6ef] px-3 py-1.5 text-xs font-medium text-[#1c1815] transition-colors hover:border-[#0f766e] hover:text-[#0f766e] focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none sm:min-h-[32px] sm:px-2.5 sm:py-1"
            >
              {isEditorOpen ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  Hide
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  Edit Text
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onAnalyzeNow}
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-md bg-[#1c1815] px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#faf6ef] transition-colors hover:bg-[#115e59] focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none sm:min-h-[32px] sm:px-3 sm:py-1"
            >
              <Search className="h-3.5 w-3.5" />
              Analyze
            </button>
          </div>
        </div>

        {isEditorOpen && (
          <div className="p-4">
            <label htmlFor="client-request-input" className="sr-only">
              Raw client request text
            </label>
            <textarea
              id="client-request-input"
              value={rawText}
              onChange={(e) => onChangeText(e.target.value)}
              rows={5}
              placeholder="Paste a vague email, Slack thread, or WhatsApp message from a client..."
              className="underline-input resize-y leading-relaxed"
            />
            <div className="mt-2.5 flex items-center justify-between gap-3 text-xs text-[#54493f]">
              <span className="truncate">
                {backendOnline
                  ? 'Live API analysis'
                  : 'Local engine analysis'}
              </span>
              <span className="shrink-0 font-mono tabular-nums">
                {rawText.length} chars
              </span>
            </div>
          </div>
        )}
      </section>

      {/* What they actually said (Inline Highlighting) */}
      <section className="overflow-hidden rounded-xl border border-[#1c1815]/15 bg-[#faf6ef] shadow-[0_1px_2px_rgba(28,24,21,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1c1815]/10 bg-[#f3ecdf]/50 px-4 py-3">
          <div>
            <h2 className="font-editorial opsz-label text-[17px] text-[#1c1815]">
              Source Highlights
            </h2>
            <p className="text-xs font-light text-[#54493f]">
              Click a highlight to inspect.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-[#1c1815]/15 bg-[#faf6ef] p-0.5">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`min-h-[44px] rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:min-h-0 sm:py-1 ${
                  filter === opt.id
                    ? 'bg-[#1c1815] text-[#faf6ef]'
                    : 'text-[#54493f] hover:text-[#1c1815]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4">
          <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-[#54493f]">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-4 border-b-2 border-emerald-700 bg-emerald-100" />
              Confirmed fact ({analysis?.stats?.confirmedCount || 0})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-4 border-b-2 border-amber-700 bg-amber-100" />
              Unclear / Vague ({analysis?.stats?.unclearCount || 0})
            </span>
          </div>

          {!rawText.trim() ? (
            <div className="rounded-lg border border-dashed border-[#1c1815]/20 bg-[#f3ecdf]/40 p-6 text-center text-xs text-[#54493f]">
              Paste a client request above or pick a sample preset to inspect inline highlights.
            </div>
          ) : (
            <div className="rounded-lg border border-[#1c1815]/10 bg-[#f3ecdf]/35 p-4 text-[15px] font-light leading-[1.85] whitespace-pre-wrap text-[#1c1815]">
              {segments.map((seg) => {
                if (seg.type === 'plain') {
                  return <span key={seg.key}>{seg.text}</span>;
                }

                const isConfirmed = seg.span.type === 'confirmed';
                const isSelected = selectedSpanId === seg.span.id;

                return (
                  <button
                    key={seg.key}
                    ref={(el) => {
                      if (el) spanRefs.current[seg.span.id] = el;
                      else delete spanRefs.current[seg.span.id];
                    }}
                    type="button"
                    onClick={() =>
                      onSelectSpan(isSelected ? null : seg.span.id)
                    }
                    className={`inline cursor-pointer px-0.5 text-left transition-all ${
                      isConfirmed
                        ? 'border-b-2 border-emerald-700 bg-emerald-100/80 text-emerald-950 hover:bg-emerald-200/70'
                        : 'border-b-2 border-amber-700 bg-amber-100/80 text-amber-950 hover:bg-amber-200/70'
                    } ${isSelected ? 'ring-2 ring-[#0f766e] ring-offset-1' : ''}`}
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
                  ? 'border-emerald-700/30 bg-emerald-50/80 text-emerald-950'
                  : 'border-amber-700/30 bg-amber-50/80 text-amber-950'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold">
                  {selectedSpan.type === 'confirmed' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
                  )}
                  <span className="font-editorial opsz-label text-[15px]">
                    {selectedSpan.label}
                  </span>
                  <span className="border border-[#1c1815]/15 bg-[#faf6ef] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#54493f]">
                    {selectedSpan.pillar}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectSpan(null)}
                  className="p-0.5 text-[#54493f] hover:text-[#1c1815]"
                  aria-label="Close inspection callout"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1.5 leading-relaxed text-[#1c1815]/85">
                {selectedSpan.explanation}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#54493f]">
                <span className="font-medium">Exact quote:</span>
                <code className="border border-[#1c1815]/15 bg-[#faf6ef] px-1.5 py-0.5 text-[#1c1815]">
                  &ldquo;{selectedSpan.quote}&rdquo;
                </code>
                <span className="font-mono text-[#54493f]/70">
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
