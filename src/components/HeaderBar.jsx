import {
  FileCheck2,
  RotateCcw,
  Sparkles,
  History,
  SlidersHorizontal,
  Home,
} from 'lucide-react';
import { SAMPLE_REQUESTS } from '../data/samples';

export function HeaderBar({
  activeSampleId,
  onSelectSample,
  onReset,
  stats,
  historyCount,
  customRulesCount,
  onOpenHistory,
  onOpenRules,
  onGoHome,
  backendOnline,
}) {
  const handleSampleChange = (e) => {
    const selected = SAMPLE_REQUESTS.find((s) => s.id === e.target.value);
    if (selected) onSelectSample(selected);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-indigo-100 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onGoHome}
            title="Return to ScopeGuard Home"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-950 text-white shadow-xs transition-transform hover:scale-105"
          >
            <FileCheck2 className="h-4.5 w-4.5 text-indigo-300" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-slate-900">
                ScopeGuard
              </h1>
              <span
                title={
                  backendOnline
                    ? 'Connected to live ScopeGuard Express API'
                    : 'Offline fallback (local browser mode)'
                }
                className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                  backendOnline
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-100 text-slate-600'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    backendOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                  }`}
                />
                {backendOnline ? 'API Live' : 'Local Mode'}
              </span>
            </div>
            <p className="hidden text-[11px] text-slate-500 md:block">
              Zero-Assumption Project Brief &amp; Scope Auditor
            </p>
          </div>
        </div>

        {/* Compact Sample Dropdown + Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50/50 px-2.5 py-1">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
            <label htmlFor="sample-select" className="sr-only">
              Load sample request
            </label>
            <select
              id="sample-select"
              value={activeSampleId || ''}
              onChange={handleSampleChange}
              className="bg-transparent text-xs font-medium text-slate-800 focus:outline-none"
            >
              <option value="" disabled>
                Load sample request...
              </option>
              {SAMPLE_REQUESTS.map((sample) => (
                <option key={sample.id} value={sample.id}>
                  {sample.label}
                </option>
              ))}
            </select>
          </div>

          {stats && (
            <div className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs xl:flex">
              <span className="text-slate-500">Pillars:</span>
              <span className="font-semibold text-emerald-700">
                {stats.confirmedPillarsCount}/{stats.totalPillars}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Home</span>
          </button>

          <button
            type="button"
            onClick={onOpenRules}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Rules</span>
            {customRulesCount > 0 && (
              <span className="rounded-full bg-indigo-600 px-1.5 text-[10px] text-white">
                {customRulesCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
          >
            <History className="h-3.5 w-3.5" />
            <span>History</span>
            {historyCount > 0 && (
              <span className="rounded-full bg-emerald-100 px-1.5 text-[10px] font-semibold text-emerald-800">
                {historyCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset / Clear</span>
          </button>
        </div>
      </div>
    </header>
  );
}
