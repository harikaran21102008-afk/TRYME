import { ArrowRight } from 'lucide-react';
import { SiteFooter, SiteHeader, shouldInterceptLinkClick } from './SiteChrome';

export function NotFoundPage({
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
    <div className="min-h-screen bg-[#faf6ef] text-[#1c1815]">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <SiteHeader
        currentPath="/404"
        onNavigate={onNavigate}
        historyCount={historyCount}
        onOpenHistory={onOpenHistory}
        backendOnline={backendOnline}
      />

      <main id="main-content" className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-8">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#7b2d3b]">
          Error 404
        </p>
        <h1 className="font-editorial opsz-hero mt-4 text-4xl font-light text-[#1c1815] sm:text-5xl">
          This page could not be found.
        </h1>
        <p className="mt-4 text-base text-[#54493f]">
          The URL you requested does not match an active ScopeGuard page.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
          <a
            href="/"
            onClick={(e) => handleLink(e, '/')}
            className="btn-submit min-h-[46px]"
          >
            Back to home
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
          <a
            href="/workspace"
            onClick={(e) => handleLink(e, '/workspace')}
            className="link-quiet text-xs font-medium uppercase tracking-[0.16em] text-[#0f766e]"
          >
            Open workspace
          </a>
        </div>
      </main>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
}
