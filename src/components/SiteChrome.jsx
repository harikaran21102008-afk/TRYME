import { ArrowRight } from 'lucide-react';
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
  backendOnline = false,
}) {
  const handleLink = (e, href) => {
    if (onNavigate && shouldInterceptLinkClick(e)) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#1c1815]/10 bg-[#faf6ef]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
        <a
          href="/"
          onClick={(e) => handleLink(e, '/')}
          className="focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none"
          aria-label="ScopeGuard Home"
        >
          <ScopeGuardLockup size={30} theme="light" />
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-xs font-medium tracking-[0.06em] text-[#54493f] md:flex"
        >
          {NAV_LINKS.map((item) => {
            const isActive = currentPath === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLink(e, item.href)}
                aria-current={isActive ? 'page' : undefined}
                className={`link-quiet py-1 ${
                  isActive ? 'font-semibold text-[#0f766e]' : ''
                }`}
              >
                {item.label}
              </a>
            );
          })}
          {historyCount > 0 && onOpenHistory && (
            <button
              type="button"
              onClick={onOpenHistory}
              className="link-quiet cursor-pointer py-1"
            >
              Saved ({historyCount})
            </button>
          )}
        </nav>

        <div className="flex items-center gap-4">
          <span className="hidden items-center gap-1.5 text-xs font-medium text-[#54493f] sm:inline-flex">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                backendOnline ? 'bg-[#0f766e]' : 'bg-[#54493f]/40'
              }`}
            />
            {backendOnline ? 'Synced' : 'Offline'}
          </span>
          <a
            href="/workspace"
            onClick={(e) => handleLink(e, '/workspace')}
            className="sg-arrow-link inline-flex min-h-[44px] items-center gap-1.5 px-1 text-xs font-medium tracking-[0.06em] text-[#0f766e] transition-colors hover:text-[#115e59] focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none"
          >
            Open workspace
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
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
    <footer className="bg-[#f3ecdf]/50 py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="rule mb-6" />
        <div className="flex flex-col justify-between gap-4 text-xs text-[#54493f] sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <ScopeGuardLogoMark size={20} theme="light" />
            <span className="font-editorial text-sm font-medium tracking-[-0.02em] text-[#1c1815]">
              ScopeGuard
            </span>
            <span>&middot;</span>
            <span>Clear, quote-backed project briefs</span>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-5">
            <a href="/features" onClick={(e) => handleLink(e, '/features')} className="link-quiet">
              Features
            </a>
            <a href="/samples" onClick={(e) => handleLink(e, '/samples')} className="link-quiet">
              Samples
            </a>
            <a href="/how-it-works" onClick={(e) => handleLink(e, '/how-it-works')} className="link-quiet">
              How It Works
            </a>
            <a href="/workspace" onClick={(e) => handleLink(e, '/workspace')} className="link-quiet">
              Workspace
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
