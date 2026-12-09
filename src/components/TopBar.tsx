import React from 'react';
import { BookOpen } from 'lucide-react';
import { APP_DEFAULTS, NAV_LINKS } from '../data/appConfig';
import { UiScaffoldTranslation } from '../types/tutorial';

interface TopBarProps {
  scaffold: UiScaffoldTranslation;
  onOpenUserGuide: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ scaffold, onOpenUserGuide }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--theme-border)] bg-[var(--theme-surface)]/95 backdrop-blur-md no-print">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-4 py-3 sm:px-6">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-[var(--theme-ink)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
        >
          {APP_DEFAULTS.brandName}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--theme-ink-muted)]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-[var(--theme-ink)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {scaffold[item.scaffoldKey]}
            </a>
          ))}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenUserGuide}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-[var(--theme-radius-btn)] bg-[var(--theme-accent)] px-4 py-2 text-sm font-semibold text-[var(--theme-accent-ink)] hover:bg-[var(--theme-accent-hover)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>{scaffold.userGuideButton}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
