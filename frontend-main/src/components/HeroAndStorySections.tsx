import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, ChevronDown, Layers, Users } from 'lucide-react';
import { SOCIAL_LINKS, SocialGlyph } from './FloatingChrome';
import { useLanguage } from '../context/LanguageContext';

interface HeroAndStorySectionsProps {
  onGetStarted: () => void;
  onExploreCourses: () => void;
  onVideoVisibilityChange: (isVisible: boolean) => void;
  onGetStartedVisibilityChange: (isVisible: boolean) => void;
}

const COPY = {
  en: {
    eyebrow: 'Online masterclasses · 1:1 mentoring · Live bootcamps',
    title: 'Learn practical skills from people doing the work.',
    subtitle:
      'Focused courses, 1:1 mentoring and live bootcamps taught by practitioners in Data & AI, Engineering, Design, Business and Leadership.',
    primaryCta: 'Explore courses',
    secondaryCta: 'See what you get',
    topics: ['Data & AI', 'Engineering', 'Design', 'Business', 'Leadership'],
    aboutEyebrow: 'What is .eko+?',
    aboutHeading: 'Courses, mentoring and bootcamps — in one place.',
    aboutBody:
      'Choose a self-paced course when you want flexibility, a 1:1 mentor when you need direct feedback, or a live bootcamp when you want to build with a cohort.',
    createAccount: 'Create free account',
    pillars: [
      {
        title: 'Courses',
        text: 'Self-paced masterclasses across five career disciplines.',
        href: '#courses',
        cta: 'Browse courses',
        icon: BookOpen,
      },
      {
        title: 'Mentoring',
        text: 'Matched 1:1 guidance and feedback for 4–12 weeks.',
        href: '/mentoring',
        cta: 'Meet the mentors',
        icon: Users,
      },
      {
        title: 'Bootcamps',
        text: 'Live 6–8 week cohorts that finish with a real capstone.',
        href: '/bootcamp',
        cta: 'See bootcamps',
        icon: Layers,
      },
    ],
  },
  pt: {
    eyebrow: 'Masterclasses online · Mentoria 1-a-1 · Bootcamps ao vivo',
    title: 'Aprenda competências práticas com quem faz o trabalho.',
    subtitle:
      'Cursos focados, mentoria 1-a-1 e bootcamps ao vivo lecionados por profissionais de Data & AI, Engenharia, Design, Negócios e Liderança.',
    primaryCta: 'Explorar cursos',
    secondaryCta: 'Ver o que inclui',
    topics: ['Data & AI', 'Engenharia', 'Design', 'Negócios', 'Liderança'],
    aboutEyebrow: 'O que é o .eko+?',
    aboutHeading: 'Cursos, mentoria e bootcamps — num só lugar.',
    aboutBody:
      'Escolha um curso ao seu ritmo quando precisa de flexibilidade, um mentor 1-a-1 quando precisa de feedback direto, ou um bootcamp ao vivo quando quer construir com uma turma.',
    createAccount: 'Criar conta gratuita',
    pillars: [
      {
        title: 'Cursos',
        text: 'Masterclasses ao seu ritmo em cinco áreas de carreira.',
        href: '#courses',
        cta: 'Ver cursos',
        icon: BookOpen,
      },
      {
        title: 'Mentoria',
        text: 'Acompanhamento 1-a-1 com feedback durante 4–12 semanas.',
        href: '/mentoring',
        cta: 'Conhecer mentores',
        icon: Users,
      },
      {
        title: 'Bootcamps',
        text: 'Turmas ao vivo de 6–8 semanas com um projeto final real.',
        href: '/bootcamp',
        cta: 'Ver bootcamps',
        icon: Layers,
      },
    ],
  },
  es: {
    eyebrow: 'Masterclasses online · Mentoría 1 a 1 · Bootcamps en vivo',
    title: 'Aprende habilidades prácticas de quienes hacen el trabajo.',
    subtitle:
      'Cursos enfocados, mentoría 1 a 1 y bootcamps en vivo impartidos por profesionales de Data & AI, Ingeniería, Diseño, Negocios y Liderazgo.',
    primaryCta: 'Explorar cursos',
    secondaryCta: 'Ver qué incluye',
    topics: ['Data & AI', 'Ingeniería', 'Diseño', 'Negocios', 'Liderazgo'],
    aboutEyebrow: '¿Qué es .eko+?',
    aboutHeading: 'Cursos, mentoría y bootcamps — en un solo lugar.',
    aboutBody:
      'Elige un curso a tu ritmo cuando necesitas flexibilidad, un mentor 1 a 1 cuando necesitas feedback directo, o un bootcamp en vivo cuando quieres construir con una cohorte.',
    createAccount: 'Crear cuenta gratuita',
    pillars: [
      {
        title: 'Cursos',
        text: 'Masterclasses a tu ritmo en cinco áreas profesionales.',
        href: '#courses',
        cta: 'Ver cursos',
        icon: BookOpen,
      },
      {
        title: 'Mentoría',
        text: 'Acompañamiento 1 a 1 con feedback durante 4–12 semanas.',
        href: '/mentoring',
        cta: 'Conocer mentores',
        icon: Users,
      },
      {
        title: 'Bootcamps',
        text: 'Cohortes en vivo de 6–8 semanas con un proyecto final real.',
        href: '/bootcamp',
        cta: 'Ver bootcamps',
        icon: Layers,
      },
    ],
  },
} as const;

