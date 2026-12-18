import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Plus,
  BookOpen,
  BookmarkPlus,
  LayoutGrid,
  FileText,
  ListChecks,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';
import { SAMPLE_REQUESTS } from './data/samples';
import { analyzeRequest } from './utils/briefAnalyzer';
import { apiClient } from './utils/apiClient';
import {
  buildMarkdownBrief,
  buildClientQuestionsText,
  copyTextToClipboard,
} from './utils/briefExport';
import { useLocalStorage } from './hooks/useLocalStorage';
import { HeaderBar } from './components/HeaderBar';
import { SourceInspector } from './components/SourceInspector';
import { PillarAudit } from './components/PillarAudit';
import { DraftBriefEditor } from './components/DraftBriefEditor';
import { DeliverablesChecklist } from './components/DeliverablesChecklist';
import { ClarificationQuestions } from './components/ClarificationQuestions';
import { ScoreBreakdown } from './components/ScoreBreakdown';
import { HistoryDrawer } from './components/HistoryDrawer';
import { CustomRulesModal } from './components/CustomRulesModal';
import { PrintableBrief } from './components/PrintableBrief';
import { SharedBriefView } from './components/SharedBriefView';
import { LandingPage } from './components/LandingPage';
import {
  FeaturesPage,
  SamplesPage,
  HowItWorksPage,
} from './components/MarketingPages';
import { NotFoundPage } from './components/NotFoundPage';
import { ROUTE_META, getCanonicalUrl, resolveRoutePath } from './seo/routes';

const HISTORY_STORAGE_KEY = 'scopeguard_history_v1';
const RULES_STORAGE_KEY = 'scopeguard_custom_rules_v1';

const TABS = [
  { id: 'audit', label: 'Scope Check', icon: LayoutGrid },
  { id: 'brief', label: 'Project Summary', icon: FileText },
  { id: 'checklist', label: 'Deliverables', icon: ListChecks },
  { id: 'questions', label: 'Questions', icon: HelpCircle },
];

function setMetaTag(selector, attr, value) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

