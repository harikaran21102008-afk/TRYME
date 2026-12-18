import { useState } from 'react';
import { ArrowRight, Menu, X, History } from 'lucide-react';
import { ScopeGuardLockup, ScopeGuardLogoMark } from './ScopeGuardLogo';

const NAV_LINKS = [
  { href: '/features', label: 'Features' },
  { href: '/samples', label: 'Samples' },
  { href: '/how-it-works', label: 'How It Works' },
];

export function shouldInterceptLinkClick(event) {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.shiftKey
  );
}

export function SiteHeader({
  currentPath = '/',
  onNavigate,
  historyCount = 0,
  onOpenHistory,
}) {
  const [expanded, setExpanded] = useState(false);
  function link(href) {
    return (event) => {
      if (!onNavigate || !shouldInterceptLinkClick(event)) return;
      event.preventDefault();
      setExpanded(false);
      onNavigate(href);
    };
  }

  return (
    <header
      className="site-top"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && expanded) {
          setExpanded(false);
          e.currentTarget.querySelector('.menu-toggle').focus();
        }
      }}
    >
      <div className="page-width">
        <a
          className="wordmark"
          href="/"
          aria-label="ScopeGuard home"
          onClick={link('/')}
        >
          <ScopeGuardLockup size={39} />
        </a>
        <button
          className="menu-toggle"
          aria-controls="primary"
          aria-expanded={expanded}
          aria-label="Toggle navigation"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <X /> : <Menu />}
        </button>
        <nav
          id="primary"
          className={expanded ? 'expanded' : ''}
          aria-label="Primary"
        >
          {NAV_LINKS.map((item) => (
            <a
              className="link-quiet"
              key={item.href}
              href={item.href}
              aria-current={currentPath === item.href ? 'page' : undefined}
              onClick={link(item.href)}
            >
              {item.label}
            </a>
          ))}
          {onOpenHistory && (
            <button
              onClick={() => {
                setExpanded(false);
                onOpenHistory();
              }}
            >
              <History size={16} />
              History{historyCount > 0 && ' (' + historyCount + ')'}
            </button>
          )}
        </nav>
        <a
          className="secondary workspace-link"
          href="/workspace"
          onClick={link('/workspace')}
        >
          <span>Open </span>workspace <ArrowRight size={16} />
        </a>
      </div>
    </header>
  );
}

export function SiteFooter({ onNavigate }) {
  const handleLink = (e, href) => {
    if (onNavigate && shouldInterceptLinkClick(e)) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  return (
    <footer className="bg-[#eff5ff]/50 py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="rule mb-6" />
        <div className="flex flex-col justify-between gap-4 text-xs text-[#435673] sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <ScopeGuardLogoMark size={20} theme="light" />
            <span className="font-editorial text-sm font-medium tracking-[-0.02em] text-[#101f3b]">
              ScopeGuard
            </span>
            <span>&middot;</span>
            <span>Clear, quote-backed project briefs</span>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-5"
          >
            <a
              href="/features"
              onClick={(e) => handleLink(e, '/features')}
              className="link-quiet"
            >
              Features
            </a>
            <a
              href="/samples"
              onClick={(e) => handleLink(e, '/samples')}
              className="link-quiet"
            >
              Samples
            </a>
            <a
              href="/how-it-works"
              onClick={(e) => handleLink(e, '/how-it-works')}
              className="link-quiet"
            >
              How It Works
            </a>
            <a
              href="/workspace"
              onClick={(e) => handleLink(e, '/workspace')}
              className="link-quiet"
            >
              Workspace
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
