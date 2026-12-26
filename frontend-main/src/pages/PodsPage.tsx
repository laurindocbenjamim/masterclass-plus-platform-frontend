import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Flag, LogOut, Send, Users } from 'lucide-react';
import { useCourseCatalog } from '../context/CourseCatalogContext';
import { useAuth } from '../context/AuthContext';
import {
  apiMyPods,
  apiPodLeave,
  apiPodPreferences,
  apiPodProgress,
  apiPodReport,
  apiPodSendMessage,
  apiPodMessages,
  withBackendSession,
  type PodMessageApi,
  type PodProgressApi,
  type PodSummaryApi,
} from '../services/platformApi';
import { ProfileMenu } from '../components/ProfileMenu';
import { EkoLogo } from '../components/EkoLogo';
import { usePageSeo } from '../utils/seo';

function defaultTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Lisbon';
  } catch {
    return 'Europe/Lisbon';
  }
}

export function PodsPage() {
  const { courses, loading } = useCourseCatalog();
  const { user } = useAuth();
  const [courseId, setCourseId] = useState('');
  const [timezone, setTimezone] = useState(defaultTimezone());
  const [weeklyHours, setWeeklyHours] = useState(6);
  const [goal, setGoal] = useState('Career transition');
  const [optIn, setOptIn] = useState(true);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [pods, setPods] = useState<PodSummaryApi[]>([]);
  const [activePodId, setActivePodId] = useState<string | null>(null);
  const [messages, setMessages] = useState<PodMessageApi[]>([]);
  const [messageText, setMessageText] = useState('');
  const [progress, setProgress] = useState<PodProgressApi | null>(null);
  const [reportTarget, setReportTarget] = useState('');
  const [reportReason, setReportReason] = useState('');
  const lastTimestampRef = useRef<string | undefined>(undefined);

  usePageSeo({
    title: 'Study Pods — EKO',
    description: 'Join a study pod matched by timezone, weekly study hours, and learning goal.',
    path: '/pods',
  });

  useEffect(() => {
    if (!courseId && courses.length > 0) setCourseId(courses[0].id);
  }, [courseId, courses]);

  const loadPods = async () => {
    try {
      const list = await withBackendSession(() => apiMyPods());
      setPods(list);
      setActivePodId((current) => current ?? list[0]?.pod_id ?? null);
    } catch {
      // Unauthenticated/local demo mode: no pods yet.
    }
  };

  useEffect(() => {
    void loadPods();
  }, []);

  const activePod = useMemo(
    () => pods.find((pod) => pod.pod_id === activePodId) ?? null,
    [activePodId, pods]
  );

  useEffect(() => {
    if (!activePodId) {
      setMessages([]);
      setProgress(null);
      return;
    }
    let active = true;
    setMessages([]);
    lastTimestampRef.current = undefined;
    void withBackendSession(() => apiPodProgress(activePodId))
      .then((result) => {
        if (active) setProgress(result);
      })
      .catch(() => {});
    const poll = async () => {
      try {
        const batch = await apiPodMessages(activePodId, lastTimestampRef.current);
        if (!active || batch.length === 0) return;
        const last = batch[batch.length - 1];
        if (last.created_at) lastTimestampRef.current = last.created_at;
        setMessages((prev) => {
          const known = new Set(prev.map((m) => m.id));
          return [...prev, ...batch.filter((m) => !known.has(m.id))];
        });
      } catch {
        // Ignore transient polling errors.
      }
    };
    void poll();
    const timer = window.setInterval(() => void poll(), 3000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [activePodId]);

  const savePreferences = async (event: FormEvent) => {
    event.preventDefault();
    if (!courseId) return;
    setError('');
    setStatus('');
    try {
      const result = await withBackendSession(() =>
        apiPodPreferences({
          course_id: courseId,
          timezone,
          weekly_study_hours: Math.max(1, Math.min(80, Math.round(weeklyHours))),
          primary_goal: goal.trim() || 'General learning',
          opt_in: optIn,
        })
      );
      setStatus(
        result.matched
          ? 'You have been matched to a study pod.'
          : 'You are in the matching queue. Pods form daily (or when enough learners join).'
      );
      await loadPods();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save pod preferences.');
    }
  };

  const sendMessage = async (event: FormEvent) => {
    event.preventDefault();
    if (!activePodId || !messageText.trim()) return;
    try {
      const msg = await withBackendSession(() =>
        apiPodSendMessage(activePodId, messageText.trim())
      );
      setMessageText('');
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    }
  };

  const leavePod = async () => {
    if (!activePodId) return;
    try {
      await withBackendSession(() => apiPodLeave(activePodId));
      setActivePodId(null);
      await loadPods();
      setStatus('You left the study pod.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to leave pod.');
    }
  };

  const submitReport = async (event: FormEvent) => {
    event.preventDefault();
    if (!activePodId || !reportTarget) return;
    try {
      await withBackendSession(() =>
        apiPodReport(activePodId, reportTarget, reportReason.trim() || 'Moderation concern')
      );
      setStatus('Report submitted for moderation review.');
      setReportReason('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit report.');
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] px-4 py-6 text-zinc-100 sm:px-8">
      <header className="mx-auto mb-6 flex max-w-[1200px] items-center gap-3">
        <Link to="/" aria-label="EKO home" className="inline-flex items-center">
          <EkoLogo surface="dark" imgClassName="h-6 w-auto sm:h-7" />
        </Link>
        <span className="text-zinc-700">|</span>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Home
        </Link>
        <span className="text-zinc-700">|</span>
        <h1 className="inline-flex items-center gap-2 font-display text-xl font-semibold text-white">
          <Users className="h-5 w-5 text-amber-400" /> Study Pods
        </h1>
        {user && (
          <div className="ml-auto">
            <ProfileMenu initials={user.initials} userName={user.name} avatarUrl={user.avatarUrl} />
          </div>
        )}
      </header>

      <main className="mx-auto grid max-w-[1200px] grid-cols-1 gap-5 lg:grid-cols-[380px_1fr]">
        <aside className="space-y-5">
          <form
            onSubmit={savePreferences}
            className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#111114] p-5"
          >
            <h2 className="font-display text-lg font-semibold text-white">Matching preferences</h2>
            <p className="text-xs text-zinc-500">
              Captured with opt-in; pods are grouped by timezone (±3h), weekly study hours, and goal.
            </p>
            <label className="block text-[11px] font-medium text-zinc-400">
              Course
              <select
                value={courseId}
                onChange={(event) => setCourseId(event.target.value)}
                data-testid="pods-course-select"
                className="mt-1 w-full rounded-lg border border-white/12 bg-[#0B0B0E] px-3 py-2 text-xs text-white"
              >
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-[11px] font-medium text-zinc-400">
              Timezone (IANA)
              <input
                value={timezone}
                onChange={(event) => setTimezone(event.target.value)}
                maxLength={64}
                placeholder="Europe/Lisbon"
                className="mt-1 w-full rounded-lg border border-white/12 bg-[#0B0B0E] px-3 py-2 text-xs text-white"
              />
            </label>
            <label className="block text-[11px] font-medium text-zinc-400">
              Weekly study hours
              <input
                type="number"
                min={1}
                max={80}
                value={weeklyHours}
                onChange={(event) => setWeeklyHours(Number(event.target.value) || 1)}
                className="mt-1 w-full rounded-lg border border-white/12 bg-[#0B0B0E] px-3 py-2 text-xs text-white"
              />
            </label>
            <label className="block text-[11px] font-medium text-zinc-400">
              Primary goal
              <input
                value={goal}
                onChange={(event) => setGoal(event.target.value)}
                maxLength={120}
                className="mt-1 w-full rounded-lg border border-white/12 bg-[#0B0B0E] px-3 py-2 text-xs text-white"
              />
            </label>
            <label className="flex items-center gap-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={optIn}
                onChange={(event) => setOptIn(event.target.checked)}
                className="accent-amber-400"
              />
              Opt me into study pod matching
            </label>
            <button
              type="submit"
              data-testid="pods-save-preferences"
              className="w-full rounded-full bg-amber-400 py-2.5 text-xs font-semibold text-[#09090B] hover:bg-amber-300"
            >
              Save &amp; find my pod
            </button>
            {status && <p className="text-[11px] text-emerald-300">{status}</p>}
            {error && <p className="text-[11px] text-rose-300">{error}</p>}
          </form>

          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
            <h2 className="font-display text-lg font-semibold text-white">My pods</h2>
            {pods.length === 0 ? (
              <p className="mt-3 text-xs text-zinc-500">
                You are not in a pod yet. Save preferences above to join the matching queue.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {pods.map((pod) => (
                  <li key={pod.pod_id}>
                    <button
                      type="button"
                      onClick={() => setActivePodId(pod.pod_id)}
                      className={`w-full rounded-xl border px-3 py-2.5 text-left text-xs ${
                        pod.pod_id === activePodId
                          ? 'border-amber-400/50 bg-amber-400/10 text-white'
                          : 'border-white/[0.08] text-zinc-300 hover:border-white/20'
                      }`}
                    >
                      <span className="block font-medium">{pod.course_id}</span>
                      <span className="mt-0.5 block text-[11px] text-zinc-500">
                        {pod.member_count} members · {pod.timezone} · {pod.primary_goal}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        <section className="space-y-5">
          {!activePod && (
            <div className="rounded-2xl border border-dashed border-white/10 bg-[#111114] p-10 text-center text-sm text-zinc-400">
              Select or create a pod to join the private chat and shared progress tracker.
            </div>
          )}
          {activePod && (
            <>
              <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-white">
                      {activePod.course_id}
                    </h2>
                    <p className="text-xs text-zinc-500">
                      {activePod.timezone} · {activePod.primary_goal}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void leavePod()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-zinc-300 hover:border-rose-400/50 hover:text-rose-300"
                  >
                    <LogOut className="h-3 w-3" /> Leave pod
                  </button>
                </div>
                {progress && (
                  <div className="mt-4 space-y-2" data-testid="pod-progress">
                    {progress.members.map((member) => (
                      <div key={member.user_id}>
                        <div className="flex items-center justify-between text-[11px] text-zinc-300">
                          <span>
                            {member.name} · {member.membership_status}
                          </span>
                          <span className="font-mono text-amber-300">{member.percent}%</span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                          <div
                            className="h-full rounded-full bg-amber-400"
                            style={{ width: `${Math.max(4, member.percent)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
                <h3 className="font-display text-base font-semibold text-white">Private pod chat</h3>
                <div className="mt-3 max-h-72 space-y-2.5 overflow-y-auto" data-testid="pod-messages">
                  {messages.length === 0 && (
                    <p className="text-xs text-zinc-500">No messages yet. Say hello!</p>
                  )}
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-xl px-3 py-2 text-xs leading-relaxed ${
                        msg.is_bot
                          ? 'border border-amber-400/20 bg-amber-400/5 text-amber-200'
                          : 'bg-white/[0.06] text-zinc-200'
                      }`}
                    >
                      {msg.is_bot && (
                        <span className="mb-0.5 block text-[10px] uppercase tracking-wide text-amber-400">
                          Pod bot
                        </span>
                      )}
                      {msg.content}
                    </div>
                  ))}
                </div>
                <form onSubmit={sendMessage} className="mt-3 flex gap-2">
                  <input
                    value={messageText}
                    onChange={(event) => setMessageText(event.target.value)}
                    maxLength={2000}
                    placeholder="Message your pod…"
                    data-testid="pod-message-input"
                    className="flex-1 rounded-lg border border-white/12 bg-[#0B0B0E] px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="submit"
                    data-testid="pod-message-send"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
                  >
                    <Send className="h-3.5 w-3.5" /> Send
                  </button>
                </form>
              </div>

              <form
                onSubmit={submitReport}
                className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5"
              >
                <h3 className="inline-flex items-center gap-1.5 font-display text-base font-semibold text-white">
                  <Flag className="h-4 w-4 text-rose-400" /> Report a member
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <select
                    value={reportTarget}
                    onChange={(event) => setReportTarget(event.target.value)}
                    className="rounded-lg border border-white/12 bg-[#0B0B0E] px-3 py-2 text-xs text-white"
                  >
                    <option value="">Select member</option>
                    {(progress?.members ?? [])
                      .filter((member) => member.user_id !== user?.id)
                      .map((member) => (
                        <option key={member.user_id} value={member.user_id}>
                          {member.name}
                        </option>
                      ))}
                  </select>
                  <input
                    value={reportReason}
                    onChange={(event) => setReportReason(event.target.value)}
                    maxLength={1000}
                    placeholder="Reason for moderation review"
                    className="rounded-lg border border-white/12 bg-[#0B0B0E] px-3 py-2 text-xs text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!reportTarget}
                  className="mt-3 rounded-full border border-white/15 px-4 py-1.5 text-[11px] text-zinc-300 hover:border-rose-400/50 hover:text-rose-300 disabled:opacity-50"
                >
                  Submit report
                </button>
              </form>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
