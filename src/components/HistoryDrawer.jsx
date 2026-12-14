import { useEffect, useMemo, useState } from 'react';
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

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[1px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-in-right flex h-full w-full max-w-md flex-col border-l border-indigo-100 bg-white shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <History className="h-4.5 w-4.5 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Saved Briefs History
            </h2>
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
              {historyItems.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close history drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Save current brief */}
        <form
          onSubmit={handleSave}
          className="border-b border-slate-100 bg-indigo-50/30 p-4"
        >
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            {backendOnline
              ? 'Save current audit to live backend'
              : 'Save current audit to browser storage'}
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder="e.g., Wellness Studio V1"
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!canSave}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              Save
            </button>
          </div>
        </form>

        {/* Search & Risk Filter */}
        {historyItems.length > 0 && (
          <div className="space-y-2 border-b border-slate-100 px-4 py-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search saved briefs..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pr-3 pl-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1">
              {['All', 'High', 'Moderate', 'Low'].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setRiskFilter(level)}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                    riskFilter === level
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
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
            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
              {historyItems.length === 0
                ? 'No saved briefs yet. Save an audit above to revisit or share it anytime.'
                : 'No saved briefs match your current search or risk filter.'}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs transition-colors hover:border-indigo-200"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold text-slate-900">
                        {item.title}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(item.savedAt).toLocaleString()}
                        </span>
                        <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-indigo-800">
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
                          className="rounded p-1 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                          aria-label="Share brief link"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Delete saved brief"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                    {item.rawText}
                  </p>

                  <button
                    type="button"
                    onClick={() => onLoadItem(item)}
                    className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-800"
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
