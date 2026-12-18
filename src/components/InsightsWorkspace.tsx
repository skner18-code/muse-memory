import { ArrowRight } from 'lucide-react';
import { useMemo } from 'react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import {
  DailyNote,
  MemoryItem,
  MemorySection,
  TidyLogEntry,
  WorkspaceTab,
} from '../types/muse';
import { BTN_DARK_NEON, BTN_DARK_NEON_SUBTLE } from '../utils/buttonStyles';
import { generateTidyProposals } from '../utils/markdownEngine';

interface InsightsWorkspaceProps {
  memories: MemoryItem[];
  dailyNotes: DailyNote[];
  tidyLogs: TidyLogEntry[];
  lastTidyAt: string | null;
  lang: Language;
  onNavigateMemory: (filter: 'all' | MemorySection | 'review') => void;
  onNavigateTab: (tab: WorkspaceTab) => void;
}

interface ActivityEvent {
  id: string;
  date: string;
  kind: string;
  description: string;
  detail: string;
}

const SECTION_BAR_CLASS: Record<MemorySection, string> = {
  facts: 'bg-[#12a826] dark:bg-[#16c930]',
  preferences: 'bg-[#1ee838] dark:bg-[#39ff14]',
  commitments: 'bg-[#7af88b] dark:bg-[#86efac]',
};

