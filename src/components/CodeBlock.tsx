import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyTextToClipboard } from '../utils/tutorialHelpers';

interface CodeBlockProps {
  headerLabel: string;
  code: string;
  copyLabel?: string;
  copiedLabel?: string;
  uppercaseHeader?: boolean;
  className?: string;
  codeSizeClass?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  headerLabel,
  code,
  copyLabel = 'Copy Code',
  copiedLabel = 'Copied!',
  uppercaseHeader = false,
  className = 'my-3',
  codeSizeClass = 'text-[13.5px] leading-relaxed',
}) => {
  const [copied, setCopied] = useState(false);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(code);
    if (ok) {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      setCopied(true);
      resetTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        resetTimerRef.current = null;
      }, 1800);
    }
  };

  return (
    <div
      dir="ltr"
      className={`${className} overflow-hidden rounded-[var(--theme-radius-card)] border border-slate-800 bg-slate-950 text-left`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-slate-300">
        <span
          className={`truncate ${
            uppercaseHeader
              ? 'font-mono uppercase tracking-wider text-slate-400'
              : 'font-medium text-slate-300'
          }`}
        >
          {headerLabel || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-live="polite"
          className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-[var(--theme-radius-btn)] border px-2.5 py-1 text-xs font-medium transition-all active:scale-[0.97] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${
            copied
              ? 'border-emerald-500/70 bg-emerald-950 text-emerald-200'
              : 'border-slate-700 bg-slate-800 text-white hover:bg-slate-700'
          }`}
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
          ) : (
            <Copy className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>{copied ? copiedLabel : copyLabel}</span>
        </button>
      </div>
      <pre
        className={`overflow-x-auto p-4 text-slate-100 whitespace-pre-wrap break-words ${codeSizeClass}`}
      >
        <code className="font-mono">{code}</code>
      </pre>
    </div>
  );
};
