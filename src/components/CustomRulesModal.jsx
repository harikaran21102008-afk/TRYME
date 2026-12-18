import { useEffect, useRef, useState } from 'react';
import {
  SlidersHorizontal,
  X,
  Plus,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { PILLARS } from '../utils/briefAnalyzer';

export function CustomRulesModal({
  isOpen,
  onClose,
  customRules,
  onAddRule,
  onRemoveRule,
}) {
  const [confirmedInput, setConfirmedInput] = useState('');
  const [confirmedPillar, setConfirmedPillar] = useState('scope');
  const [unclearInput, setUnclearInput] = useState('');
  const [unclearPillar, setUnclearPillar] = useState('scope');
  const modalRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevFocus = document.activeElement;
    const modal = modalRef.current;
    const focusables = modal?.querySelectorAll(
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

  if (!isOpen) return null;

  const handleAddConfirmed = (e) => {
    e.preventDefault();
    const val = confirmedInput.trim();
    if (!val) return;
    onAddRule('confirmedKeywords', { keyword: val, pillar: confirmedPillar });
    setConfirmedInput('');
  };

  const handleAddUnclear = (e) => {
    e.preventDefault();
    const val = unclearInput.trim();
    if (!val) return;
    onAddRule('unclearKeywords', { keyword: val, pillar: unclearPillar });
    setUnclearInput('');
  };

  const getPillarLabel = (id) =>
    PILLARS.find((p) => p.id === id)?.shortTitle || id;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Custom rules"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101f3b]/40 p-4 backdrop-blur-[1px]"
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="rules-panel animate-pop-in w-full max-w-xl rounded-xl border border-[#101f3b]/15 bg-[#ffffff] shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[#101f3b]/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4.5 w-4.5 text-[#254de5]" />
            <div>
              <h2 className="font-editorial opsz-label text-[18px] text-[#101f3b]">
                Custom rules
              </h2>
              <p className="text-xs font-light text-[#435673]">
                Choose which phrases count as requirements or need
                clarification.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#435673] hover:bg-[#eff5ff] hover:text-[#101f3b] focus-visible:ring-2 focus-visible:ring-[#7140c3] focus-visible:outline-none"
            aria-label="Close custom rules"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {/* Custom Confirmed Deliverables */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
              Confirmed requirements
            </div>
            <form
              onSubmit={handleAddConfirmed}
              className="flex flex-wrap items-end gap-2"
            >
              <input
                type="text"
                aria-label="Confirmed deliverable term"
                value={confirmedInput}
                onChange={(e) => setConfirmedInput(e.target.value)}
                placeholder="e.g. HubSpot integration"
                className="underline-input min-w-44 flex-1"
              />
              <select
                value={confirmedPillar}
                onChange={(e) => setConfirmedPillar(e.target.value)}
                className="rounded-md border border-[#101f3b]/20 bg-[#eff5ff] px-2.5 py-1.5 text-xs text-[#101f3b] focus:outline-none"
                aria-label="Confirmed rule pillar"
              >
                {PILLARS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.shortTitle}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-md bg-[#254de5] px-3 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#ffffff] hover:bg-[#193bb3]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {customRules.confirmedKeywords.length === 0 ? (
                <span className="text-[11px] text-[#435673]">
                  No custom deliverable terms added yet.
                </span>
              ) : (
                customRules.confirmedKeywords.map((entry) => {
                  const kw = typeof entry === 'string' ? entry : entry.keyword;
                  const pillar =
                    typeof entry === 'string' ? 'scope' : entry.pillar;
                  return (
                    <span
                      key={`${kw}-${pillar}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs text-emerald-800"
                    >
                      <span>{kw}</span>
                      <span className="rounded bg-white/80 px-1 py-0.2 text-[10px] font-medium text-emerald-700">
                        {getPillarLabel(pillar)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveRule('confirmedKeywords', kw)}
                        className="rounded-full p-0.5 hover:bg-emerald-200/70"
                        aria-label={`Remove ${kw}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  );
                })
              )}
            </div>
          </div>

          {/* Custom Unclear Buzzwords */}
          <div className="border-t border-[#101f3b]/10 pt-4">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-amber-950">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
              Phrases to clarify
            </div>
            <form
              onSubmit={handleAddUnclear}
              className="flex flex-wrap items-end gap-2"
            >
              <input
                type="text"
                aria-label="Phrase that needs clarification"
                value={unclearInput}
                onChange={(e) => setUnclearInput(e.target.value)}
                placeholder="e.g. ready soon"
                className="underline-input min-w-44 flex-1"
              />
              <select
                value={unclearPillar}
                onChange={(e) => setUnclearPillar(e.target.value)}
                className="rounded-md border border-[#101f3b]/20 bg-[#eff5ff] px-2.5 py-1.5 text-xs text-[#101f3b] focus:outline-none"
                aria-label="Unclear rule pillar"
              >
                {PILLARS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.shortTitle}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-md bg-[#7140c3] px-3 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#ffffff] hover:bg-[#542699]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {customRules.unclearKeywords.length === 0 ? (
                <span className="text-[11px] text-[#435673]">
                  No phrases added yet.
                </span>
              ) : (
                customRules.unclearKeywords.map((entry) => {
                  const kw = typeof entry === 'string' ? entry : entry.keyword;
                  const pillar =
                    typeof entry === 'string' ? 'scope' : entry.pillar;
                  return (
                    <span
                      key={`${kw}-${pillar}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs text-amber-900"
                    >
                      <span>{kw}</span>
                      <span className="rounded bg-white/80 px-1 py-0.2 text-[10px] font-medium text-amber-800">
                        {getPillarLabel(pillar)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveRule('unclearKeywords', kw)}
                        className="rounded-full p-0.5 hover:bg-amber-200/70"
                        aria-label={`Remove ${kw}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
