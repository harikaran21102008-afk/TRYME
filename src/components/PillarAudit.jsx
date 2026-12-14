import { CheckCircle2, AlertTriangle, HelpCircle, Quote } from 'lucide-react';

const STATUS_STYLES = {
  CONFIRMED: {
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  UNCLEAR: {
    badge: 'border-amber-200 bg-amber-50 text-amber-800',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
  },
  MISSING: {
    badge: 'border-rose-200 bg-rose-50 text-rose-700',
    icon: HelpCircle,
    iconColor: 'text-rose-500',
  },
};

export function PillarAudit({ pillarAudit, onSelectSpan }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            6-Pillar Requirement Audit
          </h3>
          <p className="text-xs text-slate-500">
            Click any cited quote pill to inspect its full rationale in the source panel.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {pillarAudit.map((pillar, idx) => {
          const style = STATUS_STYLES[pillar.status] || STATUS_STYLES.MISSING;
          const StatusIcon = style.icon;
          const confCount = pillar.confirmed.length;
          const unclearCount = pillar.unclear.length;

          return (
            <div
              key={pillar.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-indigo-50 font-mono text-[11px] font-semibold text-indigo-700">
                      {idx + 1}
                    </span>
                    <h4 className="text-sm font-semibold text-slate-900">
                      {pillar.title}
                    </h4>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide ${style.badge}`}
                  >
                    <StatusIcon className={`h-3 w-3 ${style.iconColor}`} />
                    {pillar.status}
                  </span>
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  {pillar.description}
                </p>

                {/* Compact Citation Chips */}
                <div className="mt-2.5">
                  {pillar.findings.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-rose-200 bg-rose-50/40 px-2.5 py-1.5 text-xs text-rose-700">
                      Not stated &mdash; marked{' '}
                      <span className="font-semibold">To be confirmed</span>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {pillar.findings.map((finding) => {
                        const isConf = finding.type === 'confirmed';
                        return (
                          <button
                            key={finding.id}
                            type="button"
                            onClick={() => onSelectSpan(finding.id)}
                            title={finding.explanation}
                            className={`inline-flex max-w-full items-center gap-1 rounded-md border px-2 py-1 text-left text-xs transition-colors ${
                              isConf
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100/80'
                                : 'border-amber-200 bg-amber-50 text-amber-950 hover:bg-amber-100/80'
                            }`}
                          >
                            <Quote
                              className={`h-3 w-3 shrink-0 ${
                                isConf ? 'text-emerald-600' : 'text-amber-600'
                              }`}
                            />
                            <span className="truncate font-medium">
                              &ldquo;{finding.quote}&rdquo;
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {pillar.findings.length > 0 && (
                <div className="mt-2.5 flex items-center gap-3 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                  {confCount > 0 && (
                    <span className="font-medium text-emerald-700">
                      {confCount} confirmed
                    </span>
                  )}
                  {unclearCount > 0 && (
                    <span className="font-medium text-amber-700">
                      {unclearCount} unclear
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
