import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { DEFAULT_ENGLISH_SCAFFOLD, getLanguageByCode } from './src/data/languages';
import { parseKayBiTappsHtml } from './src/utils/parseKayBiTappsHtml';
import {
  ParsedKayBiTDocument,
  TutorialTranslationItem,
  UiScaffoldTranslation,
} from './src/types/tutorial';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SOURCE_HTML_PATH = path.resolve(__dirname, 'public/assets/aistudio/KayBiTapps_9cd8e5b2.html');
const USER_GUIDE_PATH = path.resolve(__dirname, 'public/USER_GUIDE.md');
const CACHE_DIR = path.resolve(__dirname, '.cache/translations');

const memoryScaffoldCache = new Map<string, UiScaffoldTranslation>();
const memoryTutorialCache = new Map<string, Record<string, TutorialTranslationItem>>();
const memoryUserGuideCache = new Map<string, string>();

let cachedSourceDoc: ParsedKayBiTDocument | null = null;

function ensureCacheDir(): void {
  try {
    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    }
  } catch {
    // Fallback to in-memory cache if filesystem is read-only
  }
}

function readDiskCache<T>(filename: string): T | null {
  try {
    const filePath = path.join(CACHE_DIR, filename);
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(raw) as T;
    }
  } catch {
    // Ignore cache read failures
  }
  return null;
}

function writeDiskCache(filename: string, data: unknown): void {
  try {
    ensureCacheDir();
    const filePath = path.join(CACHE_DIR, filename);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch {
    // Ignore cache write failures
  }
}

function hasAllScaffoldKeys(
  cached: UiScaffoldTranslation | null | undefined
): cached is UiScaffoldTranslation {
  if (!cached) return false;
  return (Object.keys(DEFAULT_ENGLISH_SCAFFOLD) as (keyof UiScaffoldTranslation)[]).every(
    (key) => typeof cached[key] === 'string' && cached[key].trim().length > 0
  );
}

function getSourceDocument(): ParsedKayBiTDocument {
  if (!cachedSourceDoc) {
    const rawHtml = fs.readFileSync(SOURCE_HTML_PATH, 'utf-8');
    cachedSourceDoc = parseKayBiTappsHtml(rawHtml);
  }
  return cachedSourceDoc;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server. Please configure it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes('429') ||
        msg.includes('503') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('timeout');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      const delayMs = Math.min(4000, 600 * Math.pow(2, attempt - 1));
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastErr;
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 500, message: raw };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403') || raw.includes('400')) {
    return {
      status: 400,
      message: 'Translation API key error. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Translation rate limit reached. Please wait a moment and try again.',
    };
  }
  return { status: 500, message: raw || 'Translation request failed.' };
}

