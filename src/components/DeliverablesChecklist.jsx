import { useState } from 'react';
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  ListChecks,
} from 'lucide-react';

export function DeliverablesChecklist({
  items,
  onToggleItem,
  onUpdateLabel,
  onAddItem,
  onDeleteItem,
}) {
  const [newLabel, setNewLabel] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    onAddItem(trimmed);
    setNewLabel('');
  };

  const completedCount = items.filter((i) => i.checked).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-slate-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Interactive Deliverables Checklist
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            Generated strictly from confirmed deliverables plus flagged{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">
              [To be confirmed]
            </code>{' '}
            verification items.
          </p>
        </div>

        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600">
          {completedCount}/{items.length} checked
        </span>
      </div>

      {/* Add custom deliverable */}
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="Add a custom deliverable or verification item..."
          className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Item
        </button>
      </form>

      {/* Checklist items */}
      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-xs">
        {items.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            No deliverables extracted yet. Paste a client request or add custom items above.
          </div>
        ) : (
          items.map((item) => {
            const isTbc =
              item.status === 'tbc' ||
              item.label.includes('[To be confirmed]');

            return (
              <div
                key={item.id}
                className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-slate-50/70"
              >
                <button
                  type="button"
                  onClick={() => onToggleItem(item.id)}
                  className="shrink-0 text-slate-500 hover:text-slate-900"
                  aria-label={item.checked ? 'Uncheck item' : 'Check item'}
                >
                  {item.checked ? (
                    <CheckSquare className="h-4.5 w-4.5 text-emerald-600" />
                  ) : (
                    <Square className="h-4.5 w-4.5 text-slate-400" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => onUpdateLabel(item.id, e.target.value)}
                    className={`w-full rounded bg-transparent px-1.5 py-0.5 text-sm focus:bg-white focus:ring-1 focus:ring-slate-300 focus:outline-none ${
                      item.checked
                        ? 'text-slate-400 line-through'
                        : isTbc
                        ? 'font-medium text-amber-900'
                        : 'text-slate-800'
                    }`}
                  />
                  {item.quote && (
                    <p className="px-1.5 text-[11px] text-slate-400">
                      Source: &ldquo;{item.quote}&rdquo;
                    </p>
                  )}
                </div>

                <span
                  className={`hidden shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase sm:inline-block ${
                    isTbc
                      ? 'border border-amber-200 bg-amber-50 text-amber-800'
                      : item.status === 'custom'
                      ? 'border border-slate-200 bg-slate-100 text-slate-600'
                      : 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {isTbc ? 'Verify' : item.status === 'custom' ? 'Custom' : 'Confirmed'}
                </span>

                <button
                  type="button"
                  onClick={() => onDeleteItem(item.id)}
                  className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Delete item"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
