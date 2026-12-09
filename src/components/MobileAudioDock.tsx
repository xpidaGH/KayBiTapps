import React from 'react';
import { Pause, Play, Square, Volume2 } from 'lucide-react';
import { TtsStatus } from '../hooks/useSpeechSynthesis';
import { UiScaffoldTranslation } from '../types/tutorial';

interface MobileAudioDockProps {
  status: TtsStatus;
  title: string;
  progress: { current: number; total: number };
  scaffold: UiScaffoldTranslation;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}

export const MobileAudioDock: React.FC<MobileAudioDockProps> = ({
  status,
  title,
  progress,
  scaffold,
  onPause,
  onResume,
  onStop,
}) => {
  if (status !== 'speaking' && status !== 'paused') {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--theme-border)] bg-[var(--theme-surface)]/95 px-4 py-2.5 pb-safe shadow-lg backdrop-blur-md md:hidden no-print">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Volume2 className="h-4 w-4 text-[var(--theme-accent)] shrink-0" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[var(--theme-ink)]">
              {title || scaffold.audioTutorLabel}
            </p>
            {progress.total > 0 && (
              <p className="text-[11px] text-[var(--theme-ink-muted)] tabular-nums">
                {status === 'paused' ? scaffold.pauseButton : 'Speaking'} · {progress.current}/
                {progress.total}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {status === 'speaking' ? (
            <button
              type="button"
              onClick={onPause}
              aria-label={scaffold.pauseButton}
              className="flex h-10 w-10 items-center justify-center rounded-[var(--theme-radius-btn)] bg-[var(--theme-ink)] text-[var(--theme-bg)] cursor-pointer"
            >
              <Pause className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onResume}
              aria-label={scaffold.resumeButton}
              className="flex h-10 w-10 items-center justify-center rounded-[var(--theme-radius-btn)] bg-[var(--theme-accent)] text-[var(--theme-accent-ink)] cursor-pointer"
            >
              <Play className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onStop}
            aria-label={scaffold.stopButton}
            className="flex h-10 w-10 items-center justify-center rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-ink)] cursor-pointer"
          >
            <Square className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
