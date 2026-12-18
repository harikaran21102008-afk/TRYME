import { History, SlidersHorizontal, Share2 } from 'lucide-react';
import { ScopeGuardLockup } from './ScopeGuardLogo';
import { shouldInterceptLinkClick } from './SiteChrome';

export function HeaderBar({
  historyCount,
  customRulesCount,
  onOpenHistory,
  onOpenRules,
  onGoHome,
  onShareCurrent,
  canShare,
  backendOnline,
}) {
  return (
    <header className="desk-head">
      <div className="desk-width">
        <a
          className="wordmark"
          href="/"
          aria-label="Return to ScopeGuard home"
          onClick={(e) => {
            if (shouldInterceptLinkClick(e)) {
              e.preventDefault();
              onGoHome();
            }
          }}
        >
          <ScopeGuardLockup size={36} />
        </a>
        <span className="connected" data-online={backendOnline}>
          {backendOnline ? 'Server connected' : 'Local mode'}
        </span>
        <div className="toolbar">
          <button onClick={onOpenRules}>
            <SlidersHorizontal />
            Rules{customRulesCount > 0 && ' (' + customRulesCount + ')'}
          </button>
          <button onClick={onOpenHistory}>
            <History />
            History{historyCount > 0 && ' (' + historyCount + ')'}
          </button>
          <button
            className="primary"
            disabled={!canShare}
            onClick={onShareCurrent}
          >
            <Share2 />
            Share<span> brief</span>
          </button>
        </div>
      </div>
    </header>
  );
}
