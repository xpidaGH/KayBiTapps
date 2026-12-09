import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, BookOpen, Globe, Loader2, X } from 'lucide-react';
import { STORAGE_KEYS } from '../data/appConfig';
import { getLanguageByCode } from '../data/languages';
import { MarkdownRenderer } from './MarkdownRenderer';
import { ModalShell } from './ModalShell';
import { LanguageSelect } from './LanguageSelect';
import { TtsControlButtons } from './TtsControlButtons';
import { cleanTextForSpeech } from '../utils/ttsEngine';
import { readStringStorage, writeStringStorage } from '../utils/tutorialHelpers';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialLangCode: string;
}

export const UserGuideModal: React.FC<UserGuideModalProps> = ({
  isOpen,
  onClose,
  initialLangCode,
}) => {
  const [guideLangCode, setGuideLangCode] = useState<string>(initialLangCode || 'en');
  const [markdown, setMarkdown] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const cacheRef = useRef<Record<string, string>>({});
  const abortRef = useRef<AbortController | null>(null);

  const selectedLang = getLanguageByCode(guideLangCode);
  const guideTts = useSpeechSynthesis({ language: selectedLang });

  useEffect(() => {
    if (isOpen) {
      setGuideLangCode(initialLangCode || 'en');
    } else {
      guideTts.stop();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialLangCode]);

  const loadUserGuide = useCallback(async (lang: string) => {
    const cacheKey = `${STORAGE_KEYS.userGuidePrefix}${lang}`;
    if (cacheRef.current[lang]) {
      setMarkdown(cacheRef.current[lang]);
      setError(null);
      return;
    }

    const localCached = readStringStorage(cacheKey);
    if (localCached) {
      cacheRef.current[lang] = localCached;
      setMarkdown(localCached);
      setError(null);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/user-guide?lang=${encodeURIComponent(lang)}`, {
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load User Guide.');
      }
      const md = String(data.markdown || '');
      cacheRef.current[lang] = md;
      writeStringStorage(cacheKey, md);
      setMarkdown(md);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Unable to load User Guide.');
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    loadUserGuide(guideLangCode);
    return () => {
      abortRef.current?.abort();
    };
  }, [isOpen, guideLangCode, loadUserGuide]);

  const handleLanguageChange = (nextCode: string) => {
    guideTts.stop();
    setGuideLangCode(nextCode);
  };

  const handleSpeakGuide = () => {
    if (!markdown) return;
    guideTts.speak({
      id: `user-guide-${guideLangCode}`,
      title: `KayBiTapps User Guide (${selectedLang.nativeName})`,
      text: cleanTextForSpeech(markdown),
    });
  };

  const isGuideTtsActive = guideTts.status === 'speaking' || guideTts.status === 'paused';

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="user-guide-modal-title"
      maxWidthClass="max-w-4xl"
      header={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[var(--theme-accent)] shrink-0" />
            <div>
              <h2
                id="user-guide-modal-title"
                className="font-display text-lg font-bold text-[var(--theme-ink)]"
              >
                USER_GUIDE.md
              </h2>
              <p className="text-xs text-[var(--theme-ink-muted)]">
                International Student Documentation · 29 Languages
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="user-guide-lang-select" className="sr-only">
              User Guide Language
            </label>
            <div className="flex items-center gap-1.5 rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface)] px-2.5 py-1.5">
              <Globe className="h-4 w-4 text-[var(--theme-accent)] shrink-0" />
              <LanguageSelect
                id="user-guide-lang-select"
                value={guideLangCode}
                onChange={handleLanguageChange}
                className="bg-transparent text-xs sm:text-sm font-medium text-[var(--theme-ink)] focus:outline-none cursor-pointer max-w-[200px]"
              />
            </div>

            <TtsControlButtons
              isActive={isGuideTtsActive}
              status={guideTts.status}
              onSpeak={handleSpeakGuide}
              onPause={guideTts.pause}
              onResume={guideTts.resume}
              onStop={guideTts.stop}
              disabled={loading || !markdown}
              size="sm"
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close User Guide"
              className="flex h-9 w-9 items-center justify-center rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-ink-muted)] hover:bg-[var(--theme-surface-muted)] hover:text-[var(--theme-ink)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--theme-ink-muted)]">
          <span>{guideTts.voiceMatch.voiceLabel}</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--theme-ink)] hover:bg-[var(--theme-surface-muted)] cursor-pointer"
          >
            Close
          </button>
        </div>
      }
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-[var(--theme-accent)]" />
          <p className="mt-3 text-sm font-medium text-[var(--theme-ink)]">
            Translating User Guide into {selectedLang.englishName} ({selectedLang.nativeName})…
          </p>
          <p className="mt-1 text-xs text-[var(--theme-ink-muted)]">
            Code blocks and terminal commands remain untouched.
          </p>
        </div>
      ) : error ? (
        <div className="rounded-[var(--theme-radius-card)] border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-5 text-sm text-red-800 dark:text-red-200">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
            <div>
              <p className="font-semibold">Unable to translate User Guide</p>
              <p className="mt-1 opacity-90">{error}</p>
              <button
                type="button"
                onClick={() => loadUserGuide(guideLangCode)}
                className="mt-3 rounded-[var(--theme-radius-btn)] border border-red-300 dark:border-red-700 bg-[var(--theme-surface)] px-3.5 py-1.5 text-xs font-semibold text-red-800 dark:text-red-200 hover:opacity-90 cursor-pointer"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      ) : (
        <MarkdownRenderer markdown={markdown} dir={selectedLang.dir} />
      )}
    </ModalShell>
  );
};
