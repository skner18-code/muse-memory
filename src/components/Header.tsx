import { Languages } from 'lucide-react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { WorkspaceTab } from '../types/muse';
import {
  BTN_DARK_NEON,
  BTN_DARK_NEON_ACTIVE,
  BTN_DARK_NEON_SUBTLE,
} from '../utils/buttonStyles';

interface HeaderProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onOpenExport: () => void;
  tidyCount: number;
  lang: Language;
  onToggleLang: () => void;
}

export function Header({
  activeTab,
  onSelectTab,
  onOpenExport,
  tidyCount,
  lang,
  onToggleLang,
}: HeaderProps) {
  const t = TRANSLATIONS[lang].nav;

  const navItems: { id: WorkspaceTab; label: string }[] = [
    { id: 'insights', label: t.insights },
    { id: 'memory', label: t.memory },
    { id: 'identity', label: t.identity },
    { id: 'daily', label: t.daily },
    { id: 'tidy', label: t.tidy },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#1ee838] bg-zinc-50/90 shadow-[0_1px_12px_rgba(30,232,56,0.18)] backdrop-blur-md dark:border-[#39ff14] dark:bg-zinc-950/90 dark:shadow-[0_1px_14px_rgba(57,255,20,0.25)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:gap-6 sm:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('memory')}
          className={`rounded-lg px-3 py-1 font-display text-xl font-semibold tracking-tight whitespace-nowrap shrink-0 ${BTN_DARK_NEON}`}
        >
          Muse
        </button>

        {/* Zone 2: Concise single-line navigation buttons */}
        <nav
          aria-label="Primary sections"
          className="flex items-center gap-2 overflow-x-auto py-1 sm:gap-2.5"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 ${
                  isActive ? BTN_DARK_NEON_ACTIVE : BTN_DARK_NEON_SUBTLE
                }`}
              >
                <span>
                  {item.label}
                  {item.id === 'tidy' && tidyCount > 0 && (
                    <span className="ml-1.5 font-mono text-xs text-[#7aff8f] tabular-nums">
                      ({tidyCount})
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language toggle + Primary Export action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={t.languageAria}
            title={t.languageAria}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON}`}
          >
            <Languages className="h-3.5 w-3.5 text-[#39ff14]" />
            <span>{t.switchToLanguage}</span>
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className={`rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON}`}
          >
            {t.exportFiles}
          </button>
        </div>
      </div>
    </header>
  );
}
