import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { QuizQuestion } from '../utils/lessonData';
import type { QuizMetaConfig } from '../data/businessPlanQuizzes';

export interface QuizAttemptResult {
  attemptNumber: number;
  answers: number[];
  correctCount: number;
  incorrectCount: number;
  totalMarks: number;
  scorePercent: number;
  passed: boolean;
  elapsedSec: number;
  submittedAt: string;
}

interface GamifiedQuizRunnerProps {
  quizTitle: string;
  courseTitle: string;
  questions: QuizQuestion[];
  meta: QuizMetaConfig;
  nextAttemptNumber: number;
  onFinish: (result: QuizAttemptResult) => void;
  onQuit: (partialResult?: QuizAttemptResult) => void;
}

function formatCountdown(totalSec: number): string {
  const clamped = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function GamifiedQuizRunner({
  quizTitle,
  courseTitle,
  questions,
  meta,
  nextAttemptNumber,
  onFinish,
  onQuit,
}: GamifiedQuizRunnerProps) {
  const totalSec = Math.max(60, meta.timeLimitMin * 60);
  const [remainingSec, setRemainingSec] = useState(totalSec);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>(() =>
    questions.map(() => -1)
  );
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [xp, setXp] = useState(0);
  const [lockedQuestion, setLockedQuestion] = useState(false);
  const finishedRef = useRef(false);

  const currentQuestion = questions[currentIdx] ?? questions[0];
  const selectedOpt = selectedAnswers[currentIdx] ?? -1;
  const elapsedSec = Math.max(1, totalSec - remainingSec);

  const buildResult = useCallback(
    (answersArr: number[], spentSec: number): QuizAttemptResult => {
      let correctCount = 0;
      let incorrectCount = 0;
      questions.forEach((q, idx) => {
        const picked = answersArr[idx] ?? -1;
        if (picked === q.correctIndex) correctCount += 1;
        else incorrectCount += 1;
      });
      const scorePercent =
        questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
      const passed = scorePercent >= meta.passingGradePercent;
      const submittedAt = new Date().toLocaleString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
      return {
        attemptNumber: nextAttemptNumber,
        answers: answersArr,
        correctCount,
        incorrectCount,
        totalMarks: meta.totalMarks,
        scorePercent,
        passed,
        elapsedSec: Math.max(1, spentSec),
        submittedAt,
      };
    },
    [questions, meta.passingGradePercent, meta.totalMarks, nextAttemptNumber]
  );

  // Countdown timer
  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          if (!finishedRef.current) {
            finishedRef.current = true;
            window.setTimeout(() => {
              onFinish(buildResult(selectedAnswers, totalSec));
            }, 0);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [buildResult, onFinish, selectedAnswers, totalSec]);

  const progressPct = useMemo(
    () => ((currentIdx + (lockedQuestion ? 1 : 0)) / Math.max(1, questions.length)) * 100,
    [currentIdx, lockedQuestion, questions.length]
  );

  const handleSelectOption = (optIdx: number) => {
    if (lockedQuestion) return;
    const isCorrect = optIdx === currentQuestion.correctIndex;
    setSelectedAnswers((prev) => {
      const next = [...prev];
      next[currentIdx] = optIdx;
      return next;
    });
    setLockedQuestion(true);
    if (isCorrect) {
      setStreak((prev) => {
        const next = prev + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
      setXp((prev) => prev + 100 + streak * 25);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (!lockedQuestion) return;
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((prev) => prev + 1);
      setLockedQuestion(false);
    } else if (!finishedRef.current) {
      finishedRef.current = true;
      onFinish(buildResult(selectedAnswers, elapsedSec));
    }
  };

  const handleQuit = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const answeredAny = selectedAnswers.some((a) => a >= 0);
    onQuit(answeredAny ? buildResult(selectedAnswers, elapsedSec) : undefined);
  };

  const questionNumLabel = `${String(currentIdx + 1).padStart(2, '0')}/${String(
    questions.length
  ).padStart(2, '0')}`;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#1A202C] text-white"
      role="dialog"
      aria-modal="true"
      aria-label={`${quizTitle} interactive quiz`}
    >
      {/* Top Quiz Header matching Screenshot 3 */}
      <header className="mx-auto w-full max-w-[900px] px-4 pt-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`rounded-md border px-2.5 py-1 font-mono text-sm font-bold tabular-nums ${
                remainingSec <= 60
                  ? 'border-rose-400/60 bg-rose-500/15 text-rose-300'
                  : 'border-[#0B87A6] bg-[#0B87A6]/15 text-[#22D3EE]'
              }`}
            >
              {formatCountdown(remainingSec)}
            </span>
            <div>
              <h1 className="font-display text-sm font-bold uppercase tracking-wide text-white sm:text-base">
                {quizTitle}
              </h1>
              <p className="hidden text-[11px] text-slate-400 sm:block">{courseTitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {streak > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/12 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
                <Flame className="h-3.5 w-3.5" />
                <span>{streak}x streak</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full border border-[#0B87A6]/40 bg-[#0B87A6]/12 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#38BDF8] tabular-nums">
              <Sparkles className="h-3 w-3" />
              <span>{xp} XP</span>
            </span>
            <button
              type="button"
              onClick={handleQuit}
              className="rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white"
            >
              Quit
            </button>
          </div>
        </div>

        {/* Thin horizontal progress bar */}
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0B87A6] to-[#22D3EE] transition-all duration-300"
            style={{ width: `${Math.max(4, progressPct)}%` }}
          />
        </div>
      </header>

      {/* Centered Question Stage */}
      <main className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-8 sm:px-6">
        <div className="w-full max-w-[780px]">
          <div className="mb-3 flex items-center justify-between text-xs text-slate-300">
            <p className="font-medium">
              Question No:{' '}
              <span className="font-mono font-bold text-white tabular-nums">
                {questionNumLabel}
              </span>
            </p>
            <p className="text-[11px] text-slate-400">
              Attempt {nextAttemptNumber} of {meta.totalAttempts}
              {bestStreak >= 2 ? ` · Best streak ${bestStreak}x` : ''}
            </p>
          </div>

          <section className="rounded-2xl border border-white/10 bg-[#1F2530] p-6 shadow-2xl shadow-black/40 sm:p-8">
            <div className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-white/10 font-mono text-xs font-bold text-white tabular-nums">
                {currentIdx + 1}
              </span>
              <h2 className="font-display text-base font-semibold leading-snug text-white sm:text-lg">
                {currentQuestion.prompt}
              </h2>
            </div>

            {currentQuestion.dataTable && (
              <div className="mt-5 overflow-hidden rounded-xl border border-[#0B87A6]/35 bg-[#151A23]">
                {currentQuestion.dataTable.title && (
                  <div className="border-b border-white/[0.08] bg-[#0B87A6]/12 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#38BDF8]">
                    {currentQuestion.dataTable.title}
                  </div>
                )}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-[13px]">
                    <thead className="border-b border-white/[0.08] bg-white/[0.03] text-slate-300">
                      <tr>
                        {currentQuestion.dataTable.columns.map((col, colIdx) => (
                          <th
                            key={col}
                            className={`px-4 py-2.5 font-semibold ${
                              colIdx === 0 ? 'text-left' : 'text-right'
                            }`}
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {currentQuestion.dataTable.rows.map((row, rowIdx) => (
                        <tr
                          key={`${row[0]}-${rowIdx}`}
                          className={rowIdx % 2 === 1 ? 'bg-white/[0.02]' : ''}
                        >
                          {row.map((cell, cellIdx) => (
                            <td
                              key={`${cell}-${cellIdx}`}
                              className={`px-4 py-2.5 ${
                                cellIdx === 0
                                  ? 'font-medium text-slate-200'
                                  : 'text-right font-mono font-semibold text-white tabular-nums'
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
                {currentQuestion.dataTable.note && (
                  <p className="border-t border-white/[0.06] bg-white/[0.02] px-4 py-2 text-[11px] text-slate-400">
                    {currentQuestion.dataTable.note}
                  </p>
                )}
              </div>
            )}

            {/* 2x2 Grid of option cards matching Screenshot 3 */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {currentQuestion.options.map((opt, optIdx) => {
                const isSelected = selectedOpt === optIdx;
                const isCorrectOpt = optIdx === currentQuestion.correctIndex;
                let styleClass =
                  'border-white/[0.08] bg-[#262D3B] text-slate-200 hover:border-[#0B87A6]/70 hover:bg-[#2B3342]';
                if (lockedQuestion) {
                  if (isCorrectOpt) {
                    styleClass =
                      'border-emerald-400/70 bg-emerald-500/15 text-emerald-100';
                  } else if (isSelected && !isCorrectOpt) {
                    styleClass = 'border-rose-400/70 bg-rose-500/15 text-rose-100';
                  } else {
                    styleClass = 'border-white/[0.05] bg-[#232936] text-slate-500';
                  }
                } else if (isSelected) {
                  styleClass = 'border-[#22D3EE] bg-[#0B87A6]/20 text-white';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectOption(optIdx)}
                    disabled={lockedQuestion}
                    className={`flex min-h-[54px] items-center gap-3 rounded-xl border px-4 py-3 text-left text-xs leading-snug transition-all sm:text-[13px] ${styleClass} ${
                      lockedQuestion ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    {lockedQuestion && isCorrectOpt ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : lockedQuestion && isSelected && !isCorrectOpt ? (
                      <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                    ) : (
                      <span
                        className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                          isSelected
                            ? 'border-[#22D3EE] bg-[#22D3EE]'
                            : 'border-white/25 bg-black/20'
                        }`}
                      />
                    )}
                    <span className="font-medium">{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Instant gamified feedback banner after selecting an option */}
            {lockedQuestion && (
              <div
                className={`mt-5 flex items-start gap-3 rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                  selectedOpt === currentQuestion.correctIndex
                    ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100'
                    : 'border-rose-400/35 bg-rose-500/10 text-rose-100'
                }`}
              >
                {selectedOpt === currentQuestion.correctIndex ? (
                  <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                )}
                <div>
                  <p className="font-semibold">
                    {selectedOpt === currentQuestion.correctIndex
                      ? 'Correct! +1 Mark'
                      : 'Not quite — review the explanation:'}
                  </p>
                  <p className="mt-1 opacity-90">{currentQuestion.explanation}</p>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Bottom Right Next / Finish Quiz Bar matching Screenshot 3 */}
      <footer className="border-t border-white/[0.08] bg-[#161B24]/90 px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-[900px] items-center justify-between gap-4">
          <p className="text-xs text-slate-400">
            Passing grade: <span className="font-semibold text-white">{meta.passingGradePercent}%</span>
          </p>
          <button
            type="button"
            onClick={handleNext}
            disabled={!lockedQuestion}
            className={`rounded-lg px-6 py-2.5 text-sm font-semibold transition-colors ${
              lockedQuestion
                ? 'bg-[#0B87A6] text-white hover:bg-[#0D9BBF]'
                : 'cursor-not-allowed bg-white/10 text-slate-500'
            }`}
          >
            {currentIdx + 1 < questions.length ? 'Next' : 'Finish Quiz'}
          </button>
        </div>
      </footer>
    </div>
  );
}
