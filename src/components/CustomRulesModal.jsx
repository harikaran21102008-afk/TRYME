import { useEffect, useState } from 'react';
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

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
      aria-label="Custom Rule and Buzzword Dictionary"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-pop-in w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4.5 w-4.5 text-slate-700" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Custom Rule &amp; Buzzword Dictionary
              </h2>
              <p className="text-xs text-slate-500">
                Add agency-specific deliverables or vague buzzwords mapped to any of the 6 pillars.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close dictionary modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {/* Custom Confirmed Deliverables */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Confirmed Deliverable / Requirement Terms
            </div>
            <form onSubmit={handleAddConfirmed} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={confirmedInput}
                onChange={(e) => setConfirmedInput(e.target.value)}
                placeholder="e.g., HubSpot integration, SOC2"
                className="min-w-44 flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
              />
              <select
                value={confirmedPillar}
                onChange={(e) => setConfirmedPillar(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 focus:border-slate-400 focus:outline-none"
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
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {customRules.confirmedKeywords.length === 0 ? (
                <span className="text-[11px] text-slate-400">
                  No custom deliverable terms added yet.
                </span>
              ) : (
                customRules.confirmedKeywords.map((entry) => {
                  const kw = typeof entry === 'string' ? entry : entry.keyword;
                  const pillar = typeof entry === 'string' ? 'scope' : entry.pillar;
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
          <div className="border-t border-slate-100 pt-4">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-amber-900">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              Vague / Flagged Buzzwords
            </div>
            <form onSubmit={handleAddUnclear} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={unclearInput}
                onChange={(e) => setUnclearInput(e.target.value)}
                placeholder="e.g., viral, next-gen, AI-powered"
                className="min-w-44 flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
              />
              <select
                value={unclearPillar}
                onChange={(e) => setUnclearPillar(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 focus:border-slate-400 focus:outline-none"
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
                className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {customRules.unclearKeywords.length === 0 ? (
                <span className="text-[11px] text-slate-400">
                  No custom buzzwords added yet.
                </span>
              ) : (
                customRules.unclearKeywords.map((entry) => {
                  const kw = typeof entry === 'string' ? entry : entry.keyword;
                  const pillar = typeof entry === 'string' ? 'scope' : entry.pillar;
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
