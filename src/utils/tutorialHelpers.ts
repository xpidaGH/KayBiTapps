import {
  APP_DEFAULTS,
  CODE_COMPLEXITY_CONFIG,
  TUTORIAL_CATEGORIES,
  getThemeVariationById,
} from '../data/appConfig';
import {
  ParsedTutorial,
  TutorialCategoryKey,
  TutorialComplexityRating,
  TutorialDifficulty,
  TutorialPersonalNote,
  TutorialTranslationItem,
  UiThemeId,
} from '../types/tutorial';

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export function estimateReadingTimeMinutes(
  textParts: string[],
  wordsPerMinute: number = APP_DEFAULTS.readingWordsPerMinute
): { minutes: number; wordCount: number } {
  const combined = textParts.join(' ').trim();
  if (!combined) {
    return { minutes: 1, wordCount: 0 };
  }

  // Count CJK / Thai / non-spaced script characters as ~0.5 word equivalents, plus spaced words
  const cjkMatches = combined.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af\u0e00-\u0e7f]/g);
  const cjkCount = cjkMatches ? cjkMatches.length : 0;

  const withoutCjk = combined.replace(
    /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af\u0e00-\u0e7f]/g,
    ' '
  );
  const spacedWords = withoutCjk
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean).length;

  const wordCount = spacedWords + Math.round(cjkCount * 0.5);
  const minutes = Math.max(1, Math.ceil(wordCount / wordsPerMinute));

  return { minutes, wordCount };
}

export function estimateReadingAndBuildingTime(
  textParts: string[],
  codeParts: string[],
  wordsPerMinute: number = APP_DEFAULTS.readingWordsPerMinute
): {
  readMinutes: number;
  buildMinutes: number;
  totalMinutes: number;
  wordCount: number;
  codeLineCount: number;
} {
  const { minutes: readMinutes, wordCount } = estimateReadingTimeMinutes(textParts, wordsPerMinute);

  const nonEmptyCodeLines = codeParts
    .join('\n')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const codeLineCount = nonEmptyCodeLines.length;
  const codeChars = nonEmptyCodeLines.join('').length;

  const buildMinutes =
    codeLineCount === 0
      ? 0
      : Math.max(
          1,
          Math.ceil(
            Math.max(
              codeLineCount / APP_DEFAULTS.codeLinesPerBuildMinute,
              codeChars / APP_DEFAULTS.codeCharsPerBuildMinute
            )
          )
        );

  return {
    readMinutes,
    buildMinutes,
    totalMinutes: readMinutes + buildMinutes,
    wordCount,
    codeLineCount,
  };
}

export function applyUiTheme(themeId: UiThemeId): void {
  if (typeof document === 'undefined') return;
  const theme = getThemeVariationById(themeId);
  const root = document.documentElement;
  const { cssVars } = theme;

  const varEntries: [string, string][] = [
    ['--font-display', cssVars.fontDisplay],
    ['--font-body', cssVars.fontBody],
    ['--font-mono', cssVars.fontMono],
    ['--theme-bg', cssVars.bg],
    ['--theme-surface', cssVars.surface],
    ['--theme-surface-muted', cssVars.surfaceMuted],
    ['--theme-surface-alt', cssVars.surfaceAlt],
    ['--theme-border', cssVars.border],
    ['--theme-border-subtle', cssVars.borderSubtle],
    ['--theme-ink', cssVars.ink],
    ['--theme-ink-muted', cssVars.inkMuted],
    ['--theme-accent', cssVars.accent],
    ['--theme-accent-hover', cssVars.accentHover],
    ['--theme-accent-ink', cssVars.accentInk],
    ['--theme-accent-soft', cssVars.accentSoft],
    ['--theme-accent-soft-ink', cssVars.accentSoftInk],
    ['--theme-hero-from', cssVars.heroFrom],
    ['--theme-hero-via', cssVars.heroVia],
    ['--theme-hero-to', cssVars.heroTo],
    ['--theme-highlight-bg', cssVars.highlightBg],
    ['--theme-highlight-ink', cssVars.highlightInk],
    ['--theme-radius-card', cssVars.radiusCard],
    ['--theme-radius-btn', cssVars.radiusBtn],
    ['--theme-card-pad', cssVars.cardPad],
    ['--theme-stack-gap', cssVars.stackGap],
  ];

  for (const [name, value] of varEntries) {
    root.style.setProperty(name, value);
  }

  root.dataset.theme = theme.id;
  root.classList.toggle('dark', theme.isDark);
  root.style.colorScheme = theme.isDark ? 'dark' : 'light';
}

export function classifyTutorialCategory(tutorial: ParsedTutorial): TutorialCategoryKey {
  const haystack = `${tutorial.id} ${tutorial.folderName} ${tutorial.title}`.toLowerCase();
  for (const cat of TUTORIAL_CATEGORIES) {
    if (cat.keywords.length === 0) continue;
    if (cat.keywords.some((kw) => haystack.includes(kw))) {
      return cat.key;
    }
  }
  return 'systemsDev';
}

