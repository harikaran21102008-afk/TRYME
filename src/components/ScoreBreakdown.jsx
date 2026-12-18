import { memo } from 'react';
import {
  CheckCircle2,
  CircleDashed,
  CircleHelp,
  ShieldCheck,
  ShieldAlert,
  Activity,
} from 'lucide-react';

const states = {
  CONFIRMED: CheckCircle2,
  UNCLEAR: CircleHelp,
  MISSING: CircleDashed,
};

// Static geometry, animated in two composite layers. No render loop in the editor.
const Ribbon = memo(function Ribbon() {
  return (
    <svg
      className="signal"
      aria-hidden="true"
      viewBox="0 0 450 145"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="crest">
          <stop stopColor="#4d86ff" stopOpacity="0" />
          <stop offset=".28" stopColor="#17bfec" />
          <stop offset=".57" stopColor="#3259ff" />
          <stop offset=".82" stopColor="#866bff" />
          <stop offset="1" stopColor="#4a7ffb" stopOpacity=".3" />
        </linearGradient>
        <linearGradient id="wake">
          <stop stopColor="#42fff7" stopOpacity="0" />
          <stop offset=".44" stopColor="#46b7ff" />
          <stop offset=".74" stopColor="#6964ff" />
          <stop offset="1" stopColor="#29e4f5" />
        </linearGradient>
      </defs>
      {['crest', 'wake'].map((id, k) => (
        <g key={id} fill="none" stroke={'url(#' + id + ')'} strokeWidth=".85">
          {Array.from({ length: 30 }, (_, i) => {
            const f = i / 29;
            return (
              <path
                key={i}
                opacity={0.28 + f * 0.42}
                d={
                  k === 0
                    ? 'M-8 93 C95 ' +
                      (54 + f * 45) +
                      ' 119 ' +
                      (141 - 82 * f) +
                      ' 206 ' +
                      (61 + 36 * f) +
                      ' S342 ' +
                      (35 - 95 * f) +
                      ' 475 ' +
                      (82 - 52 * f)
                    : 'M-8 88 C112 ' +
                      (111 - 52 * f) +
                      ' 146 ' +
                      (5 + 93 * f) +
                      ' 250 ' +
                      (76 + 32 * f) +
                      ' S375 ' +
                      (33 + 76 * f) +
                      ' 480 ' +
                      (63 - 66 * f)
                }
              />
            );
          })}
        </g>
      ))}
      <g fill="white" stroke="#538aff" strokeWidth="1.5">
        <circle cx="145" cy="79" r="3" />
        <circle cx="293" cy="52" r="4" />
        <circle cx="362" cy="85" r="3" />
      </g>
    </svg>
  );
});

function Dial({ value, empty }) {
  return (
    <div className="meter">
      <svg viewBox="0 0 112 112" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="dial-ink" x1="0" x2="1" y1="0" y2="1">
            <stop stopColor="#7654fd" />
            <stop offset=".48" stopColor="#235af9" />
            <stop offset="1" stopColor="#10d6e3" />
          </linearGradient>
        </defs>
        <circle
          cx="56"
          cy="56"
          r="51"
          pathLength="120"
          stroke="#739bed"
          strokeWidth="4"
          strokeDasharray=".45 1.55"
        />
        <circle
          cx="56"
          cy="56"
          r="43"
          pathLength="120"
          stroke="#d6e4fc"
          strokeWidth="7"
          strokeDasharray="19 1"
        />
        <circle
          className="dial-fill"
          cx="56"
          cy="56"
          r="43"
          pathLength="100"
          stroke="url(#dial-ink)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray="100"
          strokeDashoffset={100 - value}
          opacity={empty || !value ? 0 : 1}
        />
      </svg>
      {empty ? (
        <Activity className="pulse-icon" aria-hidden="true" />
      ) : (
        <b key={value}>{value + '%'}</b>
      )}
    </div>
  );
}

export function ScoreBreakdown({
  stats,
  pillarAudit,
  isEmpty,
  onSelectPillar,
  pending = false,
  focusedPillarId,
}) {
  const Risk = stats.riskLevel === 'Low' ? ShieldCheck : ShieldAlert;
  return (
    <section
      className="readiness panel"
      data-pending={pending}
      aria-label="Brief readiness"
    >
      <Ribbon />
      <div className="readiness-main">
        <Dial value={isEmpty ? 0 : stats.readinessScore} empty={isEmpty} />
        <div className="readiness-text">
          <h2>Brief readiness</h2>
          <p role="status">
            {pending
              ? 'Checking scope…'
              : isEmpty
                ? 'Add a message to check all six areas.'
                : stats.confirmedPillarsCount +
                  ' of ' +
                  stats.totalPillars +
                  ' areas confirmed'}
          </p>
          {!isEmpty && (
            <span className="risk" data-risk={stats.riskLevel}>
              <Risk />
              {stats.riskLevel} risk
            </span>
          )}
        </div>
      </div>
      <div className="jump">
        {pillarAudit.map((p) => {
          const Glyph = isEmpty ? CircleDashed : states[p.status];
          return (
            <button
              key={p.id}
              data-status={isEmpty ? 'EMPTY' : p.status}
              data-focused={focusedPillarId === p.id}
              disabled={isEmpty || pending}
              onClick={() => onSelectPillar(p.id)}
              aria-label={p.title + (isEmpty ? ' pending' : ' ' + p.status)}
            >
              <Glyph />
              {p.id === 'acceptance' ? 'Sign-off' : p.shortTitle}
            </button>
          );
        })}
      </div>
    </section>
  );
}
