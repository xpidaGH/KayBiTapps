import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TTS_DEFAULTS } from '../data/appConfig';
import { LanguageOption } from '../types/tutorial';
import {
  VoiceMatchResult,
  matchSystemVoice,
  splitTextIntoSpeechChunks,
} from '../utils/ttsEngine';

export type TtsStatus = 'idle' | 'speaking' | 'paused' | 'unsupported' | 'error';

export interface SpeakPayload {
  id: string;
  title: string;
  text: string;
}

interface UseSpeechSynthesisOptions {
  language: LanguageOption;
}

export function useSpeechSynthesis({ language }: UseSpeechSynthesisOptions) {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [status, setStatus] = useState<TtsStatus>(isSupported ? 'idle' : 'unsupported');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeTitle, setActiveTitle] = useState<string>('');
  const [rate, setRate] = useState<number>(TTS_DEFAULTS.defaultRate);
  const [backgroundAudioEnabled, setBackgroundAudioEnabled] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ current: number; total: number }>({
    current: 0,
    total: 0,
  });

  const chunksRef = useRef<string[]>([]);
  const chunkIndexRef = useRef<number>(0);
  const statusRef = useRef<TtsStatus>(status);
  const rateRef = useRef<number>(rate);
  const sessionTokenRef = useRef<number>(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const silentAudioElRef = useRef<HTMLAudioElement | null>(null);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);
  const keepAliveIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  // Load voices with cross-browser polling fallback (Safari & Android WebView)
  useEffect(() => {
    if (!isSupported) return;

    const updateVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list && list.length > 0) {
        setVoices(list);
      }
    };

    updateVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', updateVoices);

    let pollCount = 0;
    const pollTimer = window.setInterval(() => {
      pollCount++;
      updateVoices();
      if (pollCount >= TTS_DEFAULTS.voiceMaxPolls) {
        window.clearInterval(pollTimer);
      }
    }, TTS_DEFAULTS.voicePollIntervalMs);

    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', updateVoices);
      window.clearInterval(pollTimer);
    };
  }, [isSupported]);

  const voiceMatch: VoiceMatchResult = useMemo(
    () => matchSystemVoice(language, voices),
    [language, voices]
  );

  const releaseBackgroundLocks = useCallback(() => {
    if (keepAliveIntervalRef.current !== null) {
      window.clearInterval(keepAliveIntervalRef.current);
      keepAliveIntervalRef.current = null;
    }
    if (silentAudioElRef.current) {
      try {
        silentAudioElRef.current.pause();
      } catch {
        // ignore
      }
    }
    if (wakeLockRef.current) {
      wakeLockRef.current.release().catch(() => {});
      wakeLockRef.current = null;
    }
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.playbackState = 'none';
      } catch {
        // ignore
      }
    }
  }, []);

  const activateBackgroundAudio = useCallback(async (title: string): Promise<boolean> => {
    try {
      // 1. Unlock Web Audio API context on user gesture
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        if (audioCtxRef.current.state === 'suspended') {
          await audioCtxRef.current.resume();
        }
        // Play a tiny sub-audible oscillator tick to secure OS audio focus
        const osc = audioCtxRef.current.createOscillator();
        const gain = audioCtxRef.current.createGain();
        gain.gain.value = 0.00001;
        osc.connect(gain);
        gain.connect(audioCtxRef.current.destination);
        osc.start();
        osc.stop(audioCtxRef.current.currentTime + 0.05);
      }

      // 2. Hidden inline silent audio loop for mobile WebView background persistence
      if (!silentAudioElRef.current) {
        const audio = document.createElement('audio');
        audio.src = TTS_DEFAULTS.silentWavDataUri;
        audio.loop = true;
        audio.volume = TTS_DEFAULTS.silentAudioVolume;
        audio.setAttribute('playsinline', 'true');
        audio.setAttribute('webkit-playsinline', 'true');
        silentAudioElRef.current = audio;
      }
      await silentAudioElRef.current.play().catch(() => {});

      // 3. Request screen wake lock if available
      if ('wakeLock' in navigator && !wakeLockRef.current) {
        const navWithWake = navigator as Navigator & {
          wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
        };
        wakeLockRef.current = (await navWithWake.wakeLock?.request('screen').catch(() => null)) ?? null;
      }

      // 4. Register Media Session metadata for lock-screen / tray controls
      if ('mediaSession' in navigator && typeof MediaMetadata !== 'undefined') {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: title || 'KayBiTapps Audio Tutor',
          artist: 'KayBiTapps',
          album: `${language.nativeName} (${language.englishName})`,
        });
        navigator.mediaSession.playbackState = 'playing';
      }

      setBackgroundAudioEnabled(true);
      return true;
    } catch {
      return false;
    }
  }, [language.englishName, language.nativeName]);

  const stop = useCallback(() => {
    sessionTokenRef.current += 1;
    if (isSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    chunksRef.current = [];
    chunkIndexRef.current = 0;
    setProgress({ current: 0, total: 0 });
    setActiveId(null);
    setActiveTitle('');
    setErrorMsg(null);
    setStatus(isSupported ? 'idle' : 'unsupported');
    releaseBackgroundLocks();
  }, [isSupported, releaseBackgroundLocks]);

  const speakChunkAt = useCallback(
    (index: number, token: number) => {
      if (!isSupported) return;
      if (token !== sessionTokenRef.current) return;

      const chunks = chunksRef.current;
      if (index >= chunks.length) {
        setStatus('idle');
        setActiveId(null);
        setActiveTitle('');
        setProgress({ current: 0, total: 0 });
        releaseBackgroundLocks();
        return;
      }

      chunkIndexRef.current = index;
      setProgress({ current: index + 1, total: chunks.length });

      const utterance = new SpeechSynthesisUtterance(chunks[index]);
      utterance.rate = rateRef.current;
      utterance.pitch = 1.0;

      if (voiceMatch.voice) {
        utterance.voice = voiceMatch.voice;
        utterance.lang = voiceMatch.voice.lang;
      } else {
        utterance.lang = language.bcp47Candidates[0] || language.code;
      }

      utterance.onend = () => {
        if (token !== sessionTokenRef.current) return;
        if (statusRef.current === 'paused') return;
        speakChunkAt(index + 1, token);
      };

      utterance.onerror = (event) => {
        if (token !== sessionTokenRef.current) return;
        if (event.error === 'interrupted' || event.error === 'canceled') {
          return;
        }
        setErrorMsg(`Speech playback error (${event.error}).`);
        setStatus('error');
        releaseBackgroundLocks();
      };

      window.speechSynthesis.speak(utterance);
    },
    [isSupported, language.bcp47Candidates, language.code, releaseBackgroundLocks, voiceMatch.voice]
  );

  const speak = useCallback(
    async (payload: SpeakPayload) => {
      if (!isSupported) {
        setStatus('unsupported');
        setErrorMsg('Native text-to-speech (window.speechSynthesis) is not available in this browser.');
        return;
      }

      const chunks = splitTextIntoSpeechChunks(payload.text);
      if (chunks.length === 0) return;

      sessionTokenRef.current += 1;
      const token = sessionTokenRef.current;

      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }

      setErrorMsg(null);
      setActiveId(payload.id);
      setActiveTitle(payload.title);
      chunksRef.current = chunks;
      chunkIndexRef.current = 0;
      setStatus('speaking');
      statusRef.current = 'speaking';

      await activateBackgroundAudio(payload.title);

      // Keep-alive workaround for Chrome desktop 15-second synthesis freeze
      if (keepAliveIntervalRef.current !== null) {
        window.clearInterval(keepAliveIntervalRef.current);
      }
      keepAliveIntervalRef.current = window.setInterval(() => {
        if (
          statusRef.current === 'speaking' &&
          window.speechSynthesis.speaking &&
          !window.speechSynthesis.paused
        ) {
          try {
            window.speechSynthesis.pause();
            window.speechSynthesis.resume();
          } catch {
            // ignore on browsers where pause/resume is unsupported
          }
        }
      }, TTS_DEFAULTS.keepAliveIntervalMs);

      // Slight delay after cancel() prevents dropped utterances in Safari & Android WebView
      window.setTimeout(() => {
        if (token === sessionTokenRef.current) {
          speakChunkAt(0, token);
        }
      }, 60);
    },
    [activateBackgroundAudio, isSupported, speakChunkAt]
  );

  const pause = useCallback(() => {
    if (!isSupported || statusRef.current !== 'speaking') return;
    setStatus('paused');
    statusRef.current = 'paused';
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.playbackState = 'paused';
      } catch {
        // ignore
      }
    }
    // Cancel current utterance cleanly while keeping chunkIndexRef so resume works reliably on Android WebView & Safari
    sessionTokenRef.current += 1;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }, [isSupported]);

  const resume = useCallback(async () => {
    if (!isSupported || statusRef.current !== 'paused') return;
    if (chunksRef.current.length === 0) return;

    sessionTokenRef.current += 1;
    const token = sessionTokenRef.current;
    setStatus('speaking');
    statusRef.current = 'speaking';
    await activateBackgroundAudio(activeTitle);

    window.setTimeout(() => {
      if (token === sessionTokenRef.current) {
        speakChunkAt(chunkIndexRef.current, token);
      }
    }, 50);
  }, [activateBackgroundAudio, activeTitle, isSupported, speakChunkAt]);

  const toggleBackgroundAudioPermission = useCallback(async () => {
    if (backgroundAudioEnabled) {
      setBackgroundAudioEnabled(false);
      if (statusRef.current !== 'speaking') {
        releaseBackgroundLocks();
      }
    } else {
      await activateBackgroundAudio(activeTitle || 'KayBiTapps Audio Tutor');
    }
  }, [activateBackgroundAudio, activeTitle, backgroundAudioEnabled, releaseBackgroundLocks]);

  // Wire OS MediaSession lock-screen controls
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.setActionHandler('play', () => {
        resume();
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        pause();
      });
      navigator.mediaSession.setActionHandler('stop', () => {
        stop();
      });
    } catch {
      // Some WebViews do not support all MediaSession action handlers
    }
  }, [pause, resume, stop]);

  useEffect(() => {
    return () => {
      sessionTokenRef.current += 1;
      if (isSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
      releaseBackgroundLocks();
    };
  }, [isSupported, releaseBackgroundLocks]);

  return {
    isSupported,
    status,
    activeId,
    activeTitle,
    rate,
    setRate,
    voiceMatch,
    voicesCount: voices.length,
    backgroundAudioEnabled,
    toggleBackgroundAudioPermission,
    progress,
    errorMsg,
    speak,
    pause,
    resume,
    stop,
  };
}
