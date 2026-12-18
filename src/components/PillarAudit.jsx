import {
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  CircleDashed,
  Quote,
  Layers3,
  Workflow,
  CalendarDays,
  FolderOpen,
  Wallet,
  FileCheck2,
  ScanLine,
  Check,
} from 'lucide-react';

const areas = {
  scope: Layers3,
  features: Workflow,
  timeline: CalendarDays,
  content: FolderOpen,
  budget: Wallet,
  acceptance: FileCheck2,
};
const indicators = {
  CONFIRMED: CheckCircle2,
  UNCLEAR: CircleHelp,
  MISSING: CircleDashed,
};

function SampleArtwork() {
  return (
    <div className="paper-model" aria-hidden="true">
      <div className="paper-shadow" />
      <div className="paper">
        <ScanLine />
        <i />
        <i />
        <i />
        <i />
      </div>
      <span>
        <Check strokeWidth={3} />
      </span>
    </div>
  );
}

export function PillarAudit({
  pillarAudit,
  onSelectSpan,
  selectedSpanId,
  isEmpty,
  focusedPillarId,
  onTry,
}) {
  if (isEmpty)
    return (
      <div className="waiting">
        <SampleArtwork />
        <div>
          <h2>See what’s in scope</h2>
          <p>
            See how a sample email from a wellness studio becomes a brief with
            deliverables and follow-up questions.
          </p>
          <button className="secondary" onClick={onTry}>
            Try the studio sample <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  return (
    <div className="audit-content">
      <div className="audit-heading">
        <h2>Scope Check</h2>
        <p>Select a quote to see its source.</p>
      </div>
      <div className="audit-grid">
        {pillarAudit.map((pillar, i) => {
          const StatusIcon = indicators[pillar.status] || CircleDashed;
          const Icon = areas[pillar.id] || Layers3;
          const selected = pillar.findings.some((s) => s.id === selectedSpanId);
          return (
            <section
              key={pillar.id}
              id={'pillar-' + pillar.id}
              data-status={pillar.status}
              style={{ '--order': i }}
              data-focused={focusedPillarId === pillar.id || selected}
            >
              <div className="pillar-icon">
                <Icon />
              </div>
              <div className="area-detail">
                <div className="area-heading">
                  <h3>
                    {pillar.id === 'acceptance'
                      ? 'Launch & Sign-off'
                      : pillar.title}
                  </h3>
                  <span>
                    <StatusIcon />
                    {pillar.status.toLowerCase()}
                  </span>
                </div>
                {pillar.findings.length === 0 ? (
                  <p>{pillar.missingQuestion || 'To be confirmed'}</p>
                ) : (
                  <div className="citations">
                    {pillar.findings.map((item) => (
                      <button
                        key={item.id}
                        onClick={() =>
                          onSelectSpan(
                            item.id === selectedSpanId ? null : item.id,
                          )
                        }
                        title={item.explanation}
                        aria-pressed={item.id === selectedSpanId}
                        data-status={
                          item.type === 'confirmed' ? 'CONFIRMED' : 'UNCLEAR'
                        }
                      >
                        <Quote />
                        {item.quote}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
