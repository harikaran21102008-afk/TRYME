import {
  Gauge,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

const RISK_BADGE = {
  High: 'border-amber-700/30 bg-amber-50/90 text-amber-950',
  Moderate: 'border-[#0f766e]/30 bg-[#0f766e]/10 text-[#115e59]',
  Low: 'border-emerald-700/30 bg-emerald-50/90 text-emerald-950',
};

const FRIENDLY_PROGRESS = {
  High: 'Needs Details',
  Moderate: 'Almost Ready',
  Low: 'Ready for Kickoff',
};

export function ScoreBreakdown({
  stats,
  pillarAudit,
  isEmpty,
  onSelectPillar,
}) {
  const clarity = isEmpty ? 0 : stats.clarityScore;
  const barColor = isEmpty
    ? 'bg-[#1c1815]/20'
    : clarity >= 70
    ? 'bg-emerald-700'
    : clarity >= 40
    ? 'bg-[#0f766e]'
    : 'bg-amber-600';

  return (
    <div className="rounded-xl border border-[#1c1815]/15 bg-[#faf6ef] p-4 shadow-[0_1px_2px_rgba(28,24,21,0.04)]">
      {/* Row 1: Title + Progress */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Gauge className="h-4 w-4 text-[#0f766e]" />
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#54493f]">
            Brief Readiness
          </h2>
        </div>

        {isEmpty ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-[#1c1815]/15 bg-[#f3ecdf] px-2.5 py-0.5 text-[11px] font-medium text-[#54493f]">
            Awaiting Request
          </span>
        ) : (
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                RISK_BADGE[stats.riskLevel] || RISK_BADGE.High
              }`}
            >
              {FRIENDLY_PROGRESS[stats.riskLevel] || 'Needs Details'}
            </span>
            <span className="font-editorial text-base font-medium tabular-nums text-[#1c1815]">
              {stats.confirmedPillarsCount}/{stats.totalPillars} locked
            </span>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#f3ecdf]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${clarity}%` }}
        />
      </div>

      {/* Row 2: KPI Pills + 6-Pillar Mini Strip */}
      {isEmpty ? (
        <p className="mt-3 text-xs text-[#54493f]">
          Paste a client brief on the left to evaluate all 6 scope pillars.
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs tabular-nums">
          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-700/20 bg-emerald-50/70 px-2 py-0.5 font-medium text-emerald-950">
            <CheckCircle2 className="h-3 w-3 text-emerald-700" />
            {stats.confirmedCount} Confirmed
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-amber-700/20 bg-amber-50/70 px-2 py-0.5 font-medium text-amber-950">
            <AlertTriangle className="h-3 w-3 text-amber-700" />
            {stats.unclearCount} Unclear
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-[#7b2d3b]/25 bg-[#7b2d3b]/5 px-2 py-0.5 font-medium text-[#5e1f2b]">
            <ShieldAlert className="h-3 w-3 text-[#7b2d3b]" />
            {stats.missingPillarsCount}/{stats.totalPillars} Missing
          </span>
        </div>
      )}

      <div className="mt-2.5 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
        {pillarAudit.map((p) => {
          const isConf = !isEmpty && p.status === 'CONFIRMED';
          const isUnclear = !isEmpty && p.status === 'UNCLEAR';
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectPillar?.(p.id)}
              title={`${p.title}: ${isEmpty ? 'Pending' : p.status}`}
              className={`sg-pill flex cursor-pointer items-center justify-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none ${
                isEmpty
                  ? 'border-[#1c1815]/15 bg-[#f3ecdf]/50 text-[#54493f] hover:border-[#0f766e]/40 hover:text-[#1c1815]'
                  : isConf
                  ? 'border-emerald-700/25 bg-emerald-50/70 text-emerald-950 hover:border-emerald-700/50'
                  : isUnclear
                  ? 'border-amber-700/25 bg-amber-50/70 text-amber-950 hover:border-amber-700/50'
                  : 'border-[#7b2d3b]/25 bg-[#7b2d3b]/5 text-[#5e1f2b] hover:border-[#7b2d3b]/50'
              }`}
            >
              {isEmpty ? (
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#54493f]/40" />
              ) : isConf ? (
                <CheckCircle2 className="h-2.5 w-2.5 shrink-0" />
              ) : isUnclear ? (
                <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
              ) : (
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#7b2d3b]" />
              )}
              <span className="truncate">{p.shortTitle}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
