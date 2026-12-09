import React, { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, Search, X } from 'lucide-react';
import { ParsedTutorial, TextDirection, TutorialTranslationItem, UiScaffoldTranslation } from '../types/tutorial';
import { SidebarCategoryChart } from './SidebarCategoryChart';

interface TutorialSidebarProps {
  allTutorials: ParsedTutorial[];
  tutorials: ParsedTutorial[];
  translations: Record<string, TutorialTranslationItem>;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeTutorialId: string | null;
  onSelectTutorial: (id: string) => void;
  completedTutorialIds: ReadonlySet<string>;
  savedTutorialIds: ReadonlySet<string>;
  onToggleSaveTutorial: (tutorialId: string) => void;
  onClearReadingHistory: () => void;
  scaffold: UiScaffoldTranslation;
  dir: TextDirection;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

type SidebarTab = 'all' | 'saved';

export const TutorialSidebar: React.FC<TutorialSidebarProps> = ({
  allTutorials,
  tutorials,
  translations,
  searchQuery,
  onSearchChange,
  activeTutorialId,
  onSelectTutorial,
  completedTutorialIds,
  savedTutorialIds,
  onToggleSaveTutorial,
  onClearReadingHistory,
  scaffold,
  dir,
  mobileOpen,
  onCloseMobile,
}) => {
  const [activeTab, setActiveTab] = useState<SidebarTab>('all');

  const completedCount = completedTutorialIds.size;
  const totalTutorialsCount = allTutorials.length;
  const safeTotal = Math.max(1, totalTutorialsCount);
  const completedRatio = Math.min(1, completedCount / safeTotal);
  const completedPercent = Math.round(completedRatio * 100);

  const visibleTutorials = useMemo(() => {
    if (activeTab === 'saved') {
      return tutorials.filter((tut) => savedTutorialIds.has(tut.id));
    }
    return tutorials;
  }, [activeTab, tutorials, savedTutorialIds]);

  const savedCount = savedTutorialIds.size;

  const sidebarBody = (
    <div dir={dir} className="flex flex-col h-full min-h-0">
      {/* Recharts Category Completion Dashboard Summary */}
      <SidebarCategoryChart
        allTutorials={allTutorials}
        completedTutorialIds={completedTutorialIds}
        scaffold={scaffold}
      />

      <div className="flex items-center justify-between gap-2 pb-3">
        <h2 className="font-display text-base font-semibold text-[var(--theme-ink)]">
          {scaffold.sidebarHeading}
        </h2>
        <span className="text-xs font-medium text-[var(--theme-ink-muted)] tabular-nums">
          {visibleTutorials.length}
        </span>
      </div>

      {/* Sidebar segmented tabs: All Tutorials vs Saved Tutorials */}
      <div
        role="tablist"
        aria-label="Sidebar tutorial views"
        className="mb-3 grid grid-cols-2 gap-1 rounded-[var(--theme-radius-btn)] bg-[var(--theme-surface-muted)] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'all'}
          onClick={() => setActiveTab('all')}
          className={`flex min-h-[34px] items-center justify-center gap-1.5 rounded-[var(--theme-radius-btn)] px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'all'
              ? 'bg-[var(--theme-surface)] text-[var(--theme-ink)] shadow-xs'
              : 'text-[var(--theme-ink-muted)] hover:text-[var(--theme-ink)]'
          }`}
        >
          <span className="truncate">{scaffold.allTutorialsTab || 'All Tutorials'}</span>
          <span className="tabular-nums opacity-70">({tutorials.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'saved'}
          onClick={() => setActiveTab('saved')}
          className={`flex min-h-[34px] items-center justify-center gap-1.5 rounded-[var(--theme-radius-btn)] px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'saved'
              ? 'bg-[var(--theme-surface)] text-[var(--theme-ink)] shadow-xs'
              : 'text-[var(--theme-ink-muted)] hover:text-[var(--theme-ink)]'
          }`}
        >
          <Bookmark
            className={`h-3.5 w-3.5 shrink-0 ${
              savedCount > 0 ? 'fill-amber-500 text-amber-600 dark:text-amber-400' : 'text-[var(--theme-ink-muted)]'
            }`}
          />
          <span className="truncate">{scaffold.savedTutorialsTab || 'Saved Tutorials'}</span>
          <span className="tabular-nums opacity-70">({savedCount})</span>
        </button>
      </div>

      {/* Reading History progress indicator */}
      <div className="mb-3 border-y border-[var(--theme-border-subtle)] py-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-[var(--theme-ink)]">
            {scaffold.readingProgressLabel || 'Reading history'}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-medium text-[var(--theme-ink-muted)] tabular-nums">
              {completedCount}/{totalTutorialsCount} ({completedPercent}%)
            </span>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={onClearReadingHistory}
                className="text-[var(--theme-ink-muted)] hover:text-[var(--theme-ink)] underline underline-offset-2 cursor-pointer whitespace-nowrap"
              >
                {scaffold.clearHistoryButton || 'Reset'}
              </button>
            )}
          </div>
        </div>
        <div
          role="progressbar"
          aria-label={scaffold.readingProgressLabel || 'Reading history'}
          aria-valuenow={completedPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--theme-surface-muted)]"
        >
          <div
            className={`h-full w-full bg-emerald-600 transition-transform duration-200 ease-out ${
              dir === 'rtl' ? 'origin-right' : 'origin-left'
            }`}
            style={{ transform: `scaleX(${completedRatio})` }}
          />
        </div>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--theme-ink-muted)]" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={scaffold.searchPlaceholder}
          aria-label={scaffold.sidebarHeading}
          className="w-full min-h-[42px] rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] ps-9 pe-3 py-2 text-sm text-[var(--theme-ink)] placeholder:text-[var(--theme-ink-muted)] focus:border-[var(--theme-accent)] focus:bg-[var(--theme-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-accent)]/20"
        />
      </div>

      <nav
        aria-label={
          activeTab === 'saved'
            ? scaffold.savedTutorialsTab || 'Saved Tutorials'
            : 'Project tutorials index'
        }
        className="mt-3 flex-1 min-h-[160px] space-y-1 overflow-y-auto pe-1"
      >
        {visibleTutorials.length === 0 ? (
          <p className="py-6 text-center text-sm text-[var(--theme-ink-muted)] leading-relaxed px-2">
            {activeTab === 'saved' && savedCount === 0
              ? scaffold.emptySavedText ||
                'No saved tutorials yet. Pin a tutorial card to access it quickly here.'
              : scaffold.emptySearchText}
          </p>
        ) : (
          visibleTutorials.map((tut) => {
            const title = translations[tut.id]?.title || tut.title;
            const isActive = activeTutorialId === tut.id;
            const isCompleted = completedTutorialIds.has(tut.id);
            const isSaved = savedTutorialIds.has(tut.id);
            return (
              <div
                key={tut.id}
                className={`group flex items-center gap-1 rounded-[var(--theme-radius-btn)] transition-colors ${
                  isActive
                    ? 'bg-[var(--theme-accent-soft)] text-[var(--theme-accent-soft-ink)]'
                    : 'text-[var(--theme-ink)] hover:bg-[var(--theme-surface-muted)]'
                }`}
              >
                <a
                  href={`#${tut.id}`}
                  onClick={() => {
                    onSelectTutorial(tut.id);
                    onCloseMobile();
                  }}
                  className={`flex flex-1 min-w-0 items-baseline gap-2 px-2.5 py-2 text-sm ${
                    isActive ? 'font-semibold' : ''
                  }`}
                >
                  <span className="font-mono text-xs text-[var(--theme-ink-muted)] tabular-nums shrink-0">
                    {tut.projectNumber}
                  </span>
                  <span className="flex-1 leading-snug line-clamp-2">{title}</span>
                </a>

                <div className="flex items-center gap-1 pe-1.5 shrink-0">
                  {isCompleted && (
                    <CheckCircle2
                      className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                      aria-label={scaffold.completedLabel || 'Completed'}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleSaveTutorial(tut.id)}
                    aria-pressed={isSaved}
                    aria-label={`${isSaved ? scaffold.savedTutorialButton || 'Saved' : scaffold.saveTutorialButton || 'Save'}: ${title}`}
                    title={
                      isSaved
                        ? scaffold.savedTutorialButton || 'Saved'
                        : scaffold.saveTutorialButton || 'Save'
                    }
                    className={`flex h-7 w-7 items-center justify-center rounded-[var(--theme-radius-btn)] transition-opacity cursor-pointer ${
                      isSaved
                        ? 'text-amber-600 dark:text-amber-400 opacity-100 hover:bg-amber-100/70 dark:hover:bg-amber-950/70'
                        : 'text-[var(--theme-ink-muted)] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-[var(--theme-surface)] hover:text-[var(--theme-ink)]'
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${isSaved ? 'fill-amber-500 text-amber-600 dark:text-amber-400' : ''}`}
                    />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop sticky sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-[300px] shrink-0 self-start sticky top-20 max-h-[calc(100vh-6rem)] rounded-[var(--theme-radius-card)] border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
        {sidebarBody}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-slate-950/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={scaffold.sidebarHeading}
        >
          <div className="relative flex w-full max-w-sm flex-col bg-[var(--theme-surface)] text-[var(--theme-ink)] p-5 shadow-xl">
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close project index"
              className="absolute end-3 top-3 flex h-11 w-11 items-center justify-center rounded-[var(--theme-radius-btn)] text-[var(--theme-ink-muted)] hover:bg-[var(--theme-surface-muted)] hover:text-[var(--theme-ink)] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="pt-2 h-full flex flex-col">{sidebarBody}</div>
          </div>
          <div className="flex-1" onClick={onCloseMobile} />
        </div>
      )}
    </>
  );
};
