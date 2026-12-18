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
    <div className="secondary-page min-h-screen bg-[#ffffff] text-[#101f3b]">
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
        <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#7140c3]">
          Error 404
        </p>
        <h1 className="font-editorial opsz-hero mt-4 text-4xl font-light text-[#101f3b] sm:text-5xl">
          This page could not be found.
        </h1>
        <p className="mt-4 text-base text-[#435673]">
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
            className="link-quiet text-xs font-medium uppercase tracking-[0.16em] text-[#254de5]"
          >
            Open workspace
          </a>
        </div>
      </main>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
}
