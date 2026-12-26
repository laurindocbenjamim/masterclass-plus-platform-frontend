import { FormEvent, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bot, CheckCircle2, GraduationCap, Send, ShieldCheck, Sparkles } from 'lucide-react';
import { useCourseCatalog } from '../context/CourseCatalogContext';
import { useAuth } from '../context/AuthContext';
import { ProfileMenu } from '../components/ProfileMenu';
import { EkoLogo } from '../components/EkoLogo';
import {
  apiCheckout,
  apiEvaluateSubmission,
  streamTutorAnswer,
  withBackendSession,
  type EvaluateApiResponse,
} from '../services/platformApi';
import { usePageSeo } from '../utils/seo';

interface ChatLine {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface RubricLine {
  name: string;
  weight: number;
  keywords: string[];
}

const DEFAULT_RUBRIC = `Structure | 0.4 | introduction, structure, conclusion
Evidence | 0.6 | evidence, data, example`;

function parseRubric(raw: string): RubricLine[] {
  const lines = raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const parsed: RubricLine[] = [];
  for (const line of lines) {
    const [namePart, weightPart, keywordsPart] = line.split('|').map((p) => p.trim());
    if (!namePart) continue;
    parsed.push({
      name: namePart.slice(0, 120),
      weight: Math.max(0.01, Number(weightPart) || 1),
      keywords: (keywordsPart ?? '')
        .split(',')
        .map((keyword) => keyword.trim())
        .filter(Boolean),
    });
  }
  return parsed;
}

export function TutorPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { records, loading } = useCourseCatalog();
  const { user } = useAuth();
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatLine[]>([]);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [tutorBusy, setTutorBusy] = useState(false);
  const [tutorError, setTutorError] = useState('');
  const [needsEnrollment, setNeedsEnrollment] = useState(false);
  const [enrollBusy, setEnrollBusy] = useState(false);

  const [assignmentContent, setAssignmentContent] = useState('');
  const [rubricText, setRubricText] = useState(DEFAULT_RUBRIC);
  const [gradingBusy, setGradingBusy] = useState(false);
  const [gradingError, setGradingError] = useState('');
  const [grading, setGrading] = useState<EvaluateApiResponse | null>(null);

  const record = useMemo(
    () => (courseId ? records.find((item) => item.id === courseId) : undefined) ?? records[0],
    [courseId, records]
  );

  usePageSeo({
    title: 'AI Tutor & Assignment Grading — EKO',
    description:
      'Ask the course-scoped AI tutor, write assignment responses, and receive rubric-based feedback.',
    path: courseId ? `/tutor/${courseId}` : '/tutor',
  });

  const sendQuestion = async (event: FormEvent) => {
    event.preventDefault();
    const prompt = question.trim();
    if (!prompt || !record || tutorBusy) return;
    setTutorError('');
    setNeedsEnrollment(false);
    setQuestion('');
    const userLine: ChatLine = { id: `u-${Date.now()}`, role: 'user', text: prompt };
    const assistantId = `a-${Date.now()}`;
    setMessages((prev) => [...prev, userLine, { id: assistantId, role: 'assistant', text: '' }]);
    setTutorBusy(true);
    let streamed = '';
    try {
      const result = await streamTutorAnswer(record.id, prompt, conversationId, (token) => {
        streamed += token;
        setMessages((prev) =>
          prev.map((line) => (line.id === assistantId ? { ...line, text: streamed } : line))
        );
      });
      setConversationId(result.conversationId ?? conversationId);
      if (!streamed) {
        setMessages((prev) =>
          prev.map((line) =>
            line.id === assistantId ? { ...line, text: result.answer } : line
          )
        );
      }
    } catch (error) {
      const status = (error as { status?: number }).status;
      if (status === 403) setNeedsEnrollment(true);
      setTutorError(error instanceof Error ? error.message : 'Tutor request failed.');
      setMessages((prev) => prev.filter((line) => line.id !== assistantId));
    } finally {
      setTutorBusy(false);
    }
  };

