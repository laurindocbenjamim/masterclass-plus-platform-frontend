import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Layers,
  Users,
} from 'lucide-react';
import mentoringImg from '../assets/images/eko_mentoring_session_1798331927228.jpg';
import bootcampImg from '../assets/images/eko_bootcamp_cohort_1798331927216.jpg';
import { useAuth } from '../context/AuthContext';
import { OAuthGateModal } from './OAuthGateModal';

interface ServicesSectionProps {
  onRequestMentoring?: (subject: string) => void;
}

export function ServicesSection({ onRequestMentoring: _unused }: ServicesSectionProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Request from the landing card sends the visitor to the mentoring catalog
  // after authentication; the request form itself is reached from there.
  const mentoringRequestPath = '/mentoring';

  const handleRequestClick = () => {
    if (user) {
      navigate(mentoringRequestPath);
    } else {
      setAuthModalOpen(true);
    }
  };

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative z-10 overflow-hidden border-t border-indigo-200/70 bg-[#EEF0FA] px-5 py-24 text-slate-900 sm:px-8 lg:px-12 lg:py-32"
    >
      {/* Subtle architectural indigo wash distinguishing this band from pure white and obsidian sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(91,82,240,0.14),transparent_42%),radial-gradient(circle_at_88%_82%,rgba(14,165,233,0.10),transparent_40%)]"
      />

      <div className="relative mx-auto max-w-[1320px]">
        {/* Editorial Split Header */}
        <div className="grid grid-cols-1 items-end gap-8 border-b border-slate-900/10 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5B52F0]">
              New Services · Live Formats
            </p>
            <h2
              id="services-heading"
              className="mt-3 font-display text-[clamp(2.2rem,4.4vw,3.5rem)] font-semibold leading-[1.06] tracking-tight text-slate-950 [text-wrap:balance]"
            >
              Go beyond self-paced learning with real momentum.
            </h2>
          </div>
          <div className="lg:col-span-5 lg:pl-8">
            <p className="text-[15px] leading-relaxed text-slate-600">
              When video lessons are not enough, step into direct 1-on-1 practitioner advisory or
              an intensive live bootcamp—engineered to compress years of real-world learning into
              focused weeks.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5B52F0]" />
                Public catalog &amp; pricing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5B52F0]" />
                Matched 1-on-1 pairing
              </span>
            </div>
          </div>
        </div>

        {/* Asymmetric 12-col Split Showcase */}
        <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-stretch">
          {/* MENTORING — Wide Featured Card */}
          <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#242950] bg-[#10132A] text-white shadow-[0_24px_60px_rgba(16,19,42,0.18)] lg:col-span-7">
            <div className="relative h-64 overflow-hidden sm:h-72">
              <img
                src={mentoringImg}
                alt="One-on-one mentoring session between a senior practitioner and a learner"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#10132A] via-[#10132A]/35 to-transparent" />
              <div className="absolute left-6 top-6 flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-indigo-200">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400" />
                <span>01 · 1-on-1 Mentoring</span>
              </div>
              <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
                <h3 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-[2.15rem]">
                  Mentoring
                </h3>
                <span className="font-mono text-xs text-indigo-200/90">
                  Limited seats · Rolling intake
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-7 sm:p-9">
              <p className="text-[15.5px] leading-relaxed text-indigo-100/85">
                Get unfiltered guidance from senior engineers, design directors, and founders who
                actively build the systems you aspire to lead. Bring your real roadmap, codebase,
                or career crossroads—walk away with concrete weekly execution plans and sharper
                judgment.
              </p>

              <div className="mt-7 grid grid-cols-1 gap-4 border-y border-white/10 py-6 sm:grid-cols-2">
                {[
                  {
                    icon: Users,
                    title: 'Matched 1-on-1 pairing',
                    desc: 'Hand-picked practitioners aligned to your exact discipline.',
                  },
                  {
                    icon: Layers,
                    title: 'Live work critiques',
                    desc: 'Review architectures, portfolios, PRs, or board decks together.',
                  },
                  {
                    icon: Clock,
                    title: 'Flexible 4–12 week cycles',
                    desc: 'Weekly live calls paired with direct async check-ins.',
                  },
                  {
                    icon: Check,
                    title: 'Actionable growth plan',
                    desc: 'Clear milestones tailored to promotion, launch, or pivot goals.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-3">
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <div>
                        <p className="text-sm font-semibold text-white">{item.title}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-indigo-200/75">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Request (Auth-gated direct action) + Know more (Public /mentoring catalog) */}
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
                <button
                  type="button"
                  onClick={handleRequestClick}
                  className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-amber-400 px-6 text-sm font-semibold text-[#09090B] transition-colors duration-200 hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#10132A]"
                >
                  <span>Request</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  to="/mentoring"
                  className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 bg-white/[0.06] px-6 text-sm font-medium text-white transition-colors duration-200 hover:border-white/50 hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Know more</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </article>

          {/* BOOTCAMP — Tall Elevated White Card */}
          <article className="group flex flex-col overflow-hidden rounded-2xl border border-indigo-200/90 bg-white text-slate-900 shadow-[0_24px_60px_rgba(16,19,42,0.08)] lg:col-span-5">
            <div className="relative h-64 overflow-hidden sm:h-72">
              <img
                src={bootcampImg}
                alt="Intensive live bootcamp cohort collaborating on hands-on projects"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
              <div className="absolute left-6 top-6 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-white/95">
                02 · Intensive Cohort
              </div>
              <div className="absolute bottom-5 left-6 right-6">
                <h3 className="font-display text-3xl font-semibold tracking-tight text-white">
                  Bootcamp
                </h3>
                <p className="mt-1 font-mono text-xs text-indigo-200">
                  6–8 weeks · Live builds &amp; capstone
                </p>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-7 sm:p-8">
              <p className="text-[15px] leading-relaxed text-slate-600">
                Fast-track real capability inside an immersive, deadline-driven cohort. You will
                build production systems, defend your decisions during weekly live reviews, and
                graduate with a capstone portfolio that proves you can execute from day one.
              </p>

              <ul className="mt-6 space-y-3 border-y border-slate-100 py-5 text-sm text-slate-700">
                {[
                  'Live workshops & applied studio labs every week',
                  'Peer code reviews and practitioner office hours',
                  'Shipped capstone showcased on Demo Night',
                  'Verified .eko+ credential upon graduation',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#5B52F0]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 grid grid-cols-2 gap-4 text-xs text-slate-500">
                <div>
                  <p className="font-mono text-xl font-semibold text-slate-950 tabular-nums">
                    18 max
                  </p>
                  <p className="mt-0.5">Learners per cohort</p>
                </div>
                <div>
                  <p className="font-mono text-xl font-semibold text-[#5B52F0] tabular-nums">
                    4 tracks
                  </p>
                  <p className="mt-0.5">Engineering, AI, Design &amp; GTM</p>
                </div>
              </div>

              <div className="mt-auto pt-7">
                <Link
                  to="/bootcamp"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#5B52F0] px-6 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#4940D8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B52F0] focus-visible:ring-offset-2"
                >
                  <span>Know more</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </article>
        </div>
      </div>

      {/* OAuth Gate Modal triggered on Mentoring "Request" when unauthenticated */}
      <OAuthGateModal
        isOpen={authModalOpen}
        title="Sign in to request mentoring"
        subtitle="Connect your Google or Microsoft account to continue straight to your pre-filled mentoring request."
        contextLabel="1-on-1 Practitioner Mentoring · 4–12 week cycle (matched before payment)"
        redirectTarget={mentoringRequestPath}
        onClose={() => setAuthModalOpen(false)}
      />
    </section>
  );
}
