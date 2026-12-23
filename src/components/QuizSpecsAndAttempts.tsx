import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  GraduationCap,
  HelpCircle,
  Lock,
  PieChart,
  Sparkles,
  Timer,
} from 'lucide-react';
import type { QuizMetaConfig } from '../data/businessPlanQuizzes';
import type { QuizAttemptResult } from './GamifiedQuizRunner';
import { formatTimeSec } from '../utils/lessonData';

interface QuizSpecsAndAttemptsProps {
  courseTitle: string;
  meta: QuizMetaConfig;
  questionCount: number;
  attempts: QuizAttemptResult[];
  canSkip: boolean;
  prerequisiteLocked?: boolean;
  prerequisiteLessonTitle?: string;
  onGoToPrerequisite?: () => void;
  onStartOrRetry: () => void;
  onSkipOrContinue: () => void;
}

export function QuizSpecsAndAttempts({
  courseTitle,
  meta,
  questionCount,
  attempts,
  canSkip,
  prerequisiteLocked = false,
  prerequisiteLessonTitle,
  onGoToPrerequisite,
  onStartOrRetry,
  onSkipOrContinue,
}: QuizSpecsAndAttemptsProps) {
  const bestEarnedGrade =
    attempts.length > 0
      ? Math.max(...attempts.map((a) => a.scorePercent))
      : null;

  const specRows = [
    {
      label: 'Questions',
      value: String(questionCount),
      icon: HelpCircle,
    },
    {
      label: 'Quiz Time',
      value: `${meta.timeLimitMin} Minutes`,
      icon: Clock,
    },
    {
      label: 'Total Marks',
      value: String(meta.totalMarks),
      icon: CheckCircle2,
    },
    {
      label: 'Passing Grade',
      value: `${meta.passingGradePercent}%`,
      icon: GraduationCap,
    },
    ...(bestEarnedGrade !== null
      ? [
          {
            label: 'Earned Grade',
            value: `${bestEarnedGrade}%`,
            icon: Sparkles,
          },
        ]
      : []),
    {
      label: 'Total Attempts',
      value: String(meta.totalAttempts),
      icon: PieChart,
    },
  ];

  return (
    <div className="space-y-5 px-6 pb-6 pt-5 sm:px-8 sm:pb-7">
      {/* Prerequisite Lesson Lock Notice */}
      {prerequisiteLocked && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/35 bg-amber-400/[0.08] px-4 py-3.5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-400/40 bg-amber-400/15 text-amber-300">
              <Lock className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-amber-200 sm:text-sm">
                Complete{' '}
                <span className="text-white">
                  &ldquo;{prerequisiteLessonTitle ?? 'the previous lesson'}&rdquo;
                </span>{' '}
                to unlock this quiz
              </p>
              <p className="mt-0.5 text-[11px] text-amber-200/80">
                Finish watching the video or complete all interactive cards and checks in the lesson first.
              </p>
            </div>
          </div>
          {onGoToPrerequisite && (
            <button
              type="button"
              onClick={onGoToPrerequisite}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-400/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-400/25 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Go to lesson</span>
            </button>
          )}
        </div>
      )}

      {/* Specification Table matching Screenshots 1 & 2 */}
      <div className="overflow-hidden rounded-xl border border-white/[0.1] bg-[#0D0D12]">
        <table className="w-full text-left text-xs sm:text-sm">
          <tbody className="divide-y divide-white/[0.08]">
            {specRows.map(({ label, value, icon: Icon }) => (
              <tr key={label}>
                <th className="w-[40%] border-r border-white/[0.08] px-4 py-3 font-medium text-zinc-300">
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-zinc-400" />
                    <span>{label}</span>
                  </span>
                </th>
                <td className="px-4 py-3 font-medium text-white tabular-nums">
                  {value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Attempts History Table matching Screenshot 2 */}
      {attempts.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-white/[0.1] bg-[#0D0D12]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead className="border-b border-white/[0.08] bg-white/[0.02] text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Attempts</th>
                  <th className="px-4 py-3 font-medium">Marks</th>
                  <th className="px-4 py-3 font-medium">Time</th>
                  <th className="px-4 py-3 text-right font-medium">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.07]">
                {attempts.map((attempt) => (
                  <tr key={attempt.attemptNumber} className="text-zinc-200">
                    <td className="px-4 py-3.5 align-top">
                      <p className="font-semibold text-white">
                        Attempt {attempt.attemptNumber}
                      </p>
                      <p className="mt-1 text-[11px] text-zinc-400">
                        Course:{' '}
                        <span className="italic underline decoration-white/25 underline-offset-2">
                          {courseTitle}
                        </span>
                      </p>
                      <p className="mt-1 text-[11px] text-zinc-500">
                        {attempt.submittedAt}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-middle">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-white/15 bg-white/[0.03] font-mono text-xs font-bold text-white tabular-nums">
                          {attempt.correctCount}
                        </span>
                        <div className="space-y-0.5 text-[11px] tabular-nums">
                          <p className="flex items-center gap-1.5 text-emerald-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            <span>{attempt.correctCount} correct</span>
                          </p>
                          <p className="flex items-center gap-1.5 text-rose-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                            <span>{attempt.incorrectCount} incorrect</span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-middle">
                      <span className="inline-flex items-center gap-1.5 font-mono text-zinc-300 tabular-nums">
                        <Timer className="h-3.5 w-3.5 text-zinc-400" />
                        <span>{formatTimeSec(attempt.elapsedSec)}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right align-middle">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                          attempt.passed
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {attempt.passed ? 'Passed' : 'Failed'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Action Footer matching Screenshots 1 & 2 */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
        {attempts.length === 0 ? (
          <>
            {canSkip && !prerequisiteLocked && (
              <button
                type="button"
                onClick={onSkipOrContinue}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white sm:text-sm"
              >
                Skip Quiz
              </button>
            )}
            <button
              type="button"
              disabled={prerequisiteLocked}
              title={
                prerequisiteLocked
                  ? `Complete "${prerequisiteLessonTitle ?? 'the previous lesson'}" first`
                  : 'Start Quiz'
              }
              onClick={onStartOrRetry}
              className={`inline-flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                prerequisiteLocked
                  ? 'cursor-not-allowed border border-white/10 bg-white/[0.05] text-zinc-500'
                  : 'bg-[#0B87A6] text-white hover:bg-[#0D9BBF]'
              }`}
            >
              {prerequisiteLocked && <Lock className="h-3.5 w-3.5" />}
              <span>Start Quiz</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled={prerequisiteLocked}
              title={
                prerequisiteLocked
                  ? `Complete "${prerequisiteLessonTitle ?? 'the previous lesson'}" first`
                  : 'Retry Quiz'
              }
              onClick={onStartOrRetry}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                prerequisiteLocked
                  ? 'cursor-not-allowed text-zinc-600'
                  : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              {prerequisiteLocked && <Lock className="h-3.5 w-3.5" />}
              <span>Retry Quiz</span>
            </button>
            <button
              type="button"
              onClick={onSkipOrContinue}
              className="rounded-lg bg-[#0B87A6] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0D9BBF] sm:text-sm"
            >
              Continue Lesson
            </button>
          </>
        )}
      </div>
    </div>
  );
}
