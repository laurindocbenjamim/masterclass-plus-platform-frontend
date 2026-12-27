import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Users,
} from 'lucide-react';
import {
  BOOTCAMP_COHORTS,
  BootcampCohort,
  SERVICE_MEDIA,
  SERVICE_TRACKS,
  ServiceTrack,
} from '../data/servicesData';
import { useAuth } from '../context/AuthContext';
import { ServicesHeader } from '../components/ServicesHeader';
import { OAuthGateModal } from '../components/OAuthGateModal';
import { usePageSeo } from '../utils/seo';

export function BootcampPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTrack = searchParams.get('track') as ServiceTrack | null;
  const activeTrack: ServiceTrack =
    initialTrack && SERVICE_TRACKS.includes(initialTrack) ? initialTrack : 'All';
  const currentPageUrl = `/bootcamp${
    searchParams.toString() ? `?${searchParams.toString()}` : ''
  }`;

  const [gateState, setGateState] = useState<{
    open: boolean;
    redirectTarget: string;
    contextLabel?: string;
    title?: string;
  }>({
    open: false,
    redirectTarget: '/mentoring/request?format=bootcamp',
  });

  usePageSeo({
    title: 'Live Bootcamps — Intensive Cohorts & Pricing',
    description:
      'Browse upcoming 6–8 week live bootcamps in AI systems, data engineering, design systems, and GTM strategy. Review syllabus and pricing before signing in to enroll.',
    path: '/bootcamp',
    keywords: [
      'live bootcamp',
      'AI systems cohort',
      'data engineering sprint',
      'design systems bootcamp',
      '.eko+ bootcamp',
    ],
  });

  const filteredCohorts = useMemo(
    () =>
      activeTrack === 'All'
        ? BOOTCAMP_COHORTS
        : BOOTCAMP_COHORTS.filter((c) => c.track === activeTrack),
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

  const handleEnroll = (cohort: BootcampCohort) => {
    const qs = new URLSearchParams({
      format: 'bootcamp',
      track: cohort.track,
      cohort: cohort.id,
    }).toString();
    const target = `/mentoring/request?${qs}`;

    if (user) {
      navigate(target);
      return;
    }
    setGateState({
      open: true,
      redirectTarget: target,
      contextLabel: `${cohort.title} · Starts ${cohort.startDate} ($${cohort.price})`,
      title: 'Sign in to reserve your seat',
    });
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
      <section className="relative overflow-hidden border-b border-indigo-200/70 bg-[#EEF0FA] text-slate-950">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(91,82,240,0.14),transparent_44%)]"
        />
        <div className="relative mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:px-12 lg:py-20">
          <div className="lg:col-span-7">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-[#5B52F0]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to homepage</span>
            </Link>
            <p className="mt-5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5B52F0]">
              Public Cohort Catalog · 2027 Schedule
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.25rem,4.6vw,3.65rem)] font-semibold leading-[1.06] tracking-tight [text-wrap:balance]">
              Intensive live bootcamps built around shipped capstones.
            </h1>
            <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-slate-600">
              Inspect every weekly syllabus, lead instructor, start date, and tuition openly. Sign
              in with Google or Microsoft only when you are ready to reserve your cohort seat.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#cohorts-list"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#5B52F0] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#4940D8]"
              >
                <span>Browse cohorts</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/mentoring"
                className="inline-flex h-11 items-center rounded-full border border-slate-300 bg-white px-6 text-sm font-medium text-slate-800 transition-colors hover:border-[#5B52F0] hover:text-[#5B52F0]"
              >
                Prefer 1-on-1 Mentoring?
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-xl">
              <img
                src={SERVICE_MEDIA.bootcamp}
                alt="Bootcamp cohort collaborating around laptops during a live sprint"
                referrerPolicy="no-referrer"
                className="h-64 w-full object-cover sm:h-72"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Cohorts List */}
      <section id="cohorts-list" className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5B52F0]">
              Upcoming Cohorts
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-950">
              Pick a track and inspect the sprint syllabus
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter cohorts by track">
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

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {filteredCohorts.map((cohort) => (
            <article
              key={cohort.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition-all hover:border-indigo-200 hover:shadow-[0_16px_36px_rgba(15,23,42,0.07)] sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5B52F0]">
                    <span>{cohort.track}</span>
                    <span>·</span>
                    <span className="text-slate-500">{cohort.level}</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-950">
                    {cohort.title}
                  </h3>
                </div>
                <div className="text-right">
                  <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                    ${cohort.price}
                  </p>
                  <p className="text-[11px] font-medium text-emerald-700">
                    {cohort.seatsLeft} of {cohort.maxSeats} seats left
                  </p>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">{cohort.summary}</p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-slate-100 py-3.5 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#5B52F0]" />
                  Starts {cohort.startDate}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#5B52F0]" />
                  {cohort.duration}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[#5B52F0]" />
                  {cohort.schedule}
                </span>
              </div>

              <ul className="mt-5 space-y-2 text-xs text-slate-700">
                {cohort.syllabus.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B52F0]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-700">
                <span className="font-semibold text-slate-950">Capstone: </span>
                {cohort.capstone}
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
                <div className="flex items-center gap-3">
                  <img
                    src={cohort.leadPhoto}
                    alt={cohort.lead}
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 rounded-full object-cover object-top ring-1 ring-slate-200"
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-900">{cohort.lead}</p>
                    <p className="text-[11px] text-slate-500">{cohort.leadRole}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleEnroll(cohort)}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#09090B] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#5B52F0]"
                >
                  <span>Enroll now</span>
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
