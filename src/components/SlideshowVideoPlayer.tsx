import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Cog,
  Compass,
  FileSpreadsheet,
  FileText,
  Filter,
  Handshake,
  Landmark,
  Layers,
  Leaf,
  Lightbulb,
  Loader2,
  Lock,
  Maximize2,
  Megaphone,
  Minimize2,
  Pause,
  Play,
  RectangleHorizontal,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Scale,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Unlock,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import heroArt from '../assets/images/business_plan_hero_1798029423055.jpg';
import blueprintArt from '../assets/images/business_blueprint_concept_1798029422036.jpg';
import stakeholdersArt from '../assets/images/stakeholders_matrix_1798029422500.jpg';
import executionArt from '../assets/images/execution_finance_1798029424026.jpg';
import assignmentArt from '../assets/images/assignment_checklist_1798029423257.jpg';
import vpHeroArt from '../assets/images/value_prop_hero_1798032980902.jpg';
import vpCanvasArt from '../assets/images/value_prop_canvas_1798032981486.jpg';
import tamSamSomArt from '../assets/images/tam_sam_som_1798032982446.jpg';
import compMatrixArt from '../assets/images/competitive_matrix_1798032984669.jpg';
import type { BusinessPlanIntroSlide } from '../data/businessPlanIntroSlides';

const SLIDE_ART_MAP: Record<string, string> = {
  'vp-hero': vpHeroArt,
  'vp-canvas': vpCanvasArt,
  'tam-sam-som': tamSamSomArt,
  'comp-matrix': compMatrixArt,
  stakeholders: stakeholdersArt,
  execution: executionArt,
  blueprint: blueprintArt,
  assignment: assignmentArt,
};
import type { WordTiming } from '../hooks/useServerNarration';
import { formatTimeSec } from '../utils/lessonData';

interface CachedSlideAudio {
  audioUrl: string;
  durationSec: number;
  wordTimings: WordTiming[];
}

interface NarrationApiResponse {
  audioUrl: string;
  mimeType: string;
  durationSec: number;
  wordTimings: WordTiming[];
  error?: string;
}

interface SlideshowVideoPlayerProps {
  slides: BusinessPlanIntroSlide[];
  courseTitle: string;
  lessonTitle: string;
  instructorName: string;
  language: string;
  isCompleted: boolean;
  strictVideoLock: boolean;
  skipLockEnabled: boolean;
  theaterMode: boolean;
  onToggleSkipLock: () => void;
  onToggleTheaterMode: () => void;
  onComplete: () => void;
  onNotify: (msg: string) => void;
  onSlideStateChange?: (state: {
    slideIndex: number;
    globalTimeSec: number;
    totalDurationSec: number;
    activeWordIndex: number;
    isPlaying: boolean;
  }) => void;
  jumpRequest?: { slideIndex: number; nonce: number } | null;
}

const SPEEDS = [1, 1.25, 1.5, 2] as const;

