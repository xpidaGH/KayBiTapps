import {
  SvgAssetDef,
  ThemeVariationDef,
  TutorialCategoryKey,
  TutorialFontScale,
  UiScaffoldTranslation,
  UiThemeId,
} from '../types/tutorial';

export const APP_DEFAULTS = {
  brandName: 'KayBiTapps',
  defaultLangCode: 'en',
  defaultFontScale: 'base' as TutorialFontScale,
  defaultThemeId: 'editorial' as UiThemeId,
  totalTutorialsFallback: 63,
  readingWordsPerMinute: 200,
  codeLinesPerBuildMinute: 4,
  codeCharsPerBuildMinute: 160,
  translationBatchSize: 21,
} as const;

export const STORAGE_KEYS = {
  scaffoldPrefix: 'kaybitapps_scaffold_v8_',
  tutorialsPrefix: 'kaybitapps_tutorials_v1_',
  userGuidePrefix: 'kaybitapps_userguide_v1_',
  readingHistory: 'kaybitapps_reading_history_v1',
  savedTutorials: 'kaybitapps_saved_tutorials_v1',
  tutorialNotes: 'kaybitapps_tutorial_notes_v1',
  tutorialFontScale: 'kaybitapps_font_scale_v1',
  uiTheme: 'kaybitapps_ui_theme_v1',
} as const;

export const CODE_COMPLEXITY_CONFIG = {
  advancedThreshold: 7,
  intermediateThreshold: 4,
  advancedKeywords: [
    'tcp',
    'sniffer',
    'packet',
    'dissector',
    'reverseproxy',
    'reverse proxy',
    'pentest',
    'rust',
    'wasm',
    'dsp',
    'matchengine',
    'matching engine',
    'fraud',
    'forensic',
    'compiler',
    'ast',
    'distributed',
    'soc',
    'ethical hacking',
    'biometric',
    'realtime',
    'real-time',
    'ide engine',
    'typecheck',
    'npm test',
    'telemetry',
    'polymesh',
  ] as const,
  intermediateKeywords: [
    'api',
    'database',
    'cli',
    'audio',
    'video',
    'animaker',
    'whiteboard',
    'sync',
    'monitor',
    'recorder',
    'translator',
    'multi-agent',
    'multi-platform',
    'econometric',
    'analytics',
    'inventory',
    'architecture',
    'pdf',
    'vba',
    'scripting',
    'uniget',
    'search',
    'detector',
  ] as const,
} as const;

export const CONFETTI_CONFIG = {
  particleCount: 95,
  colors: [
    '#059669',
    '#0284c7',
    '#f59e0b',
    '#ec4899',
    '#7c3aed',
    '#38bdf8',
    '#10b981',
    '#fb7185',
  ] as const,
  maxDurationMs: 3600,
} as const;

