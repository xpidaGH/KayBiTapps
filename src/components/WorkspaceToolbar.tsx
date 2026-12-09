import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  Download,
  FileCode2,
  FileText,
  Globe,
  Loader2,
  NotebookPen,
  Radio,
  Volume2,
} from 'lucide-react';
import { SVG_ASSETS, TTS_DEFAULTS } from '../data/appConfig';
import { LanguageOption, UiScaffoldTranslation } from '../types/tutorial';
import { TtsStatus } from '../hooks/useSpeechSynthesis';
import { VoiceMatchResult } from '../utils/ttsEngine';
import { LanguageSelect } from './LanguageSelect';
import { LanguageTabs } from './LanguageTabs';
import { SvgAsset } from './SvgAsset';
import { TtsControlButtons } from './TtsControlButtons';

interface WorkspaceToolbarProps {
  selectedLang: LanguageOption;
  onSelectLanguage: (code: string) => void;
  scaffold: UiScaffoldTranslation;
  isTranslating: boolean;
  translatedCount: number;
  totalCount: number;
  translationError: string | null;
  onRetryTranslation: () => void;
  onExportHtml: () => void;
  notesExportCount: number;
  onExportNotes: (format: 'markdown' | 'json') => void;
  onOpenThemeSettings: () => void;
  ttsStatus: TtsStatus;
  ttsActiveTitle: string;
  ttsRate: number;
  onSetTtsRate: (rate: number) => void;
  voiceMatch: VoiceMatchResult;
  backgroundAudioEnabled: boolean;
  onToggleBackgroundAudio: () => void;
  onSpeakOverview: () => void;
  onPauseTts: () => void;
  onResumeTts: () => void;
  onStopTts: () => void;
  ttsError: string | null;
}

