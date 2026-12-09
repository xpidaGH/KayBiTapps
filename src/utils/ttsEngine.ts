import { TTS_DEFAULTS } from '../data/appConfig';
import { LanguageOption } from '../types/tutorial';

export interface VoiceMatchResult {
  voice: SpeechSynthesisVoice | null;
  matchType: 'exact' | 'family' | 'regional-fallback' | 'default' | 'none';
  matchedLang: string;
  voiceLabel: string;
}

export function normalizeBcp47(tag: string): string {
  return tag.replace(/_/g, '-').trim().toLowerCase();
}

export function matchSystemVoice(
  language: LanguageOption,
  voices: SpeechSynthesisVoice[]
): VoiceMatchResult {
  if (!voices || voices.length === 0) {
    return {
      voice: null,
      matchType: 'none',
      matchedLang: language.bcp47Candidates[0] || language.code,
      voiceLabel: `System voice (${language.bcp47Candidates[0] || language.code})`,
    };
  }

  const primaryBase = normalizeBcp47(language.bcp47Candidates[0] || language.code).split('-')[0];

  // 1. Exact candidate match (prefer localService / non-compact voices)
  for (let i = 0; i < language.bcp47Candidates.length; i++) {
    const candidate = normalizeBcp47(language.bcp47Candidates[i]);
    const exactMatches = voices.filter((v) => normalizeBcp47(v.lang) === candidate);
    if (exactMatches.length > 0) {
      const preferred = exactMatches.find((v) => v.localService) ?? exactMatches[0];
      const isPrimaryFamily = candidate.split('-')[0] === primaryBase;
      return {
        voice: preferred,
        matchType: i === 0 ? 'exact' : isPrimaryFamily ? 'family' : 'regional-fallback',
        matchedLang: preferred.lang,
        voiceLabel: `${preferred.name} (${preferred.lang})`,
      };
    }
  }

  // 2. Prefix / language-family match
  for (let i = 0; i < language.bcp47Candidates.length; i++) {
    const candidateBase = normalizeBcp47(language.bcp47Candidates[i]).split('-')[0];
    const familyMatches = voices.filter((v) => {
      const vNorm = normalizeBcp47(v.lang);
      return vNorm === candidateBase || vNorm.startsWith(`${candidateBase}-`);
    });
    if (familyMatches.length > 0) {
      const preferred = familyMatches.find((v) => v.localService) ?? familyMatches[0];
      return {
        voice: preferred,
        matchType: candidateBase === primaryBase ? 'family' : 'regional-fallback',
        matchedLang: preferred.lang,
        voiceLabel: `${preferred.name} (${preferred.lang})`,
      };
    }
  }

  // 3. System default fallback
  const fallbackVoice = voices.find((v) => v.default) ?? voices[0];
  return {
    voice: fallbackVoice,
    matchType: 'default',
    matchedLang: language.bcp47Candidates[0] || language.code,
    voiceLabel: `${fallbackVoice.name} (${fallbackVoice.lang} fallback)`,
  };
}

export function cleanTextForSpeech(input: string): string {
  return input
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[#*_~|>]/g, ' ')
    .replace(/[·•]/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function splitTextIntoSpeechChunks(
  rawText: string,
  maxLen: number = TTS_DEFAULTS.maxChunkLength
): string[] {
  const cleaned = cleanTextForSpeech(rawText);
  if (!cleaned) return [];

  // Split on sentence boundaries across Latin, CJK, Devanagari, Arabic scripts
  const rawSentences = cleaned
    .split(/(?<=[.!?।。！？؛؟])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];

  for (const sentence of rawSentences) {
    if (sentence.length <= maxLen) {
      chunks.push(sentence);
      continue;
    }

    // Sub-split long sentences at commas/colons/spaces
    const subParts = sentence.split(/(?<=[,;،、:])\s+/);
    let current = '';
    for (const part of subParts) {
      if ((current + ' ' + part).trim().length <= maxLen) {
        current = (current + ' ' + part).trim();
      } else {
        if (current) chunks.push(current);
        if (part.length <= maxLen) {
          current = part;
        } else {
          const words = part.split(/\s+/);
          let line = '';
          for (const w of words) {
            if ((line + ' ' + w).trim().length <= maxLen) {
              line = (line + ' ' + w).trim();
            } else {
              if (line) chunks.push(line);
              line = w;
            }
          }
          current = line;
        }
      }
    }
    if (current) chunks.push(current);
  }

  return chunks;
}
