import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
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
import {
  ROUTE_META,
  getCanonicalUrl,
  resolveRoutePath,
} from './seo/routes';

const HISTORY_STORAGE_KEY = 'scopeguard_history_v1';
const RULES_STORAGE_KEY = 'scopeguard_custom_rules_v1';

const TABS = [
  { id: 'audit', label: 'Scope Check', icon: LayoutGrid },
  { id: 'brief', label: 'Project Summary', icon: FileText },
  { id: 'checklist', label: 'Deliverables', icon: ListChecks },
  { id: 'questions', label: 'Questions', icon: HelpCircle },
];

function runTimedAnalysis(text, customRules) {
  const t0 = performance.now();
  const result = analyzeRequest(text, customRules);
  const t1 = performance.now();
  return { result, elapsedMs: Math.max(0.1, t1 - t0) };
}

function setMetaTag(selector, attr, value) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

export default function App({ initialPath = null } = {}) {
  const initialSample = SAMPLE_REQUESTS[0];
  const [customRules, setCustomRules] = useLocalStorage(RULES_STORAGE_KEY, {
    confirmedKeywords: [],
    unclearKeywords: [],
  });
  const [historyItems, setHistoryItems] = useLocalStorage(
    HISTORY_STORAGE_KEY,
    []
  );

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);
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
    })();

    return () => {
      active = false;
    };
  }, [setHistoryItems, setCustomRules]);

  const [activeSampleId, setActiveSampleId] = useState(initialSample.id);
  const [rawText, setRawText] = useState(initialSample.text);

  const initialTimed = useMemo(
    () => runTimedAnalysis(initialSample.text, customRules),
    []
  );
  const [analysis, setAnalysis] = useState(initialTimed.result);
  const [analysisTimeMs, setAnalysisTimeMs] = useState(null);

  const [activeTab, setActiveTab] = useState('audit');
  const [selectedSpanId, setSelectedSpanId] = useState(null);
  const [focusedPillarId, setFocusedPillarId] = useState(null);
  const [editedSections, setEditedSections] = useState({});
  const [checklistItems, setChecklistItems] = useState(
    initialTimed.result.deliverablesChecklist
  );
  const [toast, setToast] = useState(null);
  const pillarFocusTimerRef = useRef(null);

  // Prevents the debounced effect from overwriting restored snapshot state on History load
  const skipNextAutoSyncRef = useRef(true);
  const analyzeSeqRef = useRef(0);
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
      setView(resolveRoutePath(window.location.pathname, window.location.search));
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

  const executeAnalysis = useCallback(
    async (text, rulesOverride = customRules) => {
      skipNextAutoSyncRef.current = true;
      const seq = ++analyzeSeqRef.current;
      analyzeAbortRef.current?.abort();

      if (backendOnline) {
        const controller = new AbortController();
        analyzeAbortRef.current = controller;
        try {
          const res = await apiClient.analyze(text, rulesOverride, controller.signal);
          if (seq !== analyzeSeqRef.current) return;
          setAnalysis(res.analysis);
          setAnalysisTimeMs(res.serverTimeMs);
          setChecklistItems(res.analysis.deliverablesChecklist);
          setEditedSections({});
          setSelectedSpanId(null);
          return;
        } catch (err) {
          if (err?.name === 'AbortError' || seq !== analyzeSeqRef.current) return;
          setBackendOnline(false);
        }
      }

      if (seq !== analyzeSeqRef.current) return;
      const { result, elapsedMs } = runTimedAnalysis(text, rulesOverride);
      setAnalysis(result);
      setAnalysisTimeMs(elapsedMs);
      setChecklistItems(result.deliverablesChecklist);
      setEditedSections({});
      setSelectedSpanId(null);
    },
    [customRules, backendOnline]
  );

  // Live debounced analysis when typing or updating custom rules
  useEffect(() => {
    if (skipNextAutoSyncRef.current) {
      skipNextAutoSyncRef.current = false;
      return;
    }

    const timer = setTimeout(async () => {
      const seq = ++analyzeSeqRef.current;
      analyzeAbortRef.current?.abort();

      if (backendOnline) {
        const controller = new AbortController();
        analyzeAbortRef.current = controller;
        try {
          const res = await apiClient.analyze(rawText, customRules, controller.signal);
          if (seq !== analyzeSeqRef.current) return;
          setAnalysis(res.analysis);
          setAnalysisTimeMs(res.serverTimeMs);
          setChecklistItems(res.analysis.deliverablesChecklist);
          return;
        } catch (err) {
          if (err?.name === 'AbortError' || seq !== analyzeSeqRef.current) return;
          setBackendOnline(false);
        }
      }

      if (seq !== analyzeSeqRef.current) return;
      const { result, elapsedMs } = runTimedAnalysis(rawText, customRules);
      setAnalysis(result);
      setAnalysisTimeMs(elapsedMs);
      setChecklistItems(result.deliverablesChecklist);
    }, 180);

    return () => clearTimeout(timer);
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
        showToast(`Saved "${title}" to live backend`);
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

  const handleSelectPillar = (pillarId) => {
    setActiveTab('audit');
    setFocusedPillarId(pillarId);
    if (pillarFocusTimerRef.current) {
      clearTimeout(pillarFocusTimerRef.current);
    }
    requestAnimationFrame(() => {
      document
        .getElementById(`pillar-${pillarId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    pillarFocusTimerRef.current = setTimeout(() => {
      setFocusedPillarId(null);
    }, 1800);
  };

  const handleSelectQuote = (quote) => {
    if (!quote || !analysis?.spans) return;
    const match = analysis.spans.find(
      (s) => s.quote.toLowerCase() === quote.toLowerCase()
    );
    if (match) {
      setSelectedSpanId(match.id);
    }
  };

  const handleLoadFromHistory = (item, navOptions = {}) => {
    skipNextAutoSyncRef.current = true;
    setActiveSampleId(null);
    setRawText(item.rawText);
    const { result, elapsedMs } = runTimedAnalysis(item.rawText, customRules);
    setAnalysis(result);
    setAnalysisTimeMs(elapsedMs);
    setEditedSections(item.editedSections || {});
    setChecklistItems(
      Array.isArray(item.checklistItems)
        ? item.checklistItems
        : result.deliverablesChecklist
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
        : 'Clipboard blocked on this browser — please copy manually'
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
    const hadManualChanges =
      Object.keys(prevEdits).length > 0 ||
      (prevRaw.trim() && prevSampleId === null && prevRaw !== sample.text);

    setActiveSampleId(sample.id);
    setRawText(sample.text);
    setActiveTab('audit');
    executeAnalysis(sample.text);

    if (hadManualChanges) {
      showToast(`Loaded "${sample.label}"`, () => {
        skipNextAutoSyncRef.current = true;
        setActiveSampleId(prevSampleId);
        setRawText(prevRaw);
        const { result, elapsedMs } = runTimedAnalysis(prevRaw, customRules);
        setAnalysis(result);
        setAnalysisTimeMs(elapsedMs);
        setEditedSections(prevEdits);
        setChecklistItems(prevChecklist);
      });
    }
  };

  const handleChangeText = (value) => {
    setActiveSampleId(null);
    setRawText(value);
  };

  const handleReset = ({ silent = false } = {}) => {
    const prevRaw = rawText;
    const prevSampleId = activeSampleId;
    const prevEdits = editedSections;
    const prevChecklist = checklistItems;

    setActiveSampleId(null);
    setRawText('');
    executeAnalysis('');

    if (!silent && prevRaw.trim()) {
      showToast('Cleared brief', () => {
        skipNextAutoSyncRef.current = true;
        setActiveSampleId(prevSampleId);
        setRawText(prevRaw);
        const { result, elapsedMs } = runTimedAnalysis(prevRaw, customRules);
        setAnalysis(result);
        setAnalysisTimeMs(elapsedMs);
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
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const handleUpdateChecklistLabel = (id, label) => {
    setChecklistItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, label } : item))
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
      'Client clarification questions copied to clipboard'
    );
  };

  const handleCopyMarkdown = async () => {
    await copyWithFeedback(
      getMarkdown(),
      'Full Markdown brief copied to clipboard'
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
      className="animate-pop-in fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-md bg-[#1c1815] px-4 py-2.5 text-xs font-medium text-[#faf6ef] shadow-lg"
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
          className="rounded-sm bg-[#7b2d3b] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#faf6ef] hover:bg-[#5e1f2b]"
        >
          Undo
        </button>
      )}
    </div>
  ) : null;

  const handleSaveSharedAnswers = async (id, clientAnswers) => {
    setHistoryItems((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, clientAnswers } : entry
      )
    );
    setSharedBriefData((prev) =>
      prev && prev.item?.id === id
        ? { ...prev, item: { ...prev.item, clientAnswers } }
        : prev
    );

    if (backendOnline) {
      try {
        const res = await apiClient.updateHistoryItem(id, { clientAnswers });
        if (res?.item) {
          setHistoryItems((prev) =>
            prev.map((entry) => (entry.id === id ? res.item : entry))
          );
          setSharedBriefData((prev) =>
            prev ? { ...prev, item: res.item } : prev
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
        onClose={() => setIsHistoryOpen(false)}
        historyItems={historyItems}
        onSaveCurrent={handleSaveToHistory}
        onLoadItem={handleLoadFromHistory}
        onDeleteItem={handleDeleteHistory}
        onShareItem={handleShareHistoryItem}
        canSave={Boolean(rawText.trim())}
        backendOnline={backendOnline}
      />
    );

    const handleTrySampleFromMarketing = (sample) => {
      handleSelectSample(sample);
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
          onNavigate={navigateToView}
          onOpenBlankSheet={() => {
            handleReset({ silent: true });
            setActiveTab('audit');
            navigateToView('/workspace');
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
    <div className="min-h-screen text-[#1c1815]">
      <div className="print:hidden">
        <HeaderBar
          activeSampleId={activeSampleId}
          onSelectSample={handleSelectSample}
          onReset={handleReset}
          stats={analysis.stats}
          historyCount={historyItems.length}
          customRulesCount={
            customRules.confirmedKeywords.length +
            customRules.unclearKeywords.length
          }
          onOpenHistory={() => setIsHistoryOpen(true)}
          onOpenRules={() => setIsRulesOpen(true)}
          onGoHome={() => navigateToView('/')}
          onShareCurrent={handleShareCurrent}
          canShare={Boolean(rawText.trim())}
          backendOnline={backendOnline}
        />

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8">
          <h1 className="font-editorial opsz-label mb-4 text-2xl font-light text-[#1c1815]">
            Project Brief Workspace
          </h1>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Column: Raw Request Input & Inline Source Inspector */}
            <div className="lg:col-span-5">
              <SourceInspector
                rawText={rawText}
                onChangeText={handleChangeText}
                onAnalyzeNow={() => executeAnalysis(rawText)}
                analysis={analysis}
                selectedSpanId={selectedSpanId}
                onSelectSpan={setSelectedSpanId}
                analysisTimeMs={analysisTimeMs}
                backendOnline={backendOnline}
                activeSampleId={activeSampleId}
              />
            </div>

            {/* Right/Center Column: Epistemic Audit & Brief Workspace */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              <ScoreBreakdown
                stats={analysis.stats}
                pillarAudit={analysis.pillarAudit}
                isEmpty={analysis.isEmpty}
                onSelectPillar={handleSelectPillar}
              />

              <div
                role="tablist"
                aria-label="Workspace Views"
                className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#1c1815]/15 bg-[#faf6ef] p-1.5 shadow-[0_1px_2px_rgba(28,24,21,0.04)] sm:flex sm:flex-wrap sm:items-center"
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
                      className={`sg-pill inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium tracking-[0.04em] focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:outline-none sm:flex-initial ${
                        isActive
                          ? 'bg-[#1c1815] text-[#faf6ef]'
                          : 'text-[#54493f] hover:bg-[#f3ecdf] hover:text-[#1c1815]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{tab.label}</span>
                      {badgeCount !== null && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] leading-none ${
                            isActive
                              ? 'bg-[#faf6ef]/15 text-[#faf6ef]'
                              : 'bg-[#f3ecdf] text-[#54493f]'
                          }`}
                        >
                          {badgeCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-[#1c1815]/15 bg-[#f3ecdf]/45 p-4 sm:p-6">
                <div key={activeTab} className="animate-pop-in">
                {activeTab === 'audit' && (
                  <PillarAudit
                    pillarAudit={analysis.pillarAudit}
                    onSelectSpan={setSelectedSpanId}
                    isEmpty={analysis.isEmpty}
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
          onClose={() => setIsHistoryOpen(false)}
          historyItems={historyItems}
          onSaveCurrent={handleSaveToHistory}
          onLoadItem={handleLoadFromHistory}
          onDeleteItem={handleDeleteHistory}
          onShareItem={handleShareHistoryItem}
          canSave={Boolean(rawText.trim())}
          backendOnline={backendOnline}
        />

        <CustomRulesModal
          isOpen={isRulesOpen}
          onClose={() => setIsRulesOpen(false)}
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
