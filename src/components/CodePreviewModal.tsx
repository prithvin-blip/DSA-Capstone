import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { GCC_COMPILE_COMMAND, MAIN_C_SOURCE } from '../data/cSourceCode';

interface CodePreviewModalProps {
  open: boolean;
  onClose: () => void;
  onDownloadC: () => void;
}

export function CodePreviewModal({
  open,
  onClose,
  onDownloadC,
}: CodePreviewModalProps) {
  const [copied, setCopied] = useState(false);
  const lines = useMemo(() => MAIN_C_SOURCE.split('\n'), []);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(MAIN_C_SOURCE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* Ignore clipboard errors in restricted frames */
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="code-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] bg-white border border-[#E2E8F0] rounded-xl flex flex-col overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="code-modal-title" className="text-base font-semibold text-[#0F172A]">
              Standard C11 Source Code (<code className="font-mono text-sm">main.c</code>)
            </h2>
            <p className="text-xs font-mono text-[#475569] mt-0.5">
              {GCC_COMPILE_COMMAND} · {lines.length} lines
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#059669]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copied ? 'Copied' : 'Copy Code'}
            </button>

            <button
              type="button"
              onClick={onDownloadC}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download main.c
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close code preview"
              className="p-1.5 text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Source Code Body */}
        <div className="flex-1 overflow-auto bg-[#0F172A] py-4">
          <pre className="font-mono text-[12px] leading-6 text-slate-100">
            {lines.map((line, index) => (
              <div key={index} className="flex px-4 hover:bg-slate-800/40">
                <span className="w-10 shrink-0 select-none text-right pr-4 text-slate-500 tabular-nums">
                  {index + 1}
                </span>
                <span className="whitespace-pre">{line}</span>
              </div>
            ))}
          </pre>
        </div>
      </div>
    </div>
  );
}
