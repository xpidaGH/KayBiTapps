import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, CheckCircle2, ExternalLink } from 'lucide-react';
import {
  SVG_ASSETS,
  TUTORIAL_FONT_SCALE_CONFIG,
  TUTORIAL_FONT_SCALE_ORDER,
} from '../data/appConfig';
import {
  ParsedTutorial,
  TextDirection,
  TutorialFontScale,
  TutorialPersonalNote,
  TutorialTranslationItem,
  UiScaffoldTranslation,
} from '../types/tutorial';
import { extractFirstCapabilityPhrase } from '../utils/parseKayBiTappsHtml';
import {
  assessTutorialDifficulty,
  estimateReadingAndBuildingTime,
} from '../utils/tutorialHelpers';
import { TtsStatus } from '../hooks/useSpeechSynthesis';
import { CodeBlock } from './CodeBlock';
import { HighlightedText } from './HighlightedText';
import { SvgAsset } from './SvgAsset';
import { TtsControlButtons } from './TtsControlButtons';
import { TutorialNotesSection } from './TutorialNotesSection';

interface TutorialCardProps {
  tutorial: ParsedTutorial;
  translation?: TutorialTranslationItem;
  searchQuery?: string;
  scaffold: UiScaffoldTranslation;
  dir: TextDirection;
  fontScale: TutorialFontScale;
  onChangeFontScale: (scale: TutorialFontScale) => void;
  isCompleted: boolean;
  onTutorialCompleted: (tutorialId: string) => void;
  onToggleCompleted: (tutorialId: string, origin?: { x: number; y: number }) => void;
  isSaved: boolean;
  onToggleSave: (tutorialId: string) => void;
  personalNote?: TutorialPersonalNote;
  onSaveNoteThoughts: (tutorialId: string, thoughts: string) => void;
  onAddNoteSnippet: (tutorialId: string, label: string, code: string) => void;
  onDeleteNoteSnippet: (tutorialId: string, snippetId: string) => void;
  ttsStatus: TtsStatus;
  ttsActiveId: string | null;
  onSpeakTutorial: (
    tutorial: ParsedTutorial,
    translatedTitle: string,
    translatedCapabilities: string
  ) => void;
  onPauseTts: () => void;
  onResumeTts: () => void;
  onStopTts: () => void;
}