export default function App({ initialPath = null } = {}) {
  const [customRules, setCustomRules] = useLocalStorage(RULES_STORAGE_KEY, {
    confirmedKeywords: [],
    unclearKeywords: [],
  });
  const [historyItems, setHistoryItems] = useLocalStorage(
    HISTORY_STORAGE_KEY,
    [],
  );

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);
  const [openingShared, setOpeningShared] = useState(
    () =>
      typeof window !== 'undefined' &&
      Boolean(new URLSearchParams(window.location.search).get('brief')),
  );
  const [sharedBriefData, setSharedBriefData] = useState(null);
  const [view, setView] = useState(() => {
    if (initialPath) return resolveRoutePath(initialPath, '');
    if (typeof window === 'undefined') return '/';
    return resolveRoutePath(window.location.pathname, window.location.search);
  });

  // Hydrate live backend status, history, custom rules, and optional ?brief=<id> share view
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const sharedId = params.get('brief');
    let resolvedShared = false;

    (async () => {
      try {
        await apiClient.health();
        if (!active) return;
        setBackendOnline(true);

        const [histRes, rulesRes] = await Promise.all([
          apiClient.getHistory(),
          apiClient.getRules(),
        ]);
        if (!active) return;

        if (Array.isArray(histRes?.items)) {
          setHistoryItems(histRes.items);
        }
        if (rulesRes?.customRules) {
          setCustomRules(rulesRes.customRules);
        }

        if (sharedId) {
          try {
            const shared = await apiClient.getHistoryItem(sharedId);
            if (active && shared?.item) {
              resolvedShared = true;
              setSharedBriefData(shared);
            }
          } catch {
            // Fallback to local storage match below
          }
        }
      } catch {
        if (active) setBackendOnline(false);
      }

      if (sharedId && active && !resolvedShared) {
        const localMatch = historyItems.find((h) => h.id === sharedId);
        if (localMatch) {
          setSharedBriefData({
            item: localMatch,
            analysis: analyzeRequest(localMatch.rawText, customRules),
          });
        } else {
          window.history.replaceState({}, '', window.location.pathname);
          setToast({
            message: 'Shared brief was not found or has been removed',
            onUndo: null,
          });
        }
      }
      if (active) setOpeningShared(false);
    })();

    return () => {
      active = false;
    };
  }, [setHistoryItems, setCustomRules]);

  const [activeSampleId, setActiveSampleId] = useState(null);
  const [rawText, setRawText] = useState('');

  const [analysis, setAnalysis] = useState(() => analyzeRequest(''));
  const pending = rawText.trim().length > 0 && rawText !== analysis.text;

  const [activeTab, setActiveTab] = useState('audit');
  const [selectedSpanId, setSelectedSpanId] = useState(null);
  const [focusedPillarId, setFocusedPillarId] = useState(null);
  const [editedSections, setEditedSections] = useState({});
  const [checklistItems, setChecklistItems] = useState(
    analysis.deliverablesChecklist,
  );
  const [toast, setToast] = useState(null);
  const pillarFocusTimerRef = useRef(null);

  // Prevents the debounced effect from overwriting restored snapshot state on History load
  const skipNextAutoSyncRef = useRef(true);
  const analyzeAbortRef = useRef(null);

  const toastTimerRef = useRef(null);

  const navigateToView = useCallback((nextView, { replace = false } = {}) => {
    const targetPath =
      nextView === 'home'
        ? '/'
        : nextView === 'workspace'
          ? '/workspace'
          : resolveRoutePath(nextView, '');
    setView(targetPath);
    if (typeof window !== 'undefined') {
      if (replace) {
        window.history.replaceState({}, '', targetPath);
      } else {
        window.history.pushState({}, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const briefId = params.get('brief');
      if (!briefId) {
        setSharedBriefData(null);
      }
      setView(
        resolveRoutePath(window.location.pathname, window.location.search),
      );
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (sharedBriefData) {
      const title = `${sharedBriefData.item?.title || 'Shared Brief'} — ScopeGuard`;
      document.title = title;
      setMetaTag('meta[name="robots"]', 'content', 'noindex, nofollow');
      return;
    }

    const meta = ROUTE_META[view] || ROUTE_META['/404'];
    const canonical = getCanonicalUrl(view);
    document.title = meta.title;
    setMetaTag('meta[name="description"]', 'content', meta.description);
    setMetaTag('meta[name="robots"]', 'content', meta.robots);
    setMetaTag('meta[property="og:title"]', 'content', meta.title);
    setMetaTag('meta[property="og:description"]', 'content', meta.description);
    setMetaTag('meta[property="og:url"]', 'content', canonical);
    setMetaTag('meta[name="twitter:title"]', 'content', meta.title);
    setMetaTag('meta[name="twitter:description"]', 'content', meta.description);
    setMetaTag('link[rel="canonical"]', 'href', canonical);
  }, [sharedBriefData, view]);

  const showToast = useCallback((message, onUndo = null) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, onUndo });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4200);
  }, []);

  // Samples and resets are deterministic. Render synchronously so switching
  // briefs never exposes the previous client's highlights or an empty audit.
  function replaceRequest(text) {
    analyzeAbortRef.current?.abort();
    skipNextAutoSyncRef.current = text !== rawText;
    const result = analyzeRequest(text, customRules);
    setAnalysis(result);
    setChecklistItems(result.deliverablesChecklist);
    setEditedSections({});
    setSelectedSpanId(null);
  }

  useEffect(() => {
    if (skipNextAutoSyncRef.current) {
      skipNextAutoSyncRef.current = false;
      return;
    }
    if (!rawText.trim()) return;
    const controller = new AbortController();
    analyzeAbortRef.current = controller;
    const timer = setTimeout(async () => {
      let result;
      if (backendOnline) {
        try {
          const signal = AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(6000),
          ]);
          result = (await apiClient.analyze(rawText, customRules, signal))
            .analysis;
        } catch {
          if (controller.signal.aborted) return;
          setBackendOnline(false);
        }
      }
      if (controller.signal.aborted) return;
      result ??= analyzeRequest(rawText, customRules);
      setAnalysis(result);
      setChecklistItems((previous) => {
        const items = result.deliverablesChecklist.map((item) => {
          const existing = previous.find(
            (old) => old.quote === item.quote && old.label === item.label,
          );
          return existing?.checked ? { ...item, checked: true } : item;
        });
        return items.concat(
          previous.filter((item) => item.status === 'custom'),
        );
      });
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [rawText, customRules, backendOnline]);

  const handleSaveToHistory = async (title) => {
    const payload = {
      title,
      rawText,
      editedSections,
      checklistItems,
      clarityScore: analysis.stats.clarityScore,
      riskLevel: analysis.stats.riskLevel,
    };

    if (backendOnline) {
      try {
        const res = await apiClient.saveHistory(payload);
        setHistoryItems((prev) => [res.item, ...prev]);
        showToast(`Saved "${title}" to history`);
        return res.item;
      } catch {
        setBackendOnline(false);
      }
    }

    const entry = {
      id: `hist-${Date.now()}`,
      ...payload,
      savedAt: new Date().toISOString(),
    };
    setHistoryItems((prev) => [entry, ...prev]);
    showToast(`Saved "${title}" locally`);
    return entry;
  };

  const handleShareCurrent = async () => {
    if (!rawText.trim()) return;
    const activeSample = SAMPLE_REQUESTS.find((s) => s.id === activeSampleId);
    const title = activeSample?.label || 'Shared Audit';
    const saved = await handleSaveToHistory(title);
    if (saved?.id) {
      await handleShareHistoryItem(saved);
    }
  };

  const closeHistory = useCallback(() => setIsHistoryOpen(false), []);
  const closeRules = useCallback(() => setIsRulesOpen(false), []);

  const handleSelectPillar = (pillarId) => {
    setActiveTab('audit');
    setFocusedPillarId(pillarId);
    if (pillarFocusTimerRef.current) {
      clearTimeout(pillarFocusTimerRef.current);
    }
    requestAnimationFrame(() => {
      document
        .getElementById(`pillar-${pillarId}`)
        ?.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)')
            .matches
            ? 'instant'
            : 'smooth',
          block: 'nearest',
        });
    });
    pillarFocusTimerRef.current = setTimeout(() => {
      setFocusedPillarId(null);
    }, 1800);
  };

  const handleSelectQuote = (quote) => {
    if (!quote || !analysis?.spans) return;
    const match = analysis.spans.find(
      (s) => s.quote.toLowerCase() === quote.toLowerCase(),
    );
    if (match) {
      setSelectedSpanId(match.id);
    }
  };

  const handleLoadFromHistory = (item, navOptions = {}) => {
    skipNextAutoSyncRef.current = item.rawText !== rawText;
    setActiveSampleId(null);
    setRawText(item.rawText);
    analyzeAbortRef.current?.abort();
    const result = analyzeRequest(item.rawText, customRules);
    setAnalysis(result);
    setEditedSections(item.editedSections || {});
    setChecklistItems(
      Array.isArray(item.checklistItems)
        ? item.checklistItems
        : result.deliverablesChecklist,
    );
    setSelectedSpanId(null);
    setIsHistoryOpen(false);
    setActiveTab('audit');
    navigateToView('workspace', navOptions);
    showToast(`Loaded "${item.title}"`);
  };

  const handleDeleteHistory = async (id) => {
    const target = historyItems.find((item) => item.id === id);
    setHistoryItems((prev) => prev.filter((item) => item.id !== id));
    if (backendOnline) {
      try {
        await apiClient.deleteHistory(id);
      } catch {
        setBackendOnline(false);
      }
    }
    if (target) {
      showToast(`Deleted "${target.title}"`, async () => {
        if (backendOnline) {
          try {
            const res = await apiClient.saveHistory(target);
            setHistoryItems((prev) => [res.item, ...prev]);
            return;
          } catch {
            setBackendOnline(false);
          }
        }
        setHistoryItems((prev) => [target, ...prev]);
      });
    }
  };

  const copyWithFeedback = async (text, successMessage) => {
    const copied = await copyTextToClipboard(text);
    showToast(
      copied
        ? successMessage
        : 'Clipboard blocked on this browser — please copy manually',
    );
  };

  const handleShareHistoryItem = async (item) => {
    const url = `${window.location.origin}/?brief=${encodeURIComponent(item.id)}`;
    await copyWithFeedback(url, `Copied shareable link for "${item.title}"`);
  };

  const syncRulesToBackend = (nextRules) => {
    if (!backendOnline) return;
    apiClient.saveRules(nextRules).catch(() => setBackendOnline(false));
  };

  const handleAddRule = (bucket, entry) => {
    const normalized =
      typeof entry === 'string'
        ? { keyword: entry.trim(), pillar: 'scope' }
        : {
            keyword: (entry?.keyword || '').trim(),
            pillar: entry?.pillar || 'scope',
          };
    if (!normalized.keyword) return;

    setCustomRules((prev) => {
      const existing = prev[bucket] || [];
      if (
        existing.some((k) => {
          const existingKw = typeof k === 'string' ? k : k.keyword;
          return existingKw.toLowerCase() === normalized.keyword.toLowerCase();
        })
      ) {
        return prev;
      }
      const next = { ...prev, [bucket]: [...existing, normalized] };
      syncRulesToBackend(next);
      return next;
    });
  };

  const handleRemoveRule = (bucket, keyword) => {
    setCustomRules((prev) => {
      const next = {
        ...prev,
        [bucket]: (prev[bucket] || []).filter((k) => {
          const existingKw = typeof k === 'string' ? k : k.keyword;
          return existingKw !== keyword;
        }),
      };
      syncRulesToBackend(next);
      return next;
    });
  };

  const handleSelectSample = (sample) => {
    const prevRaw = rawText;
    const prevSampleId = activeSampleId;
    const prevEdits = editedSections;
    const prevChecklist = checklistItems;
    if (rawText === sample.text) {
      setActiveTab('audit');
      return true;
    }
    const hadManualChanges =
      Object.keys(prevEdits).length > 0 ||
      (prevRaw.trim() && prevSampleId === null && prevRaw !== sample.text);

    if (
      prevRaw.trim() &&
      (hadManualChanges ||
        JSON.stringify(prevChecklist) !==
          JSON.stringify(analysis.deliverablesChecklist)) &&
      !window.confirm(
        'Replace your current work with this sample? Save it in History first if you want to keep it.',
      )
    )
      return false;
    setActiveSampleId(sample.id);
    setRawText(sample.text);
    setActiveTab('audit');
    replaceRequest(sample.text);

    if (hadManualChanges) {
      showToast(`Loaded "${sample.label}"`, () => {
        skipNextAutoSyncRef.current = true;
        setActiveSampleId(prevSampleId);
        setRawText(prevRaw);
        analyzeAbortRef.current?.abort();
        const result = analyzeRequest(prevRaw, customRules);
        setAnalysis(result);
        setEditedSections(prevEdits);
        setChecklistItems(prevChecklist);
      });
    }
  };

  const handleChangeText = (value) => {
    skipNextAutoSyncRef.current = false;
    setSelectedSpanId(null);
    setActiveSampleId(null);
    setRawText(value);
    if (!value.trim()) {
      analyzeAbortRef.current?.abort();
      setAnalysis(analyzeRequest(''));
      setChecklistItems([]);
    }
  };

  const handleReset = ({ silent = false } = {}) => {
    const prevRaw = rawText;
    const prevSampleId = activeSampleId;
    const prevEdits = editedSections;
    const prevChecklist = checklistItems;

    setActiveSampleId(null);
    setRawText('');
    setActiveTab('audit');
    replaceRequest('');

    if (!silent && prevRaw.trim()) {
      showToast('Cleared brief', () => {
        skipNextAutoSyncRef.current = true;
        setActiveSampleId(prevSampleId);
        setRawText(prevRaw);
        analyzeAbortRef.current?.abort();
        const result = analyzeRequest(prevRaw, customRules);
        setAnalysis(result);
        setEditedSections(prevEdits);
        setChecklistItems(prevChecklist);
      });
    }
  };

  const handleEditSection = (key, value) => {
    setEditedSections((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetSection = (key) => {
    setEditedSections((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleToggleChecklist = (id) => {
    setChecklistItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item,
      ),
    );
  };

  const handleUpdateChecklistLabel = (id, label) => {
    setChecklistItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, label } : item)),
    );
  };

  const handleAddChecklistItem = (label) => {
    setChecklistItems((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        label,
        quote: null,
        checked: false,
        status: 'custom',
      },
    ]);
  };

  const handleDeleteChecklistItem = (id) => {
    const idx = checklistItems.findIndex((item) => item.id === id);
    const target = checklistItems[idx];
    setChecklistItems((prev) => prev.filter((item) => item.id !== id));
    if (target) {
      showToast(`Removed "${target.label}"`, () => {
        setChecklistItems((prev) => {
          const next = [...prev];
          next.splice(Math.min(idx, next.length), 0, target);
          return next;
        });
      });
    }
  };

  const getMarkdown = () =>
    buildMarkdownBrief({
      draftBrief: analysis.draftBrief,
      editedSections,
      checklistItems,
      questions: analysis.questions,
    });

  const handleCopyQuestions = async () => {
    if (analysis.questions.length === 0) return;
    await copyWithFeedback(
      buildClientQuestionsText(analysis.questions),
      'Client clarification questions copied to clipboard',
    );
  };

  const handleCopyMarkdown = async () => {
    await copyWithFeedback(
      getMarkdown(),
      'Full Markdown brief copied to clipboard',
    );
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([getMarkdown()], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'scopeguard-brief.md';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded scopeguard-brief.md');
  };

  const toastBanner = toast ? (
    <div
      role="status"
      aria-live="polite"
      className="animate-pop-in fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-md bg-[#254de5] px-4 py-2.5 text-xs font-medium text-[#ffffff] shadow-lg"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5eead4]" />
      <span>{toast.message}</span>
      {toast.onUndo && (
        <button
          type="button"
          onClick={() => {
            const fn = toast.onUndo;
            setToast(null);
            fn();
          }}
          className="rounded-sm bg-[#7140c3] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#ffffff] hover:bg-[#542699]"
        >
          Undo
        </button>
      )}
    </div>
  ) : null;

  const handleSaveSharedAnswers = async (id, clientAnswers) => {
    setHistoryItems((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, clientAnswers } : entry,
      ),
    );
    setSharedBriefData((prev) =>
      prev && prev.item?.id === id
        ? { ...prev, item: { ...prev.item, clientAnswers } }
        : prev,
    );

    if (backendOnline) {
      try {
        const res = await apiClient.updateHistoryItem(id, { clientAnswers });
        if (res?.item) {
          setHistoryItems((prev) =>
            prev.map((entry) => (entry.id === id ? res.item : entry)),
          );
          setSharedBriefData((prev) =>
            prev ? { ...prev, item: res.item } : prev,
          );
        }
        showToast('Answers saved to brief');
        return;
      } catch {
        setBackendOnline(false);
      }
    }

    showToast('Answers saved locally');
  };

  if (openingShared) {
    return (
      <main className="secondary-page min-h-screen grid place-items-center">
        <p className="checking" role="status">
          Opening shared brief…
        </p>
      </main>
    );
  }

  if (sharedBriefData) {
    return (
      <>
        <SharedBriefView
          item={sharedBriefData.item}
          analysis={sharedBriefData.analysis}
          onSaveAnswers={handleSaveSharedAnswers}
          onGoHome={() => {
            setSharedBriefData(null);
            navigateToView('home', { replace: true });
          }}
          onOpenEditor={() => {
            setSharedBriefData(null);
            handleLoadFromHistory(sharedBriefData.item, { replace: true });
          }}
        />
        {toastBanner}
      </>
    );
  }

  if (view !== '/workspace') {
    const sharedDrawer = (
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={closeHistory}
        historyItems={historyItems}
        onSaveCurrent={handleSaveToHistory}
        onLoadItem={handleLoadFromHistory}
        onDeleteItem={handleDeleteHistory}
        onShareItem={handleShareHistoryItem}
        canSave={Boolean(rawText.trim()) && !pending}
        backendOnline={backendOnline}
      />
    );

    const handleTrySampleFromMarketing = (sample) => {
      if (handleSelectSample(sample) === false) return;
      navigateToView('/workspace');
    };

    if (view === '/features') {
      return (
        <>
          <FeaturesPage
            onNavigate={navigateToView}
            historyCount={historyItems.length}
            onOpenHistory={() => setIsHistoryOpen(true)}
            backendOnline={backendOnline}
          />
          {sharedDrawer}
          {toastBanner}
        </>
      );
    }

    if (view === '/samples') {
      return (
        <>
          <SamplesPage
            onNavigate={navigateToView}
            onTrySample={handleTrySampleFromMarketing}
            historyCount={historyItems.length}
            onOpenHistory={() => setIsHistoryOpen(true)}
            backendOnline={backendOnline}
          />
          {sharedDrawer}
          {toastBanner}
        </>
      );
    }

    if (view === '/how-it-works') {
      return (
        <>
          <HowItWorksPage
            onNavigate={navigateToView}
            historyCount={historyItems.length}
            onOpenHistory={() => setIsHistoryOpen(true)}
            backendOnline={backendOnline}
          />
          {sharedDrawer}
          {toastBanner}
        </>
      );
    }

    if (view === '/404') {
      return (
        <>
          <NotFoundPage
            onNavigate={navigateToView}
            historyCount={historyItems.length}
            onOpenHistory={() => setIsHistoryOpen(true)}
            backendOnline={backendOnline}
          />
          {sharedDrawer}
          {toastBanner}
        </>
      );
    }

    return (
      <>
        <LandingPage
          hasDraft={Boolean(rawText.trim())}
          onNavigate={navigateToView}
          onOpenBlankSheet={() => {
            if (rawText) handleReset({ silent: true });
            setActiveTab('audit');
            navigateToView('/workspace');
            requestAnimationFrame(() =>
              document
                .getElementById('client-request-input')
                ?.focus({ preventScroll: true }),
            );
          }}
          onTrySample={handleTrySampleFromMarketing}
          backendOnline={backendOnline}
          historyCount={historyItems.length}
          onOpenHistory={() => setIsHistoryOpen(true)}
        />
        {sharedDrawer}
        {toastBanner}
      </>
    );
  }

  return (
    <div className="desk min-h-screen text-[#101f3b]">
      <div className="print:hidden">
        <HeaderBar
          historyCount={historyItems.length}
          customRulesCount={
            customRules.confirmedKeywords.length +
            customRules.unclearKeywords.length
          }
          onOpenHistory={() => setIsHistoryOpen(true)}
          onOpenRules={() => setIsRulesOpen(true)}
          onGoHome={() => navigateToView('/')}
          onShareCurrent={handleShareCurrent}
          canShare={Boolean(rawText.trim()) && !pending}
          backendOnline={backendOnline}
        />

        <main className="desk-width">
          <div className="desk-title">
            <div>
              <div className="kicker">
                <span className="stack-mark" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                Workspace
              </div>
              <h1>
                {SAMPLE_REQUESTS.find((s) => s.id === activeSampleId)?.label ||
                  'Project brief'}
              </h1>
            </div>
            <div className="toolbar">
              <label className="sample-select">
                <BookOpen />
                Samples
                <select
                  aria-label="Choose a sample"
                  value={activeSampleId || ''}
                  onChange={(e) => {
                    const item = SAMPLE_REQUESTS.find(
                      (s) => s.id === e.target.value,
                    );
                    if (item) handleSelectSample(item);
                  }}
                >
                  <option value="" disabled>
                    Choose a sample
                  </option>
                  {SAMPLE_REQUESTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <button onClick={() => handleReset()} disabled={!rawText}>
                <Plus />
                New brief
              </button>
              <button
                className="secondary"
                disabled={pending || !rawText.trim()}
                onClick={() => setIsHistoryOpen(true)}
              >
                <BookmarkPlus />
                Save<span> brief</span>
              </button>
            </div>
          </div>
          <div className="desk-grid">
            <div className="source-col">
              <SourceInspector
                rawText={rawText}
                onChangeText={handleChangeText}
                pending={pending}
                onAnalyzeNow={() => {
                  setActiveTab('audit');
                  if (window.matchMedia('(max-width: 1000px)').matches)
                    requestAnimationFrame(() =>
                      document
                        .querySelector('.readiness')
                        ?.scrollIntoView({
                          block: 'start',
                          behavior: window.matchMedia(
                            '(prefers-reduced-motion: reduce)',
                          ).matches
                            ? 'instant'
                            : 'smooth',
                        }),
                    );
                }}
                analysis={analysis}
                selectedSpanId={selectedSpanId}
                onSelectSpan={setSelectedSpanId}
                backendOnline={backendOnline}
                activeSampleId={activeSampleId}
              />
            </div>

            {/* Review and edit the analyzed brief. */}
            <div className="results-col" aria-busy={pending}>
              <ScoreBreakdown
                pending={pending}
                focusedPillarId={focusedPillarId}
                stats={analysis.stats}
                pillarAudit={analysis.pillarAudit}
                isEmpty={analysis.isEmpty}
                onSelectPillar={handleSelectPillar}
              />

              <div
                role="tablist"
                aria-label="Workspace Views"
                className="workspace-tabs"
                data-view={activeTab}
                inert={pending}
                onKeyDown={(event) => {
                  const tabs = [...event.currentTarget.children];
                  const i = tabs.indexOf(event.target);
                  const twoRows = tabs[0].offsetTop !== tabs[2].offsetTop;
                  const next = {
                    ...(twoRows && {
                      ArrowUp: (i + 2) % 4,
                      ArrowDown: (i + 2) % 4,
                    }),
                    ArrowLeft: (i + 3) % 4,
                    ArrowRight: (i + 1) % 4,
                    Home: 0,
                    End: 3,
                  }[event.key];
                  if (next === undefined) return;
                  event.preventDefault();
                  tabs[next].focus();
                  tabs[next].click();
                }}
              >
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  const badgeCount =
                    tab.id === 'questions'
                      ? analysis.questions.length
                      : tab.id === 'checklist'
                        ? checklistItems.length
                        : null;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      id={'tab-' + tab.id}
                      aria-controls="workspace-panel"
                      tabIndex={isActive ? 0 : -1}
                    >
                      <Icon />
                      <span>{tab.label}</span>
                      {badgeCount !== null && <small>{badgeCount}</small>}
                    </button>
                  );
                })}
              </div>

              <div
                inert={pending}
                data-view={activeTab}
                className="panel output"
                role="tabpanel"
                id="workspace-panel"
                aria-labelledby={'tab-' + activeTab}
              >
                <div key={activeTab} className="tab-content">
                  {activeTab === 'audit' && (
                    <PillarAudit
                      selectedSpanId={selectedSpanId}
                      pillarAudit={analysis.pillarAudit}
                      onSelectSpan={setSelectedSpanId}
                      isEmpty={analysis.isEmpty}
                      onTry={() => handleSelectSample(SAMPLE_REQUESTS[0])}
                      focusedPillarId={focusedPillarId}
                    />
                  )}

                  {activeTab === 'brief' && (
                    <DraftBriefEditor
                      draftBrief={analysis.draftBrief}
                      editedSections={editedSections}
                      onEditSection={handleEditSection}
                      onResetSection={handleResetSection}
                      onResetAllSections={() => setEditedSections({})}
                      onCopyMarkdown={handleCopyMarkdown}
                      onDownloadMarkdown={handleDownloadMarkdown}
                      onPrintBrief={() => window.print()}
                    />
                  )}

                  {activeTab === 'checklist' && (
                    <DeliverablesChecklist
                      items={checklistItems}
                      onToggleItem={handleToggleChecklist}
                      onUpdateLabel={handleUpdateChecklistLabel}
                      onAddItem={handleAddChecklistItem}
                      onDeleteItem={handleDeleteChecklistItem}
                      onSelectQuote={handleSelectQuote}
                    />
                  )}

                  {activeTab === 'questions' && (
                    <ClarificationQuestions
                      questions={analysis.questions}
                      onCopyQuestions={handleCopyQuestions}
                      onCopyMarkdown={handleCopyMarkdown}
                      onDownloadMarkdown={handleDownloadMarkdown}
                      onPrintBrief={() => window.print()}
                      onSelectQuote={handleSelectQuote}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>

        <HistoryDrawer
          isOpen={isHistoryOpen}
          onClose={closeHistory}
          historyItems={historyItems}
          onSaveCurrent={handleSaveToHistory}
          onLoadItem={handleLoadFromHistory}
          onDeleteItem={handleDeleteHistory}
          onShareItem={handleShareHistoryItem}
          canSave={Boolean(rawText.trim()) && !pending}
          backendOnline={backendOnline}
        />

        <CustomRulesModal
          isOpen={isRulesOpen}
          onClose={closeRules}
          customRules={customRules}
          onAddRule={handleAddRule}
          onRemoveRule={handleRemoveRule}
        />

        {toastBanner}
      </div>

      <PrintableBrief
        analysis={analysis}
        editedSections={editedSections}
        checklistItems={checklistItems}
      />
    </div>
  );
}
