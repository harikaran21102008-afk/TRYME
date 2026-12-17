import {
  RotateCcw,
  Sparkles,
  History,
  SlidersHorizontal,
  Home,
  Share2,
} from 'lucide-react';
import { SAMPLE_REQUESTS } from '../data/samples';
import { ScopeGuardLogoMark } from './ScopeGuardLogo';
import { shouldInterceptLinkClick } from './SiteChrome';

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
  onShareCurrent,
  canShare,
  backendOnline,
}) {
  const handleSampleChange = (e) => {
    const selected = SAMPLE_REQUESTS.find((s) => s.id === e.target.value);
    if (selected) onSelectSample(selected);
  };

  const handleHomeLink = (e) => {
    if (onGoHome && shouldInterceptLinkClick(e)) {
      e.preventDefault();
      onGoHome();
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#1c1815]/10 bg-[#faf6ef]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-8">
        {/* Geometric Scope Bracket Brand Mark */}
        <div className="flex items-center gap-3">
          <a
            href="/"
            onClick={handleHomeLink}
            aria-label="Return to ScopeGuard Home"
            title="Return to ScopeGuard Home"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#1c1815]/14 bg-[#f3ecdf]/50 transition-transform hover:scale-105 hover:border-[#0f766e]/50 focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none"
          >
            <ScopeGuardLogoMark size={24} theme="light" />
          </a>
          <div>
            <div className="flex items-center gap-2.5">
              <a
                href="/"
                onClick={handleHomeLink}
                className="font-editorial opsz-label text-[19px] font-medium tracking-[-0.025em] text-[#1c1815] hover:text-[#0f766e]"
              >
                ScopeGuard
              </a>
              <span
                title={
                  backendOnline
                    ? 'Connected to live ScopeGuard Express API'
                    : 'Offline fallback (local browser mode)'
                }
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                  backendOnline
                    ? 'border-emerald-700/25 bg-emerald-50/80 text-emerald-900'
                    : 'border-[#1c1815]/15 bg-[#f3ecdf] text-[#54493f]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    backendOnline ? 'bg-emerald-600 animate-pulse' : 'bg-[#54493f]'
                  }`}
                />
                {backendOnline ? 'Synced' : 'Offline'}
              </span>
            </div>
            <p className="hidden text-[11px] font-light text-[#54493f] md:block">
              Project Brief Helper
            </p>
          </div>
        </div>

        {/* Sample Dropdown + Editorial Actions */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1c1815]/20 bg-[#f3ecdf]/60 px-2.5 py-1.5 sm:min-h-0">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#0f766e]" />
            <label htmlFor="sample-select" className="sr-only">
              Load sample request
            </label>
            <select
              id="sample-select"
              aria-label="Load sample request"
              value={activeSampleId || ''}
              onChange={handleSampleChange}
              className="max-w-[155px] truncate bg-transparent text-xs font-medium text-[#1c1815] focus:outline-none sm:max-w-none"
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
            <div className="hidden items-center gap-1.5 rounded-lg border border-[#1c1815]/15 bg-[#faf6ef] px-2.5 py-1.5 text-xs xl:flex">
              <span className="text-[#54493f]">Pillars:</span>
              <span className="font-semibold tabular-nums text-[#1c1815]">
                {stats.confirmedPillarsCount}/{stats.totalPillars}
              </span>
            </div>
          )}

          <a
            href="/"
            onClick={handleHomeLink}
            aria-label="Go to ScopeGuard Home"
            title="Go to Home"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#1c1815]/20 bg-[#faf6ef] px-2.5 py-1.5 text-xs font-medium text-[#1c1815] transition-colors hover:border-[#0f766e] hover:text-[#0f766e] focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none sm:min-h-0 sm:min-w-0"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Home</span>
          </a>

          <button
            type="button"
            onClick={onOpenRules}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1c1815]/20 bg-[#faf6ef] px-2.5 py-1.5 text-xs font-medium text-[#1c1815] transition-colors hover:border-[#0f766e] hover:text-[#0f766e] focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none sm:min-h-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Rules</span>
            {customRulesCount > 0 && (
              <span className="rounded-full bg-[#0f766e] px-1.5 text-[11px] font-medium text-[#faf6ef]">
                {customRulesCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1c1815]/20 bg-[#faf6ef] px-2.5 py-1.5 text-xs font-medium text-[#1c1815] transition-colors hover:border-[#0f766e] hover:text-[#0f766e] focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none sm:min-h-0"
          >
            <History className="h-3.5 w-3.5" />
            <span>History</span>
            {historyCount > 0 && (
              <span className="rounded-full bg-[#f3ecdf] px-1.5 text-[11px] font-semibold text-[#0f766e]">
                {historyCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onShareCurrent}
            disabled={!canShare}
            title="Save and copy shareable brief link"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1c1815]/20 bg-[#faf6ef] px-2.5 py-1.5 text-xs font-medium text-[#1c1815] transition-colors hover:border-[#0f766e] hover:text-[#0f766e] focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-0"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            aria-label="Reset and clear brief"
            title="Reset / Clear"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#1c1815]/20 bg-[#faf6ef] px-2.5 py-1.5 text-xs font-medium text-[#1c1815] transition-colors hover:border-[#0f766e] hover:text-[#0f766e] focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none sm:min-h-0 sm:min-w-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset / Clear</span>
          </button>
        </div>
      </div>
    </header>
  );
}