function daysBetween(isoDate: string, referenceDate: Date): number {
  const parsed = new Date(`${isoDate.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return 999;
  const diffMs = referenceDate.getTime() - parsed.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

function formatDateLabel(iso: string, lang: Language): string {
  const parsed = new Date(`${iso.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function InsightsWorkspace({
  memories,
  dailyNotes,
  tidyLogs,
  lastTidyAt,
  lang,
  onNavigateMemory,
  onNavigateTab,
}: InsightsWorkspaceProps) {
  const t = TRANSLATIONS[lang].insights;
  const tSections = TRANSLATIONS[lang].memory.sections;

  const metrics = useMemo(() => {
    const totalMemories = memories.length;
    const totalWords = memories.reduce(
      (sum, m) => sum + m.text.trim().split(/\s+/).filter(Boolean).length,
      0,
    );
    const avgWords =
      totalMemories > 0
        ? Math.round((totalWords / totalMemories) * 10) / 10
        : 0;

    const verifiedCount = memories.filter(
      (m) => Boolean(m.verifiedAt) && !m.outdated,
    ).length;
    const outdatedCount = memories.filter((m) => Boolean(m.outdated)).length;
    const completedCount = memories.filter(
      (m) => m.section === 'commitments' && Boolean(m.completed),
    ).length;

    const allDailyEntries = dailyNotes.flatMap((d) =>
      d.entries.map((e) => ({ ...e, date: d.date })),
    );
    const promotedEntriesCount = allDailyEntries.filter((e) =>
      Boolean(e.promotedTo),
    ).length;

    const tidyProposals = generateTidyProposals(memories);
    const totalTidyChanges = tidyLogs.reduce(
      (sum, log) => sum + log.changesCount,
      0,
    );

    const now = new Date();
    const recentMemories7d = memories.filter(
      (m) => daysBetween(m.addedAt, now) <= 7,
    ).length;
    const recentMemories30d = memories.filter(
      (m) => daysBetween(m.addedAt, now) <= 30,
    ).length;
    const recentVerified7d = memories.filter(
      (m) => m.verifiedAt && daysBetween(m.verifiedAt, now) <= 7,
    ).length;
    const recentDaily7d = allDailyEntries.filter(
      (e) => daysBetween(e.date, now) <= 7,
    ).length;
    const recentDaily30d = allDailyEntries.filter(
      (e) => daysBetween(e.date, now) <= 30,
    ).length;
    const recentTidy7d = tidyLogs.filter(
      (l) => daysBetween(l.ranAt, now) <= 7,
    ).length;

    const sectionStats = (
      ['facts', 'preferences', 'commitments'] as MemorySection[]
    ).map((key) => {
      const items = memories.filter((m) => m.section === key);
      const count = items.length;
      const pct =
        totalMemories > 0 ? Math.round((count / totalMemories) * 100) : 0;
      const flagged = items.filter((m) => m.outdated).length;
      const verified = items.filter((m) => m.verifiedAt && !m.outdated).length;
      const completed = items.filter((m) => m.completed).length;
      return {
        key,
        label: tSections[key].label,
        barClass: SECTION_BAR_CLASS[key],
        count,
        pct,
        flagged,
        verified,
        completed,
      };
    });

    const events: ActivityEvent[] = [];

    for (const m of memories) {
      events.push({
        id: `ev-add-${m.id}`,
        date: m.addedAt,
        kind: t.eventKinds.added,
        description: m.text,
        detail: `${tSections[m.section].label}${
          m.source ? ` · ${m.source}` : ''
        }`,
      });
      if (m.verifiedAt && m.verifiedAt !== m.addedAt) {
        events.push({
          id: `ev-ver-${m.id}`,
          date: m.verifiedAt,
          kind: t.eventKinds.verified,
          description: m.text,
          detail: tSections[m.section].label,
        });
      }
    }

    for (const entry of allDailyEntries) {
      events.push({
        id: `ev-dn-${entry.id}`,
        date: entry.date,
        kind: entry.promotedTo ? t.eventKinds.promoted : t.eventKinds.daily,
        description: entry.text,
        detail: entry.promotedTo
          ? `${tSections[entry.promotedTo].label} · ${entry.timestamp}`
          : entry.timestamp,
      });
    }

    for (const log of tidyLogs) {
      events.push({
        id: `ev-tidy-${log.id}`,
        date: log.ranAt.slice(0, 10),
        kind: t.eventKinds.tidy,
        description: log.summary,
        detail: t.changesInline(log.changesCount),
      });
    }

    events.sort((a, b) => b.date.localeCompare(a.date));

    return {
      totalMemories,
      totalWords,
      avgWords,
      verifiedCount,
      outdatedCount,
      completedCount,
      totalDailyEntries: allDailyEntries.length,
      promotedEntriesCount,
      tidyProposalsCount: tidyProposals.length,
      totalTidyChanges,
      recentMemories7d,
      recentMemories30d,
      recentVerified7d,
      recentDaily7d,
      recentDaily30d,
      recentTidy7d,
      sectionStats,
      recentEvents: events.slice(0, 10),
    };
  }, [memories, dailyNotes, tidyLogs, t, tSections]);

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col gap-4 border-b border-[#1ee838] pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-[#39ff14]">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-zinc-900 text-balance sm:text-4xl dark:text-zinc-100">
            {t.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {t.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateMemory('all')}
          className={`inline-flex items-center gap-1.5 self-start rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON}`}
        >
          {t.openMemory}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Top 4-Column KPI Strip */}
      <section aria-label={t.totalMemories}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#1ee838] bg-white/95 p-5 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t.totalMemories}
            </div>
            <div className="mt-2 font-mono text-3xl font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {metrics.totalMemories}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
              <span>{t.verified(metrics.verifiedCount)}</span>
              <span aria-hidden="true">·</span>
              <span>{t.flagged(metrics.outdatedCount)}</span>
            </div>
          </div>

          <div className="rounded-xl border border-[#1ee838] bg-white/95 p-5 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t.concisenessBudget}
            </div>
            <div className="mt-2 font-mono text-3xl font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {metrics.totalWords}
              <span className="ml-1.5 text-sm font-normal text-zinc-500 dark:text-zinc-400">
                {t.wordsUnit}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
              <span>{t.wordsPerEntry(metrics.avgWords)}</span>
            </div>
          </div>

          <div className="rounded-xl border border-[#1ee838] bg-white/95 p-5 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t.dailyNotesLogged}
            </div>
            <div className="mt-2 font-mono text-3xl font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {metrics.totalDailyEntries}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
              <span>{t.promoted(metrics.promotedEntriesCount)}</span>
              <span aria-hidden="true">·</span>
              <span>{t.daysCount(dailyNotes.length)}</span>
            </div>
          </div>

          <div className="rounded-xl border border-[#1ee838] bg-white/95 p-5 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t.tidyPassQueue}
            </div>
            <div className="mt-2 font-mono text-3xl font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {metrics.tidyProposalsCount}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
              <span>
                {lastTidyAt
                  ? t.lastPass(formatDateLabel(lastTidyAt, lang))
                  : t.noPassesYet}
              </span>
              <span aria-hidden="true">·</span>
              <span>{t.runsCount(tidyLogs.length)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Insights Grid */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left: Section Distribution & Recent Activity Counts */}
        <div className="space-y-6 lg:col-span-7">
          {/* Distribution Across Sections */}
          <section className="rounded-xl border border-[#1ee838] bg-white/95 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#1ee838]/75 px-5 py-4 dark:border-[#39ff14]/70">
              <div>
                <h2 className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                  {t.distributionTitle}
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {t.distributionSubtitle}
                </p>
              </div>
              <span className="font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                {t.totalCount(metrics.totalMemories)}
              </span>
            </div>

            <div className="p-5">
              {/* Segmented Proportion Bar */}
              <div
                aria-label={t.distributionTitle}
                className="flex h-3.5 w-full overflow-hidden rounded-full border border-[#1ee838] bg-zinc-100 shadow-[0_0_10px_rgba(30,232,56,0.25)] dark:border-[#39ff14] dark:bg-zinc-800 dark:shadow-[0_0_12px_rgba(57,255,20,0.3)]"
              >
                {metrics.totalMemories > 0 &&
                  metrics.sectionStats.map((sec) =>
                    sec.count > 0 ? (
                      <div
                        key={sec.key}
                        style={{
                          width: `${(sec.count / metrics.totalMemories) * 100}%`,
                        }}
                        className={`${sec.barClass} transition-all duration-200`}
                        title={`${sec.label}: ${sec.count} (${sec.pct}%)`}
                      />
                    ) : null,
                  )}
              </div>

              <div className="mt-5 divide-y divide-[#1ee838]/55 dark:divide-[#39ff14]/50">
                {metrics.sectionStats.map((sec) => (
                  <div
                    key={sec.key}
                    className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className={`h-2.5 w-2.5 shrink-0 rounded-xs ${sec.barClass}`}
                        />
                        <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {sec.label}
                        </span>
                        <span className="font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                          {sec.count} ({sec.pct}%)
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 pl-5 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                        <span>{t.verified(sec.verified)}</span>
                        {sec.flagged > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-700 dark:text-amber-400">
                              {t.outdatedCount(sec.flagged)}
                            </span>
                          </>
                        )}
                        {sec.key === 'commitments' && sec.completed > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{t.completedCount(sec.completed)}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigateMemory(sec.key)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON_SUBTLE}`}
                    >
                      {t.viewSection(sec.label)}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Recent Activity Counts */}
          <section className="rounded-xl border border-[#1ee838] bg-white/95 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]">
            <div className="border-b border-[#1ee838]/75 px-5 py-4 dark:border-[#39ff14]/70">
              <h2 className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                {t.recentActivityCounts}
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                {t.recentActivitySubtitle}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#1ee838]/75 text-xs font-medium text-zinc-500 dark:border-[#39ff14]/70 dark:text-zinc-400">
                    <th className="px-5 py-3">{t.colActivityType}</th>
                    <th className="px-5 py-3 text-right">{t.col7d}</th>
                    <th className="px-5 py-3 text-right">{t.col30d}</th>
                    <th className="px-5 py-3 text-right">{t.colAllTime}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1ee838]/55 dark:divide-[#39ff14]/50">
                  <tr>
                    <td className="px-5 py-3 font-medium text-zinc-800 dark:text-zinc-200">
                      {t.rowAdded}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-900 tabular-nums dark:text-zinc-100">
                      {metrics.recentMemories7d}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-600 tabular-nums dark:text-zinc-400">
                      {metrics.recentMemories30d}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-600 tabular-nums dark:text-zinc-400">
                      {metrics.totalMemories}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-zinc-800 dark:text-zinc-200">
                      {t.rowVerified}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-900 tabular-nums dark:text-zinc-100">
                      {metrics.recentVerified7d}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-600 tabular-nums dark:text-zinc-400">
                      {metrics.verifiedCount}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-600 tabular-nums dark:text-zinc-400">
                      {metrics.verifiedCount}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-zinc-800 dark:text-zinc-200">
                      {t.rowDaily}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-900 tabular-nums dark:text-zinc-100">
                      {metrics.recentDaily7d}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-600 tabular-nums dark:text-zinc-400">
                      {metrics.recentDaily30d}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-600 tabular-nums dark:text-zinc-400">
                      {metrics.totalDailyEntries}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-zinc-800 dark:text-zinc-200">
                      {t.rowPromoted}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-900 tabular-nums dark:text-zinc-100">
                      {metrics.promotedEntriesCount}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-600 tabular-nums dark:text-zinc-400">
                      {metrics.promotedEntriesCount}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-600 tabular-nums dark:text-zinc-400">
                      {metrics.promotedEntriesCount}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-zinc-800 dark:text-zinc-200">
                      {t.rowTidy}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-900 tabular-nums dark:text-zinc-100">
                      {metrics.recentTidy7d}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-600 tabular-nums dark:text-zinc-400">
                      {tidyLogs.length}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-600 tabular-nums dark:text-zinc-400">
                      {tidyLogs.length} ({t.changesInline(metrics.totalTidyChanges)})
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right: Recent Activity Timeline & Review Action */}
        <aside className="space-y-6 lg:col-span-5">
          {(metrics.outdatedCount > 0 ||
            metrics.completedCount > 0 ||
            metrics.tidyProposalsCount > 0) && (
            <div className="rounded-xl border border-[#1ee838] bg-white/95 p-5 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]">
              <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {t.attentionNeeded}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                {metrics.tidyProposalsCount > 0
                  ? t.attentionQueue(metrics.tidyProposalsCount)
                  : t.attentionFlagged}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {metrics.tidyProposalsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('tidy')}
                    className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON}`}
                  >
                    {t.reviewTidyPass(metrics.tidyProposalsCount)}
                  </button>
                )}
                {(metrics.outdatedCount > 0 || metrics.completedCount > 0) && (
                  <button
                    type="button"
                    onClick={() => onNavigateMemory('review')}
                    className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON_SUBTLE}`}
                  >
                    {t.filterNeedsReview}
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-[#1ee838] bg-white/95 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]">
            <div className="flex items-baseline justify-between border-b border-[#1ee838]/75 px-5 py-4 dark:border-[#39ff14]/70">
              <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {t.recentActivityTitle}
              </h2>
              <span className="font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                {t.latestCount(metrics.recentEvents.length)}
              </span>
            </div>

            {metrics.recentEvents.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
                {t.noActivityYet}
              </div>
            ) : (
              <ul className="divide-y divide-[#1ee838]/55 dark:divide-[#39ff14]/50">
                {metrics.recentEvents.map((ev) => (
                  <li key={ev.id} className="px-5 py-3.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        {ev.kind}
                      </span>
                      <span className="font-mono">
                        {formatDateLabel(ev.date, lang)}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-zinc-800 dark:text-zinc-200">
                      {ev.description}
                    </p>
                    <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {ev.detail}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
