import {
  Check,
  Copy,
  Download,
  FileUp,
  Printer,
  RotateCcw,
  X,
} from 'lucide-react';
import { ChangeEvent, useEffect, useState } from 'react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { IdentityProfile, MemoryItem } from '../types/muse';
import {
  BTN_DARK_NEON,
  BTN_DARK_NEON_ACTIVE,
  BTN_DARK_NEON_ICON,
  BTN_DARK_NEON_SUBTLE,
} from '../utils/buttonStyles';
import { serializeIdentityMd, serializeMemoryMd } from '../utils/markdownEngine';
import { PrintScope } from './PrintDocument';

interface ExportImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  memories: MemoryItem[];
  identity: IdentityProfile;
  includeAboutNote: boolean;
  lang: Language;
  onToggleIncludeAbout: () => void;
  onImportMemoryMd: (raw: string) => void;
  onImportIdentityMd: (raw: string) => void;
  onPrint: (scope: PrintScope) => void;
  onResetBlank: () => void;
  onLoadSample: () => void;
}

export function ExportImportModal({
  isOpen,
  onClose,
  memories,
  identity,
  includeAboutNote,
  lang,
  onToggleIncludeAbout,
  onImportMemoryMd,
  onImportIdentityMd,
  onPrint,
  onResetBlank,
  onLoadSample,
}: ExportImportModalProps) {
  const [activeMode, setActiveMode] = useState<'export' | 'import'>('export');
  const [targetFile, setTargetFile] = useState<'memory' | 'identity'>('memory');
  const [printScope, setPrintScope] = useState<PrintScope>('both');
  const [importDraft, setImportDraft] = useState('');
  const [copiedFile, setCopiedFile] = useState<'memory' | 'identity' | null>(
    null,
  );
  const [confirmBlank, setConfirmBlank] = useState(false);

  const t = TRANSLATIONS[lang].modal;

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const memoryMd = serializeMemoryMd(memories, includeAboutNote);
  const identityMd = serializeIdentityMd(identity, includeAboutNote);

  const handleCopy = async (which: 'memory' | 'identity', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedFile(which);
      window.setTimeout(() => setCopiedFile(null), 1800);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  const handleDownload = (filename: string, text: string) => {
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImportDraft(reader.result);
        if (file.name.toLowerCase().includes('identity')) {
          setTargetFile('identity');
        } else if (file.name.toLowerCase().includes('memory')) {
          setTargetFile('memory');
        }
      }
    };
    reader.readAsText(file);
  };

  const handleApplyImport = () => {
    if (!importDraft.trim()) return;
    if (targetFile === 'memory') {
      onImportMemoryMd(importDraft);
    } else {
      onImportIdentityMd(importDraft);
    }
    setImportDraft('');
    onClose();
  };

  const targetFilename = targetFile === 'memory' ? 'MEMORY.md' : 'IDENTITY.md';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs print:hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#1ee838] bg-white shadow-[0_0_24px_rgba(30,232,56,0.22)] dark:border-[#39ff14] dark:bg-zinc-900 dark:shadow-[0_0_28px_rgba(57,255,20,0.28)]">
        <div className="flex items-center justify-between border-b border-[#1ee838]/75 px-6 py-4 dark:border-[#39ff14]/70">
          <div>
            <h2
              id="export-modal-title"
              className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-100"
            >
              {t.title}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {t.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className={`rounded-lg p-1.5 ${BTN_DARK_NEON_ICON}`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div className="flex items-center gap-1 rounded-lg border border-[#1ee838]/80 bg-zinc-100 p-1 dark:border-[#39ff14]/75 dark:bg-zinc-800">
            <button
              type="button"
              onClick={() => setActiveMode('export')}
              className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                activeMode === 'export'
                  ? BTN_DARK_NEON_ACTIVE
                  : BTN_DARK_NEON_SUBTLE
              }`}
            >
              {t.tabExport}
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('import')}
              className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                activeMode === 'import'
                  ? BTN_DARK_NEON_ACTIVE
                  : BTN_DARK_NEON_SUBTLE
              }`}
            >
              {t.tabImport}
            </button>
          </div>

          {activeMode === 'export' ? (
            <div className="space-y-4">
              <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#1ee838]/75 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-700 dark:border-[#39ff14]/70 dark:bg-zinc-950 dark:text-zinc-300">
                <input
                  type="checkbox"
                  checked={includeAboutNote}
                  onChange={onToggleIncludeAbout}
                  className="h-3.5 w-3.5 rounded border-zinc-300 text-blue-600"
                />
                <span>{t.includeAboutCheckbox}</span>
              </label>

              {[
                {
                  key: 'memory' as const,
                  filename: 'MEMORY.md',
                  subtitle: t.memorySubtitle(memories.length),
                  content: memoryMd,
                },
                {
                  key: 'identity' as const,
                  filename: 'IDENTITY.md',
                  subtitle: identity.name.trim()
                    ? t.identityConfigured(identity.name.trim())
                    : t.identityBlank,
                  content: identityMd,
                },
              ].map((file) => (
                <div
                  key={file.key}
                  className="rounded-xl border border-[#1ee838] p-4 shadow-[0_0_8px_rgba(30,232,56,0.12)] dark:border-[#39ff14]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {file.filename}
                      </div>
                      <div className="mt-0.5 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                        {file.subtitle}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(file.key, file.content)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${BTN_DARK_NEON_SUBTLE}`}
                      >
                        {copiedFile === file.key ? (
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
                        onClick={() =>
                          handleDownload(file.filename, file.content)
                        }
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${BTN_DARK_NEON}`}
                      >
                        <Download className="h-3.5 w-3.5" />
                        {t.download}
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="rounded-xl border border-[#1ee838] bg-zinc-50/70 p-4 shadow-[0_0_8px_rgba(30,232,56,0.12)] dark:border-[#39ff14] dark:bg-zinc-950/60">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {t.printTitle}
                    </div>
                    <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {t.printSubtitle}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 rounded-lg border border-[#1ee838]/70 bg-zinc-200/70 p-0.5 dark:border-[#39ff14]/65 dark:bg-zinc-800">
                      {(
                        [
                          { id: 'both', label: t.printBoth },
                          { id: 'memory', label: 'MEMORY' },
                          { id: 'identity', label: 'IDENTITY' },
                        ] as { id: PrintScope; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPrintScope(opt.id)}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                            printScope === opt.id
                              ? BTN_DARK_NEON_ACTIVE
                              : BTN_DARK_NEON_SUBTLE
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => onPrint(printScope)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${BTN_DARK_NEON}`}
                    >
                      <Printer className="h-3.5 w-3.5" />
                      {t.printButton}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 rounded-lg border border-[#1ee838]/75 bg-zinc-100 p-0.5 dark:border-[#39ff14]/70 dark:bg-zinc-800">
                  <button
                    type="button"
                    onClick={() => setTargetFile('memory')}
                    className={`rounded-md px-3 py-1 font-mono text-xs font-medium ${
                      targetFile === 'memory'
                        ? BTN_DARK_NEON_ACTIVE
                        : BTN_DARK_NEON_SUBTLE
                    }`}
                  >
                    MEMORY.md
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetFile('identity')}
                    className={`rounded-md px-3 py-1 font-mono text-xs font-medium ${
                      targetFile === 'identity'
                        ? BTN_DARK_NEON_ACTIVE
                        : BTN_DARK_NEON_SUBTLE
                    }`}
                  >
                    IDENTITY.md
                  </button>
                </div>

                <label className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${BTN_DARK_NEON_SUBTLE}`}>
                  <FileUp className="h-3.5 w-3.5" />
                  {t.uploadFile}
                  <input
                    type="file"
                    accept=".md,.txt,text/markdown"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <textarea
                value={importDraft}
                onChange={(e) => setImportDraft(e.target.value)}
                rows={10}
                spellCheck={false}
                placeholder={t.pastePlaceholder(targetFilename)}
                className="w-full rounded-lg border border-[#1ee838] bg-zinc-50 p-3 font-mono text-xs leading-relaxed text-zinc-800 focus:border-[#14b82b] focus:outline-none dark:border-[#39ff14] dark:bg-zinc-950 dark:text-zinc-200"
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!importDraft.trim()}
                  onClick={handleApplyImport}
                  className={`rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap disabled:opacity-40 ${BTN_DARK_NEON}`}
                >
                  {t.importInto(targetFilename)}
                </button>
              </div>
            </div>
          )}

          {/* Workspace Presets */}
          <div className="border-t border-[#1ee838]/75 pt-5 dark:border-[#39ff14]/70">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  {t.presetsTitle}
                </div>
                <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {t.presetsSubtitle}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onLoadSample();
                    setConfirmBlank(false);
                    onClose();
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${BTN_DARK_NEON_SUBTLE}`}
                >
                  {t.loadSample}
                </button>
                {confirmBlank ? (
                  <button
                    type="button"
                    onClick={() => {
                      onResetBlank();
                      setConfirmBlank(false);
                      onClose();
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${BTN_DARK_NEON}`}
                  >
                    {t.confirmBlank}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmBlank(true)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${BTN_DARK_NEON_SUBTLE}`}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t.startBlank}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
