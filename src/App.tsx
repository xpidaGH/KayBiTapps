import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ListFilter, Loader2, AlertCircle } from 'lucide-react';
import {
  APP_DEFAULTS,
  STORAGE_KEYS,
  SVG_ASSETS,
  TUTORIAL_FONT_SCALE_ORDER,
  getThemeVariationById,
} from './data/appConfig';
import { DEFAULT_ENGLISH_SCAFFOLD, LANGUAGES, getLanguageByCode } from './data/languages';
import {
  ParsedKayBiTDocument,
  ParsedTutorial,
  TutorialFontScale,
  TutorialPersonalNote,
  TutorialTranslationItem,
  UiScaffoldTranslation,
  UiThemeId,
} from './types/tutorial';
import { buildTranslatedStandaloneHtml } from './utils/parseKayBiTappsHtml';
import {
  applyUiTheme,
  buildNotesExportJson,
  buildNotesExportMarkdown,
  downloadTextFile,
  readJsonStorage,
  readStringStorage,
  writeJsonStorage,
  writeStringStorage,
} from './utils/tutorialHelpers';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import { TopBar } from './components/TopBar';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import { TutorialSidebar } from './components/TutorialSidebar';
import { TutorialCard } from './components/TutorialCard';
import { UserGuideModal } from './components/UserGuideModal';
import { ThemeSettingsModal } from './components/ThemeSettingsModal';
import { ConfettiBurstTrigger, ConfettiCanvas } from './components/ConfettiCanvas';
import { MobileAudioDock } from './components/MobileAudioDock';
import { SvgAsset } from './components/SvgAsset';

function isCompleteScaffold(
  candidate: UiScaffoldTranslation | null | undefined
): candidate is UiScaffoldTranslation {
  if (!candidate) return false;
  return (Object.keys(DEFAULT_ENGLISH_SCAFFOLD) as (keyof UiScaffoldTranslation)[]).every(
    (key) => typeof candidate[key] === 'string' && candidate[key].trim().length > 0
  );
}

function getLangCodeFromUrl(): string {
  try {
    const param = new URLSearchParams(window.location.search).get('lang')?.toLowerCase();
    if (param && LANGUAGES.some((l) => l.code === param)) {
      return param;
    }
  } catch {
    // Ignore URL parsing issues
  }
  return APP_DEFAULTS.defaultLangCode;
}

