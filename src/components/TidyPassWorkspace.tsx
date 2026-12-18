import { Check, Eraser, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { MemoryItem, TidyLogEntry, TidyProposal } from '../types/muse';
import { BTN_DARK_NEON, BTN_DARK_NEON_SUBTLE } from '../utils/buttonStyles';
import { generateTidyProposals } from '../utils/markdownEngine';

interface TidyPassWorkspaceProps {
  memories: MemoryItem[];
  lastTidyAt: string | null;
  tidyLogs: TidyLogEntry[];
  lang: Language;
  onApplyProposal: (proposal: TidyProposal, customAfter?: string | null) => void;
  onApplyAllProposals: (proposals: TidyProposal[]) => void;
}

export function TidyPassWorkspace({
  memories,
  lastTidyAt,
  tidyLogs,
  lang,
  onApplyProposal,
  onApplyAllProposals,
}: TidyPassWorkspaceProps) {
  const [skippedIds, setSkippedIds] = useState<string[]>([]);
  const [customDrafts, setCustomDrafts] = useState<Record<string, string>>({});

  const t = TRANSLATIONS[lang].tidy;
  const tSections = TRANSLATIONS[lang].memory.sections;

  const proposals = useMemo(
    () =>
      generateTidyProposals(memories).filter(
        (p) => !skippedIds.includes(p.id),
      ),
    [memories, skippedIds],
  );

  const locale = lang === 'es' ? 'es-ES' : 'en-US';

  const getLocalizedReason = (proposal: TidyProposal): string => {
    if (proposal.kind === 'tighten') {
      const len = proposal.beforeTexts[0]?.length ?? 0;
      return t.proposalReasons.tighten(len);
    }
    return t.proposalReasons[proposal.kind];
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#1ee838] pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-[#39ff14]">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-zinc-900 text-balance sm:text-4xl dark:text-zinc-100">
            {t.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {t.subtitle}
          </p>
          <div className="mt-3 flex items-center gap-2 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
            <span>
              {lastTidyAt
                ? t.lastRun(
                    new Date(lastTidyAt).toLocaleString(locale, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    }),
                  )
                : t.neverRun}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t.proposedCount(proposals.length)}</span>
          </div>
        </div>

        {proposals.length > 0 && (
          <button
            type="button"
            onClick={() => onApplyAllProposals(proposals)}
            className={`inline-flex items-center gap-1.5 self-start rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON}`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {t.runNightlyPass(proposals.length)}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {proposals.length === 0 ? (
            <div className="rounded-xl border border-[#1ee838] bg-white/95 px-6 py-12 text-center shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]">
              <h2 className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                {t.emptyTitle}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
                {t.emptyBody}
              </p>
              {skippedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSkippedIds([])}
                  className={`mt-4 rounded-lg px-3.5 py-1.5 text-xs font-medium ${BTN_DARK_NEON_SUBTLE}`}
                >
                  {t.showSkipped(skippedIds.length)}
                </button>
              )}
            </div>
          ) : (
            proposals.map((proposal) => {
              const draftText =
                customDrafts[proposal.id] ?? proposal.afterText ?? '';

              return (
                <article
                  key={proposal.id}
                  className="rounded-xl border border-[#1ee838] bg-white/95 p-5 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">
                          {t.kinds[proposal.kind]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{tSections[proposal.section].label}</span>
                      </div>
                      <h2 className="mt-1 font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                        {t.proposalTitles[proposal.kind]}
                      </h2>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {getLocalizedReason(proposal)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSkippedIds((prev) => [...prev, proposal.id])
                        }
                        className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON_SUBTLE}`}
                      >
                        {t.skip}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onApplyProposal(
                            proposal,
                            proposal.afterText === null ? null : draftText,
                          )
                        }
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON}`}
                      >
                        {proposal.afterText === null ? (
                          <>
                            <Eraser className="h-3.5 w-3.5" />
                            {t.forget}
                          </>
                        ) : (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            {t.apply}
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Before / After Diff */}
                  <div className="mt-4 space-y-3 border-t border-[#1ee838]/65 pt-4 dark:border-[#39ff14]/60">
                    <div>
                      <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {t.current}
                      </div>
                      <ul className="mt-1 space-y-1.5">
                        {proposal.beforeTexts.map((text, idx) => (
                          <li
                            key={idx}
                            className="rounded-lg border border-[#1ee838]/65 bg-zinc-50 px-3 py-2 text-sm text-zinc-600 dark:border-[#39ff14]/55 dark:bg-zinc-950 dark:text-zinc-400"
                          >
                            {text}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {proposal.afterText !== null ? (
                      <div>
                        <label
                          htmlFor={`after-${proposal.id}`}
                          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          {t.proposedReplacement}
                        </label>
                        <textarea
                          id={`after-${proposal.id}`}
                          rows={2}
                          value={draftText}
                          onChange={(e) =>
                            setCustomDrafts((prev) => ({
                              ...prev,
                              [proposal.id]: e.target.value,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-[#1ee838] bg-[#1ee838]/5 px-3 py-2 text-sm text-zinc-900 focus:border-[#14b82b] focus:outline-none dark:border-[#39ff14] dark:bg-[#39ff14]/5 dark:text-zinc-100"
                        />
                      </div>
                    ) : (
                      <div className="text-xs text-rose-700 dark:text-rose-400">
                        {t.proposedRemove}
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Right: Tidy Pass History */}
        <aside className="rounded-xl border border-[#1ee838] bg-white/95 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)] lg:col-span-4">
          <div className="border-b border-[#1ee838]/75 px-4 py-3.5 dark:border-[#39ff14]/70">
            <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {t.recentPasses}
            </h2>
          </div>
          {tidyLogs.length === 0 ? (
            <div className="px-4 py-6 text-xs text-zinc-500 dark:text-zinc-400">
              {t.noPassesYet}
            </div>
          ) : (
            <ul className="divide-y divide-[#1ee838]/55 dark:divide-[#39ff14]/50">
              {tidyLogs.map((log) => (
                <li key={log.id} className="px-4 py-3.5">
                  <div className="text-sm text-zinc-800 dark:text-zinc-200">
                    {log.summary}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                    <span>
                      {new Date(log.ranAt).toLocaleDateString(locale, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.changesCount(log.changesCount)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
