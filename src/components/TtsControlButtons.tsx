import React from 'react';
import { Pause, Play, Square } from 'lucide-react';
import { TtsStatus } from '../hooks/useSpeechSynthesis';

interface TtsControlButtonsProps {
  isActive: boolean;
  status: TtsStatus;
  onSpeak: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  listenLabel?: string;
  pauseLabel?: string;
  resumeLabel?: string;
  stopLabel?: string;
  disabled?: boolean;
  variant?: 'primary' | 'subtle';
  size?: 'sm' | 'md';
}

export const TtsControlButtons: React.FC<TtsControlButtonsProps> = ({
  isActive,
  status,
  onSpeak,
  onPause,
  onResume,
  onStop,
  listenLabel = 'Listen',
  pauseLabel = 'Pause',
  resumeLabel = 'Resume',
  stopLabel = 'Stop',
  disabled = false,
  variant = 'primary',
  size = 'md',
}) => {
  const isSpeaking = isActive && status === 'speaking';
  const isPaused = isActive && status === 'paused';
  const heightClass = size === 'sm' ? 'min-h-[36px] px-3 py-1.5' : 'min-h-[40px] px-3.5 py-1.5';

  const idleClasses =
    variant === 'subtle'
      ? 'border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] text-[var(--theme-ink)] hover:bg-[var(--theme-accent-soft)] hover:text-[var(--theme-accent-soft-ink)]'
      : 'bg-[var(--theme-accent)] text-[var(--theme-accent-ink)] hover:bg-[var(--theme-accent-hover)]';

  return (
    <>
      {isSpeaking ? (
        <button
          type="button"
          onClick={onPause}
          className={`inline-flex ${heightClass} items-center gap-1.5 rounded-[var(--theme-radius-btn)] bg-[var(--theme-ink)] text-xs font-semibold text-[var(--theme-bg)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer`}
        >
          <Pause className="h-3.5 w-3.5 shrink-0" />
          <span>{pauseLabel}</span>
        </button>
      ) : isPaused ? (
        <button
          type="button"
          onClick={onResume}
          className={`inline-flex ${heightClass} items-center gap-1.5 rounded-[var(--theme-radius-btn)] bg-[var(--theme-accent)] text-xs font-semibold text-[var(--theme-accent-ink)] hover:bg-[var(--theme-accent-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer`}
        >
          <Play className="h-3.5 w-3.5 shrink-0" />
          <span>{resumeLabel}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onSpeak}
          disabled={disabled || status === 'unsupported'}
          className={`inline-flex ${heightClass} items-center gap-1.5 rounded-[var(--theme-radius-btn)] text-xs font-semibold disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${idleClasses}`}
        >
          <Play className="h-3.5 w-3.5 shrink-0" />
          <span>{listenLabel}</span>
        </button>
      )}

      {(isSpeaking || isPaused) && (
        <button
          type="button"
          onClick={onStop}
          className={`inline-flex ${heightClass} items-center gap-1 rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface)] px-2.5 text-xs font-semibold text-[var(--theme-ink)] hover:bg-[var(--theme-surface-muted)] transition-colors whitespace-nowrap shrink-0 cursor-pointer`}
        >
          <Square className="h-3.5 w-3.5 shrink-0" />
          <span>{stopLabel}</span>
        </button>
      )}
    </>
  );
};
