import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { BTN_DARK_NEON_SUBTLE } from '../utils/buttonStyles';

interface AboutNoteProps {
  title?: string;
  body: string;
  lang: Language;
}

export function AboutNote({ title, body, lang }: AboutNoteProps) {
  const [expanded, setExpanded] = useState(true);
  const t = TRANSLATIONS[lang].about;

  return (
    <div className="rounded-xl border border-[#1ee838] bg-zinc-100/85 px-4 py-3 shadow-[0_0_10px_rgba(30,232,56,0.16)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/85 dark:shadow-[0_0_12px_rgba(57,255,20,0.22)]">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">
            {title ?? t.title}
          </span>
          <span aria-hidden="true">·</span>
          <span>{t.notPartOfFile}</span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON_SUBTLE}`}
        >
          {expanded ? (
            <>
              {t.hide}
              <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              {t.read}
              <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>
      {expanded && (
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {body}
        </p>
      )}
    </div>
  );
}
