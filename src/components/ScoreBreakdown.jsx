import {
  Gauge,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

const RISK_BADGE = {
  High: 'border-rose-200 bg-rose-50 text-rose-700',
  Moderate: 'border-amber-200 bg-amber-50 text-amber-800',
  Low: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

export function ScoreBreakdown({ stats, pillarAudit, isEmpty }) {
  const clarity = isEmpty ? 0 : stats.clarityScore;
  const barColor =
    clarity >= 70
      ? 'bg-emerald-500'
      : clarity >= 40
      ? 'bg-amber-500'
      : 'bg-rose-500';

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      {/* Top row: Title, compact KPIs, Risk badge & Score */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Gauge className="h-4 w-4 text-slate-600" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Scope Clarity
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800">
              <CheckCircle2 className="h-3 w-3 text-emerald-600" />
              {stats.confirmedCount} Confirmed
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 font-medium text-amber-900">
              <AlertTriangle className="h-3 w-3 text-amber-600" />
              {stats.unclearCount} Unclear
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 font-medium text-rose-800">
              <ShieldAlert className="h-3 w-3 text-rose-500" />
              {stats.missingPillarsCount}/{stats.totalPillars} Missing
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
              RISK_BADGE[stats.riskLevel] || RISK_BADGE.High
            }`}
          >
            {stats.riskLevel} Risk
          </span>
          <span className="font-mono text-sm font-bold text-slate-900">
            {clarity}/100
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${clarity}%` }}
        />
      </div>

      {/* 6-Pillar Mini Status Strip */}
      <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
        {pillarAudit.map((p) => {
          const isConf = p.status === 'CONFIRMED';
          const isUnclear = p.status === 'UNCLEAR';
          return (
            <div
              key={p.id}
              title={`${p.title}: ${p.status}`}
              className={`flex items-center justify-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium ${
                isConf
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : isUnclear
                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
              }`}
            >
              {isConf ? (
                <CheckCircle2 className="h-2.5 w-2.5 shrink-0" />
              ) : isUnclear ? (
                <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
              ) : (
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
              )}
              <span className="truncate">{p.shortTitle}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
