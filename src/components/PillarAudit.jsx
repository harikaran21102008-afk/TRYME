import { CheckCircle2, AlertTriangle, HelpCircle, Quote } from 'lucide-react';

const PILLAR_DISPLAY_TITLES = {
  acceptance: 'Launch & Sign-off',
};

const STATUS_STYLES = {
  CONFIRMED: {
    badge: 'border-emerald-700/25 bg-emerald-50/80 text-emerald-950',
    icon: CheckCircle2,
    iconColor: 'text-emerald-700',
  },
  UNCLEAR: {
    badge: 'border-amber-700/25 bg-amber-50/80 text-amber-950',
    icon: AlertTriangle,
    iconColor: 'text-amber-700',
  },
  MISSING: {
    badge: 'border-[#7b2d3b]/30 bg-[#7b2d3b]/5 text-[#5e1f2b]',
    icon: HelpCircle,
    iconColor: 'text-[#7b2d3b]',
  },
};

export function PillarAudit({
  pillarAudit,
  onSelectSpan,
  isEmpty,
  focusedPillarId,
}) {
  if (isEmpty) {
    return (
      <div className="rounded-xl border border-dashed border-[#1c1815]/20 bg-[#faf6ef] p-8 text-center">
        <h2 className="font-editorial opsz-label text-[19px] text-[#1c1815]">
          Scope Check
        </h2>
        <p className="mt-1.5 text-xs text-[#54493f]">
          Paste a client email, Slack thread, or brief on the left to audit Scope, Features, Timeline, Content, Budget, and Sign-off.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-editorial opsz-label text-[19px] text-[#1c1815]">
          Scope Check
        </h2>
        <p className="text-xs font-light text-[#54493f]">
          Select a quote to highlight.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {pillarAudit.map((pillar, idx) => {
          const style = STATUS_STYLES[pillar.status] || STATUS_STYLES.MISSING;
          const StatusIcon = style.icon;
          const confCount = pillar.confirmed.length;
          const unclearCount = pillar.unclear.length;

          const isFocused = focusedPillarId === pillar.id;

          return (
            <div
              key={pillar.id}
              id={`pillar-${pillar.id}`}
              className={`flex flex-col justify-between rounded-xl border bg-[#faf6ef] p-4 shadow-[0_1px_2px_rgba(28,24,21,0.04)] transition-colors duration-200 ${
                isFocused
                  ? 'border-[#0f766e] ring-2 ring-[#0f766e]/25'
                  : 'border-[#1c1815]/15 hover:border-[#0f766e]/40'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <span
                      aria-hidden="true"
                      className="font-editorial opsz-label text-[15px] italic text-[#0f766e]"
                    >
                      {`0${idx + 1}`}
                    </span>
                    <h3 className="font-editorial opsz-label text-[16px] text-[#1c1815]">
                      {PILLAR_DISPLAY_TITLES[pillar.id] || pillar.title}
                    </h3>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wider ${style.badge}`}
                  >
                    <StatusIcon className={`h-3 w-3 ${style.iconColor}`} />
                    {pillar.status}
                  </span>
                </div>

                <div className="mt-3">
                  {pillar.findings.length === 0 ? (
                    <div className="rounded-md border border-dashed border-[#7b2d3b]/30 bg-[#7b2d3b]/5 px-2.5 py-1.5 text-xs text-[#5e1f2b]">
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
                            className={`sg-pill inline-flex max-w-full cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-left text-xs ${
                              isConf
                                ? 'border-emerald-700/25 bg-emerald-50/75 text-emerald-950 hover:bg-emerald-100/80'
                                : 'border-amber-700/25 bg-amber-50/75 text-amber-950 hover:bg-amber-100/80'
                            }`}
                          >
                            <Quote
                              className={`h-3 w-3 shrink-0 ${
                                isConf ? 'text-emerald-700' : 'text-amber-700'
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
                <div className="mt-3 flex items-center gap-3 border-t border-[#1c1815]/10 pt-2 text-[11px] text-[#54493f]">
                  {confCount > 0 && (
                    <span className="font-medium text-emerald-900">
                      {confCount} confirmed
                    </span>
                  )}
                  {unclearCount > 0 && (
                    <span className="font-medium text-amber-900">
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