export default function App() {
  const [sourceDoc, setSourceDoc] = useState<ParsedKayBiTDocument | null>(null);
  const [sourceLoading, setSourceLoading] = useState<boolean>(true);
  const [sourceError, setSourceError] = useState<string | null>(null);

  const [selectedLangCode, setSelectedLangCode] = useState<string>(getLangCodeFromUrl);
  const [scaffoldByLang, setScaffoldByLang] = useState<Record<string, UiScaffoldTranslation>>({
    en: DEFAULT_ENGLISH_SCAFFOLD,
  });
  const [tutorialsByLang, setTutorialsByLang] = useState<
    Record<string, Record<string, TutorialTranslationItem>>
  >({});

  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [translationError, setTranslationError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTutorialId, setActiveTutorialId] = useState<string | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [userGuideOpen, setUserGuideOpen] = useState<boolean>(false);
  const [themeModalOpen, setThemeModalOpen] = useState<boolean>(false);
  const [uiTheme, setUiTheme] = useState<UiThemeId>(() => {
    const saved = readStringStorage(STORAGE_KEYS.uiTheme);
    return getThemeVariationById(saved).id;
  });
  const [completedTutorialIds, setCompletedTutorialIds] = useState<string[]>(() => {
    const saved = readJsonStorage<unknown>(STORAGE_KEYS.readingHistory);
    return Array.isArray(saved)
      ? Array.from(new Set(saved.filter((item): item is string => typeof item === 'string')))
      : [];
  });
  const [savedTutorialIds, setSavedTutorialIds] = useState<string[]>(() => {
    const saved = readJsonStorage<unknown>(STORAGE_KEYS.savedTutorials);
    return Array.isArray(saved)
      ? Array.from(new Set(saved.filter((item): item is string => typeof item === 'string')))
      : [];
  });
  const [fontScale, setFontScale] = useState<TutorialFontScale>(() => {
    const saved = readStringStorage(STORAGE_KEYS.tutorialFontScale);
    return saved && (TUTORIAL_FONT_SCALE_ORDER as readonly string[]).includes(saved)
      ? (saved as TutorialFontScale)
      : APP_DEFAULTS.defaultFontScale;
  });
  const [notesByTutorialId, setNotesByTutorialId] = useState<Record<string, TutorialPersonalNote>>(
    () => {
      const saved = readJsonStorage<unknown>(STORAGE_KEYS.tutorialNotes);
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
        return saved as Record<string, TutorialPersonalNote>;
      }
      return {};
    }
  );

  const [confettiBurst, setConfettiBurst] = useState<ConfettiBurstTrigger | null>(null);

  const translationAbortRef = useRef<AbortController | null>(null);

  const selectedLang = useMemo(() => getLanguageByCode(selectedLangCode), [selectedLangCode]);
  const scaffold = scaffoldByLang[selectedLangCode] ?? DEFAULT_ENGLISH_SCAFFOLD;
  const activeTutorialsMap = tutorialsByLang[selectedLangCode] ?? {};
  const completedIdSet = useMemo(() => new Set(completedTutorialIds), [completedTutorialIds]);
  const savedIdSet = useMemo(() => new Set(savedTutorialIds), [savedTutorialIds]);
  const completedIdsRef = useRef<string[]>(completedTutorialIds);
  completedIdsRef.current = completedTutorialIds;

  const tts = useSpeechSynthesis({ language: selectedLang });

  const handleMarkTutorialCompleted = useCallback((tutorialId: string) => {
    if (completedIdsRef.current.includes(tutorialId)) return;
    const next = [...completedIdsRef.current, tutorialId];
    completedIdsRef.current = next;
    setCompletedTutorialIds(next);
    writeJsonStorage(STORAGE_KEYS.readingHistory, next);
    setConfettiBurst({ id: Date.now() });
  }, []);

  const handleToggleTutorialCompleted = useCallback(
    (tutorialId: string, origin?: { x: number; y: number }) => {
      const currentlyCompleted = completedIdsRef.current.includes(tutorialId);
      if (currentlyCompleted) {
        const next = completedIdsRef.current.filter((id) => id !== tutorialId);
        completedIdsRef.current = next;
        setCompletedTutorialIds(next);
        writeJsonStorage(STORAGE_KEYS.readingHistory, next);
      } else {
        const next = [...completedIdsRef.current, tutorialId];
        completedIdsRef.current = next;
        setCompletedTutorialIds(next);
        writeJsonStorage(STORAGE_KEYS.readingHistory, next);
        setConfettiBurst({ id: Date.now(), x: origin?.x, y: origin?.y });
      }
    },
    []
  );

  const handleClearReadingHistory = useCallback(() => {
    completedIdsRef.current = [];
    setCompletedTutorialIds([]);
    writeJsonStorage(STORAGE_KEYS.readingHistory, []);
  }, []);

  const handleToggleSaveTutorial = useCallback((tutorialId: string) => {
    setSavedTutorialIds((prev) => {
      const next = prev.includes(tutorialId)
        ? prev.filter((id) => id !== tutorialId)
        : [...prev, tutorialId];
      writeJsonStorage(STORAGE_KEYS.savedTutorials, next);
      return next;
    });
  }, []);

  const handleChangeFontScale = useCallback((nextScale: TutorialFontScale) => {
    setFontScale(nextScale);
    writeStringStorage(STORAGE_KEYS.tutorialFontScale, nextScale);
  }, []);

  const handleSaveNoteThoughts = useCallback((tutorialId: string, thoughts: string) => {
    setNotesByTutorialId((prev) => {
      const existing = prev[tutorialId] ?? { thoughts: '', snippets: [], updatedAt: Date.now() };
      const next = {
        ...prev,
        [tutorialId]: {
          ...existing,
          thoughts,
          updatedAt: Date.now(),
        },
      };
      writeJsonStorage(STORAGE_KEYS.tutorialNotes, next);
      return next;
    });
  }, []);

  const handleAddNoteSnippet = useCallback((tutorialId: string, label: string, code: string) => {
    setNotesByTutorialId((prev) => {
      const existing = prev[tutorialId] ?? { thoughts: '', snippets: [], updatedAt: Date.now() };
      const snippetLabel = label || `Snippet ${existing.snippets.length + 1}`;
      const newSnippet = {
        id: `snip-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        label: snippetLabel,
        code,
        createdAt: Date.now(),
      };
      const next = {
        ...prev,
        [tutorialId]: {
          ...existing,
          snippets: [...existing.snippets, newSnippet],
          updatedAt: Date.now(),
        },
      };
      writeJsonStorage(STORAGE_KEYS.tutorialNotes, next);
      return next;
    });
  }, []);

  const handleDeleteNoteSnippet = useCallback((tutorialId: string, snippetId: string) => {
    setNotesByTutorialId((prev) => {
      const existing = prev[tutorialId];
      if (!existing) return prev;
      const next = {
        ...prev,
        [tutorialId]: {
          ...existing,
          snippets: existing.snippets.filter((s) => s.id !== snippetId),
          updatedAt: Date.now(),
        },
      };
      writeJsonStorage(STORAGE_KEYS.tutorialNotes, next);
      return next;
    });
  }, []);

  // Load parsed KayBiTapps.html from server on mount
  useEffect(() => {
    let active = true;
    const fetchSource = async () => {
      setSourceLoading(true);
      setSourceError(null);
      try {
        const res = await fetch('/api/source');
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to load KayBiTapps.html tutorials.');
        }
        if (active) {
          setSourceDoc(data as ParsedKayBiTDocument);
          if (data.tutorials?.length > 0) {
            setActiveTutorialId(data.tutorials[0].id);
          }
        }
      } catch (err: unknown) {
        if (active) {
          setSourceError(err instanceof Error ? err.message : 'Unable to load source tutorials.');
        }
      } finally {
        if (active) setSourceLoading(false);
      }
    };
    fetchSource();
    return () => {
      active = false;
    };
  }, []);

  // Apply active UI theme CSS variables immediately and on change
  useEffect(() => {
    applyUiTheme(uiTheme);
  }, [uiTheme]);

  const handleSelectTheme = useCallback((nextTheme: UiThemeId) => {
    setUiTheme(nextTheme);
    applyUiTheme(nextTheme);
    writeStringStorage(STORAGE_KEYS.uiTheme, nextTheme);
  }, []);

  // Update <html lang> metadata
  useEffect(() => {
    document.documentElement.lang = selectedLang.code;
  }, [selectedLang.code]);

  const translateDocumentToLanguage = useCallback(
    async (langCode: string, doc: ParsedKayBiTDocument) => {
      if (langCode === 'en') {
        translationAbortRef.current?.abort();
        setIsTranslating(false);
        setTranslationError(null);
        return;
      }

      translationAbortRef.current?.abort();
      const controller = new AbortController();
      translationAbortRef.current = controller;

      setTranslationError(null);

      // 1. Hydrate from localStorage first
      const rawLocalScaffold = readJsonStorage<UiScaffoldTranslation>(
        `${STORAGE_KEYS.scaffoldPrefix}${langCode}`
      );
      let localScaffold: UiScaffoldTranslation | null = isCompleteScaffold(rawLocalScaffold)
        ? rawLocalScaffold
        : null;
      let localTutorials: Record<string, TutorialTranslationItem> =
        readJsonStorage<Record<string, TutorialTranslationItem>>(
          `${STORAGE_KEYS.tutorialsPrefix}${langCode}`
        ) ?? {};

      if (localScaffold) {
        setScaffoldByLang((prev) => ({ ...prev, [langCode]: localScaffold! }));
      }
      if (Object.keys(localTutorials).length > 0) {
        setTutorialsByLang((prev) => ({ ...prev, [langCode]: localTutorials }));
      }

      // 2. Check server cache
      try {
        const cacheRes = await fetch(`/api/translations/${encodeURIComponent(langCode)}`, {
          signal: controller.signal,
        });
        if (cacheRes.ok) {
          const cachedData = await cacheRes.json();
          if (isCompleteScaffold(cachedData.scaffold) && !localScaffold) {
            localScaffold = cachedData.scaffold;
            setScaffoldByLang((prev) => ({ ...prev, [langCode]: cachedData.scaffold }));
            writeJsonStorage(`${STORAGE_KEYS.scaffoldPrefix}${langCode}`, cachedData.scaffold);
          }
          if (cachedData.tutorials && Object.keys(cachedData.tutorials).length > 0) {
            localTutorials = { ...cachedData.tutorials, ...localTutorials };
            setTutorialsByLang((prev) => ({ ...prev, [langCode]: localTutorials }));
          }
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }

      const missingTutorials = doc.tutorials.filter((t) => !localTutorials[t.id]);
      if (localScaffold && missingTutorials.length === 0) {
        setIsTranslating(false);
        return;
      }

      setIsTranslating(true);

      try {
        // 3. Translate scaffold if missing
        if (!localScaffold) {
          const scRes = await fetch('/api/translate/scaffold', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lang: langCode }),
            signal: controller.signal,
          });
          const scJson = await scRes.json();
          if (!scRes.ok) {
            throw new Error(scJson.error || 'Failed to translate interface labels.');
          }
          const translatedScaffold = scJson.scaffold as UiScaffoldTranslation;
          setScaffoldByLang((prev) => ({ ...prev, [langCode]: translatedScaffold }));
          writeJsonStorage(`${STORAGE_KEYS.scaffoldPrefix}${langCode}`, translatedScaffold);
        }

        // 4. Translate missing tutorials in configured batches while keeping code blocks untouched
        const batchSize = APP_DEFAULTS.translationBatchSize;
        const mergedTutorials = { ...localTutorials };
        for (let i = 0; i < missingTutorials.length; i += batchSize) {
          if (controller.signal.aborted) return;
          const batch = missingTutorials.slice(i, i + batchSize).map((t) => ({
            id: t.id,
            title: t.title,
            capabilitiesText: t.capabilitiesText,
          }));

          const tutRes = await fetch('/api/translate/tutorials', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lang: langCode, items: batch }),
            signal: controller.signal,
          });
          const tutJson = await tutRes.json();
          if (!tutRes.ok) {
            throw new Error(tutJson.error || 'Failed to translate tutorial batch.');
          }

          const items = (tutJson.items || []) as TutorialTranslationItem[];
          for (const item of items) {
            mergedTutorials[item.id] = item;
          }
          const snapshot = { ...mergedTutorials };
          setTutorialsByLang((prev) => ({ ...prev, [langCode]: snapshot }));
          writeJsonStorage(`${STORAGE_KEYS.tutorialsPrefix}${langCode}`, snapshot);
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setTranslationError(
          err instanceof Error ? err.message : 'Translation failed. Please try again.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsTranslating(false);
        }
      }
    },
    []
  );

  // Trigger translation whenever sourceDoc loads or selectedLangCode changes
  useEffect(() => {
    if (!sourceDoc) return;
    translateDocumentToLanguage(selectedLangCode, sourceDoc);
  }, [sourceDoc, selectedLangCode, translateDocumentToLanguage]);

  const ttsStopRef = useRef(tts.stop);
  ttsStopRef.current = tts.stop;

  // Sync browser Back/Forward across linked ?lang= tabs
  useEffect(() => {
    const handlePopState = () => {
      const nextCode = getLangCodeFromUrl();
      ttsStopRef.current();
      setSelectedLangCode(nextCode);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectLanguage = (langCode: string) => {
    tts.stop();
    setSelectedLangCode(langCode);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', langCode);
      window.history.pushState(null, '', url.toString());
    } catch {
      // Ignore history API errors in restricted contexts
    }
  };

  const handleRetryTranslation = () => {
    if (sourceDoc) {
      translateDocumentToLanguage(selectedLangCode, sourceDoc);
    }
  };

  const filteredTutorials = useMemo(() => {
    if (!sourceDoc) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sourceDoc.tutorials;
    return sourceDoc.tutorials.filter((t) => {
      const tr = activeTutorialsMap[t.id];
      const combined = `${t.searchBlob} ${tr?.title ?? ''} ${tr?.capabilitiesText ?? ''}`.toLowerCase();
      return combined.includes(q);
    });
  }, [sourceDoc, searchQuery, activeTutorialsMap]);

  const translatedCount = useMemo(() => {
    if (!sourceDoc) return 0;
    if (selectedLangCode === 'en') return sourceDoc.tutorials.length;
    return sourceDoc.tutorials.filter((t) => Boolean(activeTutorialsMap[t.id])).length;
  }, [sourceDoc, selectedLangCode, activeTutorialsMap]);

  const handleSpeakOverview = () => {
    if (!sourceDoc) return;
    const targetTut =
      sourceDoc.tutorials.find((t) => t.id === activeTutorialId) ?? filteredTutorials[0];
    if (targetTut) {
      const tr = activeTutorialsMap[targetTut.id];
      handleSpeakTutorial(
        targetTut,
        tr?.title || targetTut.title,
        tr?.capabilitiesText || targetTut.capabilitiesText
      );
      return;
    }
    tts.speak({
      id: 'overview',
      title: sourceDoc.heroTitle,
      text: `${sourceDoc.heroTitle}. ${scaffold.heroDescription}. ${scaffold.noteTitle} ${scaffold.noteBody}`,
    });
  };

  const handleSpeakTutorial = (
    tutorial: ParsedTutorial,
    translatedTitle: string,
    translatedCapabilities: string
  ) => {
    setActiveTutorialId(tutorial.id);
    const spokenText = [
      `${scaffold.projectLabel} ${tutorial.projectNumber}.`,
      translatedTitle,
      scaffold.leadText,
      scaffold.learningPathHeading,
      `${scaffold.step1Title} ${scaffold.step1Prefix} ${translatedCapabilities}.`,
      `${scaffold.step2Title} ${scaffold.step2Body}`,
      `${scaffold.step3Title} ${scaffold.step3Prefix} ${translatedCapabilities.split('·')[0] || ''}${scaffold.step3Suffix}`,
      `${scaffold.step4Title} ${scaffold.step4Body}`,
      `${scaffold.filesAndNextHeading}: ${scaffold.tip1} ${scaffold.tip2} ${scaffold.tip3}`,
    ].join(' ');

    tts.speak({
      id: tutorial.id,
      title: translatedTitle,
      text: spokenText,
    });
  };

  const notesExportCount = useMemo(() => {
    return Object.values(notesByTutorialId).filter(
      (n) => n && (n.thoughts.trim().length > 0 || (n.snippets?.length ?? 0) > 0)
    ).length;
  }, [notesByTutorialId]);

  const handleExportHtml = () => {
    if (!sourceDoc) return;
    const html = buildTranslatedStandaloneHtml({
      langCode: selectedLang.code,
      langName: `${selectedLang.nativeName} (${selectedLang.englishName})`,
      dir: selectedLang.dir,
      doc: sourceDoc,
      scaffold,
      translations: activeTutorialsMap,
    });
    downloadTextFile(`KayBiTapps_${selectedLang.code}.html`, html, 'text/html;charset=utf-8');
  };

  const handleExportNotes = (format: 'markdown' | 'json') => {
    const tutorials = sourceDoc?.tutorials ?? [];
    if (format === 'markdown') {
      const md = buildNotesExportMarkdown(tutorials, notesByTutorialId, activeTutorialsMap);
      downloadTextFile('KayBiTapps_Notes.md', md, 'text/markdown;charset=utf-8');
      return;
    }
    const json = buildNotesExportJson(tutorials, notesByTutorialId, activeTutorialsMap);
    downloadTextFile('KayBiTapps_Notes.json', json, 'application/json;charset=utf-8');
  };

  const handleOpenUserGuide = () => {
    tts.stop();
    setUserGuideOpen(true);
  };

  return (
    <div id="top" className="min-h-screen bg-[var(--theme-bg)] text-[var(--theme-ink)] transition-colors">
      <TopBar scaffold={scaffold} onOpenUserGuide={handleOpenUserGuide} />

      {/* Hero Section */}
      <section
        className="border-b border-[var(--theme-border)] text-white"
        style={{
          backgroundImage:
            'linear-gradient(135deg, var(--theme-hero-from), var(--theme-hero-via), var(--theme-hero-to))',
        }}
      >
        <div
          dir={selectedLang.dir}
          className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 sm:py-12"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-blue-200">
            <SvgAsset asset={SVG_ASSETS.brandEmblem} className="h-4 w-4 text-blue-300 shrink-0" />
            <span className="tabular-nums">{scaffold.heroCountLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{LANGUAGES.length - 1} Internationalization Languages</span>
            <span aria-hidden="true">·</span>
            <span>{selectedLang.nativeName}</span>
          </div>

          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white text-balance">
            {sourceDoc?.heroTitle ?? APP_DEFAULTS.brandName}
          </h1>

          <p className="mt-3 max-w-3xl text-base sm:text-lg leading-relaxed text-slate-200">
            {scaffold.heroDescription}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 no-print">
            <button
              type="button"
              onClick={handleOpenUserGuide}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--theme-radius-btn)] bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-blue-50 transition-colors cursor-pointer"
            >
              <BookOpen className="h-4 w-4 text-blue-700" />
              <span>{scaffold.userGuideButton}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--theme-radius-btn)] border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/20 lg:hidden transition-colors cursor-pointer"
            >
              <ListFilter className="h-4 w-4" />
              <span>
                {scaffold.browseProjectsButton} ({filteredTutorials.length})
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Workspace Language & Audio Tutor Controls */}
      <WorkspaceToolbar
        selectedLang={selectedLang}
        onSelectLanguage={handleSelectLanguage}
        scaffold={scaffold}
        isTranslating={isTranslating}
        translatedCount={translatedCount}
        totalCount={sourceDoc?.tutorials.length ?? APP_DEFAULTS.totalTutorialsFallback}
        translationError={translationError}
        onRetryTranslation={handleRetryTranslation}
        onExportHtml={handleExportHtml}
        notesExportCount={notesExportCount}
        onExportNotes={handleExportNotes}
        onOpenThemeSettings={() => setThemeModalOpen(true)}
        ttsStatus={tts.status}
        ttsActiveTitle={tts.activeTitle}
        ttsRate={tts.rate}
        onSetTtsRate={tts.setRate}
        voiceMatch={tts.voiceMatch}
        backgroundAudioEnabled={tts.backgroundAudioEnabled}
        onToggleBackgroundAudio={tts.toggleBackgroundAudioPermission}
        onSpeakOverview={handleSpeakOverview}
        onPauseTts={tts.pause}
        onResumeTts={tts.resume}
        onStopTts={tts.stop}
        ttsError={tts.errorMsg}
      />

      {/* Main Content Layout */}
      <div
        id="tutorials-section"
        className="mx-auto flex max-w-[1360px] flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start pb-24 md:pb-12"
      >
        {sourceLoading ? (
          <div className="flex w-full items-center justify-center rounded-[var(--theme-radius-card)] border border-[var(--theme-border)] bg-[var(--theme-surface)] py-20">
            <div className="flex items-center gap-3 text-sm font-medium text-[var(--theme-ink-muted)]">
              <Loader2 className="h-5 w-5 animate-spin text-[var(--theme-accent)]" />
              <span>Loading 63 KayBiT project tutorials…</span>
            </div>
          </div>
        ) : sourceError || !sourceDoc ? (
          <div className="w-full rounded-[var(--theme-radius-card)] border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-6 text-sm text-red-800 dark:text-red-200">
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
              <span>Unable to load KayBiTapps.html</span>
            </div>
            <p className="mt-1">{sourceError}</p>
          </div>
        ) : (
          <>
            <TutorialSidebar
              allTutorials={sourceDoc.tutorials}
              tutorials={filteredTutorials}
              translations={activeTutorialsMap}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              activeTutorialId={activeTutorialId}
              onSelectTutorial={setActiveTutorialId}
              completedTutorialIds={completedIdSet}
              savedTutorialIds={savedIdSet}
              onToggleSaveTutorial={handleToggleSaveTutorial}
              onClearReadingHistory={handleClearReadingHistory}
              scaffold={scaffold}
              dir={selectedLang.dir}
              mobileOpen={mobileSidebarOpen}
              onCloseMobile={() => setMobileSidebarOpen(false)}
            />

            <main className="min-w-0 flex-1 flex flex-col gap-[var(--theme-stack-gap)]">
              {/* Workflow Note */}
              <div
                id="getting-started-note"
                dir={selectedLang.dir}
                className="rounded-[var(--theme-radius-card)] border border-[var(--theme-border)] bg-[var(--theme-surface-alt)] p-4 sm:p-5 text-sm leading-relaxed text-[var(--theme-ink)]"
              >
                <strong className="font-semibold">{scaffold.noteTitle}</strong> {scaffold.noteBody}
              </div>

              {filteredTutorials.length === 0 ? (
                <div className="rounded-[var(--theme-radius-card)] border border-[var(--theme-border)] bg-[var(--theme-surface)] p-10 text-center text-sm text-[var(--theme-ink-muted)]">
                  {scaffold.emptySearchText}
                </div>
              ) : (
                filteredTutorials.map((tutorial) => (
                  <TutorialCard
                    key={tutorial.id}
                    tutorial={tutorial}
                    translation={activeTutorialsMap[tutorial.id]}
                    searchQuery={searchQuery}
                    scaffold={scaffold}
                    dir={selectedLang.dir}
                    fontScale={fontScale}
                    onChangeFontScale={handleChangeFontScale}
                    isCompleted={completedIdSet.has(tutorial.id)}
                    onTutorialCompleted={handleMarkTutorialCompleted}
                    onToggleCompleted={handleToggleTutorialCompleted}
                    isSaved={savedIdSet.has(tutorial.id)}
                    onToggleSave={handleToggleSaveTutorial}
                    personalNote={notesByTutorialId[tutorial.id]}
                    onSaveNoteThoughts={handleSaveNoteThoughts}
                    onAddNoteSnippet={handleAddNoteSnippet}
                    onDeleteNoteSnippet={handleDeleteNoteSnippet}
                    ttsStatus={tts.status}
                    ttsActiveId={tts.activeId}
                    onSpeakTutorial={handleSpeakTutorial}
                    onPauseTts={tts.pause}
                    onResumeTts={tts.resume}
                    onStopTts={tts.stop}
                  />
                ))
              )}

              <footer
                dir={selectedLang.dir}
                className="pt-6 pb-4 text-center text-sm text-[var(--theme-ink-muted)]"
              >
                {scaffold.footerText}
              </footer>
            </main>
          </>
        )}
      </div>

      {/* Scrollable Multilingual User Guide Modal */}
      <UserGuideModal
        isOpen={userGuideOpen}
        onClose={() => setUserGuideOpen(false)}
        initialLangCode={selectedLangCode}
      />

      {/* Centered UI Theme Settings Modal */}
      <ThemeSettingsModal
        isOpen={themeModalOpen}
        onClose={() => setThemeModalOpen(false)}
        selectedThemeId={uiTheme}
        onSelectTheme={handleSelectTheme}
        scaffold={scaffold}
      />

      {/* Non-blocking Celebratory Confetti Overlay */}
      <ConfettiCanvas burst={confettiBurst} />

      {/* Compact Mobile Thumb-Zone Audio Controls */}
      <MobileAudioDock
        status={tts.status}
        title={tts.activeTitle}
        progress={tts.progress}
        scaffold={scaffold}
        onPause={tts.pause}
        onResume={tts.resume}
        onStop={tts.stop}
      />
    </div>
  );
}
