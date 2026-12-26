import { useCallback, useEffect, useRef, useState } from 'react';

export interface WordTiming {
  word: string;
  startSec: number;
  endSec: number;
}

interface NarrationResponse {
  audioUrl: string;
  mimeType: string;
  durationSec: number;
  wordTimings: WordTiming[];
  error?: string;
}

interface UseServerNarrationOptions {
  text: string;
  language: string;
  voice?: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
}

export function useServerNarration({
  text,
  language,
  voice = 'Kore',
}: UseServerNarrationOptions) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const loadedKeyRef = useRef<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeedState] = useState(1);
  const [muted, setMuted] = useState(false);
  const [wordTimings, setWordTimings] = useState<WordTiming[]>([]);
  const [activeWordIndex, setActiveWordIndex] = useState(-1);
  const [error, setError] = useState<string | null>(null);

  const cacheKey = `${language}:${voice}:${text.trim()}`;

  const stopAudio = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    setIsPlaying(false);
    setCurrentTime(0);
    setActiveWordIndex(-1);
  }, []);

  // Reset audio whenever text/language changes
  useEffect(() => {
    loadedKeyRef.current = null;
    setError(null);
    setWordTimings([]);
    setDuration(0);
    stopAudio();
    return () => stopAudio();
  }, [cacheKey, stopAudio]);

  // Real-time word tracking while audio plays
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const tick = () => {
      const audio = audioRef.current;
      if (audio) {
        const t = audio.currentTime;
        setCurrentTime(t);
        if (wordTimings.length > 0) {
          let found = -1;
          for (let i = 0; i < wordTimings.length; i += 1) {
            if (t >= wordTimings[i].startSec) {
              found = i;
            } else {
              break;
            }
          }
          setActiveWordIndex(found);
        }
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying, wordTimings]);

  const ensureLoaded = useCallback(async (): Promise<HTMLAudioElement | null> => {
    if (audioRef.current && loadedKeyRef.current === cacheKey) {
      return audioRef.current;
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/audio/narrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language, voice }),
      });

      const payload = (await response.json()) as NarrationResponse;
      if (!response.ok || !payload.audioUrl) {
        throw new Error(payload.error || 'Failed to load server audio narration.');
      }

      const audio = new Audio(payload.audioUrl);
      audio.playbackRate = playbackSpeed;
      audio.muted = muted;

      audio.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setDuration(audio.duration);
        }
      });
      audio.addEventListener('ended', () => {
        setIsPlaying(false);
        setCurrentTime(payload.durationSec);
        setActiveWordIndex(payload.wordTimings.length - 1);
      });
      audio.addEventListener('pause', () => {
        setIsPlaying(false);
      });
      audio.addEventListener('play', () => {
        setIsPlaying(true);
      });

      audioRef.current = audio;
      loadedKeyRef.current = cacheKey;
      setDuration(payload.durationSec);
      setWordTimings(payload.wordTimings);
      return audio;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to reach narration server.';
      setError(msg);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [cacheKey, text, language, voice, playbackSpeed, muted]);

  const togglePlay = useCallback(async () => {
    if (isLoading) return;
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      return;
    }
    const audio = await ensureLoaded();
    if (!audio) return;
    if (audio.ended || (duration > 0 && audio.currentTime >= duration - 0.1)) {
      audio.currentTime = 0;
      setActiveWordIndex(0);
    }
    try {
      await audio.play();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Playback blocked by browser.');
    }
  }, [isLoading, isPlaying, ensureLoaded, duration]);

  const restart = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) {
      setCurrentTime(0);
      setActiveWordIndex(-1);
      return;
    }
    audio.currentTime = 0;
    setCurrentTime(0);
    setActiveWordIndex(isPlaying ? 0 : -1);
  }, [isPlaying]);

  const seek = useCallback(
    (timeSec: number) => {
      const clamped = Math.max(0, Math.min(duration || timeSec, timeSec));
      setCurrentTime(clamped);
      if (audioRef.current) {
        audioRef.current.currentTime = clamped;
      }
      if (wordTimings.length > 0) {
        let found = -1;
        for (let i = 0; i < wordTimings.length; i += 1) {
          if (clamped >= wordTimings[i].startSec) found = i;
          else break;
        }
        setActiveWordIndex(found);
      }
    },
    [duration, wordTimings]
  );

  const seekToWord = useCallback(
    async (wordIndex: number) => {
      const audio = await ensureLoaded();
      if (!audio) return;
      const timing = wordTimings[wordIndex];
      const targetTime = timing
        ? timing.startSec
        : duration > 0
          ? (wordIndex / Math.max(1, text.trim().split(/\s+/).length)) * duration
          : 0;
      audio.currentTime = targetTime;
      setCurrentTime(targetTime);
      setActiveWordIndex(wordIndex);
      try {
        await audio.play();
      } catch {
        // Ignore play interruption
      }
    },
    [ensureLoaded, wordTimings, duration, text]
  );

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (audioRef.current) audioRef.current.muted = next;
      return next;
    });
  }, []);

  const cycleSpeed = useCallback(() => {
    const speeds = [1, 1.25, 1.5, 2];
    setPlaybackSpeedState((prev) => {
      const next = speeds[(speeds.indexOf(prev) + 1) % speeds.length];
      if (audioRef.current) audioRef.current.playbackRate = next;
      return next;
    });
  }, []);

  return {
    isLoading,
    isPlaying,
    currentTime,
    duration,
    playbackSpeed,
    muted,
    activeWordIndex,
    wordTimings,
    error,
    togglePlay,
    restart,
    seek,
    seekToWord,
    toggleMute,
    cycleSpeed,
  };
}