export const WorkspaceToolbar: React.FC<WorkspaceToolbarProps> = ({
  selectedLang,
  onSelectLanguage,
  scaffold,
  isTranslating,
  translatedCount,
  totalCount,
  translationError,
  onRetryTranslation,
  onExportHtml,
  notesExportCount,
  onExportNotes,
  onOpenThemeSettings,
  ttsStatus,
  ttsActiveTitle,
  ttsRate,
  onSetTtsRate,
  voiceMatch,
  backgroundAudioEnabled,
  onToggleBackgroundAudio,
  onSpeakOverview,
  onPauseTts,
  onResumeTts,
  onStopTts,
  ttsError,
}) => {
  const isTtsActive = ttsStatus === 'speaking' || ttsStatus === 'paused';
  const [notesMenuOpen, setNotesMenuOpen] = useState(false);
  const notesMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!notesMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (notesMenuRef.current && !notesMenuRef.current.contains(e.target as Node)) {
        setNotesMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotesMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [notesMenuOpen]);

  return (
    <section
      id="workspace-controls"
      aria-label="Language and Audio Tutor Controls"
      className="mx-auto max-w-[1360px] px-4 pt-6 sm:px-6 no-print"
    >
      <div className="rounded-[var(--theme-radius-card)] border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          {/* Language Selection, Theme Settings & Export */}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <label
              htmlFor="main-language-select"
              className="flex items-center gap-2 text-sm font-semibold text-[var(--theme-ink)] whitespace-nowrap"
            >
              <Globe className="h-4 w-4 text-[var(--theme-accent)] shrink-0" />
              <span>{scaffold.languageLabel}</span>
            </label>

            <div className="relative min-w-[230px] sm:min-w-[250px]">
              <LanguageSelect
                id="main-language-select"
                value={selectedLang.code}
                onChange={onSelectLanguage}
                className="w-full min-h-[44px] rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3 py-2 text-sm font-medium text-[var(--theme-ink)] hover:border-[var(--theme-accent)] focus:border-[var(--theme-accent)] focus:bg-[var(--theme-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-accent)]/20 cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={onExportHtml}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 py-2 text-sm font-medium text-[var(--theme-ink)] hover:bg-[var(--theme-surface-muted)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-4 w-4 text-[var(--theme-ink-muted)] shrink-0" />
              <span>{scaffold.exportHtmlButton}</span>
            </button>

            <div ref={notesMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setNotesMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={notesMenuOpen}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3.5 py-2 text-sm font-medium text-[var(--theme-ink)] hover:bg-[var(--theme-surface-muted)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <NotebookPen className="h-4 w-4 text-[var(--theme-accent)] shrink-0" />
                <span>
                  {scaffold.exportNotesButton || 'Export Notes'}
                  {notesExportCount > 0 ? ` (${notesExportCount})` : ''}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--theme-ink-muted)] shrink-0" />
              </button>

              {notesMenuOpen && (
                <div
                  role="menu"
                  aria-label={scaffold.exportNotesButton || 'Export Notes'}
                  className="absolute start-0 top-full z-40 mt-1.5 min-w-[200px] overflow-hidden rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface)] py-1 shadow-lg"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onExportNotes('markdown');
                      setNotesMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-start text-sm font-medium text-[var(--theme-ink)] hover:bg-[var(--theme-surface-muted)] cursor-pointer"
                  >
                    <FileText className="h-4 w-4 text-[var(--theme-ink-muted)] shrink-0" />
                    <span>{scaffold.exportMarkdownOption || 'Markdown (.md)'}</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onExportNotes('json');
                      setNotesMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-start text-sm font-medium text-[var(--theme-ink)] hover:bg-[var(--theme-surface-muted)] cursor-pointer"
                  >
                    <FileCode2 className="h-4 w-4 text-[var(--theme-ink-muted)] shrink-0" />
                    <span>{scaffold.exportJsonOption || 'JSON (.json)'}</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenThemeSettings}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-accent-soft)] px-3.5 py-2 text-sm font-semibold text-[var(--theme-accent-soft-ink)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
            >
              <SvgAsset asset={SVG_ASSETS.themePalette} className="h-4 w-4 shrink-0" />
              <span>{scaffold.themeSettingsButton || 'Theme Settings'}</span>
            </button>

            {isTranslating && (
              <div className="flex items-center gap-2 text-xs font-medium text-[var(--theme-accent)] tabular-nums">
                <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                <span>
                  Translating into {selectedLang.englishName} ({translatedCount}/{totalCount})
                </span>
              </div>
            )}
          </div>

          {/* Native TTS Audio Tutor Bar */}
          <div
            id="audio-tutor-bar"
            className="flex flex-col gap-2.5 border-t border-[var(--theme-border)] pt-4 lg:border-t-0 lg:border-s lg:pt-0 lg:ps-6"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--theme-ink)] whitespace-nowrap me-1">
                <Volume2 className="h-4 w-4 text-[var(--theme-accent)] shrink-0" />
                <span>{scaffold.audioTutorLabel}</span>
              </span>

              <TtsControlButtons
                isActive={isTtsActive}
                status={ttsStatus}
                onSpeak={onSpeakOverview}
                onPause={onPauseTts}
                onResume={onResumeTts}
                onStop={onStopTts}
                listenLabel={scaffold.listenButton}
                pauseLabel={scaffold.pauseButton}
                resumeLabel={scaffold.resumeButton}
                stopLabel={scaffold.stopButton}
              />

              <label className="inline-flex items-center gap-1.5 text-xs text-[var(--theme-ink-muted)]">
                <span className="sr-only">Speech speed</span>
                <select
                  aria-label="Speech speed"
                  value={ttsRate}
                  onChange={(e) => onSetTtsRate(Number(e.target.value))}
                  className="min-h-[40px] rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-2.5 py-1 text-xs font-medium text-[var(--theme-ink)] tabular-nums cursor-pointer focus:border-[var(--theme-accent)] focus:outline-none"
                >
                  {TTS_DEFAULTS.rateOptions.map((r) => (
                    <option key={r} value={r}>
                      {r.toFixed(r === 1 ? 1 : 2).replace(/0$/, '')}x
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={onToggleBackgroundAudio}
                aria-pressed={backgroundAudioEnabled}
                title="Enable background audio & lock-screen Media Session permissions for browsers and mobile WebViews"
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--theme-radius-btn)] border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  backgroundAudioEnabled
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:border-emerald-700 dark:text-emerald-300'
                    : 'border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-ink-muted)] hover:bg-[var(--theme-surface-muted)] hover:text-[var(--theme-ink)]'
                }`}
              >
                <Radio className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {scaffold.backgroundAudioLabel}: {backgroundAudioEnabled ? 'On' : 'Off'}
                </span>
              </button>
            </div>

            {/* Unboxed voice match & playback metadata */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--theme-ink-muted)]">
              <span>{voiceMatch.voiceLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedLang.ttsAnnotation}</span>
              {ttsActiveTitle && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[var(--theme-ink)] truncate max-w-[260px]">
                    {ttsStatus === 'paused' ? 'Paused: ' : 'Reading: '}
                    {ttsActiveTitle}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Linked Language Code Tabs (29 Internationalization Languages + Source English) */}
        <div className="mt-4 border-t border-[var(--theme-border-subtle)] pt-4">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs font-semibold text-[var(--theme-ink-muted)] whitespace-nowrap shrink-0">
              {scaffold.navLanguages}
            </span>
            <LanguageTabs
              selectedCode={selectedLang.code}
              onSelectLanguage={onSelectLanguage}
              dir={selectedLang.dir}
            />
          </div>
        </div>

        {(translationError || ttsError) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[var(--theme-radius-card)] border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              <span>{translationError || ttsError}</span>
            </div>
            {translationError && (
              <button
                type="button"
                onClick={onRetryTranslation}
                className="rounded-[var(--theme-radius-btn)] border border-red-300 dark:border-red-700 bg-[var(--theme-surface)] px-3 py-1 text-xs font-semibold text-red-800 dark:text-red-200 hover:opacity-90 transition-opacity cursor-pointer"
              >
                Retry translation
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