  const startEnrollment = async () => {
    if (!record) return;
    setEnrollBusy(true);
    setTutorError('');
    try {
      const checkout = await apiCheckout(record.id);
      if (checkout.checkout_url) {
        window.location.assign(checkout.checkout_url);
        return;
      }
      setNeedsEnrollment(false);
    } catch (error) {
      setTutorError(error instanceof Error ? error.message : 'Checkout failed.');
    } finally {
      setEnrollBusy(false);
    }
  };

  const evaluate = async (event: FormEvent) => {
    event.preventDefault();
    if (!record || assignmentContent.trim().length < 10) {
      setGradingError('Write at least 10 characters before requesting feedback.');
      return;
    }
    const criteria = parseRubric(rubricText);
    if (criteria.length === 0) {
      setGradingError('Define at least one rubric criterion.');
      return;
    }
    setGradingBusy(true);
    setGradingError('');
    setGrading(null);
    try {
      const result = await withBackendSession(() =>
        apiEvaluateSubmission({
          submission_id: `submission-${Date.now()}`,
          assignment_id: `${record.id}-assignment`,
          content: assignmentContent,
          criteria,
        })
      );
      setGrading(result);
    } catch (error) {
      setGradingError(error instanceof Error ? error.message : 'Evaluation failed.');
    } finally {
      setGradingBusy(false);
    }
  };

