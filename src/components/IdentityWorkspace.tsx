import { RotateCcw } from 'lucide-react';
import { useMemo } from 'react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { IdentityProfile, MemoryItem } from '../types/muse';
import {
  BTN_DARK_NEON,
  BTN_DARK_NEON_ACTIVE,
  BTN_DARK_NEON_SUBTLE,
} from '../utils/buttonStyles';
import { serializeIdentityMd } from '../utils/markdownEngine';
import { AboutNote } from './AboutNote';
import { MarkdownInspector } from './MarkdownInspector';

interface IdentityWorkspaceProps {
  identity: IdentityProfile;
  memories: MemoryItem[];
  includeAboutNote: boolean;
  lang: Language;
  onToggleIncludeAbout: () => void;
  onChangeIdentity: (updated: IdentityProfile) => void;
  onApplyRawMarkdown: (raw: string) => void;
}

const CHARACTER_PRESETS: Record<Language, string[]> = {
  en: [
    'An AI thinking partner',
    'A quiet editorial familiar — part archivist, part thinking partner.',
    'A lucid notebook that talks back',
    'Something stranger — a voice from the margins',
  ],
  es: [
    'Un compañero de pensamiento con IA',
    'Un familiar editorial silencioso — mitad archivista, mitad interlocutor.',
    'Un cuaderno lúcido que conversa contigo',
    'Algo más extraño — una voz desde los márgenes',
  ],
};

const VIBE_PRESETS: Record<Language, string[]> = {
  en: [
    'Sharp, calm, observant, and sparing with words.',
    'Warm, steady, and unhurried.',
    'Crisp, direct, and lightly playful.',
    'Calm, analytical, zero small talk.',
  ],
  es: [
    'Agudo, sereno, observador y conciso.',
    'Cálido, constante y sin prisas.',
    'Claro, directo y ligeramente juguetón.',
    'Tranquilo, analítico y sin rodeos.',
  ],
};

const EMOJI_PRESETS = ['§✦', '✦', '◈', '☾', '〰', '✎', '✳'];

