import { FormEvent, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  BOOTCAMP_COHORTS,
  MENTORING_PLANS,
  MENTORS,
  RequestStatus,
  SERVICE_TRACKS,
  ServiceFormat,
  ServiceTrack,
} from '../data/servicesData';
import { useAuth } from '../context/AuthContext';
import { ServicesHeader } from '../components/ServicesHeader';
import { OAuthGateModal } from '../components/OAuthGateModal';
import { usePageSeo } from '../utils/seo';

export function MentoringRequestPage() {
  const { user, authReady } = useAuth();
  const [searchParams] = useSearchParams();

  const urlFormat = searchParams.get('format') as ServiceFormat | null;
  const urlTrack = searchParams.get('track');
  const urlMentor = searchParams.get('mentor') ?? '';
  const urlPlan = searchParams.get('plan') ?? '';
  const urlCohort = searchParams.get('cohort') ?? '';

  const validTracks = SERVICE_TRACKS.filter(
    (t): t is Exclude<ServiceTrack, 'All'> => t !== 'All'
  );

  const [format, setFormat] = useState<ServiceFormat>(
    urlFormat === 'qa' || urlFormat === 'bootcamp' ? urlFormat : '1on1'
  );
  const [track, setTrack] = useState<Exclude<ServiceTrack, 'All'>>(
    urlTrack && validTracks.includes(urlTrack as Exclude<ServiceTrack, 'All'>)
      ? (urlTrack as Exclude<ServiceTrack, 'All'>)
      : 'AI & Data'
  );
  const [selectedMentorId, setSelectedMentorId] = useState<string>(urlMentor);
  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    urlPlan || (urlFormat === 'qa' ? 'qa-single' : 'cycle-8w')
  );
  const [selectedCohortId, setSelectedCohortId] = useState<string>(
    urlCohort || BOOTCAMP_COHORTS[0].id
  );
  const [goal, setGoal] = useState('');
  const [error, setError] = useState('');
  const [submissionStatus, setSubmissionStatus] = useState<RequestStatus | null>(null);
  const [referenceCode, setReferenceCode] = useState('');
  const [cardLast4, setCardLast4] = useState('4242');
  const [gateOpen, setGateOpen] = useState(false);

  usePageSeo({
    title: 'Complete Your Mentoring or Bootcamp Request — .eko+',
    description:
      'Submit your pre-filled mentoring request for 1-on-1 matching (PENDING_MATCH) or proceed directly to checkout for Q&A sessions and live bootcamps.',
    path: '/mentoring/request',
    noIndex: true,
  });

  const currentMentor = useMemo(
    () => MENTORS.find((m) => m.id === selectedMentorId) ?? null,
    [selectedMentorId]
  );
  const currentPlan = useMemo(
    () => MENTORING_PLANS.find((p) => p.id === selectedPlanId) ?? MENTORING_PLANS[2],
    [selectedPlanId]
  );
  const currentCohort = useMemo(
    () => BOOTCAMP_COHORTS.find((c) => c.id === selectedCohortId) ?? BOOTCAMP_COHORTS[0],
    [selectedCohortId]
  );

  const isDirectCheckout = format === 'qa' || format === 'bootcamp';
  const orderAmount =
    format === 'bootcamp'
      ? currentCohort.price
      : format === 'qa'
        ? currentMentor?.sessionRate ?? MENTORING_PLANS[0].price
        : currentPlan.price;

  const currentUrl = `/mentoring/request${
    searchParams.toString() ? `?${searchParams.toString()}` : ''
  }`;

  const handleFormatChange = (nextFormat: ServiceFormat) => {
    setFormat(nextFormat);
    setError('');
    setSubmissionStatus(null);
    if (nextFormat === 'qa') {
      setSelectedPlanId('qa-single');
    } else if (nextFormat === '1on1' && selectedPlanId === 'qa-single') {
      setSelectedPlanId('cycle-8w');
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!goal.trim() || goal.trim().length < 10) {
      setError('Please describe your current goal or challenge (at least 10 characters).');
      return;
    }
    setError('');
    const ref = `EKO-${Date.now().toString(36).slice(-6).toUpperCase()}`;
    setReferenceCode(ref);
    if (format === '1on1') {
      setSubmissionStatus('PENDING_MATCH');
    } else {
      setSubmissionStatus('READY_FOR_CHECKOUT');
    }
  };

  const handleCompleteCheckout = (e: FormEvent) => {
    e.preventDefault();
    setSubmissionStatus('CONFIRMED');
  };

  return (
    <div className="min-h-screen bg-[#F6F7FC] text-slate-900">
      <ServicesHeader onOpenSignIn={() => setGateOpen(true)} />

      <main className="mx-auto max-w-[1040px] px-5 py-12 sm:px-8 lg:py-16">
        <Link
          to={format === 'bootcamp' ? '/bootcamp' : '/mentoring'}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-[#5B52F0]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to {format === 'bootcamp' ? 'bootcamps' : 'mentors & pricing'}</span>
        </Link>

        {/* Unauthenticated Guard */}
        {!authReady ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm sm:p-12">
            Checking your session…
          </div>
        ) : !user ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-[#5B52F0]">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight text-slate-950">
              Sign in required to complete your request
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
              Connect your Google or Microsoft account to pre-fill your name and email while
              keeping your selected track, mentor, or cohort intact.
            </p>
            <button
              type="button"
              onClick={() => setGateOpen(true)}
              className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-[#09090B] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#5B52F0]"
            >
              <span>Continue with Google or Microsoft</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : submissionStatus === 'PENDING_MATCH' ? (
          /* PENDING_MATCH confirmation for 1:1 Mentoring (4-12 weeks) */
          <div className="mt-8 rounded-2xl border border-indigo-200 bg-white p-8 shadow-sm sm:p-12">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-[#5B52F0]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="font-display text-2xl font-semibold text-slate-950 sm:text-3xl">
                    Mentoring request received
                  </h1>
                  <p className="text-xs text-slate-500">Reference {referenceCode}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-amber-800">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                PENDING_MATCH
              </span>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-slate-600">
              Hi <strong className="text-slate-950">{user.name}</strong>, our matching team is
              confirming mentor availability and fit for your goals.{' '}
              <strong className="text-slate-950">No payment is charged yet</strong> — we will send
              your confirmed pairing and checkout link to{' '}
              <span className="font-medium text-slate-900">{user.email}</span> within one business
              day.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-5 text-xs sm:grid-cols-3">
              <div>
                <p className="text-slate-400">Track</p>
                <p className="mt-1 font-semibold text-slate-900">{track}</p>
              </div>
              <div>
                <p className="text-slate-400">Selected cycle</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {currentPlan.name} (${currentPlan.price})
                </p>
              </div>
              <div>
                <p className="text-slate-400">Preferred mentor</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {currentMentor ? currentMentor.name : 'Best matched practitioner'}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/mentoring"
                className="inline-flex h-10 items-center rounded-full bg-[#09090B] px-6 text-xs font-semibold text-white hover:bg-[#5B52F0]"
              >
                Back to mentoring catalog
              </Link>
              <Link
                to="/"
                className="inline-flex h-10 items-center rounded-full border border-slate-200 px-6 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Return home
              </Link>
            </div>
          </div>
        ) : submissionStatus === 'READY_FOR_CHECKOUT' ? (
          /* Direct Checkout step for Q&A single session or Bootcamp cohort */
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCompleteCheckout}
              className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm lg:col-span-7 sm:p-8"
            >
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#5B52F0]">
                <CreditCard className="h-4 w-4" />
                <span>Direct Checkout</span>
              </div>
              <h1 className="mt-2 font-display text-2xl font-semibold text-slate-950">
                Confirm your reservation
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                Reference {referenceCode} · Secured checkout preview
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Billing Name
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={user.name}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Confirmation Email
                  </label>
                  <input
                    type="email"
                    readOnly
                    value={user.email}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700"
                  />
                </div>
                <div>
                  <label
                    htmlFor="checkout-card"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Card Ending (Preview)
                  </label>
                  <input
                    id="checkout-card"
                    type="text"
                    maxLength={4}
                    value={cardLast4}
                    onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-[#5B52F0] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="mt-7 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#5B52F0] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#4940D8]"
              >
                <span>Complete demo payment · ${orderAmount}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setSubmissionStatus(null)}
                className="mt-3 w-full text-center text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Edit request details
              </button>
            </form>

            <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 lg:self-start">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Order Summary
              </p>
              <h2 className="mt-2 font-display text-lg font-semibold text-slate-950">
                {format === 'bootcamp'
                  ? currentCohort.title
                  : `60-min Q&A · ${currentMentor?.name ?? 'Matched Practitioner'}`}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {format === 'bootcamp'
                  ? `${currentCohort.duration} · Starts ${currentCohort.startDate}`
                  : `${track} · Instant scheduling link sent after checkout`}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
                <span className="font-medium text-slate-600">Total due today</span>
                <span className="font-mono text-xl font-semibold text-slate-950 tabular-nums">
                  ${orderAmount}
                </span>
              </div>
            </aside>
          </div>
        ) : submissionStatus === 'CONFIRMED' ? (
          <div className="mt-8 rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="mt-5 font-display text-3xl font-semibold text-slate-950">
              You are booked!
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
              Confirmation <span className="font-mono font-semibold text-slate-900">{referenceCode}</span>{' '}
              and calendar details were sent to{' '}
              <span className="font-medium text-slate-900">{user.email}</span>.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/courses"
                className="inline-flex h-10 items-center rounded-full bg-[#09090B] px-6 text-xs font-semibold text-white hover:bg-[#5B52F0]"
              >
                Explore courses
              </Link>
              <Link
                to="/"
                className="inline-flex h-10 items-center rounded-full border border-slate-200 px-6 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Back to homepage
              </Link>
            </div>
          </div>
        ) : (
          /* Pre-filled Authenticated Request Form */
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleFormSubmit}
              className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm lg:col-span-8 sm:p-9"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
                <div>
                  <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                    Complete your request
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Your profile is pre-filled—just confirm what you need below.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                  <UserCheck className="h-3.5 w-3.5" />
                  Signed in via {user.provider}
                </span>
              </div>

              {/* Pre-filled Identity from OAuth */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-500">
                    Full Name (from {user.provider})
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={user.name}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500">
                    Email (from {user.provider})
                  </label>
                  <input
                    type="email"
                    readOnly
                    value={user.email}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800"
                  />
                </div>
              </div>

              {/* Format Switcher */}
              <div className="mt-6">
                <label className="block text-xs font-semibold text-slate-800">Format</label>
                <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {[
                    { id: '1on1' as ServiceFormat, label: '1:1 Mentoring', note: 'PENDING_MATCH' },
                    { id: 'qa' as ServiceFormat, label: 'Q&A Session', note: 'Direct checkout' },
                    { id: 'bootcamp' as ServiceFormat, label: 'Bootcamp', note: 'Direct checkout' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleFormatChange(opt.id)}
                      className={`rounded-xl border px-3.5 py-3 text-left transition-all ${
                        format === opt.id
                          ? 'border-[#5B52F0] bg-indigo-50/70 ring-1 ring-[#5B52F0]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <p className="text-xs font-semibold text-slate-950">{opt.label}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-500">{opt.note}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Track & Mentor / Cohort selectors */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="req-track"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    Specialty Area / Track
                  </label>
                  <select
                    id="req-track"
                    value={track}
                    onChange={(e) => setTrack(e.target.value as Exclude<ServiceTrack, 'All'>)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B52F0] focus:outline-none"
                  >
                    {SERVICE_TRACKS.filter((t) => t !== 'All').map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                {format === 'bootcamp' ? (
                  <div>
                    <label
                      htmlFor="req-cohort"
                      className="block text-xs font-semibold text-slate-800"
                    >
                      Bootcamp Cohort
                    </label>
                    <select
                      id="req-cohort"
                      value={selectedCohortId}
                      onChange={(e) => setSelectedCohortId(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B52F0] focus:outline-none"
                    >
                      {BOOTCAMP_COHORTS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title} (${c.price})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="req-mentor"
                      className="block text-xs font-semibold text-slate-800"
                    >
                      Preferred Mentor
                    </label>
                    <select
                      id="req-mentor"
                      value={selectedMentorId}
                      onChange={(e) => setSelectedMentorId(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B52F0] focus:outline-none"
                    >
                      <option value="">Match me with the best fit</option>
                      {MENTORS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} — {m.track}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {format === '1on1' && (
                <div className="mt-5">
                  <label
                    htmlFor="req-plan"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    Cycle Length
                  </label>
                  <select
                    id="req-plan"
                    value={selectedPlanId}
                    onChange={(e) => setSelectedPlanId(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B52F0] focus:outline-none"
                  >
                    {MENTORING_PLANS.filter((p) => p.format === '1on1').map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — ${p.price} (Matched before payment)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Goal / Current Challenge */}
              <div className="mt-6">
                <label
                  htmlFor="req-goal"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Current goal or challenge<span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="req-goal"
                  rows={4}
                  value={goal}
                  onChange={(e) => {
                    setGoal(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Share the architecture, promotion target, product launch, or challenge you want to tackle..."
                  className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#5B52F0] focus:outline-none"
                />
                {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
              </div>

              <button
                type="submit"
                className="mt-7 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#09090B] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#5B52F0] sm:w-auto sm:px-8"
              >
                <span>
                  {isDirectCheckout
                    ? `Continue to checkout · $${orderAmount}`
                    : 'Submit for mentor matching'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Right Summary Rail */}
            <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4 lg:self-start">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Routing Preview
              </p>
              <h2 className="mt-2 font-display text-lg font-semibold text-slate-950">
                {format === 'bootcamp'
                  ? currentCohort.title
                  : format === 'qa'
                    ? 'Quick-Help Q&A Session'
                    : currentPlan.name}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {isDirectCheckout
                  ? 'Because this is a direct booking, submitting moves straight to checkout and seat confirmation.'
                  : 'Because this is a 1-on-1 matched mentoring cycle, submitting creates a PENDING_MATCH request so we confirm your mentor before payment.'}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
                <span className="text-slate-500">
                  {isDirectCheckout ? 'Price' : 'Estimated cycle'}
                </span>
                <span className="font-mono text-xl font-semibold text-slate-950 tabular-nums">
                  ${orderAmount}
                </span>
              </div>

              <p className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-[11px] leading-relaxed text-slate-500">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B52F0]" />
                <span>
                  {isDirectCheckout
                    ? 'Instant booking confirmation after checkout.'
                    : 'Zero charge today until your match is approved.'}
                </span>
              </p>
            </aside>
          </div>
        )}
      </main>

      <OAuthGateModal
        isOpen={gateOpen}
        title="Sign in to continue"
        subtitle="Connect Google or Microsoft to pre-fill your name and email on this request."
        redirectTarget={currentUrl}
        onClose={() => setGateOpen(false)}
      />
    </div>
  );
}