  if (loading && records.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B] text-sm text-zinc-400">
        Loading course material…
      </div>
    );
  }
  if (!record) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#09090B] text-sm text-zinc-300">
        <p>No courses are available yet.</p>
        <Link to="/courses" className="text-amber-400 hover:text-amber-300">
          Browse courses
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090B] px-4 py-6 text-zinc-100 sm:px-8">
      <header className="mx-auto mb-6 flex max-w-[1400px] flex-wrap items-center justify-between gap-3">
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
          <h1 className="font-display text-xl font-semibold text-white">AI Tutor &amp; Grading</h1>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={record.id}
            onChange={(event) => navigate(`/tutor/${event.target.value}`)}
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

      <main className="mx-auto grid max-w-[1400px] grid-cols-1 gap-5 lg:grid-cols-2">
        {/* LEFT: instructions + material + tutor */}
        <section className="space-y-5">
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-amber-400">
              Instructions &amp; course material
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-white">
              {record.course.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{record.heroSubtitle}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-zinc-300">
              <span className="rounded-md bg-white/[0.06] px-2 py-1">
                {record.course.level}
              </span>
              <span className="rounded-md bg-white/[0.06] px-2 py-1">
                {record.seriesCount} modules
              </span>
              <span className="rounded-md bg-white/[0.06] px-2 py-1">
                {record.course.instructor}
              </span>
            </div>
            <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-zinc-300">
              {record.course.syllabus.slice(0, 6).map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-amber-400">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-amber-400" />
              <h3 className="font-display text-lg font-semibold text-white">Course-scoped tutor</h3>
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              Answers only from this course&apos;s indexed materials and cites lesson ids.
            </p>
            <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1" data-testid="tutor-messages">
              {messages.length === 0 && (
                <p className="rounded-xl border border-dashed border-white/10 p-4 text-xs text-zinc-500">
                  Ask a question about the course material to begin.
                </p>
              )}
              {messages.map((line) => (
                <div
                  key={line.id}
                  className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    line.role === 'user'
                      ? 'ml-8 bg-amber-400/15 text-amber-100'
                      : 'mr-8 border border-white/[0.08] bg-[#0B0B0E] text-zinc-200'
                  }`}
                >
                  {line.role === 'assistant' && (
                    <span className="mb-1 inline-flex items-center gap-1 text-[10px] uppercase tracking-wide text-amber-400">
                      <Sparkles className="h-3 w-3" /> Tutor
                    </span>
                  )}
                  <p className="whitespace-pre-wrap">{line.text}</p>
                </div>
              ))}
            </div>
            {tutorError && (
              <div className="mt-3 rounded-lg border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-rose-300">
                <p>{tutorError}</p>
                {needsEnrollment && (
                  <button
                    type="button"
                    onClick={() => void startEnrollment()}
                    disabled={enrollBusy}
                    className="mt-2 rounded-full bg-amber-400 px-4 py-1.5 text-[11px] font-semibold text-[#09090B] disabled:opacity-60"
                  >
                    {enrollBusy ? 'Starting checkout…' : 'Complete checkout to enrol'}
                  </button>
                )}
              </div>
            )}
            <form onSubmit={sendQuestion} className="mt-4 flex gap-2">
              <input
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                maxLength={1000}
                placeholder="Ask about this course…"
                data-testid="tutor-input"
                className="flex-1 rounded-lg border border-white/12 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={tutorBusy}
                data-testid="tutor-send"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-[#09090B] hover:bg-amber-400 disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" /> {tutorBusy ? 'Thinking…' : 'Ask'}
              </button>
            </form>
          </div>
        </section>

        {/* RIGHT: assignment editor + rubric feedback */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-amber-400" />
            <h2 className="font-display text-lg font-semibold text-white">
              Assignment editor &amp; rubric feedback
            </h2>
          </div>
          <p className="mt-1 text-xs text-zinc-500">
            Submissions are treated as untrusted input; the application computes score and pass/fail
            from per-criterion scores.
          </p>
          <form onSubmit={evaluate} className="mt-4 space-y-4">
            <div>
              <label htmlFor="tutor-assignment" className="text-xs font-medium text-zinc-300">
                Your submission
              </label>
              <textarea
                id="tutor-assignment"
                value={assignmentContent}
                onChange={(event) => setAssignmentContent(event.target.value)}
                rows={8}
                maxLength={12000}
                placeholder="Write your assignment response here…"
                data-testid="evaluation-content"
                className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0B0B0E] px-3.5 py-2.5 text-sm leading-relaxed text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="tutor-rubric" className="text-xs font-medium text-zinc-300">
                Rubric (name | weight | keywords)
              </label>
              <textarea
                id="tutor-rubric"
                value={rubricText}
                onChange={(event) => setRubricText(event.target.value)}
                rows={3}
                className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0B0B0E] px-3.5 py-2.5 font-mono text-xs text-zinc-200 focus:border-amber-400 focus:outline-none"
              />
            </div>
            {gradingError && (
              <p className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-rose-300">
                {gradingError}
              </p>
            )}
            <button
              type="submit"
              disabled={gradingBusy}
              data-testid="evaluate-button"
              className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-xs font-semibold text-[#09090B] hover:bg-amber-300 disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              {gradingBusy ? 'Evaluating…' : 'Evaluate submission'}
            </button>
          </form>

          {grading && (
            <div
              className="mt-5 space-y-4 rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-5"
              data-testid="evaluation-result"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Score</p>
                  <p className="font-mono text-3xl font-semibold text-white">
                    {grading.score}
                    <span className="text-base text-zinc-500">/100</span>
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                    grading.passed
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-rose-500/15 text-rose-300'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {grading.passed ? 'Passed' : 'Needs improvement'}
                </span>
              </div>
              <ul className="space-y-2.5">
                {grading.criterion_scores.map((item) => (
                  <li key={item.criterion} className="rounded-lg border border-white/[0.06] p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-white">{item.criterion}</span>
                      <span className="font-mono text-amber-300">
                        {item.score} · weight {item.weight}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-zinc-400">{item.evidence}</p>
                  </li>
                ))}
              </ul>
              {grading.strengths.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
                    Strengths
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-zinc-300">
                    {grading.strengths.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
              {grading.areas_for_improvement.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-300">
                    Areas for improvement
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-zinc-300">
                    {grading.areas_for_improvement.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
              {grading.actionable_next_steps.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-300">
                    Next steps
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-zinc-300">
                    {grading.actionable_next_steps.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
