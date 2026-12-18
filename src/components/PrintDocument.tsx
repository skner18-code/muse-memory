import { Language, TRANSLATIONS } from '../i18n/translations';
import { IdentityProfile, MemoryItem, MemorySection } from '../types/muse';

export type PrintScope = 'both' | 'memory' | 'identity';

interface PrintDocumentProps {
  memories: MemoryItem[];
  identity: IdentityProfile;
  includeAboutNote: boolean;
  scope: PrintScope;
  lang: Language;
}

export function PrintDocument({
  memories,
  identity,
  includeAboutNote,
  scope,
  lang,
}: PrintDocumentProps) {
  const t = TRANSLATIONS[lang].print;
  const tAbout = TRANSLATIONS[lang].about;
  const tSections = TRANSLATIONS[lang].memory.sections;

  const printedDate = new Date().toLocaleDateString(
    lang === 'es' ? 'es-ES' : 'en-US',
    {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    },
  );

  const showMemory = scope === 'both' || scope === 'memory';
  const showIdentity = scope === 'both' || scope === 'identity';

  return (
    <div className="hidden bg-white text-zinc-900 print:block">
      <div className="border-b border-zinc-300 pb-3 text-xs text-zinc-600">
        <span className="font-semibold text-zinc-900">
          {identity.name.trim() || 'Muse'}
        </span>
        {identity.emoji.trim() ? ` ${identity.emoji.trim()}` : ''}
        <span className="mx-2">·</span>
        <span>{t.printedOn(printedDate)}</span>
      </div>

      {showIdentity && (
        <section className="mt-6 break-inside-avoid">
          {includeAboutNote && (
            <p className="mb-4 rounded border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-600">
              <strong className="text-zinc-900">{t.aboutPrefix}</strong>{' '}
              {tAbout.identityBody}
            </p>
          )}

          <h1 className="font-display text-2xl font-semibold tracking-tight text-zinc-900">
            IDENTITY.md
          </h1>
          <p className="mt-1 text-xs italic text-zinc-600">
            {t.identitySubtitle}
          </p>

          <dl className="mt-4 space-y-2.5 border-t border-zinc-200 pt-4 text-sm">
            <div className="grid grid-cols-12 gap-3">
              <dt className="col-span-3 font-semibold text-zinc-900">
                {t.nameLabel}
              </dt>
              <dd className="col-span-9 text-zinc-800">
                {identity.name.trim() || (
                  <span className="italic text-zinc-500">
                    (what you will be called)
                  </span>
                )}
              </dd>
            </div>
            <div className="grid grid-cols-12 gap-3">
              <dt className="col-span-3 font-semibold text-zinc-900">
                {t.characterLabel}
              </dt>
              <dd className="col-span-9 text-zinc-800">
                {identity.character.trim() || (
                  <span className="italic text-zinc-500">
                    (an AI? a familiar? something stranger?)
                  </span>
                )}
              </dd>
            </div>
            <div className="grid grid-cols-12 gap-3">
              <dt className="col-span-3 font-semibold text-zinc-900">
                {t.vibeLabel}
              </dt>
              <dd className="col-span-9 text-zinc-800">
                {identity.vibe.trim() || (
                  <span className="italic text-zinc-500">
                    (how you come across: sharp, warm, calm, playful?)
                  </span>
                )}
              </dd>
            </div>
            <div className="grid grid-cols-12 gap-3">
              <dt className="col-span-3 font-semibold text-zinc-900">
                {t.emojiLabel}
              </dt>
              <dd className="col-span-9 text-zinc-800">
                {identity.emoji.trim() || (
                  <span className="italic text-zinc-500">
                    (your signature, if you want one)
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </section>
      )}

      {showMemory && (
        <section
          className={
            showIdentity ? 'mt-10 border-t border-zinc-300 pt-8' : 'mt-6'
          }
        >
          {includeAboutNote && (
            <p className="mb-4 rounded border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-600">
              <strong className="text-zinc-900">{t.aboutPrefix}</strong>{' '}
              {tAbout.memoryBody}
            </p>
          )}

          <div className="flex items-baseline justify-between gap-4">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-zinc-900">
              MEMORY.md
            </h1>
            <span className="font-mono text-xs text-zinc-600 tabular-nums">
              {t.entriesCount(memories.length)}
            </span>
          </div>
          <p className="mt-1 text-xs text-zinc-600">{t.memorySubtitle}</p>

          <div className="mt-6 space-y-6">
            {(['facts', 'preferences', 'commitments'] as MemorySection[]).map(
              (key) => {
                const label = tSections[key].label;
                const items = memories.filter((m) => m.section === key);
                return (
                  <div key={key} className="break-inside-avoid">
                    <h2 className="border-b border-zinc-200 pb-1.5 font-display text-lg font-semibold text-zinc-900">
                      {label}{' '}
                      <span className="font-mono text-xs font-normal text-zinc-500 tabular-nums">
                        ({items.length})
                      </span>
                    </h2>
                    {items.length === 0 ? (
                      <p className="mt-2 text-xs italic text-zinc-500">
                        {t.noEntriesIn(label)}
                      </p>
                    ) : (
                      <ul className="mt-2.5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-zinc-800">
                        {items.map((item) => (
                          <li key={item.id} className="break-inside-avoid">
                            <span
                              className={
                                item.completed
                                  ? 'text-zinc-500 line-through'
                                  : ''
                              }
                            >
                              {item.text}
                            </span>
                            {item.outdated && (
                              <span className="ml-2 font-mono text-xs text-zinc-600">
                                {t.needsReviewTag}
                              </span>
                            )}
                            {item.completed && key === 'commitments' && (
                              <span className="ml-2 font-mono text-xs text-zinc-600">
                                {t.completedTag}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              },
            )}
          </div>
        </section>
      )}
    </div>
  );
}
