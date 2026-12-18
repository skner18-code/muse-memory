import { Languages, Moon, RotateCcw, Sun } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DailyNotesWorkspace } from './components/DailyNotesWorkspace';
import { ExportImportModal } from './components/ExportImportModal';
import { Header } from './components/Header';
import { IdentityWorkspace } from './components/IdentityWorkspace';
import { InsightsWorkspace } from './components/InsightsWorkspace';
import {
  MemoryFilterKey,
  MemoryWorkspace,
} from './components/MemoryWorkspace';
import { PrintDocument, PrintScope } from './components/PrintDocument';
import { StickerBackground } from './components/StickerBackground';
import { TidyPassWorkspace } from './components/TidyPassWorkspace';
import { BLANK_MUSE_STATE, INITIAL_MUSE_STATE } from './data/initialState';
import { Language, TRANSLATIONS } from './i18n/translations';
import {
  IdentityProfile,
  MemoryItem,
  MemorySection,
  MuseState,
  TidyProposal,
  WorkspaceTab,
} from './types/muse';
import {
  BTN_DARK_NEON,
  BTN_DARK_NEON_SUBTLE,
} from './utils/buttonStyles';
import {
  generateTidyProposals,
  parseIdentityMd,
  parseMemoryMd,
} from './utils/markdownEngine';

const STORAGE_KEY = 'muse_workspace_v1';
const THEME_KEY = 'muse_theme_v1';
const LANG_KEY = 'muse_lang_v1';

interface UndoSnapshot {
  label: string;
  previousMemories: MemoryItem[];
}

function loadInitialState(): MuseState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as MuseState;
      if (
        parsed.identity?.name === 'Muse' &&
        parsed.identity?.emoji === '✦' &&
        parsed.identity?.character ===
          'A quiet editorial familiar — part archivist, part thinking partner.'
      ) {
        return {
          ...parsed,
          identity: INITIAL_MUSE_STATE.identity,
        };
      }
      return parsed;
    }
  } catch {
    // Fallback to initial state
  }
  return INITIAL_MUSE_STATE;
}