export function assessTutorialDifficulty(tutorial: ParsedTutorial): TutorialComplexityRating {
  const combinedCode = `${tutorial.installCodeBox.code}\n${tutorial.verifyCodeBox.code}`;
  const commandCount = combinedCode
    .split(/&&|;|\r?\n|\|/)
    .map((cmd) => cmd.trim())
    .filter(Boolean).length;

  const moduleCount = tutorial.resourceLinks.length;
  const hasServerEntry = tutorial.resourceLinks.some((lnk) =>
    lnk.label.toLowerCase().includes('server.')
  );
  const verifyCommands = tutorial.verifyCodeBox.code
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const signalCorpus = [
    tutorial.folderName,
    tutorial.title,
    tutorial.capabilitiesText,
    combinedCode,
  ]
    .join(' ')
    .toLowerCase();

  let score = 0;

  // 1. Code block & verification pipeline volume
  if (commandCount >= 6) score += 2;
  else if (commandCount >= 5) score += 1;

  if (verifyCommands.length >= 3) score += 2;
  if (combinedCode.includes('npm test') || combinedCode.includes('typecheck')) score += 2;

  // 2. Full-stack / multi-module surface area
  if (hasServerEntry) score += 2;
  if (moduleCount >= 5) score += 1;

  // 3. Domain & algorithmic code complexity indicators
  const advHits = CODE_COMPLEXITY_CONFIG.advancedKeywords.filter((kw) =>
    signalCorpus.includes(kw)
  ).length;
  const midHits = CODE_COMPLEXITY_CONFIG.intermediateKeywords.filter((kw) =>
    signalCorpus.includes(kw)
  ).length;

  score += Math.min(4, advHits * 2);
  score += Math.min(2, midHits);

  // 4. Capability density (number of distinct subsystems described)
  const capabilityCount = tutorial.capabilitiesText
    .split(/\s*[·?]\s*/)
    .map((s) => s.trim())
    .filter(Boolean).length;
  if (capabilityCount >= 5) score += 1;

  let level: TutorialDifficulty = 'beginner';
  if (score >= CODE_COMPLEXITY_CONFIG.advancedThreshold) {
    level = 'advanced';
  } else if (score >= CODE_COMPLEXITY_CONFIG.intermediateThreshold) {
    level = 'intermediate';
  }

  const stackLabel = hasServerEntry ? 'full-stack server + client' : 'client workspace';
  const summary = `${commandCount} commands · ${moduleCount} modules · ${stackLabel}`;

  return {
    level,
    score,
    commandCount,
    moduleCount,
    summary,
  };
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

interface ExportNoteEntry {
  tutorialId: string;
  projectNumber: string;
  folderName: string;
  title: string;
  thoughts: string;
  snippets: TutorialPersonalNote['snippets'];
  updatedAt: number;
}

function collectExportEntries(
  tutorials: ParsedTutorial[],
  notesByTutorialId: Record<string, TutorialPersonalNote>,
  translations: Record<string, TutorialTranslationItem>
): ExportNoteEntry[] {
  const entries: ExportNoteEntry[] = [];
  for (const tut of tutorials) {
    const note = notesByTutorialId[tut.id];
    if (!note) continue;
    const thoughts = note.thoughts.trim();
    const snippets = note.snippets ?? [];
    if (!thoughts && snippets.length === 0) continue;
    entries.push({
      tutorialId: tut.id,
      projectNumber: tut.projectNumber,
      folderName: tut.folderName,
      title: translations[tut.id]?.title || tut.title,
      thoughts,
      snippets,
      updatedAt: note.updatedAt,
    });
  }
  return entries;
}

export function buildNotesExportMarkdown(
  tutorials: ParsedTutorial[],
  notesByTutorialId: Record<string, TutorialPersonalNote>,
  translations: Record<string, TutorialTranslationItem>
): string {
  const entries = collectExportEntries(tutorials, notesByTutorialId, translations);
  const lines: string[] = [
    '# KayBiTapps Personal Notes & Code Snippets',
    '',
    `Exported: ${new Date().toISOString()}`,
    `Tutorials with notes: ${entries.length}`,
    '',
  ];

  if (entries.length === 0) {
    lines.push('_No personal notes or saved code snippets recorded yet._');
    return lines.join('\n');
  }

  for (const entry of entries) {
    lines.push('---', '');
    lines.push(`## Project ${entry.projectNumber} · ${entry.title}`);
    lines.push(`Folder: \`${entry.folderName}\``);
    lines.push('');
    if (entry.thoughts) {
      lines.push('### Build Thoughts & Reminders', '', entry.thoughts, '');
    }
    if (entry.snippets.length > 0) {
      lines.push('### Custom Code Snippets', '');
      for (const snip of entry.snippets) {
        lines.push(`#### ${snip.label}`, '', '```', snip.code, '```', '');
      }
    }
  }

  return lines.join('\n');
}

export function buildNotesExportJson(
  tutorials: ParsedTutorial[],
  notesByTutorialId: Record<string, TutorialPersonalNote>,
  translations: Record<string, TutorialTranslationItem>
): string {
  const entries = collectExportEntries(tutorials, notesByTutorialId, translations);
  const totalSnippets = entries.reduce((sum, e) => sum + e.snippets.length, 0);
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      tutorialCount: entries.length,
      totalSnippets,
      notes: entries,
    },
    null,
    2
  );
}

export function readJsonStorage<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeJsonStorage(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or access failures
  }
}

export function readStringStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStringStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or access failures
  }
}