export function HeroAndStorySections({
  onGetStarted,
  onExploreCourses,
  onVideoVisibilityChange,
  onGetStartedVisibilityChange,
}: HeroAndStorySectionsProps) {
  const { language } = useLanguage();
  const copy = COPY[language] ?? COPY.en;
  const stageRef = useRef<HTMLDivElement>(null);
  const getStartedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let rafId = 0;
    const updateScroll = () => {
      const stageEl = stageRef.current;
      if (stageEl) {
        const rect = stageEl.getBoundingClientRect();
        onVideoVisibilityChange(rect.bottom > window.innerHeight * 0.35);
      }
      const btn = getStartedRef.current;
      if (btn) {
        const btnRect = btn.getBoundingClientRect();
        onGetStartedVisibilityChange(btnRect.bottom > 72);
      }
    };
    const handleScroll = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(updateScroll);
    };
    updateScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [onVideoVisibilityChange, onGetStartedVisibilityChange]);

  const scrollToAbout = () => {
    document.getElementById('about')?.scrollIntoView({ behavior: 'auto', block: 'start' });
  };

  return (
    <div ref={stageRef} className="relative">
      {/* Calm brand backdrop: no heavy video or GIF on first paint */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#09090B]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(91,82,240,0.22),transparent_44%),radial-gradient(circle_at_14%_78%,rgba(56,189,248,0.08),transparent_42%)]" />
        <div className="absolute inset-0 opacity-[0.045] bg-[linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] bg-[size:64px_64px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#09090B]/35 via-transparent to-[#09090B]" />
      </div>

      <section
        id="hero"
        className="relative z-10 flex min-h-[88vh] flex-col justify-center px-5 pb-16 pt-28 sm:px-8 lg:px-12"
      >
        <div className="mx-auto w-full max-w-[1320px]">
          <div className="max-w-3xl">
            <p className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B9B5FF]">
              <span className="inline-block h-[2px] w-6 bg-[#7C75FF]" aria-hidden="true" />
              {copy.eyebrow}
            </p>
            <h1 className="mt-5 font-display text-[clamp(2.6rem,5.6vw,4.7rem)] font-semibold leading-[1.04] tracking-tight text-white [text-wrap:balance]">
              {copy.title}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              {copy.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                ref={getStartedRef}
                type="button"
                onClick={onExploreCourses}
                className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full bg-[#7C75FF] px-7 py-3.5 text-sm font-semibold text-[#09090B] transition-colors duration-200 hover:bg-[#9B96FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9B5FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
              >
                <span>{copy.primaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={scrollToAbout}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-zinc-200 transition-colors duration-200 hover:border-white/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9B5FF]"
              >
                <span>{copy.secondaryCta}</span>
                <ChevronDown className="h-4 w-4 text-zinc-400" />
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-400">
              {copy.topics.map((topic) => (
                <span key={topic} className="inline-flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-[#7C75FF]" aria-hidden="true" />
                  {topic}
                </span>
              ))}
            </div>

            <div className="mt-10 flex items-center gap-2.5 md:hidden" aria-label="Social links">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  aria-label={item.label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#09090B]/60 text-zinc-300 transition-colors hover:border-[#7C75FF] hover:text-white"
                >
                  <SocialGlyph type={item.icon} className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={scrollToAbout}
          className="absolute bottom-6 right-5 hidden items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-white sm:right-8 lg:right-12 md:inline-flex"
        >
          <span>{copy.secondaryCta}</span>
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      </section>

      {/* Clear, static "What you get" section — no scroll-driven animation */}
      <section
        id="about"
        className="relative z-10 scroll-mt-24 border-t border-white/10 bg-[#0C0C10]/90 px-5 py-20 sm:px-8 lg:px-12 lg:py-24"
      >
        <span id="vision" className="sr-only" aria-hidden="true" />
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A5A0FF]">
              {copy.aboutEyebrow}
            </p>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-tight text-white [text-wrap:balance]">
              {copy.aboutHeading}
            </h2>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-zinc-300">
              {copy.aboutBody}
            </p>
            <button
              type="button"
              onClick={onGetStarted}
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#B9B5FF] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C75FF]"
            >
              <span>{copy.createAccount}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
            {copy.pillars.map((pillar) => {
              const Icon = pillar.icon;
              const isInternal = pillar.href.startsWith('/');
              const content = (
                <>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#7C75FF]/30 bg-[#7C75FF]/10 text-[#B9B5FF]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{pillar.text}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#B9B5FF]">
                    {pillar.cta}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </>
              );
              return isInternal ? (
                <Link
                  key={pillar.title}
                  to={pillar.href}
                  className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-[#7C75FF]/50 hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C75FF]"
                >
                  {content}
                </Link>
              ) : (
                <a
                  key={pillar.title}
                  href={pillar.href}
                  className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-[#7C75FF]/50 hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C75FF]"
                >
                  {content}
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
