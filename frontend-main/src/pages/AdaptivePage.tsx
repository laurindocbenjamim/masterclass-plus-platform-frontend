import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BrainCircuit, CheckCircle2, RotateCcw, Sparkles, TrendingUp } from 'lucide-react';
import { useCourseCatalog } from '../context/CourseCatalogContext';
import { useAuth } from '../context/AuthContext';
import {
  apiAdaptiveDiagnostic,
  apiAdaptiveOverride,
  apiAdaptiveProgress,
  apiAdaptiveSubmit,
  apiAdaptiveSyllabus,
  withBackendSession,
  type DiagnosticQuestionApi,
  type SyllabusItemApi,
} from '../services/platformApi';
import { ProfileMenu } from '../components/ProfileMenu';
import { EkoLogo } from '../components/EkoLogo';
import { usePageSeo } from '../utils/seo';

const badgeStyle: Record<string, string> = {
  'Skipped (Mastered)': 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  Core: 'bg-white/[0.06] text-zinc-200 border-white/10',
  'Recommended Boost': 'bg-amber-400/15 text-amber-300 border-amber-400/30',
};

export function AdaptivePage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { records, loading } = useCourseCatalog();
  const { user } = useAuth();
  const [questions, setQuestions] = useState<DiagnosticQuestionApi[]>([]);
  const [syllabus, setSyllabus] = useState<SyllabusItemApi[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<{ tag: string; score_percent: number }[]>([]);
  const [progress, setProgress] = useState<{
    total_items: number;
    core_items: number;
    boosted_items: number;
    skipped_items: number;
    effective_required: number;
    completion_percent: number;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'diagnostic' | 'timeline'>('diagnostic');

  const record = useMemo(
    () => (courseId ? records.find((item) => item.id === courseId) : undefined) ?? records[0],
    [courseId, records]
  );

  usePageSeo({
    title: 'Adaptive Learning Path — EKO',
    description: 'Take a short diagnostic and get a personalized syllabus timeline with skip and boost badges.',
    path: courseId ? `/adaptive/${courseId}` : '/adaptive',
  });

  useEffect(() => {
    if (!record) return;
    let active = true;
    setError('');
    setAnswers({});
    setResults([]);
    void (async () => {
      try {
        const [diag, existing, prog] = await withBackendSession(() =>
          Promise.all([
            apiAdaptiveDiagnostic(record.id),
            apiAdaptiveSyllabus(record.id),
            apiAdaptiveProgress(record.id),
          ])
        );
        if (!active) return;
        setQuestions(diag);
        setSyllabus(existing);
        setProgress(prog);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load adaptive path.');
      }
    })();
    return () => {
      active = false;
    };
  }, [record]);

  const submit = async () => {
    if (!record) return;
    setBusy(true);
    setError('');
    try {
      const response = await withBackendSession(() => apiAdaptiveSubmit(record.id, answers));
      setResults(response.results.map((item) => ({ tag: item.tag, score_percent: item.score_percent })));
      setSyllabus(response.path);
      setTab('timeline');
      const prog = await withBackendSession(() => apiAdaptiveProgress(record.id));
      setProgress(prog);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Diagnostic submission failed.');
    } finally {
      setBusy(false);
    }
  };

  const override = async (lessonId: string) => {
    if (!record) return;
    try {
      const updated = await withBackendSession(() => apiAdaptiveOverride(record.id, lessonId));
      setSyllabus((prev) =>
        prev.map((item) => (item.lesson_id === lessonId ? updated : item))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Override failed.');
    }
  };

  if (loading && records.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B] text-sm text-zinc-400">
        Loading course catalog…
      </div>
    );
  }
  if (!record) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#09090B] text-sm text-zinc-300">
        <p>No courses available.</p>
        <Link to="/courses" className="text-amber-400 hover:text-amber-300">
          Browse courses
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090B] px-4 py-6 text-zinc-100 sm:px-8">
      <header className="mx-auto mb-6 flex max-w-[1100px] flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/" aria-label="EKO home" className="inline-flex items-center">
            <EkoLogo surface="dark" imgClassName="h-6 w-auto sm:h-7" />
          </Link>
          <span className="text-zinc-700">|</span>
          <Link
            to={`/courses/${record.id}`}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to course
          </Link>
          <span className="text-zinc-700">|</span>
          <h1 className="inline-flex items-center gap-2 font-display text-xl font-semibold text-white">
            <BrainCircuit className="h-5 w-5 text-amber-400" /> Adaptive Learning Path
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={record.id}
            onChange={(event) => navigate(`/adaptive/${event.target.value}`)}
            className="rounded-lg border border-white/12 bg-[#111114] px-3 py-2 text-xs text-white"
            aria-label="Select course"
          >
            {records.map((item) => (
              <option key={item.id} value={item.id}>
                {item.course.title}
              </option>
            ))}
          </select>
          {user && (
            <ProfileMenu initials={user.initials} userName={user.name} avatarUrl={user.avatarUrl} />
          )}
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] space-y-5">
        <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
          <p className="text-xs text-zinc-400">
            {record.course.title} · {record.course.level} · {record.seriesCount} modules
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab('diagnostic')}
              className={`rounded-full px-4 py-2 text-xs font-medium ${
                tab === 'diagnostic' ? 'bg-white text-[#09090B]' : 'bg-white/[0.06] text-zinc-300'
              }`}
            >
              Diagnostic
            </button>
            <button
              type="button"
              onClick={() => setTab('timeline')}
              className={`rounded-full px-4 py-2 text-xs font-medium ${
                tab === 'timeline' ? 'bg-white text-[#09090B]' : 'bg-white/[0.06] text-zinc-300'
              }`}
            >
              Syllabus timeline
            </button>
          </div>
          {progress && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ['Effective required', progress.effective_required],
                ['Completed %', `${progress.completion_percent}%`],
                ['Skipped', progress.skipped_items],
                ['Boost modules', progress.boosted_items],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-xl border border-white/[0.08] p-3">
                  <p className="font-mono text-xl text-white">{value}</p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">{label}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {error && (
          <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-4 text-xs text-rose-300">
            {error}
          </div>
        )}

        {tab === 'diagnostic' && (
          <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <h2 className="font-display text-lg font-semibold text-white">
                3-minute module diagnostic
              </h2>
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              Answer the concept-tag questions to build your adapted syllabus.
            </p>
            {questions.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-white/10 p-4 text-xs text-zinc-500">
                No adaptive nodes are configured for this course yet.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {questions.map((q, index) => (
                  <div key={q.id} className="rounded-xl border border-white/[0.08] p-4">
                    <p className="text-sm font-medium text-white">
                      {index + 1}. {q.prompt}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-amber-400/80">tag: {q.tag}</p>
                    <div className="mt-3 space-y-1.5">
                      {q.options.map((option) => (
                        <label
                          key={option.value}
                          className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-zinc-300 hover:bg-white/[0.04]"
                        >
                          <input
                            type="radio"
                            name={q.id}
                            value={option.value}
                            checked={answers[q.id] === option.value}
                            onChange={() =>
                              setAnswers((prev) => ({ ...prev, [q.id]: option.value }))
                            }
                            className="accent-amber-400"
                          />
                          {option.label}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => void submit()}
                  disabled={busy || Object.keys(answers).length < questions.length}
                  data-testid="adaptive-submit-diagnostic"
                  className="rounded-full bg-amber-400 px-5 py-2.5 text-xs font-semibold text-[#09090B] hover:bg-amber-300 disabled:opacity-50"
                >
                  {busy ? 'Building your path…' : 'Submit diagnostic & build path'}
                </button>
              </div>
            )}
          </section>
        )}

        {tab === 'timeline' && (
          <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-amber-400" />
                <h2 className="font-display text-lg font-semibold text-white">
                  Your syllabus timeline
                </h2>
              </div>
              {results.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {results.map((item) => (
                    <span
                      key={item.tag}
                      className="rounded-full bg-white/[0.06] px-2.5 py-1 font-mono text-[11px] text-zinc-300"
                    >
                      {item.tag}: {item.score_percent}%
                    </span>
                  ))}
                </div>
              )}
            </div>
            {syllabus.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-white/10 p-4 text-xs text-zinc-500">
                No personalized syllabus yet. Run the diagnostic to generate one.
              </p>
            ) : (
              <ol className="mt-5 space-y-2.5" data-testid="adaptive-timeline">
                {syllabus.map((item) => (
                  <li
                    key={`${item.position}-${item.lesson_id}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0B0B0E] px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-zinc-500">
                        {String(item.position + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-white">{item.title}</p>
                        <p className="font-mono text-[10px] text-zinc-600">{item.lesson_id}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                          badgeStyle[item.badge] ?? badgeStyle.Core
                        }`}
                      >
                        {item.badge}
                      </span>
                      {item.badge === 'Skipped (Mastered)' && (
                        <button
                          type="button"
                          onClick={() => void override(item.lesson_id)}
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[11px] text-zinc-300 hover:border-amber-400/50 hover:text-amber-300"
                        >
                          <RotateCcw className="h-3 w-3" /> Study it
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}
            {syllabus.some((item) => item.badge === 'Skipped (Mastered)') && (
              <p className="mt-4 flex items-center gap-1.5 text-[11px] text-emerald-300/80">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Skipped (Mastered) modules count toward progress and certificate eligibility.
              </p>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