export function IdentityWorkspace({
  identity,
  memories,
  includeAboutNote,
  lang,
  onToggleIncludeAbout,
  onChangeIdentity,
  onApplyRawMarkdown,
}: IdentityWorkspaceProps) {
  const t = TRANSLATIONS[lang].identity;
  const tAbout = TRANSLATIONS[lang].about;

  const rawMarkdown = useMemo(
    () => serializeIdentityMd(identity, includeAboutNote),
    [identity, includeAboutNote],
  );

  const activeFacts = memories.filter(
    (m) => m.section === 'facts' && !m.outdated,
  );
  const activePrefs = memories.filter(
    (m) => m.section === 'preferences' && !m.outdated,
  );
  const activeCommitments = memories.filter(
    (m) => m.section === 'commitments' && !m.completed && !m.outdated,
  );

  const displayName = identity.name.trim() || 'Muse';
  const displaySignature = identity.emoji.trim();

  return (
    <div className="space-y-6">
      <AboutNote body={tAbout.identityBody} lang={lang} />

      <div className="flex flex-col gap-4 border-b border-[#1ee838] pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-[#39ff14]">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-zinc-900 text-balance sm:text-4xl dark:text-zinc-100">
            IDENTITY.md
          </h1>
          <p className="mt-1.5 text-sm italic text-zinc-600 dark:text-zinc-400">
            {t.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onChangeIdentity({
              name: '',
              character: '',
              vibe: '',
              emoji: '',
            })
          }
          className={`inline-flex items-center gap-1.5 self-start rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON}`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t.resetFields}
        </button>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left: Structured Identity Form & Conversation Start Preview */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-[#1ee838] bg-white/95 p-6 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]">
            <div className="space-y-6">
              {/* Name */}
              <div>
                <label
                  htmlFor="identity-name"
                  className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100"
                >
                  {t.nameLabel}
                </label>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {t.nameHint}
                </p>
                <input
                  id="identity-name"
                  type="text"
                  value={identity.name}
                  onChange={(e) =>
                    onChangeIdentity({ ...identity, name: e.target.value })
                  }
                  placeholder="Muse"
                  className="mt-2 w-full rounded-lg border border-[#1ee838]/80 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#14b82b] focus:bg-white focus:outline-none dark:border-[#39ff14]/75 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-[#39ff14]"
                />
              </div>

              {/* Character */}
              <div className="border-t border-[#1ee838]/65 pt-5 dark:border-[#39ff14]/60">
                <label
                  htmlFor="identity-character"
                  className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100"
                >
                  {t.characterLabel}
                </label>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {t.characterHint}
                </p>
                <textarea
                  id="identity-character"
                  rows={2}
                  value={identity.character}
                  onChange={(e) =>
                    onChangeIdentity({ ...identity, character: e.target.value })
                  }
                  placeholder={t.characterPlaceholder}
                  className="mt-2 w-full rounded-lg border border-[#1ee838]/80 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#14b82b] focus:bg-white focus:outline-none dark:border-[#39ff14]/75 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-[#39ff14]"
                />
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {CHARACTER_PRESETS[lang].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        onChangeIdentity({ ...identity, character: preset })
                      }
                      className={`rounded-md px-2.5 py-1 text-xs ${
                        identity.character === preset
                          ? BTN_DARK_NEON_ACTIVE
                          : BTN_DARK_NEON_SUBTLE
                      }`}
                    >
                      {preset.length > 42 ? `${preset.slice(0, 40)}...` : preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Vibe */}
              <div className="border-t border-[#1ee838]/65 pt-5 dark:border-[#39ff14]/60">
                <label
                  htmlFor="identity-vibe"
                  className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100"
                >
                  {t.vibeLabel}
                </label>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {t.vibeHint}
                </p>
                <textarea
                  id="identity-vibe"
                  rows={2}
                  value={identity.vibe}
                  onChange={(e) =>
                    onChangeIdentity({ ...identity, vibe: e.target.value })
                  }
                  placeholder={t.vibePlaceholder}
                  className="mt-2 w-full rounded-lg border border-[#1ee838]/80 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#14b82b] focus:bg-white focus:outline-none dark:border-[#39ff14]/75 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-[#39ff14]"
                />
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {VIBE_PRESETS[lang].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        onChangeIdentity({ ...identity, vibe: preset })
                      }
                      className={`rounded-md px-2.5 py-1 text-xs ${
                        identity.vibe === preset
                          ? BTN_DARK_NEON_ACTIVE
                          : BTN_DARK_NEON_SUBTLE
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Emoji */}
              <div className="border-t border-[#1ee838]/65 pt-5 dark:border-[#39ff14]/60">
                <label
                  htmlFor="identity-emoji"
                  className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100"
                >
                  {t.emojiLabel}
                </label>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {t.emojiHint}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <input
                    id="identity-emoji"
                    type="text"
                    value={identity.emoji}
                    onChange={(e) =>
                      onChangeIdentity({ ...identity, emoji: e.target.value })
                    }
                    placeholder={t.emojiPlaceholder}
                    className="w-28 rounded-lg border border-[#1ee838]/80 bg-zinc-50 px-3 py-2 text-center text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#14b82b] focus:bg-white focus:outline-none dark:border-[#39ff14]/75 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  <div className="flex items-center gap-1">
                    {EMOJI_PRESETS.map((mark) => (
                      <button
                        key={mark}
                        type="button"
                        onClick={() =>
                          onChangeIdentity({ ...identity, emoji: mark })
                        }
                        className={`flex h-9 w-9 items-center justify-center rounded-md text-sm ${
                          identity.emoji === mark
                            ? BTN_DARK_NEON_ACTIVE
                            : BTN_DARK_NEON_SUBTLE
                        }`}
                      >
                        {mark}
                      </button>
                    ))}
                    {identity.emoji && (
                      <button
                        type="button"
                        onClick={() =>
                          onChangeIdentity({ ...identity, emoji: '' })
                        }
                        className={`ml-1 rounded-md px-2.5 py-1.5 text-xs ${BTN_DARK_NEON_SUBTLE}`}
                      >
                        {t.clear}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Conversation Boot Context Preview */}
          <div className="rounded-xl border border-[#1ee838] bg-white/95 p-6 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]">
            <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {t.bootTitle}
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {t.bootSubtitle(displayName)}
            </p>

            <div className="mt-4 space-y-3 border-t border-[#1ee838]/65 pt-4 text-sm leading-relaxed text-zinc-700 dark:border-[#39ff14]/60 dark:text-zinc-300">
              <p>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {displaySignature ? `${displaySignature} ` : ''}
                  {displayName}
                </span>{' '}
                {identity.character.trim()
                  ? `— ${identity.character.trim()}`
                  : t.noCharacterYet}
              </p>
              {identity.vibe.trim() && (
                <p className="text-zinc-600 dark:text-zinc-400">
                  {t.tonePrefix} {identity.vibe.trim()}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                <span>{t.readingMemory}</span>
                <span>{t.currentFacts(activeFacts.length)}</span>
                <span aria-hidden="true">·</span>
                <span>{t.preferencesCount(activePrefs.length)}</span>
                <span aria-hidden="true">·</span>
                <span>{t.activeCommitments(activeCommitments.length)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live IDENTITY.md Source */}
        <div className="lg:sticky lg:top-20 lg:col-span-5">
          <MarkdownInspector
            filename="IDENTITY.md"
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