export default function App() {
  const [state, setState] = useState<MuseState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('memory');
  const [memoryFilter, setMemoryFilter] = useState<MemoryFilterKey>('all');
  const [printScope, setPrintScope] = useState<PrintScope>('both');
  const [exportOpen, setExportOpen] = useState(false);
  const [undoSnapshot, setUndoSnapshot] = useState<UndoSnapshot | null>(null);
  const [lang, setLang] = useState<Language>(() => {
    try {
      return localStorage.getItem(LANG_KEY) === 'es' ? 'es' : 'en';
    } catch {
      return 'en';
    }
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  const tidyCount = useMemo(
    () => generateTidyProposals(state.memories).length,
    [state.memories],
  );

  const tFooter = TRANSLATIONS[lang].footer;
  const tUndo = TRANSLATIONS[lang].undo;
  const tNav = TRANSLATIONS[lang].nav;

  const handleAddMemory = (section: MemorySection, text: string) => {
    const today = new Date().toISOString().slice(0, 10);
    const newItem: MemoryItem = {
      id: `mem-${Date.now().toString(36)}`,
      section,
      text,
      addedAt: today,
      verifiedAt: today,
      source: lang === 'es' ? 'Entrada manual' : 'Manual entry',
    };
    setState((prev) => ({
      ...prev,
      memories: [...prev.memories, newItem],
    }));
  };

  const handleUpdateMemory = (id: string, updates: Partial<MemoryItem>) => {
    setState((prev) => ({
      ...prev,
      memories: prev.memories.map((item) =>
        item.id === id ? { ...item, ...updates } : item,
      ),
    }));
  };

  const handleForgetMemories = (ids: string[], label: string) => {
    const idSet = new Set(ids);
    setState((prev) => {
      setUndoSnapshot({ label, previousMemories: prev.memories });
      return {
        ...prev,
        memories: prev.memories.filter((item) => !idSet.has(item.id)),
      };
    });
  };

  const handleUndo = () => {
    if (!undoSnapshot) return;
    setState((prev) => ({
      ...prev,
      memories: undoSnapshot.previousMemories,
    }));
    setUndoSnapshot(null);
  };

  const handleApplyRawMemoryMd = (raw: string) => {
    const parsed = parseMemoryMd(raw);
    setState((prev) => ({
      ...prev,
      memories: parsed,
    }));
  };

  const handleApplyRawIdentityMd = (raw: string) => {
    const parsed = parseIdentityMd(raw);
    setState((prev) => ({
      ...prev,
      identity: parsed,
    }));
  };

  const handleChangeIdentity = (identity: IdentityProfile) => {
    setState((prev) => ({ ...prev, identity }));
  };

  const handleAddDailyEntry = (date: string, text: string) => {
    const dayId = `day-${date}`;
    const nowTime = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setState((prev) => {
      const exists = prev.dailyNotes.find((d) => d.date === date);
      if (exists) {
        if (!text.trim()) return prev;
        return {
          ...prev,
          dailyNotes: prev.dailyNotes.map((d) =>
            d.date === date
              ? {
                  ...d,
                  entries: [
                    {
                      id: `dn-${Date.now().toString(36)}`,
                      timestamp: nowTime,
                      text,
                    },
                    ...d.entries,
                  ],
                }
              : d,
          ),
        };
      }

      const newDay = {
        id: dayId,
        date,
        entries: text.trim()
          ? [
              {
                id: `dn-${Date.now().toString(36)}`,
                timestamp: nowTime,
                text,
              },
            ]
          : [],
      };

      const sortedDays = [newDay, ...prev.dailyNotes].sort((a, b) =>
        b.date.localeCompare(a.date),
      );
      return {
        ...prev,
        dailyNotes: sortedDays,
      };
    });
  };

  const handleDeleteDailyEntry = (dayId: string, entryId: string) => {
    setState((prev) => ({
      ...prev,
      dailyNotes: prev.dailyNotes.map((d) =>
        d.id === dayId
          ? { ...d, entries: d.entries.filter((e) => e.id !== entryId) }
          : d,
      ),
    }));
  };

  const handlePromoteDailyEntry = (
    dayId: string,
    entryId: string,
    section: MemorySection,
    distilledText: string,
    dayDate: string,
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const newMemId = `mem-${Date.now().toString(36)}`;
    const dateLabel = new Date(dayDate + 'T12:00:00').toLocaleDateString(
      lang === 'es' ? 'es-ES' : 'en-US',
      { month: 'short', day: 'numeric' },
    );

    const newMemory: MemoryItem = {
      id: newMemId,
      section,
      text: distilledText,
      addedAt: today,
      verifiedAt: today,
      source:
        lang === 'es'
          ? `Nota diaria · ${dateLabel}`
          : `Daily note · ${dateLabel}`,
    };

    setState((prev) => ({
      ...prev,
      memories: [...prev.memories, newMemory],
      dailyNotes: prev.dailyNotes.map((d) =>
        d.id === dayId
          ? {
              ...d,
              entries: d.entries.map((e) =>
                e.id === entryId
                  ? { ...e, promotedTo: section, promotedMemoryId: newMemId }
                  : e,
              ),
            }
          : d,
      ),
    }));
  };

  const applyProposalsToMemories = (
    currentMemories: MemoryItem[],
    itemsToApply: { proposal: TidyProposal; afterText: string | null }[],
  ): MemoryItem[] => {
    let next = [...currentMemories];
    const today = new Date().toISOString().slice(0, 10);

    for (const { proposal, afterText } of itemsToApply) {
      const targetSet = new Set(proposal.targetIds);
      const firstIndex = next.findIndex((m) => targetSet.has(m.id));
      if (firstIndex === -1) continue;

      const originalFirst = next[firstIndex];
      next = next.filter((m) => !targetSet.has(m.id));

      if (afterText !== null && afterText.trim()) {
        next.splice(firstIndex, 0, {
          ...originalFirst,
          id: `mem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          text: afterText.trim(),
          outdated: false,
          verifiedAt: today,
        });
      }
    }
    return next;
  };

  const handleApplyProposal = (
    proposal: TidyProposal,
    customAfter?: string | null,
  ) => {
    const resolvedAfter =
      customAfter !== undefined ? customAfter : proposal.afterText;
    const nowIso = new Date().toISOString();

    setState((prev) => {
      const title = TRANSLATIONS[lang].tidy.proposalTitles[proposal.kind];
      const secLabel = TRANSLATIONS[lang].memory.sections[proposal.section].label;
      setUndoSnapshot({
        label: title,
        previousMemories: prev.memories,
      });
      const updatedMemories = applyProposalsToMemories(prev.memories, [
        { proposal, afterText: resolvedAfter },
      ]);
      return {
        ...prev,
        memories: updatedMemories,
        lastTidyAt: nowIso,
        tidyLogs: [
          {
            id: `log-${Date.now().toString(36)}`,
            ranAt: nowIso,
            summary: `${title} (${secLabel}).`,
            changesCount: 1,
          },
          ...prev.tidyLogs,
        ].slice(0, 12),
      };
    });
  };

  const handleApplyAllProposals = (proposals: TidyProposal[]) => {
    if (proposals.length === 0) return;
    const nowIso = new Date().toISOString();

    setState((prev) => {
      setUndoSnapshot({
        label:
          lang === 'es'
            ? `Se aplicaron ${proposals.length} limpiezas nocturnas`
            : `Applied ${proposals.length} nightly tidy updates`,
        previousMemories: prev.memories,
      });
      const updatedMemories = applyProposalsToMemories(
        prev.memories,
        proposals.map((p) => ({ proposal: p, afterText: p.afterText })),
      );
      return {
        ...prev,
        memories: updatedMemories,
        lastTidyAt: nowIso,
        tidyLogs: [
          {
            id: `log-${Date.now().toString(36)}`,
            ranAt: nowIso,
            summary:
              lang === 'es'
                ? `La limpieza nocturna aplicó ${proposals.length} ${
                    proposals.length === 1 ? 'ajuste' : 'ajustes'
                  }.`
                : `Nightly tidy pass applied ${proposals.length} ${
                    proposals.length === 1 ? 'cleanup' : 'cleanups'
                  }.`,
            changesCount: proposals.length,
          },
          ...prev.tidyLogs,
        ].slice(0, 12),
      };
    });
  };

  const handlePrint = (scope: PrintScope) => {
    setPrintScope(scope);
    window.setTimeout(() => {
      window.print();
    }, 60);
  };

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'es' : 'en'));
  };

  return (
    <>
      <div className="relative flex min-h-screen flex-col bg-zinc-50 text-zinc-900 print:hidden dark:bg-zinc-950 dark:text-zinc-100">
        <StickerBackground />

        <div className="relative z-10 flex min-h-screen flex-col">
          <Header
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onOpenExport={() => setExportOpen(true)}
            tidyCount={tidyCount}
            lang={lang}
            onToggleLang={handleToggleLang}
          />

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8">
            {undoSnapshot && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1ee838] bg-white/95 px-4 py-3 text-sm shadow-[0_0_10px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_12px_rgba(57,255,20,0.24)]">
                <span className="text-zinc-700 dark:text-zinc-300">
                  {undoSnapshot.label}
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleUndo}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${BTN_DARK_NEON}`}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {tUndo.undo}
                  </button>
                  <button
                    type="button"
                    onClick={() => setUndoSnapshot(null)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium ${BTN_DARK_NEON_SUBTLE}`}
                  >
                    {tUndo.dismiss}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'insights' && (
              <InsightsWorkspace
                memories={state.memories}
                dailyNotes={state.dailyNotes}
                tidyLogs={state.tidyLogs}
                lastTidyAt={state.lastTidyAt}
                lang={lang}
                onNavigateMemory={(filter) => {
                  setMemoryFilter(filter);
                  setActiveTab('memory');
                }}
                onNavigateTab={setActiveTab}
              />
            )}

            {activeTab === 'memory' && (
              <MemoryWorkspace
                memories={state.memories}
                lastTidyAt={state.lastTidyAt}
                includeAboutNote={state.includeAboutNoteOnExport}
                activeFilter={memoryFilter}
                lang={lang}
                onFilterChange={setMemoryFilter}
                onToggleIncludeAbout={() =>
                  setState((prev) => ({
                    ...prev,
                    includeAboutNoteOnExport: !prev.includeAboutNoteOnExport,
                  }))
                }
                onAddMemory={handleAddMemory}
                onUpdateMemory={handleUpdateMemory}
                onForgetMemories={handleForgetMemories}
                onApplyRawMarkdown={handleApplyRawMemoryMd}
              />
            )}

            {activeTab === 'identity' && (
              <IdentityWorkspace
                identity={state.identity}
                memories={state.memories}
                includeAboutNote={state.includeAboutNoteOnExport}
                lang={lang}
                onToggleIncludeAbout={() =>
                  setState((prev) => ({
                    ...prev,
                    includeAboutNoteOnExport: !prev.includeAboutNoteOnExport,
                  }))
                }
                onChangeIdentity={handleChangeIdentity}
                onApplyRawMarkdown={handleApplyRawIdentityMd}
              />
            )}

            {activeTab === 'daily' && (
              <DailyNotesWorkspace
                dailyNotes={state.dailyNotes}
                lang={lang}
                onAddDailyEntry={handleAddDailyEntry}
                onDeleteDailyEntry={handleDeleteDailyEntry}
                onPromoteEntry={handlePromoteDailyEntry}
              />
            )}

            {activeTab === 'tidy' && (
              <TidyPassWorkspace
                memories={state.memories}
                lastTidyAt={state.lastTidyAt}
                tidyLogs={state.tidyLogs}
                lang={lang}
                onApplyProposal={handleApplyProposal}
                onApplyAllProposals={handleApplyAllProposals}
              />
            )}
          </main>

          <footer className="border-t border-[#1ee838] bg-zinc-50/90 shadow-[0_-1px_12px_rgba(30,232,56,0.16)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-950/90 dark:shadow-[0_-1px_14px_rgba(57,255,20,0.22)]">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs text-zinc-500 sm:px-8 dark:text-zinc-400">
              <div className="flex items-center gap-2">
                <span>{tFooter.workspace}</span>
                <span aria-hidden="true">·</span>
                <span>{tFooter.storedLocally}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleToggleLang}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${BTN_DARK_NEON_SUBTLE}`}
                >
                  <Languages className="h-3.5 w-3.5 text-[#39ff14]" />
                  {tNav.switchToLanguage}
                </button>
                <button
                  type="button"
                  onClick={() => setDarkMode((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${BTN_DARK_NEON_SUBTLE}`}
                >
                  {darkMode ? (
                    <>
                      <Sun className="h-3.5 w-3.5 text-[#39ff14]" />
                      {tFooter.lightPaper}
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5 text-[#39ff14]" />
                      {tFooter.darkSlate}
                    </>
                  )}
                </button>
              </div>
            </div>
          </footer>

          <ExportImportModal
            isOpen={exportOpen}
            onClose={() => setExportOpen(false)}
            memories={state.memories}
            identity={state.identity}
            includeAboutNote={state.includeAboutNoteOnExport}
            lang={lang}
            onToggleIncludeAbout={() =>
              setState((prev) => ({
                ...prev,
                includeAboutNoteOnExport: !prev.includeAboutNoteOnExport,
              }))
            }
            onImportMemoryMd={handleApplyRawMemoryMd}
            onImportIdentityMd={handleApplyRawIdentityMd}
            onPrint={handlePrint}
            onResetBlank={() => setState(BLANK_MUSE_STATE)}
            onLoadSample={() => setState(INITIAL_MUSE_STATE)}
          />
        </div>
      </div>

      <PrintDocument
        memories={state.memories}
        identity={state.identity}
        includeAboutNote={state.includeAboutNoteOnExport}
        scope={printScope}
        lang={lang}
      />
    </>
  );
}
