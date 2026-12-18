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
  const [saving, setSaving] = useState(false);
  const [titleInput, setTitleInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const panelRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevFocus = document.activeElement;
    const panel = panelRef.current;
    const focusables = panel?.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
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

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canSave || saving) return;
    setSaving(true);
    try {
      await onSaveCurrent(titleInput.trim() || 'Untitled Audit');
    } finally {
      setSaving(false);
    }
    setTitleInput('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved briefs"
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-[#101f3b]/35 backdrop-blur-[1px]"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-in-right flex h-full w-full max-w-md flex-col border-l border-[#101f3b]/15 bg-[#ffffff] shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#101f3b]/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <History className="h-4.5 w-4.5 text-[#254de5]" />
            <h2 className="font-editorial opsz-label text-[18px] text-[#101f3b]">
              Saved briefs
            </h2>
            <span className="rounded-md border border-[#101f3b]/15 bg-[#eff5ff] px-2 py-0.5 font-mono text-[11px] text-[#435673]">
              {historyItems.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#435673] hover:bg-[#eff5ff] hover:text-[#101f3b] focus-visible:ring-2 focus-visible:ring-[#7140c3] focus-visible:outline-none"
            aria-label="Close history drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Save current brief */}
        {canSave && (
          <form
            onSubmit={handleSave}
            className="border-b border-[#101f3b]/10 bg-[#eff5ff]/60 p-4"
          >
            <label
              htmlFor="history-title-input"
              className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em] text-[#254de5]"
            >
              {backendOnline
                ? 'Save this brief to the server'
                : 'Save this brief in your browser'}
            </label>
            <div className="flex items-end gap-2">
              <input
                id="history-title-input"
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder="Name this brief"
                className="underline-input flex-1"
              />
              <button
                type="submit"
                disabled={!canSave || saving}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#254de5] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#ffffff] hover:bg-[#193bb3] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </form>
        )}

        {/* Search & Risk Filter */}
        {historyItems.length > 0 && (
          <div className="space-y-2.5 border-b border-[#101f3b]/10 px-4 py-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 left-3 h-3.5 w-3.5 text-[#435673]" />
              <input
                type="text"
                aria-label="Search saved briefs"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search saved briefs..."
                className="underline-input pl-9!"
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
                      ? 'bg-[#101f3b] text-[#ffffff]'
                      : 'bg-[#eff5ff] text-[#435673] hover:text-[#101f3b]'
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
            <div className="rounded-xl border border-dashed border-[#101f3b]/20 p-8 text-center text-xs text-[#435673]">
              {historyItems.length === 0
                ? canSave
                  ? 'Save this brief to revisit it later.'
                  : 'No saved briefs yet. Choose Save brief in the workspace to keep a copy here.'
                : 'No saved briefs match your current search or risk filter.'}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#101f3b]/15 bg-[#ffffff] p-3.5 shadow-[0_1px_2px_rgba(27,61,123,0.03)] transition-colors hover:border-[#7140c3]/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-editorial opsz-label truncate text-[16px] text-[#101f3b]">
                        {item.title}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#435673]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(item.savedAt).toLocaleString()}
                        </span>
                        <span className="rounded-md border border-[#101f3b]/15 bg-[#eff5ff] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#101f3b]">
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
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#435673] hover:bg-[#eff5ff] hover:text-[#7140c3] focus-visible:ring-2 focus-visible:ring-[#7140c3] focus-visible:outline-none"
                          aria-label="Share brief link"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#435673] hover:bg-[#eff5ff] hover:text-[#7140c3] focus-visible:ring-2 focus-visible:ring-[#7140c3] focus-visible:outline-none"
                        aria-label="Delete saved brief"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs font-light text-[#435673]">
                    {item.rawText}
                  </p>

                  <button
                    type="button"
                    onClick={() => onLoadItem(item)}
                    className="link-quiet mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-[#254de5]"
                  >
                    Open brief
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
