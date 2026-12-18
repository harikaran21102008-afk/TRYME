import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  X,
  MessageSquareQuote,
  ScanLine,
  PencilLine,
  ClipboardPaste,
  Eye,
} from 'lucide-react';

const FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'unclear', label: 'Unclear' },
];

export function SourceInspector({
  rawText,
  onChangeText,
  onAnalyzeNow,
  analysis,
  selectedSpanId,
  onSelectSpan,
  pending,
  backendOnline,
  activeSampleId,
}) {
  const inputRef = useRef(null);
  const [pasteHint, setPasteHint] = useState('');
  async function pasteMessage() {
    const input = inputRef.current;
    input?.focus();
    try {
      const text = await navigator.clipboard.readText();
      if (!input?.isConnected || input.value) return;
      if (!text.trim()) return setPasteHint('Copy a message first.');
      setPasteHint('');
      onChangeText(text);
    } catch {
      setPasteHint('Paste directly into the text box.');
    }
  }
  const [filter, setFilter] = useState('all');
  const [isEditorOpen, setIsEditorOpen] = useState(() => !rawText.trim());
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 1000px)');
    const update = () => {
      onSelectSpan(null);
      setCompact(narrow.matches);
    };
    setCompact(narrow.matches);
    narrow.addEventListener('change', update);
    return () => narrow.removeEventListener('change', update);
  }, [onSelectSpan]);
  const Callout = compact ? 'dialog' : 'div';
  const calloutRef = useRef(null);
  const spanRefs = useRef({});

  useEffect(() => {
    if (!rawText.trim()) {
      setFilter('all');
      setIsEditorOpen(true);
    } else if (activeSampleId) {
      setFilter('all');
      setIsEditorOpen(false);
    }
  }, [activeSampleId, rawText]);

  useEffect(() => {
    if (!selectedSpanId || pending) return;
    if (isEditorOpen) {
      setIsEditorOpen(false);
      return;
    }
    if (filter !== 'all' && !spanRefs.current[selectedSpanId]) {
      setFilter('all');
      return;
    }
    if (compact && calloutRef.current) {
      const sheet = calloutRef.current;
      sheet.showModal();
      return () => sheet.close();
    }
    const spanEl = spanRefs.current[selectedSpanId];
    if (spanEl) {
      const container = spanEl.parentElement;
      const rect = spanEl.getBoundingClientRect();
      const bounds = container.getBoundingClientRect();
      if (rect.top < bounds.top || rect.bottom > bounds.bottom) {
        container.scrollBy({
          top: rect.top - bounds.top - bounds.height / 2,
          behavior: 'auto',
        });
      }
    }
    if (calloutRef.current) {
      calloutRef.current.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
        block: 'nearest',
      });
    }
  }, [selectedSpanId, compact, pending, isEditorOpen, filter]);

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
    if (!rawText || pending) return [];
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
  }, [rawText, visibleSpans, pending]);

  return (
    <div className="panel source-shell">
      <section className="source-card">
        <div className="panel-top">
          <h2>
            <MessageSquareQuote />
            Client request
          </h2>
          {!rawText && (
            <button className="edit-toggle" onClick={pasteMessage}>
              <ClipboardPaste />
              Paste
            </button>
          )}
          {rawText.trim() && (
            <button
              className="edit-toggle"
              disabled={pending}
              onClick={() => {
                onSelectSpan(null);
                setIsEditorOpen((prev) => !prev);
              }}
            >
              {isEditorOpen ? (
                <>
                  <Eye /> Highlights
                </>
              ) : (
                <>
                  <PencilLine /> Edit text
                </>
              )}
            </button>
          )}
        </div>
        {compact && !isEditorOpen && !pending && (
          <button className="jump-results" onClick={onAnalyzeNow}>
            Jump to scope check <ArrowRight size={16} />
          </button>
        )}
        {isEditorOpen && (
          <div className="editor">
            <textarea
              ref={inputRef}
              id="client-request-input"
              aria-label="Raw client request text"
              value={rawText}
              onChange={(e) => {
                setPasteHint('');
                onChangeText(e.target.value);
              }}
              placeholder="Paste an email, chat or project request here…"
              rows={7}
            />
            <div className="editor-foot">
              <div>
                {rawText.length === 0
                  ? pasteHint || 'Analysis runs as you type'
                  : !rawText.trim()
                    ? 'Enter a message to begin'
                    : rawText.length + ' characters'}
                <small>
                  {backendOnline
                    ? 'Analyzed on the server'
                    : 'Analyzed in this browser'}
                </small>
              </div>
              <button
                className="primary"
                disabled={pending || !rawText.trim() || analysis.isEmpty}
                onClick={() => {
                  setIsEditorOpen(false);
                  onAnalyzeNow();
                }}
              >
                {pending ? 'Checking…' : 'View audit'} <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>

      {!isEditorOpen && !pending && rawText.trim() && (
        <section className="highlights">
          <div className="panel-top">
            <h2>
              <ScanLine />
              Source highlights
            </h2>
            <div className="filter">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={filter === opt.id}
                  onClick={() => {
                    onSelectSpan(null);
                    setFilter(opt.id);
                  }}
                  className={`min-h-[44px] rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:min-h-0 sm:py-1 ${
                    filter === opt.id
                      ? 'bg-[#101f3b] text-[#ffffff]'
                      : 'text-[#435673] hover:text-[#101f3b]'
                  }`}
                >
                  {opt.label}
                  {opt.id !== 'all' && (
                    <small>
                      {opt.id === 'confirmed'
                        ? analysis.stats.confirmedCount
                        : analysis.stats.unclearCount}
                    </small>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4">
            <p className="hint">
              {analysis.spans.length
                ? 'Select a highlighted phrase to see why it matters.'
                : 'No phrases matched. Review the missing details in Scope Check.'}
            </p>
            <div className="rounded-lg border border-[#101f3b]/10 bg-[#eff5ff]/35 p-4 text-[15px] font-light leading-[1.85] whitespace-pre-wrap text-[#101f3b]">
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
                    aria-pressed={isSelected}
                    onClick={() =>
                      onSelectSpan(isSelected ? null : seg.span.id)
                    }
                    className={`inline cursor-pointer px-0.5 text-left transition-all ${
                      isConfirmed
                        ? 'border-b-2 border-emerald-700 bg-emerald-100/80 text-emerald-950 hover:bg-emerald-200/70'
                        : 'border-b-2 border-amber-700 bg-amber-100/80 text-amber-950 hover:bg-amber-200/70'
                    } ${isSelected ? 'ring-2 ring-[#254de5] ring-offset-1' : ''}`}
                    title={seg.span.label}
                  >
                    {seg.text}
                  </button>
                );
              })}
            </div>

            {/* Inline Inspection Callout */}
            {selectedSpan && (
              <Callout
                aria-label="Source evidence"
                onCancel={() => onSelectSpan(null)}
                ref={calloutRef}
                key={selectedSpan.id}
                className={`animate-pop-in mt-3 rounded-lg border p-3.5 text-xs ${
                  selectedSpan.type === 'confirmed'
                    ? 'border-emerald-700/30 bg-emerald-50/80 text-emerald-950'
                    : 'border-amber-700/30 bg-amber-50/80 text-amber-950'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 font-semibold">
                    {selectedSpan.type === 'confirmed' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
                    )}
                    <span className="font-editorial opsz-label text-[15px]">
                      {selectedSpan.label}
                    </span>
                    <span className="border border-[#101f3b]/15 bg-[#ffffff] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#435673]">
                      {selectedSpan.pillar}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectSpan(null)}
                    className="p-0.5 text-[#435673] hover:text-[#101f3b]"
                    aria-label="Close inspection callout"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-1.5 leading-relaxed text-[#101f3b]/85">
                  {selectedSpan.explanation}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#435673]">
                  <span className="font-medium">Exact quote</span>
                  <code className="border border-[#101f3b]/15 bg-[#ffffff] px-1.5 py-0.5 text-[#101f3b]">
                    &ldquo;{selectedSpan.quote}&rdquo;
                  </code>
                  <span className="font-mono text-[#435673]/70">
                    [{selectedSpan.start}..{selectedSpan.end}]
                  </span>
                </div>
                {compact && (
                  <button
                    className="secondary"
                    onClick={() => onSelectSpan(null)}
                  >
                    Back to brief
                  </button>
                )}
              </Callout>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
