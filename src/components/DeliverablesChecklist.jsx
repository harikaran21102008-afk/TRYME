import { useState } from 'react';
import { CheckSquare, Square, Plus, Trash2, ListChecks } from 'lucide-react';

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
    <div className="tasks space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-[#254de5]" />
            <h2 className="font-editorial opsz-label text-[19px] text-[#101f3b]">
              Deliverables
            </h2>
          </div>
          <p className="text-xs font-light text-[#435673]">
            Edit the items and check off completed work.
          </p>
        </div>

        <span className="task-count" role="status">
          {completedCount}/{items.length} checked
        </span>
      </div>

      <div className="task-progress" aria-hidden="true">
        <div
          style={{
            transform:
              'scaleX(' +
              (items.length ? completedCount / items.length : 0) +
              ')',
          }}
        />
      </div>
      {/* Add custom deliverable */}
      <form onSubmit={handleAdd} className="flex items-end gap-3">
        <input
          type="text"
          aria-label="New deliverable"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="Add a custom deliverable or verification item..."
          className="underline-input flex-1"
        />
        <button
          disabled={!newLabel.trim()}
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-md bg-[#254de5] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#ffffff] transition-colors hover:bg-[#193bb3] focus-visible:ring-2 focus-visible:ring-[#254de5] focus-visible:outline-none"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </form>

      {/* Checklist items */}
      <div className="divide-y divide-[#101f3b]/10 overflow-hidden rounded-xl border border-[#101f3b]/15 bg-[#ffffff]">
        {items.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#435673]">
            No deliverables extracted yet. Paste a client request or add custom
            items above.
          </div>
        ) : (
          items.map((item) => {
            const isTbc =
              item.status === 'tbc' || item.label.includes('[To be confirmed]');

            return (
              <div
                data-done={item.checked}
                key={item.id}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[#eff5ff]/50"
              >
                <button
                  type="button"
                  aria-pressed={item.checked}
                  onClick={() => onToggleItem(item.id)}
                  className="sg-pill shrink-0 cursor-pointer text-[#435673] hover:text-[#101f3b]"
                  aria-label={item.checked ? 'Uncheck item' : 'Check item'}
                >
                  {item.checked ? (
                    <CheckSquare className="h-4.5 w-4.5 text-emerald-700" />
                  ) : (
                    <Square className="h-4.5 w-4.5 text-[#435673]/60" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <input
                    type="text"
                    aria-label="Deliverable description"
                    value={item.label}
                    onChange={(e) => onUpdateLabel(item.id, e.target.value)}
                    className={`w-full bg-transparent px-1.5 py-0.5 text-sm focus:bg-white focus:ring-1 focus:ring-[#254de5] focus:outline-none ${
                      item.checked
                        ? 'text-[#435673]/50 line-through'
                        : isTbc
                          ? 'font-medium text-[#7140c3]'
                          : 'text-[#101f3b]'
                    }`}
                  />
                  {item.quote && (
                    <button
                      type="button"
                      onClick={() => onSelectQuote?.(item.quote)}
                      className="cursor-pointer px-1.5 text-left text-[11px] text-[#435673] hover:text-[#254de5] hover:underline focus-visible:ring-2 focus-visible:ring-[#254de5] focus-visible:outline-none"
                    >
                      Source: &ldquo;{item.quote}&rdquo;
                    </button>
                  )}
                </div>

                <span
                  className={`hidden shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider sm:inline-block ${
                    isTbc
                      ? 'border-[#7140c3]/30 bg-[#7140c3]/5 text-[#542699]'
                      : item.status === 'custom'
                        ? 'border-[#101f3b]/15 bg-[#eff5ff] text-[#435673]'
                        : 'border-emerald-700/25 bg-emerald-50/75 text-emerald-950'
                  }`}
                >
                  {isTbc
                    ? 'Verify'
                    : item.status === 'custom'
                      ? 'Custom'
                      : 'Confirmed'}
                </span>

                <button
                  type="button"
                  onClick={() => onDeleteItem(item.id)}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#435673]/70 hover:bg-[#eff5ff] hover:text-[#7140c3] focus-visible:ring-2 focus-visible:ring-[#7140c3] focus-visible:outline-none"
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