export const THEME_VARIATIONS: readonly ThemeVariationDef[] = [
  {
    id: 'editorial',
    name: 'Editorial & Refined',
    tagline: 'Serif fonts, generous whitespace, clean light background',
    previewSwatches: ['#faf9f5', '#ffffff', '#181a1f', '#1d4ed8'],
    isDark: false,
    cssVars: {
      fontDisplay: '"Playfair Display", Georgia, serif',
      fontBody: '"Lora", Georgia, serif',
      fontMono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Consolas, monospace',
      bg: '#faf9f5',
      surface: '#ffffff',
      surfaceMuted: '#f3f1ec',
      surfaceAlt: '#fef9eb',
      border: '#e2ddd3',
      borderSubtle: '#ede9e0',
      ink: '#181a1f',
      inkMuted: '#575b66',
      accent: '#1d4ed8',
      accentHover: '#1e40af',
      accentInk: '#ffffff',
      accentSoft: '#eff4ff',
      accentSoftInk: '#1e3a8a',
      heroFrom: '#141923',
      heroVia: '#1a2335',
      heroTo: '#1e3a8a',
      highlightBg: '#fef08a',
      highlightInk: '#1e293b',
      radiusCard: '1rem',
      radiusBtn: '0.5rem',
      cardPad: '1.85rem',
      stackGap: '1.5rem',
    },
  },
  {
    id: 'technical',
    name: 'Technical & Systematic',
    tagline: 'Monospace fonts, high-density, visible grid borders',
    previewSwatches: ['#f1f5f9', '#ffffff', '#0f172a', '#0284c7'],
    isDark: false,
    cssVars: {
      fontDisplay: '"JetBrains Mono", ui-monospace, SFMono-Regular, Consolas, monospace',
      fontBody: '"JetBrains Mono", ui-monospace, SFMono-Regular, Consolas, monospace',
      fontMono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Consolas, monospace',
      bg: '#eef2f6',
      surface: '#ffffff',
      surfaceMuted: '#e8eef5',
      surfaceAlt: '#f8fafc',
      border: '#94a3b8',
      borderSubtle: '#cbd5e1',
      ink: '#0f172a',
      inkMuted: '#475569',
      accent: '#0369a1',
      accentHover: '#075985',
      accentInk: '#ffffff',
      accentSoft: '#e0f2fe',
      accentSoftInk: '#0c4a6e',
      heroFrom: '#090d16',
      heroVia: '#0f172a',
      heroTo: '#0c4a6e',
      highlightBg: '#bae6fd',
      highlightInk: '#082f49',
      radiusCard: '0.25rem',
      radiusBtn: '0.25rem',
      cardPad: '1.15rem',
      stackGap: '0.875rem',
    },
  },
  {
    id: 'warm',
    name: 'Warm & Approachable',
    tagline: 'Pastel cards, rounded pill buttons, soft corners',
    previewSwatches: ['#fdf6ef', '#fffaf5', '#3b2416', '#d9534f'],
    isDark: false,
    cssVars: {
      fontDisplay: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
      fontBody: '"Inter", system-ui, -apple-system, sans-serif',
      fontMono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Consolas, monospace',
      bg: '#fdf4ec',
      surface: '#fffaf4',
      surfaceMuted: '#fbeee2',
      surfaceAlt: '#fef0e1',
      border: '#ecd6c3',
      borderSubtle: '#f5e5d7',
      ink: '#362115',
      inkMuted: '#7a5946',
      accent: '#c2410c',
      accentHover: '#9a3412',
      accentInk: '#ffffff',
      accentSoft: '#ffedd5',
      accentSoftInk: '#9a3412',
      heroFrom: '#431407',
      heroVia: '#7c2d12',
      heroTo: '#b45309',
      highlightBg: '#fed7aa',
      highlightInk: '#431407',
      radiusCard: '1.5rem',
      radiusBtn: '9999px',
      cardPad: '1.65rem',
      stackGap: '1.35rem',
    },
  },
  {
    id: 'dark',
    name: 'Elegant Dark',
    tagline: 'Sleek dark mode with tailored high-contrast accents',
    previewSwatches: ['#090b10', '#111520', '#e8edf7', '#38bdf8'],
    isDark: true,
    cssVars: {
      fontDisplay: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
      fontBody: '"Inter", system-ui, -apple-system, sans-serif',
      fontMono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Consolas, monospace',
      bg: '#090b10',
      surface: '#111520',
      surfaceMuted: '#1a2030',
      surfaceAlt: '#161c2b',
      border: '#273046',
      borderSubtle: '#1e2638',
      ink: '#eef2f9',
      inkMuted: '#98a4be',
      accent: '#38bdf8',
      accentHover: '#0ea5e9',
      accentInk: '#06131f',
      accentSoft: '#13283d',
      accentSoftInk: '#7dd3fc',
      heroFrom: '#06080d',
      heroVia: '#0d1424',
      heroTo: '#0f2942',
      highlightBg: '#facc15',
      highlightInk: '#090b10',
      radiusCard: '1rem',
      radiusBtn: '0.5rem',
      cardPad: '1.6rem',
      stackGap: '1.25rem',
    },
  },
  {
    id: 'vibrant',
    name: 'Vibrant Palette',
    tagline: 'High-energy, bold color schemes',
    previewSwatches: ['#f5f0ff', '#ffffff', '#1e103c', '#7c3aed'],
    isDark: false,
    cssVars: {
      fontDisplay: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
      fontBody: '"Inter", system-ui, -apple-system, sans-serif',
      fontMono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Consolas, monospace',
      bg: '#f5f0ff',
      surface: '#ffffff',
      surfaceMuted: '#ede4ff',
      surfaceAlt: '#fdf2f8',
      border: '#d8b4fe',
      borderSubtle: '#e9d5ff',
      ink: '#1e103c',
      inkMuted: '#5b3f8c',
      accent: '#7c3aed',
      accentHover: '#6d28d9',
      accentInk: '#ffffff',
      accentSoft: '#ede9fe',
      accentSoftInk: '#5b21b6',
      heroFrom: '#2e1065',
      heroVia: '#701a75',
      heroTo: '#be185d',
      highlightBg: '#fde047',
      highlightInk: '#1e103c',
      radiusCard: '1.15rem',
      radiusBtn: '0.75rem',
      cardPad: '1.6rem',
      stackGap: '1.25rem',
    },
  },
] as const;