function maskMarkdownCode(markdown: string): {
  masked: string;
  fencedBlocks: string[];
  inlineCodes: string[];
} {
  const fencedBlocks: string[] = [];
  const inlineCodes: string[] = [];

  let masked = markdown.replace(/```[\s\S]*?```/g, (match) => {
    const idx = fencedBlocks.length;
    fencedBlocks.push(match);
    return `[[FENCED_CODE_${idx}]]`;
  });

  masked = masked.replace(/`[^`\n]+`/g, (match) => {
    const idx = inlineCodes.length;
    inlineCodes.push(match);
    return `[[INLINE_CODE_${idx}]]`;
  });

  return { masked, fencedBlocks, inlineCodes };
}

function restoreMarkdownCode(
  translated: string,
  fencedBlocks: string[],
  inlineCodes: string[]
): string {
  let restored = translated;
  fencedBlocks.forEach((block, idx) => {
    const token = `[[FENCED_CODE_${idx}]]`;
    restored = restored.split(token).join(block);
  });
  inlineCodes.forEach((code, idx) => {
    const token = `[[INLINE_CODE_${idx}]]`;
    restored = restored.split(token).join(code);
  });
  return restored;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.get('/api/source', (_req: Request, res: Response) => {
    try {
      const doc = getSourceDocument();
      res.json(doc);
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.get('/api/translations/:lang', (req: Request, res: Response) => {
    const langCode = String(req.params.lang || 'en').toLowerCase();
    if (langCode === 'en') {
      res.json({ scaffold: DEFAULT_ENGLISH_SCAFFOLD, tutorials: {} });
      return;
    }

    let scaffold = memoryScaffoldCache.get(langCode) ?? null;
    if (!scaffold) {
      scaffold = readDiskCache<UiScaffoldTranslation>(`scaffold-${langCode}.json`);
    }
    if (!hasAllScaffoldKeys(scaffold)) {
      memoryScaffoldCache.delete(langCode);
      scaffold = null;
    } else {
      memoryScaffoldCache.set(langCode, scaffold);
    }

    let tutorials = memoryTutorialCache.get(langCode) ?? null;
    if (!tutorials) {
      tutorials = readDiskCache<Record<string, TutorialTranslationItem>>(`tutorials-${langCode}.json`);
      if (tutorials) memoryTutorialCache.set(langCode, tutorials);
    }

    res.json({
      scaffold,
      tutorials: tutorials ?? {},
    });
  });

  app.post('/api/translate/scaffold', async (req: Request, res: Response) => {
    try {
      const langCode = String(req.body?.lang || '').toLowerCase();
      if (!langCode || langCode === 'en') {
        res.json({ scaffold: DEFAULT_ENGLISH_SCAFFOLD });
        return;
      }

      const langInfo = getLanguageByCode(langCode);
      const cached =
        memoryScaffoldCache.get(langCode) ??
        readDiskCache<UiScaffoldTranslation>(`scaffold-${langCode}.json`);

      if (hasAllScaffoldKeys(cached)) {
        memoryScaffoldCache.set(langCode, cached);
        res.json({ scaffold: cached });
        return;
      }

      const ai = getGeminiClient();
      const keys = Object.keys(DEFAULT_ENGLISH_SCAFFOLD) as (keyof UiScaffoldTranslation)[];
      const properties: Record<string, { type: Type; description: string }> = {};
      for (const k of keys) {
        properties[k] = {
          type: Type.STRING,
          description: `Translation of "${k}" into ${langInfo.englishName} (${langInfo.nativeName})`,
        };
      }

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: [
            `Translate every value in this JSON object from English into ${langInfo.englishName} (${langInfo.nativeName}).`,
            `Rules:`,
            `- Keep brand names ("KayBiTapps", "KayBiT", "PowerShell", "README", "package.json") untouched.`,
            `- Keep the exact JSON keys.`,
            `- Use natural, clear, student-friendly academic wording in ${langInfo.englishName}.`,
            `Source JSON:`,
            JSON.stringify(DEFAULT_ENGLISH_SCAFFOLD, null, 2),
          ].join('\n'),
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties,
              required: keys,
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim()) as UiScaffoldTranslation;
      memoryScaffoldCache.set(langCode, parsed);
      writeDiskCache(`scaffold-${langCode}.json`, parsed);
      res.json({ scaffold: parsed });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/translate/tutorials', async (req: Request, res: Response) => {
    try {
      const langCode = String(req.body?.lang || '').toLowerCase();
      const items = (req.body?.items ?? []) as TutorialTranslationItem[];

      if (!langCode || langCode === 'en') {
        res.json({ items });
        return;
      }
      if (!Array.isArray(items) || items.length === 0) {
        res.json({ items: [] });
        return;
      }

      const langInfo = getLanguageByCode(langCode);
      let existingMap =
        memoryTutorialCache.get(langCode) ??
        readDiskCache<Record<string, TutorialTranslationItem>>(`tutorials-${langCode}.json`) ??
        {};

      const missingItems = items.filter((item) => !existingMap[item.id]);
      if (missingItems.length === 0) {
        const result = items.map((item) => existingMap[item.id]);
        res.json({ items: result });
        return;
      }

      const ai = getGeminiClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: [
            `Translate each tutorial's "title" and "capabilitiesText" into ${langInfo.englishName} (${langInfo.nativeName}) for international software engineering students.`,
            `STRICT PRESERVATION RULES:`,
            `1. NEVER translate or alter project identifiers or code identifiers such as KayBiT_*, KBT_*, AInotes, PolyMesh, PolyNote, NanaSOS, WeatherDash, ApexCore, Aegis Ledger, CyberOps Academy, FinanceContext.tsx, addTransaction, README.md, USER_GUIDE.md, package.json, server.ts, index.html.`,
            `2. NEVER alter technical acronyms or CLI/programming terms like API, REST, IDE, DSP, WASM, AST, RTL, TTS, CLI, TCP/IP, HTTP, DRM, POS, NIDS, CTF, Docker, Go, Rust, Python, React, TypeScript, PowerShell, WebSocket, OpenAPI.`,
            `3. Keep the "id" field exact and unchanged.`,
            `4. Keep the bullet separator "·" between capability phrases.`,
            `Input JSON array:`,
            JSON.stringify(missingItems),
          ].join('\n'),
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  capabilitiesText: { type: Type.STRING },
                },
                required: ['id', 'title', 'capabilitiesText'],
              },
            },
          },
        })
      );

      const translatedList = JSON.parse((response.text ?? '[]').trim()) as TutorialTranslationItem[];
      const nextMap = { ...existingMap };
      for (const item of translatedList) {
        if (item.id) {
          nextMap[item.id] = item;
        }
      }

      memoryTutorialCache.set(langCode, nextMap);
      writeDiskCache(`tutorials-${langCode}.json`, nextMap);

      const result = items.map((item) => nextMap[item.id] ?? item);
      res.json({ items: result });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.get('/api/user-guide', async (req: Request, res: Response) => {
    try {
      const langCode = String(req.query.lang || 'en').toLowerCase();
      const sourceMarkdown = fs.readFileSync(USER_GUIDE_PATH, 'utf-8');

      if (langCode === 'en') {
        res.json({ lang: 'en', markdown: sourceMarkdown });
        return;
      }

      const cached =
        memoryUserGuideCache.get(langCode) ??
        readDiskCache<{ markdown: string }>(`user-guide-${langCode}.json`)?.markdown;

      if (cached) {
        memoryUserGuideCache.set(langCode, cached);
        res.json({ lang: langCode, markdown: cached });
        return;
      }

      const langInfo = getLanguageByCode(langCode);
      const { masked, fencedBlocks, inlineCodes } = maskMarkdownCode(sourceMarkdown);

      const ai = getGeminiClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: [
            `Translate the following Markdown User Guide into ${langInfo.englishName} (${langInfo.nativeName}) for international students.`,
            `CRITICAL RULES:`,
            `1. Do NOT translate, modify, split, or remove ANY placeholder token formatted like [[FENCED_CODE_0]] or [[INLINE_CODE_0]]. Keep every placeholder token verbatim and in its exact structural place.`,
            `2. Preserve all Markdown headings (#, ##, ###), bullet lists (-), numbered lists (1.), bold (**...**), italic (*...*), and horizontal rules (---).`,
            `3. Keep brand names ("KayBiTapps", "KayBiT", "PowerShell", "Android WebView", "iOS WKWebView", "Media Session") accurate.`,
            `4. Return ONLY the translated Markdown text (no surrounding quotes or extra commentary).`,
            ``,
            masked,
          ].join('\n'),
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      const translatedMasked = (response.text ?? '').trim();
      if (!translatedMasked) {
        throw new Error('Received empty User Guide translation from model.');
      }

      const finalMarkdown = restoreMarkdownCode(translatedMasked, fencedBlocks, inlineCodes);
      memoryUserGuideCache.set(langCode, finalMarkdown);
      writeDiskCache(`user-guide-${langCode}.json`, { markdown: finalMarkdown });

      res.json({ lang: langCode, markdown: finalMarkdown });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KayBiTapps server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start KayBiTapps server:', err);
  process.exit(1);
});