export const TutorialCard: React.FC<TutorialCardProps> = ({
  tutorial,
  translation,
  searchQuery = '',
  scaffold,
  dir,
  fontScale,
  onChangeFontScale,
  isCompleted,
  onTutorialCompleted,
  onToggleCompleted,
  isSaved,
  onToggleSave,
  personalNote,
  onSaveNoteThoughts,
  onAddNoteSnippet,
  onDeleteNoteSnippet,
  ttsStatus,
  ttsActiveId,
  onSpeakTutorial,
  onPauseTts,
  onResumeTts,
  onStopTts,
}) => {
  const articleRef = useRef<HTMLElement | null>(null);
  const completedCallbackRef = useRef(onTutorialCompleted);
  const isCompletedRef = useRef(isCompleted);
  const [readProgress, setReadProgress] = useState<number>(0);

  completedCallbackRef.current = onTutorialCompleted;
  isCompletedRef.current = isCompleted;

  useEffect(() => {
    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const el = articleRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      if (rect.height <= 0) return;

      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      const rawPct = ((viewportHeight - rect.top) / rect.height) * 100;
      const clamped = Math.max(0, Math.min(100, Math.round(rawPct)));

      setReadProgress((prev) => (prev === clamped ? prev : clamped));

      if (
        !isCompletedRef.current &&
        clamped >= 100 &&
        rect.bottom <= viewportHeight &&
        window.scrollY > 0
      ) {
        isCompletedRef.current = true;
        completedCallbackRef.current(tutorial.id);
      }
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [tutorial.id]);

  const title = translation?.title || tutorial.title;
  const capabilities = translation?.capabilitiesText || tutorial.capabilitiesText;
  const firstSlice = extractFirstCapabilityPhrase(capabilities);

  const timeStats = useMemo(
    () =>
      estimateReadingAndBuildingTime(
        [
          title,
          scaffold.leadText,
          scaffold.learningPathHeading,
          scaffold.step1Title,
          scaffold.step1Prefix,
          capabilities,
          scaffold.step2Title,
          scaffold.step2Body,
          scaffold.step3Title,
          scaffold.step3Prefix,
          firstSlice,
          scaffold.step3Suffix,
          scaffold.step4Title,
          scaffold.step4Body,
          scaffold.copyInstallHeading,
          scaffold.copyInstallDesc,
          scaffold.copyVerifyHeading,
          scaffold.copyVerifyDescPrefix,
          scaffold.copyVerifyDescSuffix,
          scaffold.filesAndNextHeading,
          scaffold.tip1,
          scaffold.tip2,
          scaffold.tip3,
        ],
        [tutorial.installCodeBox.code, tutorial.verifyCodeBox.code]
      ),
    [title, capabilities, firstSlice, scaffold, tutorial.installCodeBox.code, tutorial.verifyCodeBox.code]
  );

  const complexity = useMemo(() => assessTutorialDifficulty(tutorial), [tutorial]);

  const difficultyMeta =
    complexity.level === 'advanced'
      ? {
          label: scaffold.difficultyAdvanced || 'Advanced',
          asset: SVG_ASSETS.difficultyAdvanced,
          classes:
            'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
        }
      : complexity.level === 'intermediate'
      ? {
          label: scaffold.difficultyIntermediate || 'Intermediate',
          asset: SVG_ASSETS.difficultyIntermediate,
          classes:
            'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
        }
      : {
          label: scaffold.difficultyBeginner || 'Beginner',
          asset: SVG_ASSETS.difficultyBeginner,
          classes:
            'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
        };

  const isThisActive = ttsActiveId === tutorial.id;
  const fontClasses = TUTORIAL_FONT_SCALE_CONFIG[fontScale];

  const handleToggleCompletedClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onToggleCompleted(tutorial.id, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <article
      ref={articleRef}
      id={tutorial.id}
      dir={dir}
      className={`rounded-[var(--theme-radius-card)] border bg-[var(--theme-surface)] p-[var(--theme-card-pad)] transition-colors ${
        isThisActive
          ? 'border-[var(--theme-accent)] ring-1 ring-[var(--theme-accent)]/25'
          : 'border-[var(--theme-border)]'
      }`}
    >
      {/* Metadata + difficulty badge + estimated reading/building time badge + per-tutorial controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wide text-[var(--theme-accent)]">
          <span className="tabular-nums">
            {scaffold.projectLabel} {tutorial.projectNumber}
          </span>
          <span aria-hidden="true" className="text-[var(--theme-border)]">
            ·
          </span>
          <span dir="ltr" className="font-mono font-medium text-[var(--theme-ink-muted)]">
            {tutorial.folderName}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-[var(--theme-radius-btn)] border px-2 py-0.5 font-semibold tracking-normal whitespace-nowrap ${difficultyMeta.classes}`}
            title={`${scaffold.difficultyLabel || 'Difficulty'}: ${difficultyMeta.label} (${complexity.summary})`}
          >
            <SvgAsset asset={difficultyMeta.asset} className="h-3.5 w-3.5 shrink-0" />
            <span>{difficultyMeta.label}</span>
          </span>
          <span
            className="inline-flex items-center gap-1.5 rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-2 py-0.5 font-medium tracking-normal text-[var(--theme-ink)] tabular-nums"
            title={`${timeStats.wordCount} words · ${timeStats.codeLineCount} code lines (${timeStats.totalMinutes} min total)`}
          >
            <SvgAsset
              asset={SVG_ASSETS.readingClock}
              className="h-3.5 w-3.5 text-[var(--theme-accent)] shrink-0"
            />
            <span>
              {timeStats.readMinutes} {scaffold.minReadLabel || 'min read'}
            </span>
            {timeStats.buildMinutes > 0 && (
              <>
                <span aria-hidden="true" className="text-[var(--theme-ink-muted)]">
                  ·
                </span>
                <span>
                  {timeStats.buildMinutes} {scaffold.minBuildLabel || 'min build'}
                </span>
              </>
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={handleToggleCompletedClick}
            aria-pressed={isCompleted}
            aria-label={`${isCompleted ? scaffold.completedLabel || 'Completed' : scaffold.markCompleteButton || 'Mark Complete'}: ${title}`}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-[var(--theme-radius-btn)] border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] ${
              isCompleted
                ? 'border-emerald-400 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 dark:hover:bg-emerald-950'
                : 'border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-ink-muted)] hover:bg-[var(--theme-surface-muted)] hover:text-[var(--theme-ink)]'
            }`}
          >
            <CheckCircle2
              className={`h-3.5 w-3.5 shrink-0 ${
                isCompleted
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-[var(--theme-ink-muted)]'
              }`}
            />
            <span>
              {isCompleted
                ? scaffold.completedLabel || 'Completed'
                : scaffold.markCompleteButton || 'Mark Complete'}
            </span>
          </button>
          {/* Font size adjustment control */}
          <div
            role="group"
            aria-label={scaffold.fontSizeLabel || 'Text size'}
            className="inline-flex items-center rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] p-0.5 shrink-0"
          >
            {TUTORIAL_FONT_SCALE_ORDER.map((scaleKey) => {
              const isSelected = fontScale === scaleKey;
              return (
                <button
                  key={scaleKey}
                  type="button"
                  onClick={() => onChangeFontScale(scaleKey)}
                  aria-pressed={isSelected}
                  aria-label={`${scaffold.fontSizeLabel || 'Text size'}: ${TUTORIAL_FONT_SCALE_CONFIG[scaleKey].label}`}
                  className={`min-h-[30px] min-w-[30px] rounded-[var(--theme-radius-btn)] px-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--theme-accent)] ${
                    isSelected
                      ? 'bg-[var(--theme-surface)] text-[var(--theme-ink)] shadow-xs'
                      : 'text-[var(--theme-ink-muted)] hover:text-[var(--theme-ink)]'
                  }`}
                >
                  {TUTORIAL_FONT_SCALE_CONFIG[scaleKey].label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(tutorial.id)}
            aria-pressed={isSaved}
            aria-label={`${isSaved ? scaffold.savedTutorialButton || 'Saved' : scaffold.saveTutorialButton || 'Save'}: ${title}`}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-[var(--theme-radius-btn)] border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] ${
              isSaved
                ? 'border-amber-400 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-950'
                : 'border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-ink-muted)] hover:bg-[var(--theme-surface-muted)] hover:text-[var(--theme-ink)]'
            }`}
          >
            <Bookmark
              className={`h-3.5 w-3.5 shrink-0 ${
                isSaved ? 'fill-amber-500 text-amber-600 dark:text-amber-400' : 'text-[var(--theme-ink-muted)]'
              }`}
            />
            <span>
              {isSaved
                ? scaffold.savedTutorialButton || 'Saved'
                : scaffold.saveTutorialButton || 'Save'}
            </span>
          </button>
          <TtsControlButtons
            isActive={isThisActive}
            status={ttsStatus}
            onSpeak={() => onSpeakTutorial(tutorial, title, capabilities)}
            onPause={onPauseTts}
            onResume={onResumeTts}
            onStop={onStopTts}
            listenLabel={scaffold.listenButton}
            pauseLabel={scaffold.pauseButton}
            resumeLabel={scaffold.resumeButton}
            stopLabel={scaffold.stopButton}
            variant="subtle"
            size="sm"
          />
        </div>
      </div>

      {/* Scroll-based reading progress bar */}
      <div className="mt-3 flex items-center gap-3 no-print">
        <div
          role="progressbar"
          aria-label={`Reading progress for ${title}`}
          aria-valuenow={readProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--theme-surface-muted)]"
        >
          <div
            className={`h-full w-full transition-transform duration-150 ease-out ${
              dir === 'rtl' ? 'origin-right' : 'origin-left'
            } ${
              readProgress === 100 || isCompleted
                ? 'bg-emerald-600'
                : 'bg-[var(--theme-accent)]'
            }`}
            style={{ transform: `scaleX(${readProgress / 100})` }}
          />
        </div>
        <span className="text-xs font-medium text-[var(--theme-ink-muted)] tabular-nums whitespace-nowrap">
          {readProgress}%
        </span>
      </div>

      <h2 className={`mt-3 font-display font-bold leading-snug text-[var(--theme-ink)] text-balance ${fontClasses.title}`}>
        <HighlightedText text={title} query={searchQuery} />
      </h2>
      <p className={`mt-2 text-[var(--theme-ink-muted)] ${fontClasses.prose}`}>{scaffold.leadText}</p>

      {/* Learning path */}
      <h3 className={`mt-6 font-display font-semibold text-[var(--theme-ink)] ${fontClasses.subheading}`}>
        {scaffold.learningPathHeading}
      </h3>
      <ol className={`mt-2.5 list-decimal space-y-2.5 ps-5 text-[var(--theme-ink-muted)] ${fontClasses.prose}`}>
        <li>
          <strong className="font-semibold text-[var(--theme-ink)]">{scaffold.step1Title}</strong>{' '}
          {scaffold.step1Prefix}{' '}
          <span className="text-[var(--theme-ink)]">
            <HighlightedText text={capabilities} query={searchQuery} />
          </span>
        </li>
        <li>
          <strong className="font-semibold text-[var(--theme-ink)]">{scaffold.step2Title}</strong>{' '}
          {scaffold.step2Body}
        </li>
        <li>
          <strong className="font-semibold text-[var(--theme-ink)]">{scaffold.step3Title}</strong>{' '}
          {scaffold.step3Prefix}{' '}
          <em className="font-medium text-[var(--theme-ink)]">
            <HighlightedText text={firstSlice} query={searchQuery} />
          </em>
          {scaffold.step3Suffix}
        </li>
        <li>
          <strong className="font-semibold text-[var(--theme-ink)]">{scaffold.step4Title}</strong>{' '}
          {scaffold.step4Body}
        </li>
      </ol>

      {/* Install & Run Code Block (NEVER translated) */}
      <h3 className={`mt-6 font-display font-semibold text-[var(--theme-ink)] ${fontClasses.subheading}`}>
        {scaffold.copyInstallHeading}
      </h3>
      <p className={`mt-1 text-[var(--theme-ink-muted)] ${fontClasses.subtext}`}>{scaffold.copyInstallDesc}</p>
      <CodeBlock
        headerLabel={scaffold.copyInstallCodeHeader}
        code={tutorial.installCodeBox.code}
        copyLabel={scaffold.copyButton}
        copiedLabel={scaffold.copiedButton}
        codeSizeClass={fontClasses.code}
      />

      {/* Verify Code Block (NEVER translated) */}
      <h3 className={`mt-5 font-display font-semibold text-[var(--theme-ink)] ${fontClasses.subheading}`}>
        {scaffold.copyVerifyHeading}
      </h3>
      <p className={`mt-1 text-[var(--theme-ink-muted)] ${fontClasses.subtext}`}>
        {scaffold.copyVerifyDescPrefix}{' '}
        <code
          dir="ltr"
          className="inline-block rounded bg-[var(--theme-surface-muted)] px-1.5 py-0.5 font-mono text-xs text-[var(--theme-ink)] border border-[var(--theme-border)]"
        >
          package.json
        </code>
        {scaffold.copyVerifyDescSuffix}
      </p>
      <CodeBlock
        headerLabel={scaffold.copyVerifyCodeHeader}
        code={tutorial.verifyCodeBox.code}
        copyLabel={scaffold.copyButton}
        copiedLabel={scaffold.copiedButton}
        codeSizeClass={fontClasses.code}
      />

      {/* Project files & next steps */}
      <h3 className={`mt-5 font-display font-semibold text-[var(--theme-ink)] ${fontClasses.subheading}`}>
        {scaffold.filesAndNextHeading}
      </h3>
      <ul className={`mt-2 list-disc space-y-1.5 ps-5 text-[var(--theme-ink-muted)] ${fontClasses.prose}`}>
        <li>{scaffold.tip1}</li>
        <li>{scaffold.tip2}</li>
        <li>{scaffold.tip3}</li>
      </ul>

      {/* Untouched resource links */}
      {tutorial.resourceLinks.length > 0 && (
        <div
          dir="ltr"
          className="mt-5 flex flex-wrap gap-2 border-t border-[var(--theme-border-subtle)] pt-4"
        >
          {tutorial.resourceLinks.map((lnk) => (
            <a
              key={lnk.href}
              href={lnk.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--theme-accent)] hover:bg-[var(--theme-accent-soft)] transition-colors"
            >
              <span>{lnk.label}</span>
              <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
            </a>
          ))}
        </div>
      )}

      {/* Personal Note-Taking & Custom Code Snippets Section */}
      <TutorialNotesSection
        tutorialId={tutorial.id}
        note={personalNote}
        onSaveThoughts={onSaveNoteThoughts}
        onAddSnippet={onAddNoteSnippet}
        onDeleteSnippet={onDeleteNoteSnippet}
        scaffold={scaffold}
        dir={dir}
        codeSizeClass={fontClasses.code}
      />
    </article>
  );
};
