export type TextDirection = 'ltr' | 'rtl';

export type RegionGroup = 'Source' | 'European' | 'African' | 'Asian' | 'Middle Eastern';

export interface LanguageOption {
  code: string;
  englishName: string;
  nativeName: string;
  regionGroup: RegionGroup;
  dir: TextDirection;
  bcp47Candidates: string[];
  ttsAnnotation: string;
}

export interface CodeBox {
  headerLabel: string;
  code: string;
}

export interface ResourceLink {
  label: string;
  href: string;
}

export interface ParsedTutorial {
  id: string;
  projectNumber: string;
  folderName: string;
  title: string;
  capabilitiesText: string;
  installCodeBox: CodeBox;
  verifyCodeBox: CodeBox;
  resourceLinks: ResourceLink[];
  searchBlob: string;
}

export interface ParsedKayBiTDocument {
  heroTitle: string;
  heroCountLabel: string;
  heroDescription: string;
  noteTitle: string;
  noteBody: string;
  footerText: string;
  tutorials: ParsedTutorial[];
}

export interface TutorialTranslationItem {
  id: string;
  title: string;
  capabilitiesText: string;
}

export interface SvgPathDef {
  d: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeLinecap?: 'round' | 'butt' | 'square';
  strokeLinejoin?: 'round' | 'miter' | 'bevel';
  opacity?: number;
}

export interface SvgAssetDef {
  id: string;
  viewBox: string;
  paths: SvgPathDef[];
}

export type TutorialFontScale = 'sm' | 'base' | 'lg';

export type UiThemeId = 'editorial' | 'technical' | 'warm' | 'dark' | 'vibrant';

export interface ThemeCssVariables {
  fontDisplay: string;
  fontBody: string;
  fontMono: string;
  bg: string;
  surface: string;
  surfaceMuted: string;
  surfaceAlt: string;
  border: string;
  borderSubtle: string;
  ink: string;
  inkMuted: string;
  accent: string;
  accentHover: string;
  accentInk: string;
  accentSoft: string;
  accentSoftInk: string;
  heroFrom: string;
  heroVia: string;
  heroTo: string;
  highlightBg: string;
  highlightInk: string;
  radiusCard: string;
  radiusBtn: string;
  cardPad: string;
  stackGap: string;
}

export interface ThemeVariationDef {
  id: UiThemeId;
  name: string;
  tagline: string;
  previewSwatches: readonly [string, string, string, string];
  isDark: boolean;
  cssVars: ThemeCssVariables;
}

export type TutorialCategoryKey =
  | 'aiData'
  | 'securityNet'
  | 'mediaUi'
  | 'systemsDev'
  | 'webFintech';

export type TutorialDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface TutorialComplexityRating {
  level: TutorialDifficulty;
  score: number;
  commandCount: number;
  moduleCount: number;
  summary: string;
}

export interface TutorialNoteSnippet {
  id: string;
  label: string;
  code: string;
  createdAt: number;
}

export interface TutorialPersonalNote {
  thoughts: string;
  snippets: TutorialNoteSnippet[];
  updatedAt: number;
}

export interface UiScaffoldTranslation {
  heroCountLabel: string;
  heroDescription: string;
  noteTitle: string;
  noteBody: string;
  footerText: string;
  sidebarHeading: string;
  searchPlaceholder: string;
  emptySearchText: string;
  navTutorials: string;
  navLanguages: string;
  navAudioTutor: string;
  navWorkflow: string;
  userGuideButton: string;
  projectLabel: string;
  minReadLabel: string;
  minBuildLabel: string;
  completedLabel: string;
  markCompleteButton: string;
  difficultyLabel: string;
  difficultyBeginner: string;
  difficultyIntermediate: string;
  difficultyAdvanced: string;
  readingProgressLabel: string;
  clearHistoryButton: string;
  dashboardHeading: string;
  catAiData: string;
  catSecurityNet: string;
  catMediaUi: string;
  catSystemsDev: string;
  catWebFintech: string;
  leadText: string;
  learningPathHeading: string;
  step1Title: string;
  step1Prefix: string;
  step2Title: string;
  step2Body: string;
  step3Title: string;
  step3Prefix: string;
  step3Suffix: string;
  step4Title: string;
  step4Body: string;
  copyInstallHeading: string;
  copyInstallDesc: string;
  copyInstallCodeHeader: string;
  copyVerifyHeading: string;
  copyVerifyDescPrefix: string;
  copyVerifyDescSuffix: string;
  copyVerifyCodeHeader: string;
  filesAndNextHeading: string;
  tip1: string;
  tip2: string;
  tip3: string;
  copyButton: string;
  copiedButton: string;
  allTutorialsTab: string;
  savedTutorialsTab: string;
  saveTutorialButton: string;
  savedTutorialButton: string;
  emptySavedText: string;
  fontSizeLabel: string;
  notesHeading: string;
  openNotesButton: string;
  hideNotesButton: string;
  thoughtsLabel: string;
  thoughtsPlaceholder: string;
  saveNotesButton: string;
  notesSavedLabel: string;
  snippetsHeading: string;
  snippetLabelPlaceholder: string;
  snippetCodePlaceholder: string;
  addSnippetButton: string;
  removeSnippetLabel: string;
  listenButton: string;
  pauseButton: string;
  resumeButton: string;
  stopButton: string;
  exportHtmlButton: string;
  exportNotesButton: string;
  exportMarkdownOption: string;
  exportJsonOption: string;
  themeSettingsButton: string;
  themeModalTitle: string;
  themeModalSubtitle: string;
  closeButton: string;
  browseProjectsButton: string;
  languageLabel: string;
  audioTutorLabel: string;
  backgroundAudioLabel: string;
}