export function getThemeVariationById(themeId: string | null | undefined): ThemeVariationDef {
  return (
    THEME_VARIATIONS.find((theme) => theme.id === themeId) ??
    THEME_VARIATIONS.find((theme) => theme.id === APP_DEFAULTS.defaultThemeId) ??
    THEME_VARIATIONS[0]
  );
}

export interface FontScaleClasses {
  label: string;
  title: string;
  subheading: string;
  prose: string;
  subtext: string;
  code: string;
}

export const TUTORIAL_FONT_SCALE_ORDER: readonly TutorialFontScale[] = ['sm', 'base', 'lg'] as const;

export const TUTORIAL_FONT_SCALE_CONFIG: Record<TutorialFontScale, FontScaleClasses> = {
  sm: {
    label: 'A-',
    title: 'text-lg sm:text-xl',
    subheading: 'text-sm',
    prose: 'text-[14px] leading-relaxed',
    subtext: 'text-[13px] leading-relaxed',
    code: 'text-[12px] leading-relaxed',
  },
  base: {
    label: 'A',
    title: 'text-xl sm:text-2xl',
    subheading: 'text-base',
    prose: 'text-[15px] leading-relaxed',
    subtext: 'text-sm leading-relaxed',
    code: 'text-[13.5px] leading-relaxed',
  },
  lg: {
    label: 'A+',
    title: 'text-2xl sm:text-[26px]',
    subheading: 'text-lg',
    prose: 'text-[17px] leading-relaxed',
    subtext: 'text-[15px] leading-relaxed',
    code: 'text-[15px] leading-relaxed',
  },
};

export interface TutorialCategoryConfig {
  key: TutorialCategoryKey;
  scaffoldKey: keyof Pick<
    UiScaffoldTranslation,
    'catAiData' | 'catSecurityNet' | 'catMediaUi' | 'catSystemsDev' | 'catWebFintech'
  >;
  keywords: readonly string[];
}

export const TUTORIAL_CATEGORIES: readonly TutorialCategoryConfig[] = [
  {
    key: 'securityNet',
    scaffoldKey: 'catSecurityNet',
    keywords: [
      'antivirus',
      'ceh',
      'pentest',
      'sniffer',
      'reverseproxy',
      'usertcp',
      'soc-defense',
      'ethical-hacking',
    ],
  },
  {
    key: 'aiData',
    scaffoldKey: 'catAiData',
    keywords: [
      'ainotes',
      'aiprompts',
      'biometric',
      'excelcsv',
      'fraud',
      'search',
      'snakedetector',
      'translator',
    ],
  },
  {
    key: 'mediaUi',
    scaffoldKey: 'catMediaUi',
    keywords: [
      'aivideo',
      'animaker',
      'audiobook',
      'audioworkstation',
      'downloadereditor',
      'draw',
      'games',
      'recipebook',
      'signalfilter',
      'syncwatch',
      'whiteboard',
      'video',
      'recorder',
      'weatherdash',
    ],
  },
  {
    key: 'webFintech',
    scaffoldKey: 'catWebFintech',
    keywords: [
      'ecominsights',
      'expensetracker',
      'financedash',
      'inventory',
      'kanban',
      'matchengine',
      'shopapi',
      'socialmedia',
      'tracker',
      'webdev',
      'whatsapp',
      'nanasos',
    ],
  },
  {
    key: 'systemsDev',
    scaffoldKey: 'catSystemsDev',
    keywords: [],
  },
] as const;

