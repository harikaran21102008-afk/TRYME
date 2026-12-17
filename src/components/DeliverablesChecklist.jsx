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
  onSelectQuote,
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-[#0f766e]" />
            <h2 className="font-editorial opsz-label text-[19px] text-[#1c1815]">
              Deliverables
            </h2>
          </div>
          <p className="text-xs font-light text-[#54493f]">
            Confirmed items and{' '}
            <code className="border border-[#1c1815]/15 bg-[#f3ecdf] px-1 py-0.5 text-[11px]">
              [To be confirmed]
            </code>{' '}
            checks.
          </p>
        </div>

        <span className="border border-[#1c1815]/15 bg-[#faf6ef] px-2.5 py-1 font-mono text-xs font-medium text-[#54493f]">
          {completedCount}/{items.length} checked
        </span>
      </div>

      {/* Add custom deliverable */}
      <form onSubmit={handleAdd} className="flex items-end gap-3">
        <input
          type="text"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="Add a custom deliverable or verification item..."
          className="underline-input flex-1"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-md bg-[#1c1815] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#faf6ef] transition-colors hover:bg-[#115e59] focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </form>

      {/* Checklist items */}
      <div className="divide-y divide-[#1c1815]/10 overflow-hidden rounded-xl border border-[#1c1815]/15 bg-[#faf6ef]">
        {items.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#54493f]">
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
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[#f3ecdf]/50"
              >
                <button
                  type="button"
                  onClick={() => onToggleItem(item.id)}
                  className="sg-pill shrink-0 cursor-pointer text-[#54493f] hover:text-[#1c1815]"
                  aria-label={item.checked ? 'Uncheck item' : 'Check item'}
                >
                  {item.checked ? (
                    <CheckSquare className="h-4.5 w-4.5 text-emerald-700" />
                  ) : (
                    <Square className="h-4.5 w-4.5 text-[#54493f]/60" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => onUpdateLabel(item.id, e.target.value)}
                    className={`w-full bg-transparent px-1.5 py-0.5 text-sm focus:bg-white focus:ring-1 focus:ring-[#0f766e] focus:outline-none ${
                      item.checked
                        ? 'text-[#54493f]/50 line-through'
                        : isTbc
                        ? 'font-medium text-[#7b2d3b]'
                        : 'text-[#1c1815]'
                    }`}
                  />
                  {item.quote && (
                    <button
                      type="button"
                      onClick={() => onSelectQuote?.(item.quote)}
                      className="cursor-pointer px-1.5 text-left text-[11px] text-[#54493f] hover:text-[#0f766e] hover:underline focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none"
                    >
                      Source: &ldquo;{item.quote}&rdquo;
                    </button>
                  )}
                </div>

                <span
                  className={`hidden shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider sm:inline-block ${
                    isTbc
                      ? 'border-[#7b2d3b]/30 bg-[#7b2d3b]/5 text-[#5e1f2b]'
                      : item.status === 'custom'
                      ? 'border-[#1c1815]/15 bg-[#f3ecdf] text-[#54493f]'
                      : 'border-emerald-700/25 bg-emerald-50/75 text-emerald-950'
                  }`}
                >
                  {isTbc ? 'Verify' : item.status === 'custom' ? 'Custom' : 'Confirmed'}
                </span>

                <button
                  type="button"
                  onClick={() => onDeleteItem(item.id)}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#54493f]/70 hover:bg-[#f3ecdf] hover:text-[#7b2d3b] focus-visible:ring-2 focus-visible:ring-[#7b2d3b] focus-visible:outline-none"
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
