import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  MENTORING_PLANS,
  MENTORS,
  MentorProfile,
  MentoringPlan,
  SERVICE_MEDIA,
  SERVICE_TRACKS,
  ServiceTrack,
} from '../data/servicesData';
import { useAuth } from '../context/AuthContext';
import { ServicesHeader } from '../components/ServicesHeader';
import { OAuthGateModal } from '../components/OAuthGateModal';
import { usePageSeo } from '../utils/seo';

export function MentoringPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTrackParam = searchParams.get('track') as ServiceTrack | null;
  const activeTrack: ServiceTrack =
    initialTrackParam && SERVICE_TRACKS.includes(initialTrackParam)
      ? initialTrackParam
      : 'All';
  const currentPageUrl = `/mentoring${
    searchParams.toString() ? `?${searchParams.toString()}` : ''
  }`;

  const [gateState, setGateState] = useState<{
    open: boolean;
    redirectTarget: string;
    contextLabel?: string;
    title?: string;
  }>({
    open: false,
    redirectTarget: '/mentoring/request?format=1on1',
  });

  usePageSeo({
    title: '1-on-1 Mentoring — Browse Mentors & Pricing',
    description:
      'Explore senior engineering, AI, design, and leadership mentors on .eko+. Review 4–12 week cycles, single Q&A sessions, and transparent pricing before signing in.',
    path: '/mentoring',
    keywords: [
      'tech mentoring',
      '1-on-1 engineering mentor',
      'AI architecture coaching',
      'leadership mentoring',
      '.eko+ mentoring',
    ],
  });

  const filteredMentors = useMemo(
    () =>
      activeTrack === 'All'
        ? MENTORS
        : MENTORS.filter((m) => m.track === activeTrack),
    [activeTrack]
  );

  const selectTrack = (track: ServiceTrack) => {
    const next = new URLSearchParams(searchParams);
    if (track === 'All') {
      next.delete('track');
    } else {
      next.set('track', track);
    }
    setSearchParams(next, { replace: true });
  };

  const triggerProtectedAction = (
    params: Record<string, string>,
    contextLabel: string,
    title = 'Sign in to continue'
  ) => {
    const qs = new URLSearchParams(params).toString();
    const target = `/mentoring/request?${qs}`;
    if (user) {
      navigate(target);
      return;
    }
    setGateState({
      open: true,
      redirectTarget: target,
      contextLabel,
      title,
    });
  };

  const handleBookMentor = (mentor: MentorProfile) => {
    triggerProtectedAction(
      {
        format: '1on1',
        track: mentor.track,
        mentor: mentor.id,
        plan: 'cycle-8w',
      },
      `${mentor.name} · ${mentor.track} (1-on-1 Mentoring)`,
      `Book mentoring with ${mentor.name}`
    );
  };

  const handleQuickSession = (mentor: MentorProfile) => {
    triggerProtectedAction(
      {
        format: 'qa',
        track: mentor.track,
        mentor: mentor.id,
        plan: 'qa-single',
      },
      `60-min Q&A Session with ${mentor.name} ($${mentor.sessionRate})`,
      'Sign in to book session'
    );
  };

  const handleSelectPlan = (plan: MentoringPlan) => {
    triggerProtectedAction(
      {
        format: plan.format,
        plan: plan.id,
        ...(activeTrack !== 'All' ? { track: activeTrack } : {}),
      },
      `${plan.name} · $${plan.price} (${plan.billingNote})`,
      plan.checkoutMode === 'direct'
        ? 'Sign in to proceed to checkout'
        : 'Sign in to submit your match request'
    );
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-slate-900">
      <ServicesHeader
        onOpenSignIn={() =>
          setGateState({
            open: true,
            redirectTarget: currentPageUrl,
            title: 'Sign in to .eko+',
          })
        }
      />

      {/* Public Editorial Hero */}
      <section className="relative overflow-hidden border-b border-indigo-200/70 bg-[#10132A] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_28%,rgba(91,82,240,0.28),transparent_46%)]"
        />
        <div className="relative mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:px-12 lg:py-20">
          <div className="lg:col-span-7">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-200 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to homepage</span>
            </Link>
            <p className="mt-5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-400">
              Public Catalog · No Login Required to Browse
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.25rem,4.6vw,3.65rem)] font-semibold leading-[1.06] tracking-tight [text-wrap:balance]">
              Practitioner mentoring built around real execution.
            </h1>
            <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-indigo-100/85">
              Compare senior mentors, specialty tracks, 4–12 week cycles, and transparent pricing
              freely. Sign in only when you are ready to book a session or submit a 1-on-1 match
              request.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#mentors-catalog"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-amber-400 px-6 text-sm font-semibold text-[#09090B] transition-colors hover:bg-amber-300"
              >
                <span>Explore mentors</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#mentoring-pricing"
                className="inline-flex h-11 items-center rounded-full border border-white/25 bg-white/5 px-6 text-sm font-medium text-white transition-colors hover:bg-white/12"
              >
                View cycles &amp; pricing
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
              <img
                src={SERVICE_MEDIA.mentoring}
                alt="One-on-one mentoring session inside an architectural studio"
                referrerPolicy="no-referrer"
                className="h-64 w-full object-cover sm:h-72"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mentor Catalog & Track Filter */}
      <section id="mentors-catalog" className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5B52F0]">
              Mentor Directory
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-950">
              Choose your discipline and preferred mentor
            </h2>
          </div>

          {/* Track selector pills */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter mentors by track">
            {SERVICE_TRACKS.map((track) => {
              const active = activeTrack === track;
              return (
                <button
                  key={track}
                  type="button"
                  onClick={() => selectTrack(track)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#5B52F0] text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {track}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredMentors.map((mentor) => (
            <article
              key={mentor.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_14px_30px_rgba(15,23,42,0.07)]"
            >
              <div className="flex items-start gap-4 p-6 pb-4">
                <img
                  src={mentor.photo}
                  alt={mentor.name}
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 shrink-0 rounded-full object-cover object-top ring-2 ring-indigo-100"
                />
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5B52F0]">
                    {mentor.track}
                  </p>
                  <h3 className="mt-1 truncate font-display text-lg font-semibold text-slate-950">
                    {mentor.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {mentor.role} · {mentor.company}
                  </p>
                </div>
              </div>

              <div className="flex flex-1 flex-col px-6 pb-6">
                <p className="text-xs font-semibold text-slate-800">{mentor.specialty}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{mentor.bio}</p>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-y border-slate-100 py-3 text-xs text-slate-500 tabular-nums">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                    <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    {mentor.rating.toFixed(1)}
                  </span>
                  <span>{mentor.sessionsCount} sessions</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {mentor.responseTime}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="font-medium text-emerald-700">{mentor.availability}</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    ${mentor.sessionRate} / 1h Q&amp;A
                  </span>
                </div>

                <div className="mt-auto flex items-center gap-2.5 pt-5">
                  <button
                    type="button"
                    onClick={() => handleBookMentor(mentor)}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#09090B] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#5B52F0]"
                  >
                    <span>Request 1:1</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickSession(mentor)}
                    className="inline-flex h-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-100"
                  >
                    Book Q&amp;A
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* How 4-12 Week Cycles Work */}
      <section className="border-y border-slate-200 bg-[#F6F7FC] px-5 py-20 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1320px]">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5B52F0]">
              How It Works
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-950">
              How our 4–12 week mentoring cycles run
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                num: '01',
                title: 'Select track & submit goals',
                body: 'Pick your specialty and optional preferred mentor. For 4–12 week programs, we save your request under PENDING_MATCH before any charge.',
              },
              {
                num: '02',
                title: 'Confirm your matched pairing',
                body: 'Within 24 hours we validate mentor fit, timezone overlap, and scope against your active roadmap—then share your direct confirmation link.',
              },
              {
                num: '03',
                title: 'Ship weekly with live reviews',
                body: 'Run weekly working calls paired with async feedback on PRs, architectures, design specs, or executive decks with clear 90-day milestones.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs"
              >
                <span className="font-mono text-xs font-semibold text-[#5B52F0]">
                  STEP {step.num}
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold text-slate-950">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Transparent Pricing Tiers */}
      <section
        id="mentoring-pricing"
        className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:px-12"
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5B52F0]">
              Transparent Pricing
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-950">
              Start with a single session or a full cycle
            </h2>
          </div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <ShieldCheck className="h-4 w-4 text-[#5B52F0]" />
            No upfront payment for matched 4–12 week cycles
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {MENTORING_PLANS.map((plan) => (
            <article
              key={plan.id}
              className={`flex flex-col rounded-2xl border p-6 transition-all ${
                plan.highlighted
                  ? 'border-[#5B52F0] bg-[#10132A] text-white shadow-xl'
                  : 'border-slate-200 bg-white text-slate-900'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${
                    plan.highlighted ? 'text-amber-400' : 'text-[#5B52F0]'
                  }`}
                >
                  {plan.duration}
                </p>
                {plan.checkoutMode === 'direct' ? (
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    Direct checkout
                  </span>
                ) : (
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                      plan.highlighted
                        ? 'bg-white/10 text-indigo-200'
                        : 'bg-indigo-50 text-[#5B52F0]'
                    }`}
                  >
                    Match first
                  </span>
                )}
              </div>

              <h3 className="mt-3 font-display text-xl font-semibold">{plan.name}</h3>
              <p
                className={`mt-2 text-xs leading-relaxed ${
                  plan.highlighted ? 'text-indigo-100/80' : 'text-slate-600'
                }`}
              >
                {plan.summary}
              </p>

              <div className="mt-5 border-t border-current/10 pt-5">
                <p className="font-mono text-3xl font-semibold tabular-nums">${plan.price}</p>
                <p
                  className={`mt-1 text-[11px] ${
                    plan.highlighted ? 'text-indigo-200/80' : 'text-slate-500'
                  }`}
                >
                  {plan.billingNote}
                </p>
              </div>

              <ul className="mt-5 space-y-2.5 text-xs">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        plan.highlighted ? 'text-amber-400' : 'text-[#5B52F0]'
                      }`}
                    />
                    <span className={plan.highlighted ? 'text-indigo-50' : 'text-slate-700'}>
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-6">
                <button
                  type="button"
                  onClick={() => handleSelectPlan(plan)}
                  className={`inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-colors ${
                    plan.highlighted
                      ? 'bg-amber-400 text-[#09090B] hover:bg-amber-300'
                      : 'bg-[#09090B] text-white hover:bg-[#5B52F0]'
                  }`}
                >
                  <span>
                    {plan.checkoutMode === 'direct' ? 'Book session' : 'Request match'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <OAuthGateModal
        isOpen={gateState.open}
        title={gateState.title}
        contextLabel={gateState.contextLabel}
        redirectTarget={gateState.redirectTarget}
        onClose={() => setGateState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