export interface NavLinkConfig {
  href: string;
  scaffoldKey: keyof Pick<
    UiScaffoldTranslation,
    'navTutorials' | 'navLanguages' | 'navAudioTutor' | 'navWorkflow'
  >;
}

export const NAV_LINKS: readonly NavLinkConfig[] = [
  { href: '#tutorials-section', scaffoldKey: 'navTutorials' },
  { href: '#workspace-controls', scaffoldKey: 'navLanguages' },
  { href: '#audio-tutor-bar', scaffoldKey: 'navAudioTutor' },
  { href: '#getting-started-note', scaffoldKey: 'navWorkflow' },
] as const;

export const TTS_DEFAULTS = {
  defaultRate: 1.0,
  rateOptions: [0.85, 1, 1.15, 1.35] as const,
  maxChunkLength: 175,
  keepAliveIntervalMs: 10000,
  voicePollIntervalMs: 350,
  voiceMaxPolls: 10,
  silentAudioVolume: 0.01,
  // Minimal 0.25s silent PCM WAV data URI to keep mobile WebView & background audio sessions active
  silentWavDataUri:
    'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=',
} as const;

export const SVG_ASSETS: Record<
  | 'brandEmblem'
  | 'readingClock'
  | 'themePalette'
  | 'difficultyBeginner'
  | 'difficultyIntermediate'
  | 'difficultyAdvanced',
  SvgAssetDef
> = {
  brandEmblem: {
    id: 'kaybit-brand-emblem',
    viewBox: '0 0 24 24',
    paths: [
      {
        d: 'M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-11Z',
        stroke: 'currentColor',
        strokeWidth: 1.75,
        fill: 'none',
      },
      {
        d: 'M9 8v8M9 12l4.5-4M10.8 10.4L15 16',
        stroke: 'currentColor',
        strokeWidth: 1.9,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        fill: 'none',
      },
    ],
  },
  readingClock: {
    id: 'reading-clock',
    viewBox: '0 0 24 24',
    paths: [
      {
        d: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        fill: 'none',
      },
      {
        d: 'M12 7.5V12l3 1.75',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        fill: 'none',
      },
    ],
  },
  themePalette: {
    id: 'theme-palette',
    viewBox: '0 0 24 24',
    paths: [
      {
        d: 'M12 3a9 9 0 0 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.3-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A4.6 4.6 0 0 0 21 9.8C21 5.9 16.9 3 12 3Z',
        stroke: 'currentColor',
        strokeWidth: 1.75,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        fill: 'none',
      },
      {
        d: 'M7.5 10.5h.01M10.5 7.5h.01M14.5 7.5h.01M17 11h.01',
        stroke: 'currentColor',
        strokeWidth: 2.3,
        strokeLinecap: 'round',
        fill: 'none',
      },
    ],
  },
  difficultyBeginner: {
    id: 'difficulty-beginner',
    viewBox: '0 0 16 16',
    paths: [
      {
        d: 'M3 10.5v3M8 7v6.5M13 3.5v10',
        stroke: 'currentColor',
        strokeWidth: 1.9,
        strokeLinecap: 'round',
        opacity: 0.28,
        fill: 'none',
      },
      {
        d: 'M3 10.5v3',
        stroke: 'currentColor',
        strokeWidth: 2.1,
        strokeLinecap: 'round',
        fill: 'none',
      },
    ],
  },
  difficultyIntermediate: {
    id: 'difficulty-intermediate',
    viewBox: '0 0 16 16',
    paths: [
      {
        d: 'M13 3.5v10',
        stroke: 'currentColor',
        strokeWidth: 1.9,
        strokeLinecap: 'round',
        opacity: 0.28,
        fill: 'none',
      },
      {
        d: 'M3 10.5v3M8 7v6.5',
        stroke: 'currentColor',
        strokeWidth: 2.1,
        strokeLinecap: 'round',
        fill: 'none',
      },
    ],
  },
  difficultyAdvanced: {
    id: 'difficulty-advanced',
    viewBox: '0 0 16 16',
    paths: [
      {
        d: 'M3 10.5v3M8 7v6.5M13 3.5v10',
        stroke: 'currentColor',
        strokeWidth: 2.1,
        strokeLinecap: 'round',
        fill: 'none',
      },
    ],
  },
};

