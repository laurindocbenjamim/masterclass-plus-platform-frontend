import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Clock, Users } from 'lucide-react';
import mentoringImg from '../assets/images/eko_mentoring_session_1798331927228.webp';
import bootcampImg from '../assets/images/eko_bootcamp_cohort_1798331927216.webp';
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
      className="relative z-10 scroll-mt-24 overflow-hidden border-t border-indigo-100 bg-[#F4F5FB] px-5 py-20 text-slate-900 sm:px-8 lg:px-12 lg:py-24"
    >
      {/* Subtle brand wash separating this band from the dark hero and course list */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(91,82,240,0.12),transparent_42%),radial-gradient(circle_at_88%_82%,rgba(56,189,248,0.08),transparent_40%)]"
      />

      <div className="relative mx-auto max-w-[1320px]">
        <div className="grid grid-cols-1 items-end gap-8 border-b border-slate-900/10 pb-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5B52F0]">
              Mentoring &amp; Bootcamps
            </p>
            <h2
              id="services-heading"
              className="mt-3 font-display text-[clamp(2.1rem,4vw,3.2rem)] font-semibold leading-[1.06] tracking-tight text-slate-950 [text-wrap:balance]"
            >
              Go further with a mentor or a live cohort.
            </h2>
          </div>
          <div className="lg:col-span-5 lg:pl-8">
            <p className="text-[15px] leading-relaxed text-slate-600">
              Need feedback on real work or a team to build with? Choose 1:1 mentoring or a live
              bootcamp to turn what you learn into something you can show.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-700">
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

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* MENTORING — Wide dark card */}
          <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#242950] bg-[#10132A] text-white shadow-[0_20px_50px_rgba(16,19,42,0.14)] lg:col-span-7">
            <div className="relative h-56 overflow-hidden sm:h-64">
              <img
                src={mentoringImg}
                alt="One-on-one mentoring session between a senior practitioner and a learner"
                width={900}
                height={503}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#10132A] via-[#10132A]/30 to-transparent" />
              <div className="absolute left-6 top-6 flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-indigo-200">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#7C75FF]" />
                <span>01 · 1:1 Mentoring</span>
              </div>
              <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
                <h3 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-[2.15rem]">
                  Mentoring
                </h3>
                <span className="font-mono text-xs text-indigo-200/90">
                  4–12 weeks · Rolling intake
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-7 sm:p-8">
              <p className="text-[15px] leading-relaxed text-indigo-100/85">
                Get matched with a senior practitioner for feedback on your real work and a clear
                plan for your next 4–12 weeks.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 border-y border-white/10 py-5 sm:grid-cols-2">
                {[
                  {
                    icon: Users,
                    title: 'Matched 1-on-1 pairing',
                    desc: 'A practitioner aligned to your discipline and goal.',
                  },
                  {
                    icon: Clock,
                    title: 'Flexible 4–12 week cycles',
                    desc: 'Weekly live calls plus async check-ins.',
                  },
                  {
                    icon: Check,
                    title: 'Feedback on real work',
                    desc: 'Architecture, code, portfolio, or board decks.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-3">
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#B9B5FF]" />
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

              <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
                <button
                  type="button"
                  onClick={handleRequestClick}
                  className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#7C75FF] px-6 text-sm font-semibold text-[#09090B] transition-colors duration-200 hover:bg-[#9B96FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9B5FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#10132A]"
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

          {/* BOOTCAMP — Light card */}
          <article className="group flex flex-col overflow-hidden rounded-2xl border border-indigo-200 bg-white text-slate-900 shadow-[0_20px_50px_rgba(16,19,42,0.07)] lg:col-span-5">
            <div className="relative h-56 overflow-hidden sm:h-64">
              <img
                src={bootcampImg}
                alt="Intensive live bootcamp cohort collaborating on hands-on projects"
                width={900}
                height={503}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
              <div className="absolute left-6 top-6 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-white/95">
                02 · Live Cohort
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
                Join a small live cohort, build a real project each week, and finish with a
                capstone you can show to employers.
              </p>

              <ul className="mt-5 space-y-2.5 border-y border-slate-100 py-4 text-sm text-slate-700">
                {[
                  'Weekly live workshops and studio labs',
                  'Peer reviews and practitioner office hours',
                  'Shipped capstone and verified credential',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#5B52F0]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 grid grid-cols-2 gap-4 text-xs text-slate-500">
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

              <div className="mt-auto pt-6">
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

      <OAuthGateModal
        isOpen={authModalOpen}
        title="Sign in to request mentoring"
        subtitle="Connect your Google or Microsoft account to continue to the mentoring catalog."
        contextLabel="1-on-1 Practitioner Mentoring · 4–12 week cycle (matched before payment)"
        redirectTarget={mentoringRequestPath}
        onClose={() => setAuthModalOpen(false)}
      />
    </section>
  );
}
