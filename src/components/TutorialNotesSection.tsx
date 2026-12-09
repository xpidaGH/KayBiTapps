import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronUp, NotebookPen, Plus, Trash2 } from 'lucide-react';
import { TextDirection, TutorialPersonalNote, UiScaffoldTranslation } from '../types/tutorial';
import { CodeBlock } from './CodeBlock';

interface TutorialNotesSectionProps {
  tutorialId: string;
  note?: TutorialPersonalNote;
  onSaveThoughts: (tutorialId: string, thoughts: string) => void;
  onAddSnippet: (tutorialId: string, label: string, code: string) => void;
  onDeleteSnippet: (tutorialId: string, snippetId: string) => void;
  scaffold: UiScaffoldTranslation;
  dir: TextDirection;
  codeSizeClass: string;
}

export const TutorialNotesSection: React.FC<TutorialNotesSectionProps> = ({
  tutorialId,
  note,
  onSaveThoughts,
  onAddSnippet,
  onDeleteSnippet,
  scaffold,
  dir,
  codeSizeClass,
}) => {
  const savedThoughts = note?.thoughts ?? '';
  const snippets = note?.snippets ?? [];
  const hasSavedContent = savedThoughts.trim().length > 0 || snippets.length > 0;

  const [expanded, setExpanded] = useState<boolean>(hasSavedContent);
  const [draftThoughts, setDraftThoughts] = useState<string>(savedThoughts);
  const [thoughtsSavedFeedback, setThoughtsSavedFeedback] = useState<boolean>(false);
  const [snippetLabel, setSnippetLabel] = useState<string>('');
  const [snippetCode, setSnippetCode] = useState<string>('');
  const savedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setDraftThoughts(savedThoughts);
  }, [savedThoughts, tutorialId]);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
    };
  }, []);

  const triggerSavedFeedback = () => {
    if (savedTimerRef.current !== null) {
      window.clearTimeout(savedTimerRef.current);
    }
    setThoughtsSavedFeedback(true);
    savedTimerRef.current = window.setTimeout(() => {
      setThoughtsSavedFeedback(false);
      savedTimerRef.current = null;
    }, 1800);
  };

  const handleSaveThoughts = () => {
    onSaveThoughts(tutorialId, draftThoughts);
    triggerSavedFeedback();
  };

  const handleThoughtsBlur = () => {
    if (draftThoughts !== savedThoughts) {
      onSaveThoughts(tutorialId, draftThoughts);
      triggerSavedFeedback();
    }
  };

  const handleCreateSnippet = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedCode = snippetCode.trim();
    if (!trimmedCode) return;
    onAddSnippet(tutorialId, snippetLabel.trim(), snippetCode);
    setSnippetLabel('');
    setSnippetCode('');
  };

  const thoughtsDirty = draftThoughts !== savedThoughts;

  return (
    <section
      aria-label={scaffold.notesHeading || 'Personal Notes & Code Snippets'}
      className="mt-6 border-t border-[var(--theme-border-subtle)] pt-5 no-print"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--theme-ink)]">
          <NotebookPen className="h-4 w-4 text-[var(--theme-accent)] shrink-0" />
          <span>{scaffold.notesHeading || 'Personal Notes & Code Snippets'}</span>
          {hasSavedContent && (
            <>
              <span aria-hidden="true" className="text-[var(--theme-border)]">
                ·
              </span>
              <span className="text-xs font-medium text-[var(--theme-ink-muted)] tabular-nums">
                {snippets.length}
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3 py-1.5 text-xs font-medium text-[var(--theme-ink)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
        >
          <span>
            {expanded
              ? scaffold.hideNotesButton || 'Hide Notes'
              : scaffold.openNotesButton || 'Add Notes'}
          </span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
          )}
        </button>
      </div>

      {expanded && (
        <div dir={dir} className="mt-4 space-y-5">
          {/* Thoughts / Build Notes */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={`notes-thoughts-${tutorialId}`}
                className="text-xs font-semibold text-[var(--theme-ink-muted)]"
              >
                {scaffold.thoughtsLabel || 'Build thoughts & reminders'}
              </label>

              <div className="flex items-center gap-2">
                {thoughtsSavedFeedback && (
                  <span
                    aria-live="polite"
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400"
                  >
                    <Check className="h-3.5 w-3.5 shrink-0" />
                    <span>{scaffold.notesSavedLabel || 'Saved'}</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleSaveThoughts}
                  className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-[var(--theme-radius-btn)] border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    thoughtsDirty
                      ? 'border-[var(--theme-accent)] bg-[var(--theme-accent)] text-[var(--theme-accent-ink)] hover:bg-[var(--theme-accent-hover)]'
                      : 'border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-ink-muted)] hover:bg-[var(--theme-surface-muted)] hover:text-[var(--theme-ink)]'
                  }`}
                >
                  <span>{scaffold.saveNotesButton || 'Save Notes'}</span>
                </button>
              </div>
            </div>

            <textarea
              id={`notes-thoughts-${tutorialId}`}
              rows={3}
              value={draftThoughts}
              onChange={(e) => setDraftThoughts(e.target.value)}
              onBlur={handleThoughtsBlur}
              placeholder={
                scaffold.thoughtsPlaceholder ||
                'Write implementation notes, edge cases, or debugging reminders...'
              }
              className="mt-2 w-full rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--theme-ink)] placeholder:text-[var(--theme-ink-muted)] focus:border-[var(--theme-accent)] focus:bg-[var(--theme-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-accent)]/20"
            />
          </div>

          {/* Custom Code Snippets */}
          <div className="space-y-3 border-t border-[var(--theme-border-subtle)] pt-4">
            <h4 className="text-xs font-semibold text-[var(--theme-ink-muted)]">
              {scaffold.snippetsHeading || 'Custom Code Snippets'}
            </h4>

            {snippets.length > 0 && (
              <div className="space-y-3">
                {snippets.map((snippet) => (
                  <div key={snippet.id} className="space-y-1">
                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => onDeleteSnippet(tutorialId, snippet.id)}
                        aria-label={`${scaffold.removeSnippetLabel || 'Remove snippet'}: ${snippet.label}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--theme-ink-muted)] hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5 shrink-0" />
                        <span>{scaffold.removeSnippetLabel || 'Remove snippet'}</span>
                      </button>
                    </div>
                    <CodeBlock
                      headerLabel={snippet.label}
                      code={snippet.code}
                      copyLabel={scaffold.copyButton}
                      copiedLabel={scaffold.copiedButton}
                      codeSizeClass={codeSizeClass}
                      className="my-0"
                    />
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleCreateSnippet} className="space-y-2.5">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={snippetLabel}
                  onChange={(e) => setSnippetLabel(e.target.value)}
                  placeholder={
                    scaffold.snippetLabelPlaceholder || 'Snippet label (e.g. Run migration)'
                  }
                  aria-label={
                    scaffold.snippetLabelPlaceholder || 'Snippet label (e.g. Run migration)'
                  }
                  className="flex-1 min-h-[38px] rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3 py-1.5 text-sm text-[var(--theme-ink)] placeholder:text-[var(--theme-ink-muted)] focus:border-[var(--theme-accent)] focus:bg-[var(--theme-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-accent)]/20"
                />
                <button
                  type="submit"
                  disabled={!snippetCode.trim()}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[var(--theme-radius-btn)] bg-[var(--theme-accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--theme-accent-ink)] hover:bg-[var(--theme-accent-hover)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" />
                  <span>{scaffold.addSnippetButton || 'Add Snippet'}</span>
                </button>
              </div>

              <textarea
                dir="ltr"
                rows={3}
                value={snippetCode}
                onChange={(e) => setSnippetCode(e.target.value)}
                placeholder={
                  scaffold.snippetCodePlaceholder ||
                  'Paste or write a command or code snippet...'
                }
                aria-label={
                  scaffold.snippetCodePlaceholder ||
                  'Paste or write a command or code snippet...'
                }
                className="w-full rounded-[var(--theme-radius-btn)] border border-[var(--theme-border)] bg-slate-950 px-3.5 py-2.5 font-mono text-[13px] leading-relaxed text-slate-100 placeholder:text-slate-400 focus:border-[var(--theme-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-accent)]/30"
              />
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