export const STANDALONE_HTML_TEMPLATE = {
  css: `:root{color-scheme:light;--ink:#17243a;--muted:#58677d;--line:#dce4ef;--blue:#2457c5;--white:#fff}*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:1rem}body{margin:0;background:#f4f7fb;color:var(--ink);font:16px/1.65 system-ui,-apple-system,"Segoe UI",sans-serif}.hero{padding:3rem max(1.25rem,calc((100vw - 1180px)/2));background:linear-gradient(125deg,#142443,#2457c5);color:white}.hero h1{font-size:clamp(2rem,4vw,3.4rem);line-height:1.1;margin:.25rem 0}.hero p{max-width:760px;color:#e3eaff}.layout{max-width:1180px;margin:2rem auto;padding:0 1rem;display:grid;grid-template-columns:280px minmax(0,1fr);gap:1.4rem}.sidebar{align-self:start;position:sticky;top:1rem;max-height:calc(100vh - 2rem);overflow:auto;background:white;border:1px solid var(--line);border-radius:14px;padding:1rem}.sidebar h2{font-size:1.15rem;margin:.1rem 0 .7rem}.sidebar input{width:100%;padding:.65rem .7rem;border:1px solid #c8d3e2;border-radius:8px;font:inherit}.toc{display:grid;gap:.25rem;margin-top:.7rem}.toc-link{padding:.35rem .5rem;border-radius:6px;color:#28416c;text-decoration:none;font-size:.9rem}.toc-link:hover{background:#edf3ff;color:#12368d}.content{min-width:0}.note{background:#fff8df;border:1px solid #eddc9b;border-radius:12px;padding:1rem 1.2rem;margin-bottom:1rem}.tutorial{background:white;border:1px solid var(--line);border-radius:14px;padding:clamp(1.2rem,3vw,2rem);margin-bottom:1.25rem}.eyebrow{font-size:.75rem;letter-spacing:.08em;font-weight:700;color:var(--blue)}.lead{color:var(--muted)}.codebox{border:1px solid #263a5b;border-radius:10px;overflow:hidden;margin:.6rem 0 1rem;background:#111b2b;direction:ltr;text-align:left}.codehead{display:flex;align-items:center;justify-content:space-between;padding:.45rem .7rem;background:#1b2c47;color:#d9e5ff;font-size:.83rem}.copy{border:1px solid #8296b5;border-radius:6px;background:#253c60;color:white;padding:.3rem .65rem;font:inherit;cursor:pointer}pre{margin:0;padding:1rem;overflow:auto;color:#e7f0ff;white-space:pre-wrap;overflow-wrap:anywhere}code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:.91em;direction:ltr;unicode-bidi:isolate}.resource-links{display:flex;gap:.5rem;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:1rem;margin-top:1.1rem}.resource-links a{color:var(--blue);border:1px solid #d5e0f0;border-radius:7px;padding:.3rem .55rem;text-decoration:none;font-size:.9rem}footer{text-align:center;color:var(--muted);padding:2rem 1rem}@media(max-width:850px){.layout{grid-template-columns:1fr}.sidebar{position:relative;top:auto;max-height:360px}}`,
} as const;
