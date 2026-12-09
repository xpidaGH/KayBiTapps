import React from 'react';
import { Check, X } from 'lucide-react';
import { SVG_ASSETS, THEME_VARIATIONS } from '../data/appConfig';
import { UiScaffoldTranslation, UiThemeId } from '../types/tutorial';
import { ModalShell } from './ModalShell';
import { SvgAsset } from './SvgAsset';

interface ThemeSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedThemeId: UiThemeId;
  onSelectTheme: (themeId: UiThemeId) => void;
  scaffold: UiScaffoldTranslation;
}

export const ThemeSettingsModal: React.FC<ThemeSettingsModalProps> = ({
  isOpen,
  onClose,
  selectedThemeId,
  onSelectTheme,
  scaffold,
}) => {
  const closeLabel = scaffold.closeButton || 'Close';
  const modalTitle = scaffold.themeModalTitle || 'Theme Settings';
  const modalSubtitle =
    scaffold.themeModalSubtitle ||
    'Select a visual theme variation. Styles update instantly and persist on reload.';

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="theme-settings-modal-title"
      maxWidthClass="max-w-3xl"
      bodyClassName="flex-1 overflow-y-auto px-5 py-5 sm:px-6"
      header={
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--theme-radius-btn)] bg-[var(--theme-accent-soft)] text-[var(--theme-accent-soft-ink)]">
              <SvgAsset asset={SVG_ASSETS.themePalette} className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="theme-settings-modal-title"
                className="font-display text-lg font-bold text-[var(--theme-ink)]"
              >
                {modalTitle}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--theme-ink-muted)] leading-relaxed">
                {modalSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-ink-muted)] hover:bg-[var(--theme-surface-muted)] hover:text-[var(--theme-ink)] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      }
      footer={
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 py-1.5 text-xs font-semibold text-[var(--theme-ink)] hover:bg-[var(--theme-surface-muted)] transition-colors cursor-pointer"
          >
            {closeLabel}
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {THEME_VARIATIONS.map((theme, index) => {
          const isSelected = theme.id === selectedThemeId;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => {
                onSelectTheme(theme.id);
                onClose();
              }}
              aria-pressed={isSelected}
              className={`group flex flex-col justify-between gap-3 rounded-[var(--theme-radius-card)] border p-4 text-start transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] ${
                isSelected
                  ? 'border-[var(--theme-accent)] bg-[var(--theme-accent-soft)]/50 ring-2 ring-[var(--theme-accent)]/25'
                  : 'border-[var(--theme-border)] bg-[var(--theme-surface)] hover:border-[var(--theme-accent)]/60 hover:bg-[var(--theme-surface-muted)]/60'
              }`}
            >
              {/* Mini live theme preview card */}
              <div
                className="w-full overflow-hidden border p-3 transition-transform duration-150 group-hover:scale-[1.01]"
                style={{
                  backgroundColor: theme.cssVars.bg,
                  borderColor: theme.cssVars.border,
                  borderRadius: theme.cssVars.radiusCard,
                }}
              >
                <div
                  className="border p-2.5"
                  style={{
                    backgroundColor: theme.cssVars.surface,
                    borderColor: theme.cssVars.border,
                    borderRadius: theme.cssVars.radiusCard,
                    color: theme.cssVars.ink,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-xs font-bold truncate"
                      style={{ fontFamily: theme.cssVars.fontDisplay }}
                    >
                      {index + 1}. {theme.name}
                    </span>
                    <span
                      className="px-2 py-0.5 text-[10px] font-semibold shrink-0"
                      style={{
                        backgroundColor: theme.cssVars.accent,
                        color: theme.cssVars.accentInk,
                        borderRadius: theme.cssVars.radiusBtn,
                        fontFamily: theme.cssVars.fontBody,
                      }}
                    >
                      Build
                    </span>
                  </div>
                  <p
                    className="mt-1 text-[11px] truncate"
                    style={{
                      color: theme.cssVars.inkMuted,
                      fontFamily: theme.cssVars.fontBody,
                    }}
                  >
                    {theme.tagline}
                  </p>
                </div>
              </div>

              {/* Theme metadata & swatches */}
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[var(--theme-ink)] truncate">
                      {theme.name}
                    </span>
                    {isSelected && (
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--theme-accent)] text-[var(--theme-accent-ink)]">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--theme-ink-muted)] line-clamp-2">
                    {theme.tagline}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                  {theme.previewSwatches.map((hex, swatchIdx) => (
                    <span
                      key={`${theme.id}-${swatchIdx}`}
                      className="h-4 w-4 rounded-full border border-black/15 dark:border-white/20"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </ModalShell>
  );
};
