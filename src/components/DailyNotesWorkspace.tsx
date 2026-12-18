import { ArrowUpRight, Check, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { DailyNote, MemorySection } from '../types/muse';
import {
  BTN_DARK_NEON,
  BTN_DARK_NEON_ACTIVE,
  BTN_DARK_NEON_ICON,
  BTN_DARK_NEON_SUBTLE,
} from '../utils/buttonStyles';

interface DailyNotesWorkspaceProps {
  dailyNotes: DailyNote[];
  lang: Language;
  onAddDailyEntry: (date: string, text: string) => void;
  onDeleteDailyEntry: (dayId: string, entryId: string) => void;
  onPromoteEntry: (
    dayId: string,
    entryId: string,
    section: MemorySection,
    distilledText: string,
    dayDate: string,
  ) => void;
}

function formatDayHeading(iso: string, lang: Language): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return date.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function DailyNotesWorkspace({
  dailyNotes,
  lang,
  onAddDailyEntry,
  onDeleteDailyEntry,
  onPromoteEntry,
}: DailyNotesWorkspaceProps) {
  const [selectedDayId, setSelectedDayId] = useState<string>(
    dailyNotes[0]?.id ?? '',
  );
  const [noteInput, setNoteInput] = useState('');
  const [newDateInput, setNewDateInput] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [promotingEntryId, setPromotingEntryId] = useState<string | null>(null);
  const [promoteSection, setPromoteSection] = useState<MemorySection>('facts');
  const [promoteDraft, setPromoteDraft] = useState('');

  const t = TRANSLATIONS[lang].daily;
  const tSections = TRANSLATIONS[lang].memory.sections;

  const activeDay =
    dailyNotes.find((d) => d.id === selectedDayId) ?? dailyNotes[0] ?? null;

  const handleCreateEntry = (e: FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    const targetDate = activeDay?.date ?? newDateInput;
    onAddDailyEntry(targetDate, noteInput.trim());
    setNoteInput('');
  };

  const handleOpenDay = () => {
    if (!newDateInput) return;
    const existing = dailyNotes.find((d) => d.date === newDateInput);
    if (existing) {
      setSelectedDayId(existing.id);
    } else {
      onAddDailyEntry(newDateInput, '');
      setSelectedDayId(`day-${newDateInput}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1ee838] pb-6 dark:border-[#39ff14]">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-zinc-900 text-balance sm:text-4xl dark:text-zinc-100">
          {t.title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {t.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left: Day Index */}
        <aside className="rounded-xl border border-[#1ee838] bg-white/95 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)] lg:col-span-4">
          <div className="border-b border-[#1ee838]/75 p-4 dark:border-[#39ff14]/70">
            <label
              htmlFor="daily-date-picker"
              className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
            >
              {t.jumpToDay}
            </label>
            <div className="mt-2 flex items-center gap-2">
              <input
                id="daily-date-picker"
                type="date"
                value={newDateInput}
                onChange={(e) => setNewDateInput(e.target.value)}
                className="min-w-0 flex-1 rounded-lg border border-[#1ee838]/80 bg-zinc-50 px-3 py-1.5 font-mono text-xs text-zinc-900 dark:border-[#39ff14]/75 dark:bg-zinc-950 dark:text-zinc-100"
              />
              <button
                type="button"
                onClick={handleOpenDay}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON}`}
              >
                {t.open}
              </button>
            </div>
          </div>

          <ul className="divide-y divide-[#1ee838]/55 overflow-hidden rounded-b-xl dark:divide-[#39ff14]/50">
            {dailyNotes.map((day) => {
              const isSelected = activeDay?.id === day.id;
              const promotedCount = day.entries.filter((e) => e.promotedTo).length;
              return (
                <li key={day.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedDayId(day.id)}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                      isSelected
                        ? 'border-l-4 border-[#39ff14] bg-[#09571e] text-white'
                        : 'bg-[#05290e] text-[#c7ffd2] hover:bg-[#084217] hover:text-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">
                        {formatDayHeading(day.date, lang)}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-[#8ee89d] tabular-nums">
                        <span>{t.noteCount(day.entries.length)}</span>
                        {promotedCount > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{t.promotedCount(promotedCount)}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Right: Active Day Notes + Promote Flow */}
        <div className="space-y-5 lg:col-span-8">
          {activeDay && (
            <>
              <form
                onSubmit={handleCreateEntry}
                className="rounded-xl border border-[#1ee838] bg-white/95 p-4 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                    {formatDayHeading(activeDay.date, lang)}
                  </span>
                  <span className="font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                    {activeDay.date}
                  </span>
                </div>
                <textarea
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  rows={2}
                  placeholder={t.placeholder}
                  className="mt-3 w-full rounded-lg border border-[#1ee838]/80 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#14b82b] focus:bg-white focus:outline-none dark:border-[#39ff14]/75 dark:bg-zinc-950 dark:text-zinc-100"
                />
                <div className="mt-3 flex justify-end">
                  <button
                    type="submit"
                    disabled={!noteInput.trim()}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 disabled:opacity-40 ${BTN_DARK_NEON}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t.addDailyNote}
                  </button>
                </div>
              </form>

              <div className="rounded-xl border border-[#1ee838] bg-white/95 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]">
                {activeDay.entries.length === 0 ? (
                  <div className="px-6 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
                    {t.noNotesForDay(formatDayHeading(activeDay.date, lang))}
                  </div>
                ) : (
                  <ul className="divide-y divide-[#1ee838]/55 dark:divide-[#39ff14]/50">
                    {activeDay.entries.map((entry) => {
                      const isPromoting = promotingEntryId === entry.id;
                      return (
                        <li key={entry.id} className="px-5 py-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <p className="text-[15px] leading-relaxed text-zinc-800 dark:text-zinc-200">
                                {entry.text}
                              </p>
                              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                                <span className="font-mono">{entry.timestamp}</span>
                                {entry.promotedTo && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                                      <Check className="h-3 w-3" />
                                      {t.promotedTo(
                                        tSections[entry.promotedTo].label,
                                      )}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                              {!entry.promotedTo && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPromotingEntryId(
                                      isPromoting ? null : entry.id,
                                    );
                                    setPromoteDraft(entry.text);
                                    setPromoteSection('facts');
                                  }}
                                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON}`}
                                >
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                  {t.promote}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  onDeleteDailyEntry(activeDay.id, entry.id)
                                }
                                aria-label={t.deleteNote}
                                className={`rounded-md p-1.5 ${BTN_DARK_NEON_ICON}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {isPromoting && (
                            <div className="mt-4 rounded-lg border border-[#1ee838] bg-zinc-50 p-3.5 dark:border-[#39ff14] dark:bg-zinc-950">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                                  {t.distillTitle}
                                </span>
                                <div className="flex items-center gap-1 rounded-md border border-[#1ee838]/70 bg-zinc-200/70 p-0.5 dark:border-[#39ff14]/65 dark:bg-zinc-800">
                                  {(
                                    [
                                      'facts',
                                      'preferences',
                                      'commitments',
                                    ] as MemorySection[]
                                  ).map((sec) => (
                                    <button
                                      key={sec}
                                      type="button"
                                      onClick={() => setPromoteSection(sec)}
                                      className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                                        promoteSection === sec
                                          ? BTN_DARK_NEON_ACTIVE
                                          : BTN_DARK_NEON_SUBTLE
                                      }`}
                                    >
                                      {tSections[sec].label}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <textarea
                                value={promoteDraft}
                                onChange={(e) => setPromoteDraft(e.target.value)}
                                rows={2}
                                aria-label={t.distillTitle}
                                className="mt-2.5 w-full rounded-md border border-[#1ee838]/80 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-[#14b82b] focus:outline-none dark:border-[#39ff14]/75 dark:bg-zinc-900 dark:text-zinc-100"
                              />
                              <div className="mt-2.5 flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setPromotingEntryId(null)}
                                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${BTN_DARK_NEON_SUBTLE}`}
                                >
                                  {t.cancel}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!promoteDraft.trim()) return;
                                    onPromoteEntry(
                                      activeDay.id,
                                      entry.id,
                                      promoteSection,
                                      promoteDraft.trim(),
                                      activeDay.date,
                                    );
                                    setPromotingEntryId(null);
                                  }}
                                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON}`}
                                >
                                  {t.promoteTo(tSections[promoteSection].label)}
                                </button>
                              </div>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
