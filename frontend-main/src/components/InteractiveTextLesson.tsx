import { DragEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  GripVertical,
  Link2,
  List,
  Loader2,
  MessageSquareQuote,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useServerNarration } from '../hooks/useServerNarration';
import { HighlightedNarrationText } from './HighlightedNarrationText';
import {
  formatTimeSec,
  InteractiveTextLessonData,
  OrderingActionCard,
  SignalWaveform,
} from '../utils/lessonData';

interface InteractiveTextLessonProps {
  lessonTitle: string;
  moduleTitle: string;
  instructorName: string;
  instructorPhotoUrl?: string;
  data: InteractiveTextLessonData;
  isCompleted?: boolean;
  onCompleteLesson: () => void;
  onContinueNext?: () => void;
  onNotify: (msg: string) => void;
}

function SignalWaveformSvg({
  waveform,
  noDataText,
}: {
  waveform: SignalWaveform;
  noDataText: string;
}) {
  return (
    <div className="flex h-11 w-[124px] shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#0A0A0F] px-2">
      {waveform === 'steady' && (
        <svg viewBox="0 0 110 28" className="h-6 w-full" aria-hidden="true">
          <line x1="4" y1="14" x2="106" y2="14" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )}
      {waveform === 'dips' && (
        <svg viewBox="0 0 110 28" className="h-6 w-full" aria-hidden="true">
          <polyline
            points="4,12 28,12 34,22 40,12 62,12 68,22 74,12 106,12"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {waveform === 'nodata' && (
        <div className="flex h-6 w-full items-center justify-center rounded border border-dashed border-emerald-400/35">
          <span className="font-mono text-[10px] tracking-wide text-emerald-300/80">
            {noDataText}
          </span>
        </div>
      )}
      {waveform === 'intermittent' && (
        <svg viewBox="0 0 110 28" className="h-6 w-full" aria-hidden="true">
          <line x1="4" y1="14" x2="26" y2="14" stroke="#A78BFA" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="36" y1="14" x2="54" y2="14" stroke="#A78BFA" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="68" y1="14" x2="80" y2="14" stroke="#A78BFA" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="92" y1="14" x2="106" y2="14" stroke="#A78BFA" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}

export function InteractiveTextLesson({
  lessonTitle,
  moduleTitle,
  instructorName,
  instructorPhotoUrl,
  data,
  isCompleted = false,
  onCompleteLesson,
  onContinueNext,
  onNotify,
}: InteractiveTextLessonProps) {
  const { t, locale } = useLanguage();

  // Step navigation: 0 = Ordering cards (IMG_2700), 1 = Pattern match (IMG_2701)
  const [stepIdx, setStepIdx] = useState<0 | 1>(0);
  const [showMap, setShowMap] = useState(false);

  // Elapsed timer
  const [elapsedSec, setElapsedSec] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Coach narration bar UI state
  const [coachCaptions, setCoachCaptions] = useState(true);
  const [coachCollapsed, setCoachCollapsed] = useState(false);

  const activeCoachText =
    stepIdx === 0 ? data.coachLineOrder : data.coachLineMatch;

  const narration = useServerNarration({
    text: activeCoachText,
    language: locale,
    voice: 'Charon',
  });

  const coachDisplayDuration =
    narration.duration > 0 ? narration.duration : stepIdx === 0 ? 18 : 16;

  // Step 1: Ordering / sequencing cards
  const [cards, setCards] = useState<OrderingActionCard[]>(data.orderStep.initialCards);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [orderChecked, setOrderChecked] = useState(false);

  // Step 2: Pattern-to-meaning matching
  const [selectedPatternLetter, setSelectedPatternLetter] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [matches, setMatches] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [matchChecked, setMatchChecked] = useState(false);

  // Reset when lesson data changes
  useEffect(() => {
    setCards(data.orderStep.initialCards);
    setOrderChecked(false);
    setMatches({});
    setSelectedPatternLetter(null);
    setMatchChecked(false);
    setStepIdx(0);
    setElapsedSec(0);
  }, [data]);

  const orderCorrectCount = useMemo(
    () =>
      cards.filter((card, idx) => card.id === data.orderStep.correctOrderIds[idx]).length,
    [cards, data.orderStep.correctOrderIds]
  );
  const isOrderPerfect = orderCorrectCount === cards.length;

  const matchedCount = Object.keys(matches).length;
  const matchCorrectCount = useMemo(
    () =>
      data.matchStep.patterns.filter((p) => matches[p.meaningId] === p.letter).length,
    [data.matchStep.patterns, matches]
  );
  const isMatchPerfect = matchCorrectCount === data.matchStep.patterns.length;

  const answeredSteps = (orderChecked ? 1 : 0) + (matchChecked ? 1 : 0);
  const overallPct = Math.round((answeredSteps / 2) * 100);

  const autoCompletedRef = useRef(isCompleted);
  useEffect(() => {
    autoCompletedRef.current = isCompleted;
  }, [data, isCompleted]);

  useEffect(() => {
    if (
      orderChecked &&
      isOrderPerfect &&
      matchChecked &&
      isMatchPerfect &&
      !autoCompletedRef.current
    ) {
      autoCompletedRef.current = true;
      onCompleteLesson();
    }
  }, [orderChecked, isOrderPerfect, matchChecked, isMatchPerfect, onCompleteLesson]);

  const moveCard = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= cards.length || fromIdx === toIdx) return;
    setOrderChecked(false);
    setCards((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const handleDropOnCard = (e: DragEvent<HTMLDivElement>, targetIdx: number) => {
    e.preventDefault();
    if (!draggedId) return;
    const fromIdx = cards.findIndex((c) => c.id === draggedId);
    if (fromIdx !== -1 && fromIdx !== targetIdx) {
      moveCard(fromIdx, targetIdx);
    }
    setDraggedId(null);
  };

  const handlePatternClick = (letter: 'A' | 'B' | 'C' | 'D') => {
    setMatchChecked(false);
    setSelectedPatternLetter((prev) => (prev === letter ? null : letter));
  };

  const handleMeaningClick = (meaningId: string) => {
    setMatchChecked(false);
    if (!selectedPatternLetter) {
      // Unpair if user clicks an already paired meaning without a pattern selected
      if (matches[meaningId]) {
        setMatches((prev) => {
          const next = { ...prev };
          delete next[meaningId];
          return next;
        });
      }
      return;
    }

    setMatches((prev) => {
      const next = { ...prev };
      // Ensure 1-to-1 pairing: remove previous meaning assigned to this letter
      Object.keys(next).forEach((k) => {
        if (next[k] === selectedPatternLetter) delete next[k];
      });
      next[meaningId] = selectedPatternLetter;
      return next;
    });
    setSelectedPatternLetter(null);
  };

  const handleCheckAnswer = () => {
    if (stepIdx === 0) {
      if (orderChecked && isOrderPerfect) {
        setStepIdx(1);
        return;
      }
      setOrderChecked(true);
      onNotify(
        isOrderPerfect
          ? `${t('allCorrectLabel')} (${orderCorrectCount}/${cards.length})`
          : `${orderCorrectCount}/${cards.length} in position.`
      );
      return;
    }

    if (matchChecked && isMatchPerfect) {
      if (onContinueNext) {
        onContinueNext();
      } else {
        onCompleteLesson();
      }
      return;
    }
    setMatchChecked(true);
    onNotify(
      isMatchPerfect
        ? `${t('allCorrectLabel')} (${matchCorrectCount}/4)`
        : `${matchCorrectCount}/4 matched accurately.`
    );
  };

  const getLetterStyle = (letter: 'A' | 'B' | 'C' | 'D') => {
    if (letter === 'A') return 'bg-sky-400/20 text-sky-300 border-sky-400/50';
    if (letter === 'B') return 'bg-amber-400/20 text-amber-300 border-amber-400/50';
    if (letter === 'C') return 'bg-emerald-400/20 text-emerald-300 border-emerald-400/50';
    return 'bg-violet-400/20 text-violet-300 border-violet-400/50';
  };

  return (
    <div className="mx-auto flex max-w-[1160px] flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0F0F14] shadow-2xl shadow-black/55">
      {/* 1. TOP STATUS HEADER inside the interactive stage */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#14141B] px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-400/35 bg-amber-400/12 text-amber-400">
            <List className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold text-white">
              {lessonTitle}
            </p>
            <p className="truncate text-[11px] text-zinc-400">
              {moduleTitle} › {t('stepWord')} {stepIdx + 1}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0D0D12] px-3 py-1 font-mono text-[11px] text-zinc-300 tabular-nums">
            <Clock className="h-3.5 w-3.5 text-amber-400" />
            {formatTimeSec(elapsedSec)} {t('elapsedLabel')}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0D0D12] px-3 py-1 font-mono text-[11px] text-zinc-300 tabular-nums">
            <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border border-amber-400/60">
              {answeredSteps > 0 && (
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              )}
            </span>
            {answeredSteps} {t('answeredOfLabel')} 2 {t('answeredWord')}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-400 px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#09090B] tabular-nums">
            {t('textLessonBadge')} {overallPct}%
          </span>
        </div>
      </div>

      {/* 2. MAIN 2-COLUMN INTERACTIVE STAGE */}
      <div className="grid grid-cols-1 gap-7 p-6 sm:p-8 lg:grid-cols-[0.82fr_1.45fr] lg:gap-9">
        {/* LEFT SCENARIO COLUMN */}
        <div className="flex flex-col justify-start">
          <p className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-400">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            {data.eyebrow} · {t('stepWord')} {stepIdx + 1} / 2
          </p>

          <h1 className="mt-2.5 font-display text-3xl font-semibold tracking-tight text-white sm:text-[34px]">
            {stepIdx === 0 ? data.orderStep.title : data.matchStep.title}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-zinc-300">
            {stepIdx === 0 ? data.orderStep.prompt : data.matchStep.prompt}
          </p>

          {stepIdx === 0 && (
            <div className="mt-6 rounded-xl border border-white/[0.1] bg-[#16161E] p-4 shadow-inner">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-400/35 bg-amber-400/12 text-amber-400">
                  <MessageSquareQuote className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    {data.scenario.speaker}
                  </p>
                  <p className="mt-1.5 text-[13.5px] font-medium leading-relaxed text-zinc-100">
                    {data.scenario.quote}
                  </p>
                </div>
              </div>
            </div>
          )}

          <p className="mt-5 inline-flex items-center gap-2 text-xs text-zinc-400">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-amber-400">
              {stepIdx === 0 ? (
                <GripVertical className="h-3.5 w-3.5" />
              ) : (
                <Link2 className="h-3.5 w-3.5" />
              )}
            </span>
            <span>
              {stepIdx === 0 ? t('dragOrArrowsHint') : t('tapPatternHint')}
            </span>
          </p>

          {/* Inline Result Feedback after checking */}
          {stepIdx === 0 && orderChecked && (
            <div
              className={`mt-6 rounded-xl border p-4 text-xs leading-relaxed ${
                isOrderPerfect
                  ? 'border-emerald-400/35 bg-emerald-400/10 text-emerald-200'
                  : 'border-amber-400/35 bg-amber-400/10 text-amber-200'
              }`}
            >
              <p className="font-semibold">
                {isOrderPerfect ? t('allCorrectLabel') : t('reviewOrderHint')}
              </p>
              <p className="mt-1.5 text-zinc-300">{data.orderStep.explanation}</p>
            </div>
          )}

          {stepIdx === 1 && matchChecked && (
            <div
              className={`mt-6 rounded-xl border p-4 text-xs leading-relaxed ${
                isMatchPerfect
                  ? 'border-emerald-400/35 bg-emerald-400/10 text-emerald-200'
                  : 'border-amber-400/35 bg-amber-400/10 text-amber-200'
              }`}
            >
              <p className="font-semibold">
                {isMatchPerfect ? t('allCorrectLabel') : t('reviewMatchHint')}
              </p>
              <p className="mt-1.5 text-zinc-300">{data.matchStep.explanation}</p>
            </div>
          )}
        </div>

        {/* RIGHT INTERACTIVE WORK AREA */}
        <div>
          {/* STEP 1: REORDERABLE CARDS (IMG_2700) */}
          {stepIdx === 0 && (
            <div className="space-y-3">
              {cards.map((card, idx) => {
                const isCorrectSpot =
                  orderChecked && card.id === data.orderStep.correctOrderIds[idx];
                const isWrongSpot = orderChecked && !isCorrectSpot;
                const isDragging = draggedId === card.id;

                return (
                  <div
                    key={card.id}
                    draggable
                    onDragStart={() => setDraggedId(card.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDropOnCard(e, idx)}
                    onDragEnd={() => setDraggedId(null)}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 transition-all sm:gap-4 ${
                      isDragging
                        ? 'scale-[0.99] border-amber-400/70 bg-amber-400/10 opacity-75'
                        : isCorrectSpot
                          ? 'border-emerald-400/50 bg-emerald-500/[0.08]'
                          : isWrongSpot
                            ? 'border-amber-400/55 bg-amber-500/[0.08]'
                            : 'border-white/[0.1] bg-[#16161D] hover:border-white/25'
                    }`}
                  >
                    <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-zinc-500 active:cursor-grabbing" />
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold tabular-nums ${
                        isCorrectSpot
                          ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-300'
                          : isWrongSpot
                            ? 'border-amber-400/50 bg-amber-400/15 text-amber-300'
                            : 'border-white/12 bg-[#0D0D12] text-zinc-200'
                      }`}
                    >
                      {idx + 1}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-semibold text-white">
                        {card.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                        {card.description}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-col gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveCard(idx, idx - 1)}
                        aria-label={t('moveUpLabel')}
                        className={`rounded-md p-1 transition-colors ${
                          idx === 0
                            ? 'cursor-not-allowed text-zinc-700'
                            : 'text-zinc-400 hover:bg-white/10 hover:text-amber-400'
                        }`}
                      >
                        <ChevronUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === cards.length - 1}
                        onClick={() => moveCard(idx, idx + 1)}
                        aria-label={t('moveDownLabel')}
                        className={`rounded-md p-1 transition-colors ${
                          idx === cards.length - 1
                            ? 'cursor-not-allowed text-zinc-700'
                            : 'text-zinc-400 hover:bg-white/10 hover:text-amber-400'
                        }`}
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {orderChecked && !isOrderPerfect && (
                <button
                  type="button"
                  onClick={() => {
                    setCards(data.orderStep.initialCards);
                    setOrderChecked(false);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-amber-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t('resetOrderBtn')}</span>
                </button>
              )}
            </div>
          )}

          {/* STEP 2: SIGNAL GRAPH PATTERN MATCHING (IMG_2701) */}
          {stepIdx === 1 && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-[1.08fr_0.92fr]">
              {/* Left: Pattern Graph Cards */}
              <div>
                <p className="mb-3 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400">
                  {data.matchStep.graphColumnTitle}
                </p>
                <div className="space-y-2.5">
                  {data.matchStep.patterns.map((pat) => {
                    const isSelected = selectedPatternLetter === pat.letter;
                    const assignedMeaningId = Object.keys(matches).find(
                      (k) => matches[k] === pat.letter
                    );
                    const isCorrect =
                      matchChecked && assignedMeaningId === pat.meaningId;
                    const isWrong = matchChecked && !isCorrect;

                    return (
                      <button
                        key={pat.letter}
                        type="button"
                        onClick={() => handlePatternClick(pat.letter)}
                        className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                          isSelected
                            ? 'border-amber-400 bg-amber-400/12 ring-1 ring-amber-400/40'
                            : isCorrect
                              ? 'border-emerald-400/50 bg-emerald-500/[0.08]'
                              : isWrong
                                ? 'border-amber-400/55 bg-amber-500/[0.08]'
                                : 'border-white/[0.1] bg-[#16161D] hover:border-white/25'
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold ${getLetterStyle(
                            pat.letter
                          )}`}
                        >
                          {pat.letter}
                        </span>
                        <SignalWaveformSvg
                          waveform={pat.waveform}
                          noDataText={t('noDataText')}
                        />
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-white">
                            {pat.title}
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            {pat.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Meaning Option Cards */}
              <div>
                <p className="mb-3 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400">
                  {data.matchStep.meaningColumnTitle}
                </p>
                <div className="space-y-2.5">
                  {data.matchStep.meanings.map((meaning) => {
                    const pairedLetter = matches[meaning.id];
                    const correctPattern = data.matchStep.patterns.find(
                      (p) => p.meaningId === meaning.id
                    );
                    const isCorrect =
                      matchChecked &&
                      pairedLetter !== undefined &&
                      pairedLetter === correctPattern?.letter;
                    const isWrong = matchChecked && !isCorrect;

                    return (
                      <button
                        key={meaning.id}
                        type="button"
                        onClick={() => handleMeaningClick(meaning.id)}
                        className={`flex min-h-[70px] w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-[13px] font-medium transition-all ${
                          isCorrect
                            ? 'border-emerald-400/50 bg-emerald-500/[0.08] text-white'
                            : isWrong
                              ? 'border-amber-400/55 bg-amber-500/[0.08] text-white'
                              : pairedLetter
                                ? 'border-white/25 bg-[#191922] text-white'
                                : selectedPatternLetter
                                  ? 'border-amber-400/35 bg-[#16161D] text-zinc-200 hover:border-amber-400'
                                  : 'border-white/[0.1] bg-[#16161D] text-zinc-200 hover:border-white/25'
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold ${
                            pairedLetter
                              ? getLetterStyle(pairedLetter)
                              : 'border-dashed border-white/20 text-zinc-500'
                          }`}
                        >
                          {pairedLetter ?? '?'}
                        </span>
                        <span className="leading-snug">{meaning.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. COACH AUDIO NARRATION BAR */}
      <div className="border-t border-white/[0.08] bg-[#0B0B0F] px-5 py-3">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          {/* Coach Avatar */}
          <div className="flex shrink-0 items-center gap-2.5">
            {instructorPhotoUrl ? (
              <img
                src={instructorPhotoUrl}
                alt={instructorName}
                className="h-8 w-8 rounded-full border border-amber-400/40 object-cover object-top"
              />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-400/40 bg-amber-400/15 font-mono text-[11px] font-bold text-amber-300">
                {instructorName
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)}
              </span>
            )}
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-white">{instructorName}</p>
              <p className="text-[10px] text-zinc-400">{t('coachRoleLabel')}</p>
            </div>
          </div>

          {/* Live Highlighted Caption Line */}
          {coachCaptions && !coachCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-xs leading-relaxed text-zinc-400">
                <HighlightedNarrationText
                  text={activeCoachText}
                  activeWordIndex={narration.activeWordIndex}
                  isActivePlayback={narration.isPlaying || narration.currentTime > 0}
                  onWordClick={narration.seekToWord}
                />
              </p>
              {narration.error && (
                <p className="mt-1 text-[11px] text-rose-400">{narration.error}</p>
              )}
            </div>
          )}
          {(!coachCaptions || coachCollapsed) && <div className="flex-1" />}

          {/* Audio Controls */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={narration.isLoading}
              onClick={narration.togglePlay}
              aria-label={narration.isPlaying ? 'Pause narration' : 'Play narration'}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400 text-[#09090B] transition-colors hover:bg-amber-300 disabled:opacity-70"
            >
              {narration.isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : narration.isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              )}
            </button>
            <button
              type="button"
              onClick={narration.restart}
              aria-label="Restart narration"
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <div className="hidden w-24 flex-col sm:flex">
              <span className="font-mono text-[10px] text-zinc-400 tabular-nums">
                {formatTimeSec(narration.currentTime)} / {formatTimeSec(coachDisplayDuration)}
              </span>
              <div className="relative mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all"
                  style={{
                    width: `${Math.min(100, Math.round((narration.currentTime / coachDisplayDuration) * 100))}%`,
                  }}
                />
                <input
                  type="range"
                  min={0}
                  max={coachDisplayDuration}
                  step={0.1}
                  value={narration.currentTime}
                  onChange={(e) => narration.seek(Number(e.target.value))}
                  aria-label="Seek narration"
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={narration.cycleSpeed}
              className="hidden rounded-md border border-white/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-300 hover:border-amber-400/50 hover:text-amber-300 sm:inline-flex"
            >
              {narration.playbackSpeed}x
            </button>
            <button
              type="button"
              onClick={() => setCoachCaptions((c) => !c)}
              className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${
                coachCaptions
                  ? 'border-amber-400/50 bg-amber-400/15 text-amber-300'
                  : 'border-white/10 text-zinc-500'
              }`}
            >
              CC
            </button>
            <button
              type="button"
              onClick={narration.toggleMute}
              aria-label={narration.muted ? 'Unmute' : 'Mute'}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              {narration.muted ? (
                <VolumeX className="h-3.5 w-3.5 text-rose-400" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setCoachCollapsed((c) => !c)}
              aria-label="Toggle captions bar"
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              {coachCollapsed ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 4. BOTTOM QUESTION MAP & CHECK ANSWER BAR */}
      <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#14141B] px-5 py-3.5">
        <button
          type="button"
          onClick={() => setShowMap((s) => !s)}
          className="inline-flex items-center gap-2.5 rounded-xl border border-white/12 bg-[#0D0D12] px-3.5 py-2 text-left transition-colors hover:border-amber-400/50"
        >
          <List className="h-4 w-4 text-amber-400" />
          <div>
            <p className="font-mono text-[9px] uppercase tracking-wider text-zinc-500">
              {t('questionMapOpen')}
            </p>
            <p className="text-xs font-semibold text-white">
              {t('questionMapBtn')}
            </p>
          </div>
        </button>

        {/* Center Step Dots */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-1.5">
            {[0, 1].map((idx) => {
              const active = stepIdx === idx;
              const done = idx === 0 ? orderChecked : matchChecked;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStepIdx(idx as 0 | 1)}
                  aria-label={`${t('stepWord')} ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    active
                      ? 'w-7 bg-amber-400'
                      : done
                        ? 'w-4 bg-emerald-400'
                        : 'w-4 bg-white/20 hover:bg-white/40'
                  }`}
                />
              );
            })}
          </div>
          <p className="font-mono text-[11px] text-zinc-400 tabular-nums">
            {t('stepWord')} {stepIdx + 1} {t('answeredOfLabel')} 2
            {stepIdx === 1 && matchedCount > 0 ? ` · ${matchedCount}/4` : ''}
          </p>
        </div>

        {/* Right Primary Check / Next Button */}
        <div className="flex items-center gap-2">
          {stepIdx === 0 && orderChecked && (
            <button
              type="button"
              onClick={() => setStepIdx(1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-400/12 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-400/20"
            >
              <span>{t('nextStepBtn')}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleCheckAnswer}
            className="inline-flex items-center gap-3 rounded-xl bg-white px-4 py-2 text-left text-[#09090B] transition-colors hover:bg-amber-400"
          >
            <div>
              <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-zinc-600">
                {t('lockItInLabel')}
              </p>
              <p className="text-xs font-bold">
                {stepIdx === 1 && matchChecked && isMatchPerfect
                  ? t('goToNextItem')
                  : stepIdx === 0 && orderChecked && isOrderPerfect
                    ? t('nextStepBtn')
                    : t('checkAnswerBtn')}
              </p>
            </div>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#09090B] text-amber-400">
              <Check className="h-4 w-4" />
            </span>
          </button>
        </div>

        {/* Question Map Popover */}
        {showMap && (
          <div className="absolute bottom-[74px] left-5 z-30 w-72 rounded-xl border border-white/15 bg-[#121218] p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="font-display text-xs font-semibold text-white">
                {t('questionMapBtn')}
              </p>
              <button
                type="button"
                onClick={() => setShowMap(false)}
                aria-label={t('closeBtn')}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {[
                { idx: 0 as const, title: data.orderStep.title, done: orderChecked },
                { idx: 1 as const, title: data.matchStep.title, done: matchChecked },
              ].map((entry) => (
                <button
                  key={entry.idx}
                  type="button"
                  onClick={() => {
                    setStepIdx(entry.idx);
                    setShowMap(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    stepIdx === entry.idx
                      ? 'border-amber-400/50 bg-amber-400/12 text-white'
                      : 'border-white/[0.08] bg-[#0D0D12] text-zinc-300 hover:border-white/20'
                  }`}
                >
                  <span>
                    {entry.idx + 1}. {entry.title}
                  </span>
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      entry.done ? 'bg-emerald-400' : 'bg-zinc-600'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
