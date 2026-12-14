import { FileCheck2, ArrowRight, Sparkles } from 'lucide-react';
import { SAMPLE_REQUESTS } from '../data/samples';
import { AmbientBackground } from './AmbientBackground';

export function LandingPage({
  onEnterWorkspace,
  onTrySample,
  backendOnline,
  historyCount,
  onOpenHistory,
}) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#F6F8FC] text-slate-900">
      {/* Live 60fps Canvas Aurora & Constellation Background */}
      <AmbientBackground />

      {/* Minimal Header */}
      <header className="relative z-10 border-b border-indigo-100/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-950 text-white shadow-xs">
              <FileCheck2 className="h-4.5 w-4.5 text-indigo-300" />
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900">
              ScopeGuard
            </span>
            <span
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

          <div className="flex items-center gap-2">
            {historyCount > 0 && (
              <button
                type="button"
                onClick={onOpenHistory}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Saved ({historyCount})
              </button>
            )}
            <button
              type="button"
              onClick={onEnterWorkspace}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              Open Auditor
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Clean Centered Hero */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="animate-fade-up text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Zero-Assumption Project Brief &amp; Scope Auditor
          </p>

          <h1 className="animate-fade-up-1 mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl sm:leading-[1.12]">
            Turn vague client requests into{' '}
            <span className="text-indigo-600">clear project briefs</span>.
          </h1>

          <p className="animate-fade-up-2 mt-4 text-base leading-relaxed text-slate-600">
            Paste any email, Slack thread, or WhatsApp message. ScopeGuard
            highlights confirmed facts, flags vague wording, and marks missing
            decisions as{' '}
            <span className="font-semibold text-slate-900">To be confirmed</span>.
          </p>

          <div className="animate-fade-up-2 mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onEnterWorkspace}
              className="group inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-md active:translate-y-0"
            >
              Launch ScopeGuard
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
            <button
              type="button"
              onClick={() => onTrySample(SAMPLE_REQUESTS[0])}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-50/60 hover:shadow-sm active:translate-y-0"
            >
              <Sparkles className="h-4 w-4 text-indigo-600" />
              Try a Sample
            </button>
          </div>
        </div>

        {/* Clean 3-Card Sample Strip */}
        <div className="animate-fade-up-3 mt-14">
          <p className="mb-3 text-center text-xs font-medium text-slate-500">
            Or start with a sample client message
          </p>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            {SAMPLE_REQUESTS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => onTrySample(sample)}
                className="group flex flex-col justify-between rounded-xl border border-indigo-100 bg-white/95 p-4 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md active:translate-y-0"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                      {sample.label}
                    </span>
                    <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700">
                      {sample.source}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    {sample.description}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                  Audit sample
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="relative z-10 border-t border-indigo-100/70 bg-white/60 py-4 text-center text-xs text-slate-500 backdrop-blur-sm">
        Deterministic Scope Auditing &bull; Exact-Quote Citations &bull; Markdown &amp; PDF Export
      </footer>
    </div>
  );
}
