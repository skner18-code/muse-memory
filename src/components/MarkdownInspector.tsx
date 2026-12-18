import { Check, Copy, Download, Pencil, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { BTN_DARK_NEON, BTN_DARK_NEON_SUBTLE } from '../utils/buttonStyles';

interface MarkdownInspectorProps {
  filename: string;
  content: string;
  onApplyRawMarkdown: (raw: string) => void;
  includeAboutNote: boolean;
  onToggleIncludeAbout: () => void;
  lang: Language;
}

export function MarkdownInspector({
  filename,
  content,
  onApplyRawMarkdown,
  includeAboutNote,
  onToggleIncludeAbout,
  lang,
}: MarkdownInspectorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(content);
  const [copied, setCopied] = useState(false);
  const t = TRANSLATIONS[lang].inspector;

  useEffect(() => {
    if (!isEditing) {
      setDraft(content);
    }
  }, [content, isEditing]);

  const lines = content.trimEnd().split('\n');
  const wordCount = content
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleApply = () => {
    onApplyRawMarkdown(draft);
    setIsEditing(false);
  };

  return (
    <aside className="rounded-xl border border-[#1ee838] bg-white/95 shadow-[0_0_12px_rgba(30,232,56,0.18)] backdrop-blur-xs dark:border-[#39ff14] dark:bg-zinc-900/95 dark:shadow-[0_0_14px_rgba(57,255,20,0.24)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1ee838]/75 px-4 py-3 dark:border-[#39ff14]/70">
        <div className="min-w-0">
          <div className="font-mono text-xs font-medium text-zinc-900 dark:text-zinc-100">
            {filename}
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
            <span>
              {lines.length} {t.lines}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {wordCount} {t.words}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (isEditing) {
                setDraft(content);
                setIsEditing(false);
              } else {
                setDraft(content);
                setIsEditing(true);
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON_SUBTLE}`}
          >
            {isEditing ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                {t.cancel}
              </>
            ) : (
              <>
                <Pencil className="h-3.5 w-3.5" />
                {t.editRaw}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON_SUBTLE}`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#39ff14]" />
                {t.copied}
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                {t.copy}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            aria-label={`Download ${filename}`}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON}`}
          >
            <Download className="h-3.5 w-3.5" />
            .md
          </button>
        </div>
      </div>

      {isEditing ? (
        <div className="p-4">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={18}
            spellCheck={false}
            aria-label={`Raw markdown editor for ${filename}`}
            className="w-full rounded-lg border border-[#1ee838] bg-zinc-50 p-3 font-mono text-xs leading-relaxed text-zinc-800 focus:border-[#14b82b] focus:outline-none dark:border-[#39ff14] dark:bg-zinc-950 dark:text-zinc-200 dark:focus:border-[#39ff14]"
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.rawEditHint}
            </span>
            <button
              type="button"
              onClick={handleApply}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON}`}
            >
              {t.syncToWorkspace}
            </button>
          </div>
        </div>
      ) : (
        <div className="max-h-[540px] overflow-auto px-4 py-3.5">
          <pre className="font-mono text-xs leading-6 text-zinc-700 whitespace-pre-wrap break-words dark:text-zinc-300">
            {lines.map((line, idx) => (
              <div key={idx} className="flex gap-3">
                <span className="w-6 shrink-0 select-none text-right text-zinc-400 tabular-nums dark:text-zinc-600">
                  {idx + 1}
                </span>
                <span
                  className={
                    line.startsWith('#')
                      ? 'font-semibold text-zinc-900 dark:text-zinc-100'
                      : line.startsWith('<!--')
                        ? 'text-zinc-400 dark:text-zinc-500'
                        : line.startsWith('>')
                          ? 'text-zinc-500 italic dark:text-zinc-400'
                          : ''
                  }
                >
                  {line || ' '}
                </span>
              </div>
            ))}
          </pre>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-[#1ee838]/75 px-4 py-2.5 dark:border-[#39ff14]/70">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
          <input
            type="checkbox"
            checked={includeAboutNote}
            onChange={onToggleIncludeAbout}
            className="h-3.5 w-3.5 rounded border-zinc-300 text-blue-600 focus:ring-blue-600 dark:border-zinc-700"
          />
          <span>{t.includeAboutInRaw}</span>
        </label>
      </div>
    </aside>
  );
}
