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

const HISTORY_STORAGE_KEY = 'scopeguard_history_v1';
const RULES_STORAGE_KEY = 'scopeguard_custom_rules_v1';

const TABS = [
  { id: 'audit', label: '6-Pillar Audit', icon: LayoutGrid },
  { id: 'brief', label: 'Draft Brief', icon: FileText },
  { id: 'checklist', label: 'Deliverables', icon: ListChecks },
  { id: 'questions', label: 'Client Questions', icon: HelpCircle },
];

function runTimedAnalysis(text, customRules) {
  const t0 = performance.now();
  const result = analyzeRequest(text, customRules);
  const t1 = performance.now();
  return { result, elapsedMs: Math.max(0.1, t1 - t0) };
}

export default function App() {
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
  const [view, setView] = useState('home');

  // Hydrate live backend status, history, custom rules, and optional ?brief=<id> share view
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const sharedId = params.get('brief');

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

        if (Array.isArray(histRes?.items) && histRes.items.length > 0) {
          setHistoryItems(histRes.items);
        }
        if (rulesRes?.customRules) {
          setCustomRules(rulesRes.customRules);
        }

        if (sharedId) {
          try {
            const shared = await apiClient.getHistoryItem(sharedId);
            if (active && shared?.item) {
              setSharedBriefData(shared);
            }
          } catch {
            // Fallback to local storage match below
          }
        }
      } catch {
        if (active) setBackendOnline(false);
      }

      if (sharedId && active) {
        setSharedBriefData((prev) => {
          if (prev) return prev;
          const localMatch = historyItems.find((h) => h.id === sharedId);
          return localMatch
            ? { item: localMatch, analysis: analyzeRequest(localMatch.rawText, customRules) }
            : null;
        });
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
  const [analysisTimeMs, setAnalysisTimeMs] = useState(initialTimed.elapsedMs);

  const [activeTab, setActiveTab] = useState('audit');
  const [selectedSpanId, setSelectedSpanId] = useState(null);
  const [editedSections, setEditedSections] = useState({});
  const [checklistItems, setChecklistItems] = useState(
    initialTimed.result.deliverablesChecklist
  );
  const [toast, setToast] = useState(null);

  // Prevents the debounced effect from overwriting restored snapshot state on History load
  const skipNextAutoSyncRef = useRef(true);

  const toastTimerRef = useRef(null);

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
      if (backendOnline) {
        try {
          const res = await apiClient.analyze(text, rulesOverride);
          setAnalysis(res.analysis);
          setAnalysisTimeMs(res.serverTimeMs);
          setChecklistItems(res.analysis.deliverablesChecklist);
          setEditedSections({});
          setSelectedSpanId(null);
          return;
        } catch {
          setBackendOnline(false);
        }
      }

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
      if (backendOnline) {
        try {
          const res = await apiClient.analyze(rawText, customRules);
          setAnalysis(res.analysis);
          setAnalysisTimeMs(res.serverTimeMs);
          setChecklistItems(res.analysis.deliverablesChecklist);
          return;
        } catch {
          setBackendOnline(false);
        }
      }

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
        return;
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
  };

  const handleLoadFromHistory = (item) => {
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
    setView('workspace');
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

  const handleShareHistoryItem = async (item) => {
    const url = `${window.location.origin}/?brief=${encodeURIComponent(item.id)}`;
    await navigator.clipboard.writeText(url);
    showToast(`Copied shareable link for "${item.title}"`);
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
    setActiveSampleId(sample.id);
    setRawText(sample.text);
    executeAnalysis(sample.text);
  };

  const handleChangeText = (value) => {
    setActiveSampleId(null);
    setRawText(value);
  };

  const handleReset = () => {
    setActiveSampleId(null);
    setRawText('');
    executeAnalysis('');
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
    await navigator.clipboard.writeText(
      buildClientQuestionsText(analysis.questions)
    );
    showToast('Client clarification questions copied to clipboard');
  };

  const handleCopyMarkdown = async () => {
    await navigator.clipboard.writeText(getMarkdown());
    showToast('Full Markdown brief copied to clipboard');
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

  if (sharedBriefData) {
    return (
      <SharedBriefView
        item={sharedBriefData.item}
        analysis={sharedBriefData.analysis}
        onOpenEditor={() => {
          window.history.replaceState({}, '', window.location.pathname);
          handleLoadFromHistory(sharedBriefData.item);
          setSharedBriefData(null);
          setView('workspace');
        }}
      />
    );
  }

  if (view === 'home') {
    return (
      <>
        <LandingPage
          onEnterWorkspace={() => setView('workspace')}
          onTrySample={(sample) => {
            handleSelectSample(sample);
            setView('workspace');
          }}
          backendOnline={backendOnline}
          historyCount={historyItems.length}
          onOpenHistory={() => setIsHistoryOpen(true)}
        />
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
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-slate-900">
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
          onGoHome={() => setView('home')}
          backendOnline={backendOnline}
        />

        <main className="animate-fade-up mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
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
              />
            </div>

            {/* Right/Center Column: Epistemic Audit & Brief Workspace */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              <ScoreBreakdown
                stats={analysis.stats}
                pillarAudit={analysis.pillarAudit}
                isEmpty={analysis.isEmpty}
              />

              <div
                role="tablist"
                aria-label="Workspace Views"
                className="flex flex-wrap items-center gap-1.5 rounded-xl border border-indigo-100 bg-white p-1.5 shadow-xs"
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
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:flex-initial ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-950'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                      {badgeCount !== null && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {badgeCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-indigo-100 bg-indigo-50/25 p-4 sm:p-5">
                {activeTab === 'audit' && (
                  <PillarAudit
                    pillarAudit={analysis.pillarAudit}
                    onSelectSpan={setSelectedSpanId}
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
                  />
                )}

                {activeTab === 'questions' && (
                  <ClarificationQuestions
                    questions={analysis.questions}
                    onCopyQuestions={handleCopyQuestions}
                    onCopyMarkdown={handleCopyMarkdown}
                    onDownloadMarkdown={handleDownloadMarkdown}
                    onPrintBrief={() => window.print()}
                  />
                )}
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

        {toast && (
          <div className="animate-pop-in fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-lg bg-indigo-950 px-4 py-2.5 text-xs font-medium text-white shadow-lg">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{toast.message}</span>
            {toast.onUndo && (
              <button
                type="button"
                onClick={() => {
                  const fn = toast.onUndo;
                  setToast(null);
                  fn();
                }}
                className="rounded bg-indigo-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-indigo-500"
              >
                Undo
              </button>
            )}
          </div>
        )}
      </div>

      <PrintableBrief
        analysis={analysis}
        editedSections={editedSections}
        checklistItems={checklistItems}
      />
    </div>
  );
}
