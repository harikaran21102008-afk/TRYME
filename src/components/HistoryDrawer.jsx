import { useEffect, useMemo, useRef, useState } from 'react';
import {
  History,
  X,
  BookmarkPlus,
  Trash2,
  Clock,
  ArrowUpRight,
  Search,
  Share2,
} from 'lucide-react';

export function HistoryDrawer({
  isOpen,
  onClose,
  historyItems,
  onSaveCurrent,
  onLoadItem,
  onDeleteItem,
  onShareItem,
  canSave,
  backendOnline,
}) {
  const [titleInput, setTitleInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const panelRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevFocus = document.activeElement;
    const panel = panelRef.current;
    const focusables = panel?.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    focusables?.[0]?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && focusables && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (prevFocus && typeof prevFocus.focus === 'function') {
        prevFocus.focus();
      }
    };
  }, [isOpen, onClose]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return historyItems.filter((item) => {
      if (riskFilter !== 'All' && (item.riskLevel || 'High') !== riskFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.rawText.toLowerCase().includes(q)
      );
    });
  }, [historyItems, searchQuery, riskFilter]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    if (!canSave) return;
    onSaveCurrent(titleInput.trim() || 'Untitled Audit');
    setTitleInput('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved Briefs History"
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-[#1c1815]/35 backdrop-blur-[1px]"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-in-right flex h-full w-full max-w-md flex-col border-l border-[#1c1815]/15 bg-[#faf6ef] shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1c1815]/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <History className="h-4.5 w-4.5 text-[#0f766e]" />
            <h2 className="font-editorial opsz-label text-[18px] text-[#1c1815]">
              Saved Briefs History
            </h2>
            <span className="rounded-md border border-[#1c1815]/15 bg-[#f3ecdf] px-2 py-0.5 font-mono text-[11px] text-[#54493f]">
              {historyItems.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#54493f] hover:bg-[#f3ecdf] hover:text-[#1c1815] focus-visible:ring-2 focus-visible:ring-[#7b2d3b] focus-visible:outline-none"
            aria-label="Close history drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Save current brief */}
        <form
          onSubmit={handleSave}
          className="border-b border-[#1c1815]/10 bg-[#f3ecdf]/60 p-4"
        >
          <label
            htmlFor="history-title-input"
            className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em] text-[#0f766e]"
          >
            {backendOnline
              ? 'Save current audit to live backend'
              : 'Save current audit to browser storage'}
          </label>
          <div className="flex items-end gap-2">
            <input
              id="history-title-input"
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder="e.g., Wellness Studio V1"
              className="underline-input flex-1"
            />
            <button
              type="submit"
              disabled={!canSave}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#1c1815] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#faf6ef] hover:bg-[#115e59] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              Save
            </button>
          </div>
        </form>

        {/* Search & Risk Filter */}
        {historyItems.length > 0 && (
          <div className="space-y-2.5 border-b border-[#1c1815]/10 px-4 py-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1.5 left-0 h-3.5 w-3.5 text-[#54493f]" />
              <input
                type="text"
                aria-label="Search saved briefs"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search saved briefs..."
                className="underline-input pl-5!"
              />
            </div>

            <div className="flex items-center gap-1">
              {['All', 'High', 'Moderate', 'Low'].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setRiskFilter(level)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    riskFilter === level
                      ? 'bg-[#1c1815] text-[#faf6ef]'
                      : 'bg-[#f3ecdf] text-[#54493f] hover:text-[#1c1815]'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Saved list */}
        <div className="flex-1 overflow-y-auto p-4">
          {filteredItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#1c1815]/20 p-8 text-center text-xs text-[#54493f]">
              {historyItems.length === 0
                ? 'No saved briefs yet. Save an audit above to revisit or share it anytime.'
                : 'No saved briefs match your current search or risk filter.'}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#1c1815]/15 bg-[#faf6ef] p-3.5 shadow-[0_1px_2px_rgba(28,24,21,0.03)] transition-colors hover:border-[#7b2d3b]/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-editorial opsz-label truncate text-[16px] text-[#1c1815]">
                        {item.title}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#54493f]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(item.savedAt).toLocaleString()}
                        </span>
                        <span className="rounded-md border border-[#1c1815]/15 bg-[#f3ecdf] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#1c1815]">
                          Clarity {item.clarityScore}/100
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {onShareItem && (
                        <button
                          type="button"
                          onClick={() => onShareItem(item)}
                          title="Copy shareable brief link"
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#54493f] hover:bg-[#f3ecdf] hover:text-[#7b2d3b] focus-visible:ring-2 focus-visible:ring-[#7b2d3b] focus-visible:outline-none"
                          aria-label="Share brief link"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#54493f] hover:bg-[#f3ecdf] hover:text-[#7b2d3b] focus-visible:ring-2 focus-visible:ring-[#7b2d3b] focus-visible:outline-none"
                        aria-label="Delete saved brief"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs font-light text-[#54493f]">
                    {item.rawText}
                  </p>

                  <button
                    type="button"
                    onClick={() => onLoadItem(item)}
                    className="link-quiet mt-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#0f766e]"
                  >
                    Load into Workspace
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
