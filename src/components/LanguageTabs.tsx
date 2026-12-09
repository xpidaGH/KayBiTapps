import React from 'react';
import { LANGUAGES } from '../data/languages';
import { TextDirection } from '../types/tutorial';

interface LanguageTabsProps {
  selectedCode: string;
  onSelectLanguage: (langCode: string) => void;
  dir?: TextDirection;
}

export const LanguageTabs: React.FC<LanguageTabsProps> = ({
  selectedCode,
  onSelectLanguage,
  dir = 'ltr',
}) => {
  return (
    <div
      dir={dir}
      role="tablist"
      aria-label="KayBiTapps translations across English and 29 internationalization languages"
      className="flex flex-wrap items-center gap-1.5"
    >
      {LANGUAGES.map((lang) => {
        const isActive = lang.code === selectedCode;
        const fullLabel =
          lang.nativeName === lang.englishName
            ? lang.englishName
            : `${lang.englishName} (${lang.nativeName})`;

        return (
          <div key={lang.code} className="relative group">
            <a
              href={`?lang=${encodeURIComponent(lang.code)}`}
              role="tab"
              aria-selected={isActive}
              aria-label={fullLabel}
              title={fullLabel}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                  return;
                }
                e.preventDefault();
                onSelectLanguage(lang.code);
              }}
              className={`inline-flex min-h-[34px] min-w-[38px] items-center justify-center rounded-[var(--theme-radius-btn)] border px-2 py-1 font-mono text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] ${
                isActive
                  ? 'border-[var(--theme-accent)] bg-[var(--theme-accent)] font-semibold text-[var(--theme-accent-ink)]'
                  : 'border-[var(--theme-border)] bg-[var(--theme-surface-muted)] font-medium text-[var(--theme-ink-muted)] hover:border-[var(--theme-accent)]/60 hover:bg-[var(--theme-surface)] hover:text-[var(--theme-ink)]'
              }`}
            >
              {lang.code}
            </a>

            <span
              role="tooltip"
              className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
            >
              {fullLabel}
              {lang.dir === 'rtl' ? ' · RTL' : ''}
            </span>
          </div>
        );
      })}
    </div>
  );
};