export function SlideshowVideoPlayer({
  slides,
  courseTitle,
  lessonTitle,
  instructorName,
  language,
  isCompleted,
  strictVideoLock,
  skipLockEnabled,
  theaterMode,
  onToggleSkipLock,
  onToggleTheaterMode,
  onComplete,
  onNotify,
  onSlideStateChange,
  jumpRequest,
}: SlideshowVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCacheRef = useRef<Map<string, CachedSlideAudio>>(new Map());
  const inFlightRef = useRef<Map<string, Promise<CachedSlideAudio | null>>>(new Map());
  const completedRef = useRef(isCompleted);
  const slideIndexRef = useRef(0);
  const wantPlayRef = useRef(false);

  const [slideIndex, setSlideIndex] = useState(0);
  const [slideDurations, setSlideDurations] = useState<number[]>(() =>
    slides.map((s) => s.estimatedSec)
  );
  const [slideCurrentTime, setSlideCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [wordTimings, setWordTimings] = useState<WordTiming[]>([]);
  const [activeWordIndex, setActiveWordIndex] = useState(-1);
  const [muted, setMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [subtitlesOn, setSubtitlesOn] = useState(true);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [maxReachedSlide, setMaxReachedSlide] = useState(0);
  const [maxWatchedGlobalSec, setMaxWatchedGlobalSec] = useState(0);

  completedRef.current = isCompleted;
  slideIndexRef.current = slideIndex;

  const isFirstWatchLocked = (strictVideoLock || skipLockEnabled) && !isCompleted;

  const currentSlide = slides[slideIndex] ?? slides[0];
  const slideWords = useMemo(
    () => currentSlide.narration.trim().split(/\s+/).filter(Boolean),
    [currentSlide.narration]
  );

  const slideOffsets = useMemo(() => {
    const offsets: number[] = [];
    let acc = 0;
    for (const d of slideDurations) {
      offsets.push(acc);
      acc += d;
    }
    return offsets;
  }, [slideDurations]);

  const totalDurationSec = useMemo(
    () => Math.max(1, slideDurations.reduce((sum, d) => sum + d, 0)),
    [slideDurations]
  );

  const currentSlideDuration = Math.max(
    1,
    slideDurations[slideIndex] ?? currentSlide.estimatedSec
  );

  const globalCurrentTime = Math.min(
    totalDurationSec,
    (slideOffsets[slideIndex] ?? 0) + Math.min(slideCurrentTime, currentSlideDuration)
  );

  const progressPct = Math.min(
    100,
    Math.round((globalCurrentTime / totalDurationSec) * 100)
  );

  // Check >= 99% completion automatically
  useEffect(() => {
    if (progressPct >= 99 && !completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
  }, [progressPct, onComplete]);

  // Track max watched horizon for skip lock
  useEffect(() => {
    setMaxReachedSlide((prev) => Math.max(prev, slideIndex));
    setMaxWatchedGlobalSec((prev) => Math.max(prev, globalCurrentTime));
  }, [slideIndex, globalCurrentTime]);

  useEffect(() => {
    onSlideStateChange?.({
      slideIndex,
      globalTimeSec: globalCurrentTime,
      totalDurationSec,
      activeWordIndex,
      isPlaying,
    });
  }, [
    slideIndex,
    globalCurrentTime,
    totalDurationSec,
    activeWordIndex,
    isPlaying,
    onSlideStateChange,
  ]);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const stopAudioElement = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      wantPlayRef.current = false;
      stopAudioElement();
    };
  }, [stopAudioElement]);

  const fetchSlideAudio = useCallback(
    async (index: number): Promise<CachedSlideAudio | null> => {
      const target = slides[index];
      if (!target) return null;
      const cacheKey = `${language}:Kore:${target.id}`;
      const cached = audioCacheRef.current.get(cacheKey);
      if (cached) return cached;

      const existing = inFlightRef.current.get(cacheKey);
      if (existing) return existing;

      const promise = (async (): Promise<CachedSlideAudio | null> => {
        try {
          const response = await fetch('/api/audio/narrate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: target.narration,
              language,
              voice: 'Kore',
            }),
          });
          const payload = (await response.json()) as NarrationApiResponse;
          if (!response.ok || !payload.audioUrl) {
            throw new Error(payload.error || 'Unable to load narration audio from server.');
          }
          const entry: CachedSlideAudio = {
            audioUrl: payload.audioUrl,
            durationSec:
              Number.isFinite(payload.durationSec) && payload.durationSec > 0
                ? payload.durationSec
                : target.estimatedSec,
            wordTimings: Array.isArray(payload.wordTimings) ? payload.wordTimings : [],
          };
          audioCacheRef.current.set(cacheKey, entry);
          setSlideDurations((prev) => {
            if (Math.abs((prev[index] ?? 0) - entry.durationSec) < 0.2) return prev;
            const next = [...prev];
            next[index] = entry.durationSec;
            return next;
          });
          return entry;
        } catch (err) {
          if (index === slideIndexRef.current) {
            setAudioError(
              err instanceof Error
                ? err.message
                : 'Unable to reach narration audio service.'
            );
          }
          return null;
        } finally {
          inFlightRef.current.delete(cacheKey);
        }
      })();

      inFlightRef.current.set(cacheKey, promise);
      return promise;
    },
    [slides, language]
  );

  // Sync active word index while real server audio plays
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
        setSlideCurrentTime(t);
        if (wordTimings.length > 0) {
          let found = -1;
          for (let i = 0; i < wordTimings.length; i += 1) {
            if (t >= wordTimings[i].startSec) found = i;
            else break;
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

  const loadAndStartSlide = useCallback(
    async (index: number, autoPlay: boolean, seekSec = 0) => {
      stopAudioElement();
      setAudioError(null);
      setWordTimings([]);
      setActiveWordIndex(-1);
      setSlideCurrentTime(seekSec);
      wantPlayRef.current = autoPlay;

      if (!autoPlay) {
        setIsPlaying(false);
        return;
      }

      setIsLoadingAudio(true);
      const entry = await fetchSlideAudio(index);
      setIsLoadingAudio(false);

      // Guard if user switched slides or paused while loading
      if (!wantPlayRef.current || slideIndexRef.current !== index) return;

      if (!entry) {
        setIsPlaying(false);
        return;
      }

      const audio = new Audio(entry.audioUrl);
      audio.playbackRate = playbackSpeed;
      audio.muted = muted;

      audio.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setSlideDurations((prev) => {
            if (Math.abs((prev[index] ?? 0) - audio.duration) < 0.2) return prev;
            const next = [...prev];
            next[index] = audio.duration;
            return next;
          });
        }
      });

      audio.addEventListener('play', () => {
        if (slideIndexRef.current === index) setIsPlaying(true);
      });

      audio.addEventListener('pause', () => {
        if (!audio.ended && slideIndexRef.current === index) setIsPlaying(false);
      });

      audio.addEventListener('ended', () => {
        if (slideIndexRef.current !== index) return;
        setActiveWordIndex(entry.wordTimings.length - 1);
        setSlideCurrentTime(entry.durationSec);
        if (index + 1 < slides.length) {
          const nextIdx = index + 1;
          setSlideIndex(nextIdx);
          slideIndexRef.current = nextIdx;
          void loadAndStartSlide(nextIdx, true, 0);
        } else {
          wantPlayRef.current = false;
          setIsPlaying(false);
          if (!completedRef.current) {
            completedRef.current = true;
            onComplete();
          }
        }
      });

      audioRef.current = audio;
      setWordTimings(entry.wordTimings);
      if (seekSec > 0 && seekSec < entry.durationSec) {
        audio.currentTime = seekSec;
      }

      try {
        await audio.play();
        // Prefetch the next slide quietly while current slide plays
        if (index + 1 < slides.length) {
          void fetchSlideAudio(index + 1);
        }
      } catch (err) {
        setIsPlaying(false);
        setAudioError(
          err instanceof Error ? err.message : 'Browser blocked audio autoplay. Click Play again.'
        );
      }
    },
    [stopAudioElement, fetchSlideAudio, playbackSpeed, muted, slides.length, onComplete]
  );

  // Reset on language change
  useEffect(() => {
    wantPlayRef.current = false;
    stopAudioElement();
    setIsPlaying(false);
    setWordTimings([]);
    setActiveWordIndex(-1);
    setAudioError(null);
  }, [language, stopAudioElement]);

  // Handle external transcript/chapter jump requests
  useEffect(() => {
    if (!jumpRequest) return;
    const targetIdx = Math.max(0, Math.min(slides.length - 1, jumpRequest.slideIndex));
    if (isFirstWatchLocked && targetIdx > maxReachedSlide) {
      onNotify('Skip ahead is locked on first watch. Finish the current slide first.');
      return;
    }
    setSlideIndex(targetIdx);
    slideIndexRef.current = targetIdx;
    void loadAndStartSlide(targetIdx, true, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpRequest?.nonce]);

  const togglePlay = useCallback(() => {
    if (isLoadingAudio) return;
    if (isPlaying && audioRef.current) {
      wantPlayRef.current = false;
      audioRef.current.pause();
      return;
    }
    if (audioRef.current && audioRef.current.src) {
      wantPlayRef.current = true;
      if (audioRef.current.ended) {
        audioRef.current.currentTime = 0;
        setSlideCurrentTime(0);
        setActiveWordIndex(0);
      }
      audioRef.current.play().catch((err) => {
        setAudioError(err instanceof Error ? err.message : 'Unable to resume playback.');
      });
      return;
    }
    void loadAndStartSlide(slideIndex, true, slideCurrentTime);
  }, [isLoadingAudio, isPlaying, loadAndStartSlide, slideIndex, slideCurrentTime]);

  const goToSlide = useCallback(
    (targetIdx: number, autoPlay = true) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, targetIdx));
      if (isFirstWatchLocked && clamped > maxReachedSlide) {
        onNotify('Finish the current slide before jumping ahead on your first watch.');
        return;
      }
      setSlideIndex(clamped);
      slideIndexRef.current = clamped;
      void loadAndStartSlide(clamped, autoPlay, 0);
    },
    [slides.length, isFirstWatchLocked, maxReachedSlide, onNotify, loadAndStartSlide]
  );

  const handleGlobalSeek = useCallback(
    (targetGlobalSec: number) => {
      let clamped = Math.max(0, Math.min(totalDurationSec, targetGlobalSec));
      if (isFirstWatchLocked && clamped > maxWatchedGlobalSec + 0.5) {
        clamped = maxWatchedGlobalSec;
        onNotify('Forward seeking is locked until you watch this section.');
      }

      let foundSlide = slides.length - 1;
      for (let i = 0; i < slides.length; i += 1) {
        const start = slideOffsets[i];
        const end = start + slideDurations[i];
        if (clamped < end) {
          foundSlide = i;
          break;
        }
      }
      const localSec = Math.max(0, clamped - slideOffsets[foundSlide]);

      if (foundSlide === slideIndex && audioRef.current && audioRef.current.src) {
        audioRef.current.currentTime = Math.min(localSec, currentSlideDuration);
        setSlideCurrentTime(localSec);
        if (wordTimings.length > 0) {
          let wIdx = -1;
          for (let i = 0; i < wordTimings.length; i += 1) {
            if (localSec >= wordTimings[i].startSec) wIdx = i;
            else break;
          }
          setActiveWordIndex(wIdx);
        }
      } else {
        setSlideIndex(foundSlide);
        slideIndexRef.current = foundSlide;
        void loadAndStartSlide(foundSlide, isPlaying, localSec);
      }
    },
    [
      totalDurationSec,
      isFirstWatchLocked,
      maxWatchedGlobalSec,
      onNotify,
      slides.length,
      slideOffsets,
      slideDurations,
      slideIndex,
      currentSlideDuration,
      wordTimings,
      loadAndStartSlide,
      isPlaying,
    ]
  );

  const handleMuteToggle = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (audioRef.current) audioRef.current.muted = next;
      return next;
    });
  }, []);

  const cycleSpeed = useCallback(() => {
    setPlaybackSpeed((prev) => {
      const next = SPEEDS[(SPEEDS.indexOf(prev as (typeof SPEEDS)[number]) + 1) % SPEEDS.length];
      if (audioRef.current) audioRef.current.playbackRate = next;
      return next;
    });
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      containerRef.current.requestFullscreen().catch(() => {});
    }
  }, []);

  // Keep subtitle window compact (~14 words centered around the currently spoken word)
  const captionWindow = useMemo(() => {
    const windowSize = 14;
    if (slideWords.length <= windowSize) {
      return { start: 0, words: slideWords };
    }
    const anchor = Math.max(0, activeWordIndex);
    const start = Math.max(
      0,
      Math.min(slideWords.length - windowSize, anchor - Math.floor(windowSize / 3))
    );
    return { start, words: slideWords.slice(start, start + windowSize) };
  }, [slideWords, activeWordIndex]);

  const renderSlideBody = (slide: BusinessPlanIntroSlide) => {
    if (slide.layout === 'title') {
      return (
        <div className="flex h-full flex-col justify-between bg-white px-7 py-7 sm:px-12 sm:py-10">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0B87A6] sm:text-xs">
              {slide.sectionLabel} · {courseTitle}
            </span>
            <span className="rounded bg-[#0B87A6]/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#0B87A6]">
              CLASSHARMONY (CH+)
            </span>
          </div>
          <div className="my-auto grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <div className="mb-3 h-1 w-16 rounded-full bg-[#0B87A6]" />
              <h2 className="font-display text-2xl font-bold leading-tight tracking-tight text-[#0B1220] sm:text-4xl md:text-[40px]">
                {slide.title}
              </h2>
              {slide.accentNote && (
                <p className="mt-3 text-sm font-medium text-[#334155] sm:text-base">
                  {slide.accentNote}
                </p>
              )}
            </div>
            <div className="hidden justify-end sm:col-span-5 sm:flex">
              <img
                src={(slide.artKey && SLIDE_ART_MAP[slide.artKey]) || heroArt}
                alt={slide.title}
                referrerPolicy="no-referrer"
                className="max-h-[220px] w-full rounded-xl object-contain mix-blend-multiply md:max-h-[260px]"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-[11px] text-slate-500 sm:text-xs">
            <span className="font-medium text-slate-700">{instructorName}</span>
            <span>{slides.length} Slides · Narrated Slideshow</span>
          </div>
        </div>
      );
    }

    if (slide.layout === 'index') {
      const indexIcons = [Compass, Target, Layers, FileSpreadsheet, Lightbulb, ClipboardCheck];
      return (
        <div className="grid h-full grid-cols-1 items-center gap-6 bg-white px-7 py-8 sm:grid-cols-12 sm:px-12 sm:py-10">
          {/* Left teal headline + accent bar matching user screenshot */}
          <div className="flex flex-col justify-center sm:col-span-5">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#0B87A6] sm:text-4xl md:text-[44px]">
              {slide.title}
            </h2>
            <div className="mt-4 -ml-7 h-1.5 w-36 rounded-r-full bg-[#0B87A6] sm:-ml-12 sm:w-52" />
          </div>
          {/* Right numbered bold list with crisp teal icons */}
          <ol className="space-y-2 sm:col-span-7 sm:space-y-3">
            {(slide.indexItems ?? []).map((item, idx) => {
              const Icon = indexIcons[idx] ?? FileText;
              return (
                <li key={item}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const jumpMap = slide.indexJumpMap ?? [2, 3, 5, 7, 8, 9];
                      goToSlide(jumpMap[idx] ?? idx + 2, true);
                    }}
                    className="group flex w-full items-center gap-3 rounded-lg px-2 py-1 text-left transition-colors hover:bg-[#0B87A6]/6"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0B87A6]/10 text-[#0B87A6] transition-colors group-hover:bg-[#0B87A6] group-hover:text-white">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-display text-sm font-bold text-[#0B1220] tabular-nums group-hover:text-[#0B87A6] sm:text-base">
                      {idx + 1}.
                    </span>
                    <span className="font-display text-sm font-bold leading-snug text-[#0B1220] group-hover:text-[#0B87A6] sm:text-base md:text-lg">
                      {item}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      );
    }

    if (slide.layout === 'concept') {
      const conceptIcons = [Compass, RefreshCw, Users, Filter];
      return (
        <div className="flex h-full flex-col justify-between bg-white px-7 py-6 sm:px-12 sm:py-8">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0B87A6]">
              {slide.sectionLabel}
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#0B1220] sm:text-3xl">
              {slide.title}
            </h2>
            <div className="mt-2 h-1 w-20 rounded-full bg-[#0B87A6]" />
            {slide.subtitle && (
              <p className="mt-2 max-w-3xl text-xs leading-relaxed text-slate-600 sm:text-sm">
                {slide.subtitle}
              </p>
            )}
          </div>
          <div className="my-auto grid grid-cols-1 items-center gap-4 py-2 sm:grid-cols-12">
            <div className="space-y-2.5 sm:col-span-7">
              {slide.dataTable ? (
                <>
                  <div className="overflow-hidden rounded-xl border border-[#0B87A6]/30 bg-white shadow-sm">
                    {slide.dataTable.title && (
                      <div className="border-b border-slate-200 bg-[#0B87A6]/10 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0B6F89]">
                        {slide.dataTable.title}
                      </div>
                    )}
                    <table className="w-full text-left text-[10.5px] sm:text-[11px]">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                          {slide.dataTable.columns.map((col, colIdx) => (
                            <th
                              key={col}
                              className={`px-2.5 py-1.5 font-semibold ${
                                colIdx === 0 ? 'text-left' : 'text-right'
                              }`}
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {slide.dataTable.rows.map((row, rowIdx) => (
                          <tr
                            key={`${row[0]}-${rowIdx}`}
                            className={rowIdx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}
                          >
                            {row.map((cell, cellIdx) => (
                              <td
                                key={`${cell}-${cellIdx}`}
                                className={`px-2.5 py-1.5 ${
                                  cellIdx === 0
                                    ? 'font-semibold text-[#0B1220]'
                                    : 'text-right font-mono font-semibold text-[#0B6F89] tabular-nums'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {slide.dataTable.note && (
                      <p className="border-t border-slate-100 bg-slate-50 px-3 py-1 text-[9.5px] text-slate-500">
                        {slide.dataTable.note}
                      </p>
                    )}
                  </div>
                  {(slide.bulletItems ?? []).length > 0 && (
                    <div className="grid grid-cols-2 gap-1.5">
                      {(slide.bulletItems ?? []).map((item, idx) => {
                        const Icon = conceptIcons[idx] ?? Compass;
                        return (
                          <div
                            key={item.label}
                            className="flex items-start gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50/70 px-2 py-1.5"
                          >
                            <Icon className="mt-0.5 h-3 w-3 shrink-0 text-[#0B87A6]" />
                            <p className="line-clamp-2 text-[9.5px] leading-tight text-slate-700">
                              <strong className="text-[#0B1220]">{item.label}:</strong>{' '}
                              {item.detail}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {(slide.bulletItems ?? []).map((item, idx) => {
                    const Icon = conceptIcons[idx] ?? Compass;
                    return (
                      <div
                        key={item.label}
                        className="rounded-xl border border-slate-200 bg-slate-50/80 p-3"
                      >
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0B87A6]/12 text-[#0B87A6]">
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <p className="font-display text-xs font-bold text-[#0B87A6]">
                            {item.label}
                          </p>
                        </div>
                        <p className="mt-1.5 text-[11px] leading-snug text-slate-700">
                          {item.detail}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="hidden justify-center sm:col-span-5 sm:flex">
              <img
                src={(slide.artKey && SLIDE_ART_MAP[slide.artKey]) || blueprintArt}
                alt={slide.title}
                referrerPolicy="no-referrer"
                className="max-h-[200px] w-full rounded-xl object-contain mix-blend-multiply md:max-h-[220px]"
              />
            </div>
          </div>
          {slide.accentNote && (
            <p className="rounded-lg bg-[#0B87A6]/8 px-3.5 py-2 text-[11px] font-medium text-[#0B6F89] sm:text-xs">
              {slide.accentNote}
            </p>
          )}
        </div>
      );
    }

    if (slide.layout === 'split-bullets') {
      const artSrc = (slide.artKey && SLIDE_ART_MAP[slide.artKey]) || blueprintArt;
      return (
        <div className="relative flex h-full flex-col justify-between bg-white px-7 py-6 sm:px-12 sm:py-8">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B7C9D] sm:text-4xl">
              {slide.title}
            </h2>
            <div className="-ml-7 mt-2.5 h-1 w-40 rounded-r-full bg-[#0B7C9D] sm:-ml-12 sm:w-56" />
          </div>

          <div className="my-auto grid grid-cols-1 items-center gap-6 py-3 sm:grid-cols-12">
            <ul className="space-y-4 sm:col-span-6 sm:space-y-5">
              {(slide.bulletItems ?? []).map((item) => (
                <li key={item.label} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0B1220]" />
                  <p className="text-[13px] font-semibold italic leading-snug text-[#0B1220] sm:text-[16px]">
                    {item.detail}
                  </p>
                </li>
              ))}
            </ul>

            <div className="hidden sm:col-span-6 sm:block">
              <div className="overflow-hidden border-2 border-[#0B1220] bg-white p-2 shadow-sm">
                <img
                  src={artSrc}
                  alt={slide.title}
                  referrerPolicy="no-referrer"
                  className="h-[195px] w-full object-contain md:h-[225px]"
                />
              </div>
              {slide.subtitle && (
                <p className="mt-2 text-right font-mono text-[10px] text-slate-500">
                  {slide.sectionLabel} · {slide.subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="h-1" />
        </div>
      );
    }

    if (slide.layout === 'pillars') {
      const pillarIcons = [Target, ShieldCheck, Users];
      return (
        <div className="flex h-full flex-col justify-between bg-white px-7 py-7 sm:px-12 sm:py-9">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0B87A6]">
              {slide.sectionLabel}
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#0B1220] sm:text-3xl">
              {slide.title}
            </h2>
            <div className="mt-2 h-1 w-20 rounded-full bg-[#0B87A6]" />
            {slide.subtitle && (
              <p className="mt-2 text-xs text-slate-600 sm:text-sm">{slide.subtitle}</p>
            )}
          </div>
          <div className="my-auto grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            {(slide.bulletItems ?? []).map((item, idx) => {
              const Icon = pillarIcons[idx] ?? Target;
              return (
                <div
                  key={item.label}
                  className="flex flex-col rounded-xl border border-slate-200 border-t-4 border-t-[#0B87A6] bg-white p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-lg font-bold text-[#0B87A6] sm:text-xl">
                      {item.tag}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B87A6]/10 text-[#0B87A6]">
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                  <p className="mt-2.5 font-display text-sm font-bold text-[#0B1220] sm:text-base">
                    {item.label}
                  </p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 sm:text-xs">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="h-2" />
        </div>
      );
    }

    if (slide.layout === 'matrix') {
      const matrixIcons = [Compass, TrendingUp, Landmark, Handshake];
      return (
        <div className="flex h-full flex-col justify-between bg-white px-7 py-6 sm:px-12 sm:py-8">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0B87A6]">
              {slide.sectionLabel}
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#0B1220] sm:text-3xl">
              {slide.title}
            </h2>
            <div className="mt-2 h-1 w-20 rounded-full bg-[#0B87A6]" />
          </div>
          {(() => {
            const matrixArtSrc =
              (slide.artKey && SLIDE_ART_MAP[slide.artKey]) ||
              (slide.id === 'bpd-intro-s5' ? stakeholdersArt : null);
            return matrixArtSrc ? (
              <div className="my-auto grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
                <div className="grid grid-cols-1 gap-2.5 sm:col-span-7 sm:grid-cols-2">
                  {(slide.matrixCells ?? []).map((cell, idx) => {
                    const Icon = matrixIcons[idx] ?? Users;
                    return (
                      <div
                        key={cell.title}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0B87A6]/12 text-[#0B87A6]">
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <span className="rounded bg-[#0B87A6]/12 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase text-[#0B87A6]">
                            {cell.audience}
                          </span>
                        </div>
                        <p className="mt-2 font-display text-xs font-bold text-[#0B1220]">
                          {cell.title}
                        </p>
                        <p className="mt-1 text-[11px] leading-snug text-slate-700">
                          {cell.focus}
                        </p>
                      </div>
                    );
                  })}
                </div>
                <div className="hidden justify-center sm:col-span-5 sm:flex">
                  <img
                    src={matrixArtSrc}
                    alt={slide.title}
                    referrerPolicy="no-referrer"
                    className="max-h-[220px] w-full rounded-xl object-contain mix-blend-multiply md:max-h-[245px]"
                  />
                </div>
              </div>
            ) : (
              <div className="my-auto grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(slide.matrixCells ?? []).map((cell, idx) => {
                  const Icon = matrixIcons[idx] ?? Users;
                  return (
                    <div
                      key={cell.title}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#0B87A6]/12 text-[#0B87A6]">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="rounded bg-[#0B87A6]/12 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase text-[#0B87A6]">
                          {cell.audience}
                        </span>
                      </div>
                      <p className="mt-2 font-display text-xs font-bold text-[#0B1220] sm:text-sm">
                        {cell.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-snug text-slate-700 sm:text-xs">
                        {cell.focus}
                      </p>
                    </div>
                  );
                })}
              </div>
            );
          })()}
          {slide.dataTable ? (
            <div className="mt-2 overflow-hidden rounded-xl border border-[#0B87A6]/30 bg-white shadow-sm">
              {slide.dataTable.title && (
                <div className="border-b border-slate-200 bg-[#0B87A6]/10 px-3 py-1 font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#0B6F89]">
                  {slide.dataTable.title}
                </div>
              )}
              <table className="w-full text-left text-[10.5px]">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    {slide.dataTable.columns.map((col, colIdx) => (
                      <th
                        key={col}
                        className={`px-3 py-1 font-semibold ${
                          colIdx === 0 ? 'text-left' : 'text-right'
                        }`}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {slide.dataTable.rows.map((row, rowIdx) => (
                    <tr key={`${row[0]}-${rowIdx}`}>
                      {row.map((cell, cellIdx) => (
                        <td
                          key={`${cell}-${cellIdx}`}
                          className={`px-3 py-1 ${
                            cellIdx === 0
                              ? 'font-semibold text-[#0B1220]'
                              : 'text-right font-mono font-semibold text-[#0B6F89] tabular-nums'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="h-1" />
          )}
        </div>
      );
    }

    if (slide.layout === 'components') {
      const isPartB = slide.sectionLabel.includes('Part B');
      const compIcons = isPartB
        ? [Megaphone, Cog, TrendingUp, Leaf]
        : [FileText, Building2, BarChart3, Sparkles];
      return (
        <div className="flex h-full flex-col justify-between bg-white px-7 py-6 sm:px-12 sm:py-8">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0B87A6]">
              {slide.sectionLabel}
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#0B1220] sm:text-3xl">
              {slide.title}
            </h2>
            <div className="mt-2 h-1 w-20 rounded-full bg-[#0B87A6]" />
            {slide.subtitle && (
              <p className="mt-2 text-xs text-slate-600 sm:text-sm">{slide.subtitle}</p>
            )}
          </div>
          <div
            className={`my-auto grid grid-cols-1 items-center gap-3 ${
              isPartB ? 'sm:grid-cols-12' : 'sm:grid-cols-2 sm:gap-3.5'
            }`}
          >
            <div
              className={`grid grid-cols-1 gap-2.5 sm:grid-cols-2 ${
                isPartB ? 'sm:col-span-7' : 'sm:col-span-2'
              }`}
            >
              {(slide.bulletItems ?? []).map((item, idx) => {
                const Icon = compIcons[idx] ?? Layers;
                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0B87A6] text-white">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <p className="font-display text-xs font-bold text-[#0B1220]">
                        {item.tag}. {item.label}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            {isPartB && (
              <div className="hidden justify-center sm:col-span-5 sm:flex">
                <img
                  src={executionArt}
                  alt="Growth chart, operations gears, risk shield, and sustainability leaf"
                  referrerPolicy="no-referrer"
                  className="max-h-[215px] w-full rounded-xl object-contain mix-blend-multiply md:max-h-[235px]"
                />
              </div>
            )}
          </div>
          <div className="h-1" />
        </div>
      );
    }

    if (slide.layout === 'template') {
      const rowIcons = [
        FileText,
        Building2,
        BarChart3,
        Sparkles,
        Megaphone,
        Cog,
        TrendingUp,
        ShieldCheck,
      ];
      return (
        <div className="flex h-full flex-col justify-between bg-white px-7 py-6 sm:px-12 sm:py-8">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0B87A6]">
              {slide.sectionLabel}
            </p>
            <h2 className="mt-0.5 font-display text-lg font-bold text-[#0B1220] sm:text-2xl">
              {slide.title}
            </h2>
            <div className="mt-1.5 h-1 w-20 rounded-full bg-[#0B87A6]" />
          </div>
          <div className="my-auto grid grid-cols-1 gap-x-6 gap-y-1.5 overflow-hidden py-2 sm:grid-cols-2">
            {(slide.templateRows ?? []).map((row, idx) => {
              const Icon = rowIcons[idx] ?? FileText;
              return (
                <div
                  key={row.section}
                  className="flex items-center justify-between gap-2 border-b border-slate-200 py-1.5 text-[11px] sm:text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0B87A6]/10 text-[#0B87A6]">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#0B1220]">{row.section}</p>
                      <p className="truncate text-[10.5px] text-slate-500">{row.purpose}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded bg-[#0B87A6]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0B87A6]">
                    {row.length}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="h-1" />
        </div>
      );
    }

    if (slide.layout === 'takeaways') {
      const takeawayIcons = [RefreshCw, Target, Users, Scale, Layers];
      return (
        <div className="flex h-full flex-col justify-between bg-white px-7 py-7 sm:px-12 sm:py-9">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0B87A6]">
              {slide.sectionLabel}
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#0B1220] sm:text-3xl">
              {slide.title}
            </h2>
            <div className="mt-2 h-1 w-20 rounded-full bg-[#0B87A6]" />
          </div>
          <div className="my-auto space-y-2 sm:space-y-2.5">
            {(slide.bulletItems ?? []).map((item, idx) => {
              const Icon = takeawayIcons[idx] ?? Lightbulb;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/90 px-3.5 py-2"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0B87A6]/12 text-[#0B87A6]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-mono text-xs font-bold text-[#0B87A6]">
                    {item.tag}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-xs font-bold text-[#0B1220] sm:text-sm">
                      {item.label}
                      <span className="ml-2 font-sans text-[11px] font-normal text-slate-600 sm:text-xs">
                        — {item.detail}
                      </span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="h-2" />
        </div>
      );
    }

    // Assignment slide
    return (
      <div className="flex h-full flex-col justify-between bg-white px-7 py-6 sm:px-12 sm:py-8">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0B87A6]">
            {slide.sectionLabel}
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-[#0B1220] sm:text-3xl">
            {slide.title}: {slide.subtitle}
          </h2>
          <div className="mt-2 h-1 w-20 rounded-full bg-[#0B87A6]" />
          {slide.assignmentPrompt && (
            <p className="mt-2 text-xs text-slate-600 sm:text-sm">
              {slide.assignmentPrompt}
            </p>
          )}
        </div>
        <div className="my-auto grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
          <div className="grid grid-cols-1 gap-2 sm:col-span-8 sm:grid-cols-2">
            {(slide.checklist ?? []).map((line) => {
              const [head, ...rest] = line.split(':');
              return (
                <div
                  key={line}
                  className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B87A6]" />
                  <p className="text-[11px] leading-snug text-slate-700">
                    <strong className="text-[#0B1220]">{head}:</strong>
                    {rest.join(':')}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="hidden justify-center sm:col-span-4 sm:flex">
            <img
              src={assignmentArt}
              alt="One-page business plan checklist with fountain pen and target arrow"
              referrerPolicy="no-referrer"
              className="max-h-[205px] w-full rounded-xl object-contain mix-blend-multiply md:max-h-[225px]"
            />
          </div>
        </div>
        <p className="text-[11px] font-medium text-[#0B87A6]">
          Save your snapshot in your private lesson comments below before starting Quiz 1.
        </p>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {/* Main 16:9 Slideshow Video Frame */}
      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#0D0D12] shadow-2xl shadow-black/60"
      >
        <div
          className="relative aspect-video w-full cursor-pointer select-none overflow-hidden bg-white pb-16"
          onClick={togglePlay}
        >
          {/* White presentation slide canvas */}
          <div className="h-full w-full pb-2">{renderSlideBody(currentSlide)}</div>

          {/* Slide counter badge top-right */}
          <div className="pointer-events-none absolute right-3 top-3 z-10 rounded-md bg-slate-900/75 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
            {slideIndex + 1} / {slides.length}
          </div>

          {/* Word-highlighted live caption bar */}
          {subtitlesOn && slideWords.length > 0 && (
            <div className="pointer-events-none absolute inset-x-4 bottom-[68px] z-20 flex justify-center sm:bottom-[76px]">
              <div className="max-w-3xl rounded-lg bg-[#09090B]/88 px-4 py-2 text-center text-xs leading-relaxed text-zinc-200 shadow-lg backdrop-blur-sm sm:text-[13px]">
                {captionWindow.words.map((word, idx) => {
                  const globalWordIdx = captionWindow.start + idx;
                  const isActive = globalWordIdx === activeWordIndex;
                  const isPast = activeWordIndex >= 0 && globalWordIdx < activeWordIndex;
                  return (
                    <span
                      key={`${currentSlide.id}-${globalWordIdx}`}
                      className={`mr-1 inline-block rounded px-0.5 transition-colors ${
                        isActive
                          ? 'bg-amber-400 font-semibold text-[#09090B]'
                          : isPast
                            ? 'text-white'
                            : 'text-zinc-300'
                      }`}
                    >
                      {word}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Error banner with retry when server TTS cannot respond */}
          {audioError && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-x-4 top-3 z-30 mx-auto flex max-w-lg items-center gap-2.5 rounded-xl border border-rose-500/40 bg-[#141013]/95 px-3.5 py-2.5 text-xs text-rose-200 shadow-xl backdrop-blur-md"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span className="min-w-0 flex-1 leading-snug">{audioError}</span>
              <button
                type="button"
                onClick={() => void loadAndStartSlide(slideIndex, true, slideCurrentTime)}
                className="shrink-0 rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-[#09090B] hover:bg-amber-400"
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading audio spinner or centered Play overlay */}
          {isLoadingAudio && (
            <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-slate-900/25 backdrop-blur-[1px]">
              <Loader2 className="h-10 w-10 animate-spin text-[#0B87A6]" />
              <span className="rounded-md bg-[#09090B]/85 px-3 py-1 text-xs font-medium text-white">
                Loading server audio…
              </span>
            </div>
          )}

          {!isPlaying && !isLoadingAudio && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-slate-950/15">
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-[#09090B]/80 text-white shadow-2xl backdrop-blur-sm sm:h-20 sm:w-20">
                <Play className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" />
              </span>
            </div>
          )}
        </div>

        {/* Bottom Dark Control Bar */}
        <div className="absolute inset-x-0 bottom-0 z-30 bg-[#09090B]/96 px-4 pb-3 pt-2.5">
          {/* Interactive multi-slide progress bar */}
          <div className="relative mb-2.5 flex items-center">
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/20">
              {isFirstWatchLocked && maxWatchedGlobalSec > 0 && (
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-white/30"
                  style={{
                    width: `${Math.min(100, (maxWatchedGlobalSec / totalDurationSec) * 100)}%`,
                  }}
                />
              )}
              <div
                className="relative h-full rounded-full bg-amber-400 transition-all"
                style={{ width: `${progressPct}%` }}
              />
              {/* Slide divider ticks */}
              {slideOffsets.slice(1).map((offset, idx) => (
                <span
                  key={idx}
                  className="pointer-events-none absolute inset-y-0 w-px bg-[#09090B]/80"
                  style={{ left: `${(offset / totalDurationSec) * 100}%` }}
                />
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={totalDurationSec}
              step={0.5}
              value={globalCurrentTime}
              onChange={(e) => handleGlobalSeek(Number(e.target.value))}
              aria-label={`Seek ${lessonTitle}`}
              className={`absolute inset-0 h-4 w-full opacity-0 ${
                isFirstWatchLocked ? 'cursor-not-allowed' : 'cursor-pointer'
              }`}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-zinc-200">
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="rounded-lg p-1.5 hover:bg-white/10 hover:text-amber-400"
              >
                {isPlaying ? (
                  <Pause className="h-4.5 w-4.5" />
                ) : (
                  <Play className="h-4.5 w-4.5 fill-current" />
                )}
              </button>
              <button
                type="button"
                onClick={() => goToSlide(slideIndex - 1, isPlaying)}
                disabled={slideIndex === 0}
                aria-label="Previous slide"
                className="rounded-lg p-1.5 hover:bg-white/10 hover:text-amber-400 disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => goToSlide(slideIndex + 1, isPlaying)}
                disabled={
                  slideIndex >= slides.length - 1 ||
                  (isFirstWatchLocked && slideIndex + 1 > maxReachedSlide)
                }
                aria-label="Next slide"
                className="rounded-lg p-1.5 hover:bg-white/10 hover:text-amber-400 disabled:opacity-35"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleMuteToggle}
                aria-label={muted ? 'Unmute' : 'Mute'}
                className="rounded-lg p-1.5 hover:bg-white/10 hover:text-amber-400"
              >
                {muted ? (
                  <VolumeX className="h-4.5 w-4.5 text-rose-400" />
                ) : (
                  <Volume2 className="h-4.5 w-4.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => handleGlobalSeek(globalCurrentTime - 10)}
                aria-label="Rewind 10 seconds"
                className="rounded-lg p-1.5 hover:bg-white/10 hover:text-amber-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <span className="font-mono text-[11px] tabular-nums text-zinc-300 sm:text-xs">
                {formatTimeSec(globalCurrentTime)} / {formatTimeSec(totalDurationSec)}
              </span>
              <button
                type="button"
                onClick={() => handleGlobalSeek(globalCurrentTime + 10)}
                aria-label="Forward 10 seconds"
                className="rounded-lg p-1.5 hover:bg-white/10 hover:text-amber-400"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>
              <span
                className={`hidden font-mono text-[10px] tabular-nums sm:inline-block ${
                  isCompleted ? 'text-emerald-400' : 'text-zinc-500'
                }`}
              >
                {progressPct}%
              </span>
            </div>

            <div className="relative flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => {
                  if (strictVideoLock && !isCompleted) {
                    onNotify('Full watch is required on this course before skipping ahead.');
                    return;
                  }
                  onToggleSkipLock();
                }}
                aria-label="Toggle skip lock"
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                  isFirstWatchLocked
                    ? 'border-amber-400/40 bg-amber-400/12 text-amber-300'
                    : 'border-white/10 bg-white/[0.04] text-zinc-400 hover:text-white'
                }`}
              >
                {isFirstWatchLocked ? (
                  <Lock className="h-3.5 w-3.5" />
                ) : (
                  <Unlock className="h-3.5 w-3.5" />
                )}
                <span className="hidden lg:inline">
                  {isFirstWatchLocked ? 'Skip locked' : 'Free seek'}
                </span>
              </button>

              <button
                type="button"
                onClick={cycleSpeed}
                className="rounded-md px-2 py-1 font-mono text-xs font-semibold hover:bg-white/10 hover:text-amber-400"
              >
                {playbackSpeed}x
              </button>

              <button
                type="button"
                onClick={() => setShowSettingsMenu((prev) => !prev)}
                aria-label="Slideshow settings"
                className="rounded-lg p-1.5 hover:bg-white/10 hover:text-amber-400"
              >
                <Settings className="h-4 w-4" />
              </button>
              {showSettingsMenu && (
                <div className="absolute bottom-10 right-0 z-40 w-44 rounded-xl border border-white/15 bg-[#141418] p-2 shadow-2xl">
                  <button
                    type="button"
                    onClick={() => setSubtitlesOn((prev) => !prev)}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-white/[0.06]"
                  >
                    <span>Subtitles</span>
                    <span
                      className={`font-semibold ${
                        subtitlesOn ? 'text-amber-400' : 'text-zinc-500'
                      }`}
                    >
                      {subtitlesOn ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={onToggleTheaterMode}
                aria-label="Theater mode"
                className={`hidden rounded-lg p-1.5 hover:bg-white/10 md:inline-flex ${
                  theaterMode ? 'text-amber-400' : ''
                }`}
              >
                <RectangleHorizontal className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Toggle fullscreen"
                className="rounded-lg p-1.5 hover:bg-white/10 hover:text-amber-400"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Slide Navigator Strip */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {slides.map((slide, idx) => {
          const active = idx === slideIndex;
          const locked = isFirstWatchLocked && idx > maxReachedSlide;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => goToSlide(idx, true)}
              className={`group flex min-w-[148px] shrink-0 flex-col rounded-xl border px-3 py-2 text-left transition-all ${
                active
                  ? 'border-[#0B87A6] bg-[#0B87A6]/15 text-white'
                  : locked
                    ? 'cursor-not-allowed border-white/[0.06] bg-white/[0.02] text-zinc-500'
                    : 'border-white/[0.08] bg-[#111114] text-zinc-300 hover:border-white/25 hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono text-[10px] font-semibold uppercase ${
                    active ? 'text-[#38BDF8]' : 'text-zinc-500'
                  }`}
                >
                  Slide {slide.slideNumber}
                </span>
                {locked && <Lock className="h-3 w-3 text-zinc-500" />}
              </div>
              <p className="mt-0.5 line-clamp-1 text-[11.5px] font-medium">
                {slide.title}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
