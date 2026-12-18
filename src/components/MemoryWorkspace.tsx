import {
  AlertCircle,
  Check,
  Eraser,
  Flag,
  Pencil,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { MemoryItem, MemorySection } from '../types/muse';
import {
  BTN_DARK_NEON,
  BTN_DARK_NEON_ACTIVE,
  BTN_DARK_NEON_ICON,
  BTN_DARK_NEON_SUBTLE,
} from '../utils/buttonStyles';
import { serializeMemoryMd } from '../utils/markdownEngine';
import { AboutNote } from './AboutNote';
import { MarkdownInspector } from './MarkdownInspector';

export type MemoryFilterKey = 'all' | MemorySection | 'review';

interface MemoryWorkspaceProps {
  memories: MemoryItem[];
  lastTidyAt: string | null;
  includeAboutNote: boolean;
  activeFilter: MemoryFilterKey;
  lang: Language;
  onFilterChange: (filter: MemoryFilterKey) => void;
  onToggleIncludeAbout: () => void;
  onAddMemory: (section: MemorySection, text: string) => void;
  onUpdateMemory: (id: string, updates: Partial<MemoryItem>) => void;
  onForgetMemories: (ids: string[], label: string) => void;
  onApplyRawMarkdown: (raw: string) => void;
}

function formatShortDate(iso: string, lang: Language): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return date.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function extractSearchTerms(rawQuery: string): {
  isForgetCommand: boolean;
  terms: string[];
} {
  const trimmed = rawQuery.trim();
  const forgetPrefix =
    /^(forget|remove|delete|drop|clear|olvidar|olvida|borrar|borra|eliminar|elimina|quitar|quita)\s+(about\s+|my\s+|the\s+|anything\s+about\s+|sobre\s+|de\s+|mi\s+|mis\s+|el\s+|la\s+|los\s+|las\s+)?/i;
  const isForgetCommand = forgetPrefix.test(trimmed);
  const cleaned = trimmed.replace(forgetPrefix, '').trim().toLowerCase();
  const stopWords = new Set([
    'a',
    'an',
    'the',
    'my',
    'about',
    'de',
    'el',
    'la',
    'los',
    'las',
    'mi',
    'mis',
    'un',
    'una',
    'sobre',
  ]);
  const terms = cleaned
    .split(/\s+/)
    .filter((t) => t.length > 0 && !stopWords.has(t));
  return { isForgetCommand, terms };
}

export function MemoryWorkspace({
  memories,
  lastTidyAt,
  includeAboutNote,
  activeFilter: filter,
  lang,
  onFilterChange: setFilter,
  onToggleIncludeAbout,
  onAddMemory,
  onUpdateMemory,
  onForgetMemories,
  onApplyRawMarkdown,
}: MemoryWorkspaceProps) {
  const [query, setQuery] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const [newSection, setNewSection] = useState<MemorySection>('facts');
  const [newText, setNewText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const t = TRANSLATIONS[lang].memory;
  const tAbout = TRANSLATIONS[lang].about;

  const { isForgetCommand, terms } = useMemo(
    () => extractSearchTerms(query),
    [query],
  );

  const filteredMemories = useMemo(() => {
    return memories.filter((item) => {
      if (filter === 'review') {
        if (!item.outdated && !item.completed) return false;
      } else if (filter !== 'all' && item.section !== filter) {
        return false;
      }

      if (terms.length > 0) {
        const haystack =
          `${item.text} ${item.section} ${item.source ?? ''}`.toLowerCase();
        return terms.every((term) => haystack.includes(term));
      }
      return true;
    });
  }, [memories, filter, terms]);

  const rawMarkdown = useMemo(
    () => serializeMemoryMd(memories, includeAboutNote),
    [memories, includeAboutNote],
  );

  const totalWords = useMemo(() => {
    return memories.reduce(
      (sum, m) => sum + m.text.trim().split(/\s+/).filter(Boolean).length,
      0,
    );
  }, [memories]);

  const reviewCount = useMemo(
    () => memories.filter((m) => m.outdated || m.completed).length,
    [memories],
  );

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    onAddMemory(newSection, newText.trim());
    setNewText('');
    setComposerOpen(false);
  };

  const handleForgetMatching = () => {
    if (filteredMemories.length === 0) return;
    const ids = filteredMemories.map((m) => m.id);
    const label =
      lang === 'es'
        ? ids.length === 1
          ? `Se olvidó "${filteredMemories[0].text.slice(0, 48)}..."`
          : `Se olvidaron ${ids.length} memorias coincidentes`
        : ids.length === 1
          ? `Forgot "${filteredMemories[0].text.slice(0, 48)}..."`
          : `Forgot ${ids.length} matching memories`;

    onForgetMemories(ids, label);
    setQuery('');
  };

  const visibleSections: MemorySection[] =
    filter === 'facts' || filter === 'preferences' || filter === 'commitments'
      ? [filter]
      : ['facts', 'preferences', 'commitments'];

  const formattedLastTidy = lastTidyAt
    ? new Date(lastTidyAt).toLocaleDateString(
        lang === 'es' ? 'es-ES' : 'en-US',
        { month: 'short', day: 'numeric' },
      )
    : null;

  return (
    <div className="space-y-6">
      <AboutNote body={tAbout.memoryBody} lang={lang} />

      {/* Editorial Header */}
      <div className="flex flex-col gap-4 border-b border-[#1ee838] pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-[#39ff14]">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-zinc-900 text-balance sm:text-4xl dark:text-zinc-100">
            MEMORY.md
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {t.subtitle}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
            <span>
              {memories.length} {t.entries}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {totalWords} {t.words}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {formattedLastTidy
                ? t.lastNightlyPass(formattedLastTidy)
                : t.noNightlyPass}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setComposerOpen((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 self-start rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON}`}
        >
          <Plus className="h-3.5 w-3.5" />
          {t.addMemory}
        </button>
      </div>

      {/* Main 2-column Desktop Split */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left: Curated Memory Sections */}
        <div className="space-y-5 lg:col-span-7">
          {/* Search & Ask Muse to Forget Bar */}
          <div className="space-y-3">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="w-full rounded-lg border border-[#1ee838] bg-white/95 py-2.5 pr-10 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 shadow-[0_0_8px_rgba(30,232,56,0.14)] backdrop-blur-xs focus:border-[#14b82b] focus:outline-none dark:border-[#39ff14] dark:bg-zinc-900/95 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:shadow-[0_0_10px_rgba(57,255,20,0.2)]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.clearSearch}
                  className={`absolute right-2.5 rounded p-1 ${BTN_DARK_NEON_ICON}`}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {(isForgetCommand ||
              (terms.length > 0 && filteredMemories.length > 0)) && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#1ee838] bg-zinc-100/90 px-3.5 py-2.5 shadow-[0_0_8px_rgba(30,232,56,0.16)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/90">
                <span className="text-xs text-zinc-700 tabular-nums dark:text-zinc-300">
                  {filteredMemories.length === 0
                    ? t.noMatches(terms.join(' '))
                    : t.matchedCount(filteredMemories.length, isForgetCommand)}
                </span>
                {filteredMemories.length > 0 && (
                  <button
                    type="button"
                    onClick={handleForgetMatching}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON}`}
                  >
                    <Eraser className="h-3.5 w-3.5" />
                    {filteredMemories.length === 1
                      ? t.forgetEntry
                      : t.forgetAll(filteredMemories.length)}
                  </button>
                )}
              </div>
            )}

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#1ee838] bg-zinc-100/90 p-1 shadow-[0_0_10px_rgba(30,232,56,0.16)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/90 dark:shadow-[0_0_12px_rgba(57,255,20,0.22)]">
              {(
                [
                  { id: 'all', label: t.filterAll(memories.length) },
                  {
                    id: 'facts',
                    label: t.filterFacts(
                      memories.filter((m) => m.section === 'facts').length,
                    ),
                  },
                  {
                    id: 'preferences',
                    label: t.filterPreferences(
                      memories.filter((m) => m.section === 'preferences').length,
                    ),
                  },
                  {
                    id: 'commitments',
                    label: t.filterCommitments(
                      memories.filter((m) => m.section === 'commitments').length,
                    ),
                  },
                  { id: 'review', label: t.filterReview(reviewCount) },
                ] as { id: MemoryFilterKey; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 tabular-nums ${
                    filter === tab.id
                      ? BTN_DARK_NEON_ACTIVE
                      : BTN_DARK_NEON_SUBTLE
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Inline Add Memory Composer */}
          {composerOpen && (
            <form
              onSubmit={handleAddSubmit}
              className="rounded-xl border border-[#1ee838] bg-white/95 p-4 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {t.newDurableMemory}
                </span>
                <div className="flex items-center gap-1 rounded-md border border-[#1ee838]/75 bg-zinc-100 p-0.5 dark:border-[#39ff14]/70 dark:bg-zinc-800">
                  {(
                    ['facts', 'preferences', 'commitments'] as MemorySection[]
                  ).map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setNewSection(sec)}
                      className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                        newSection === sec
                          ? BTN_DARK_NEON_ACTIVE
                          : BTN_DARK_NEON_SUBTLE
                      }`}
                    >
                      {t.sections[sec].label}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                rows={2}
                placeholder={t.composerPlaceholder(
                  t.sections[newSection].singular,
                )}
                className="mt-3 w-full rounded-lg border border-[#1ee838]/85 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#14b82b] focus:outline-none dark:border-[#39ff14]/80 dark:bg-zinc-950 dark:text-zinc-100"
              />
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                  {t.charactersKeepTight(newText.length)}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setComposerOpen(false);
                      setNewText('');
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium ${BTN_DARK_NEON_SUBTLE}`}
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={!newText.trim()}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 disabled:opacity-40 ${BTN_DARK_NEON}`}
                  >
                    {t.saveToSection(t.sections[newSection].label)}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Sections */}
          {memories.length === 0 ? (
            <div className="rounded-xl border border-[#1ee838] bg-white/95 px-6 py-12 text-center shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]">
              <h2 className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                {t.emptyTitle}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
                {t.emptyBody}
              </p>
              <button
                type="button"
                onClick={() => setComposerOpen(true)}
                className={`mt-5 inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium ${BTN_DARK_NEON}`}
              >
                <Plus className="h-3.5 w-3.5" />
                {t.addFirstMemory}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {visibleSections.map((section) => {
                const sectionItems = filteredMemories.filter(
                  (item) => item.section === section,
                );
                if (terms.length > 0 && sectionItems.length === 0) return null;
                if (filter === 'review' && sectionItems.length === 0) return null;

                return (
                  <section
                    key={section}
                    aria-labelledby={`section-${section}`}
                    className="rounded-xl border border-[#1ee838] bg-white/95 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]"
                  >
                    <div className="flex items-baseline justify-between gap-4 border-b border-[#1ee838]/75 px-5 py-4 dark:border-[#39ff14]/70">
                      <div>
                        <h2
                          id={`section-${section}`}
                          className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-100"
                        >
                          {t.sections[section].label}
                        </h2>
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                          {t.sections[section].description}
                        </p>
                      </div>
                      <span className="font-mono text-xs text-zinc-500 tabular-nums shrink-0 dark:text-zinc-400">
                        {sectionItems.length}
                      </span>
                    </div>

                    {sectionItems.length === 0 ? (
                      <div className="px-5 py-6 text-sm text-zinc-500 dark:text-zinc-400">
                        {t.noEntriesInSection(t.sections[section].label)}
                      </div>
                    ) : (
                      <ul className="divide-y divide-[#1ee838]/55 dark:divide-[#39ff14]/50">
                        {sectionItems.map((item) => {
                          const isEditing = editingId === item.id;
                          return (
                            <li
                              key={item.id}
                              className="group px-5 py-4 transition-colors hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30"
                            >
                              {isEditing ? (
                                <div className="space-y-2.5">
                                    <textarea
                                      value={editDraft}
                                      onChange={(e) => setEditDraft(e.target.value)}
                                      rows={2}
                                      aria-label={t.editEntry}
                                      className="w-full rounded-lg border border-[#1ee838] bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none dark:border-[#39ff14] dark:bg-zinc-950 dark:text-zinc-100"
                                    />
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <select
                                        value={item.section}
                                        aria-label="Memory section"
                                        onChange={(e) =>
                                          onUpdateMemory(item.id, {
                                            section: e.target
                                              .value as MemorySection,
                                          })
                                        }
                                        className="rounded-md border border-[#1ee838]/80 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-700 dark:border-[#39ff14]/75 dark:bg-zinc-800 dark:text-zinc-200"
                                      >
                                      <option value="facts">
                                        {t.sections.facts.label}
                                      </option>
                                      <option value="preferences">
                                        {t.sections.preferences.label}
                                      </option>
                                      <option value="commitments">
                                        {t.sections.commitments.label}
                                      </option>
                                    </select>
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => setEditingId(null)}
                                        className={`rounded-md px-2.5 py-1 text-xs font-medium ${BTN_DARK_NEON_SUBTLE}`}
                                      >
                                        {t.cancel}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (editDraft.trim()) {
                                            onUpdateMemory(item.id, {
                                              text: editDraft.trim(),
                                              verifiedAt: new Date()
                                                .toISOString()
                                                .slice(0, 10),
                                              outdated: false,
                                            });
                                          }
                                          setEditingId(null);
                                        }}
                                        className={`rounded-md px-3 py-1 text-xs font-medium ${BTN_DARK_NEON}`}
                                      >
                                        {t.save}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex items-start justify-between gap-4">
                                  <div className="min-w-0 flex-1">
                                    <p
                                      className={`text-[15px] leading-relaxed ${
                                        item.completed
                                          ? 'text-zinc-400 line-through dark:text-zinc-500'
                                          : 'text-zinc-800 dark:text-zinc-200'
                                      }`}
                                    >
                                      {item.text}
                                    </p>

                                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                                      <span>
                                        {t.added(
                                          formatShortDate(item.addedAt, lang),
                                        )}
                                      </span>
                                      {item.source && (
                                        <>
                                          <span aria-hidden="true">·</span>
                                          <span>{item.source}</span>
                                        </>
                                      )}
                                      {item.verifiedAt && !item.outdated && (
                                        <>
                                          <span aria-hidden="true">·</span>
                                          <span className="text-emerald-700 dark:text-emerald-400">
                                            {t.verified(
                                              formatShortDate(
                                                item.verifiedAt,
                                                lang,
                                              ),
                                            )}
                                          </span>
                                        </>
                                      )}
                                      {item.outdated && (
                                        <>
                                          <span aria-hidden="true">·</span>
                                          <span className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-400">
                                            <AlertCircle className="h-3 w-3" />
                                            {t.possiblyOutdated}
                                          </span>
                                        </>
                                      )}
                                      {item.completed && (
                                        <>
                                          <span aria-hidden="true">·</span>
                                          <span className="text-zinc-600 dark:text-zinc-400">
                                            {t.completed}
                                          </span>
                                        </>
                                      )}
                                    </div>
                                  </div>

                                  {/* Row Actions */}
                                  <div className="flex shrink-0 items-center gap-1.5">
                                    {section === 'commitments' && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onUpdateMemory(item.id, {
                                            completed: !item.completed,
                                          })
                                        }
                                        title={
                                          item.completed
                                            ? t.markActive
                                            : t.markCompleted
                                        }
                                        aria-label={
                                          item.completed
                                            ? t.markActive
                                            : t.markCompleted
                                        }
                                        className={`rounded-md p-1.5 ${
                                          item.completed
                                            ? BTN_DARK_NEON_ACTIVE
                                            : BTN_DARK_NEON_ICON
                                        }`}
                                      >
                                        <Check className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onUpdateMemory(item.id, {
                                          outdated: !item.outdated,
                                          verifiedAt: item.outdated
                                            ? new Date()
                                                .toISOString()
                                                .slice(0, 10)
                                            : item.verifiedAt,
                                        })
                                      }
                                      title={
                                        item.outdated
                                          ? t.markCurrent
                                          : t.flagOutdated
                                      }
                                      aria-label={
                                        item.outdated
                                          ? t.markCurrent
                                          : t.flagOutdated
                                      }
                                      className={`rounded-md p-1.5 ${BTN_DARK_NEON_ICON} ${
                                        item.outdated
                                          ? 'text-amber-300 dark:text-amber-300'
                                          : ''
                                      }`}
                                    >
                                      <Flag className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingId(item.id);
                                        setEditDraft(item.text);
                                      }}
                                      title={t.editEntry}
                                      aria-label={t.editEntry}
                                      className={`rounded-md p-1.5 ${BTN_DARK_NEON_ICON}`}
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const preview = `${item.text.slice(0, 44)}${
                                          item.text.length > 44 ? '...' : ''
                                        }`;
                                        onForgetMemories(
                                          [item.id],
                                          lang === 'es'
                                            ? `Se olvidó "${preview}"`
                                            : `Forgot "${preview}"`,
                                        );
                                      }}
                                      title={t.forgetThis}
                                      aria-label={t.forgetThis}
                                      className={`rounded-md p-1.5 ${BTN_DARK_NEON_ICON}`}
                                    >
                                      <Eraser className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Live MEMORY.md File Inspector */}
        <div className="lg:sticky lg:top-20 lg:col-span-5">
          <MarkdownInspector
            filename="MEMORY.md"
            content={rawMarkdown}
            onApplyRawMarkdown={onApplyRawMarkdown}
            includeAboutNote={includeAboutNote}
            onToggleIncludeAbout={onToggleIncludeAbout}
            lang={lang}
          />
        </div>
      </div>
    </div>
  );
}
