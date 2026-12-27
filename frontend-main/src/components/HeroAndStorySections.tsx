import { Fragment, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { SOCIAL_LINKS, SocialGlyph } from './FloatingChrome';
import { useLanguage } from '../context/LanguageContext';
import { useSiteContent } from '../context/SiteContentContext';

interface HeroAndStorySectionsProps {
  onGetStarted: () => void;
  onExploreCourses: () => void;
  onVideoVisibilityChange: (isVisible: boolean) => void;
  onGetStartedVisibilityChange: (isVisible: boolean) => void;
}

function PhraseWords({
  text,
  seed,
  exiting = false,
}: {
  text: string;
  seed: number;
  exiting?: boolean;
}) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((word, index) => {
        const angle = ((seed * 47 + index * 137.508) % 360) * (Math.PI / 180);
        const distance = 90 + ((index * 29 + seed * 13) % 80);
        const spreadX = `${Math.round(Math.cos(angle) * distance * 1.15)}px`;
        const spreadY = `${Math.round(Math.sin(angle) * distance * 0.75 - 18)}px`;
        const rotation = `${Math.round(((index * 53 + seed * 31) % 48) - 24)}deg`;
        const scale = exiting ? 0.82 + ((index * 7 + seed) % 5) * 0.04 : undefined;
        const delay = exiting
          ? `${index * 26}ms`
          : `${60 + index * 55}ms`;
        const style = {
          '--hero-wx': spreadX,
          '--hero-wy': spreadY,
          '--hero-wr': rotation,
          '--hero-ws': scale,
          animationDelay: delay,
        } as CSSProperties;
        return (
          <Fragment key={`${seed}-${index}`}>
            <span
              className={`hero-word ${
                exiting ? 'hero-word-scatter' : 'hero-word-enter'
              }`}
              style={style}
            >
              {word}
            </span>
            {index < words.length - 1 ? ' ' : null}
          </Fragment>
        );
      })}
    </>
  );
}

export function HeroAndStorySections({
  onGetStarted,
  onExploreCourses,
  onVideoVisibilityChange,
  onGetStartedVisibilityChange,
}: HeroAndStorySectionsProps) {
  const { t, language } = useLanguage();
  const { siteContent } = useSiteContent();
  const heroSlides = siteContent.heroSlides;
  const heroVideoGifUrl = siteContent.heroVideoGifUrl;
  const [activeSlide, setActiveSlide] = useState(0);
  const [activePhraseIdx, setActivePhraseIdx] = useState(0);
  const [exitingPhraseIdx, setExitingPhraseIdx] = useState<number | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [storyProgress, setStoryProgress] = useState(0);
  const [gifFailed, setGifFailed] = useState(false);

  const heroPhrases =
    language === 'pt'
      ? [
          {
            eyebrow: 'Masterclasses',
            text: t('heroTitle'),
          },
          {
            eyebrow: 'Mentoria 1-a-1',
            text: 'Acelere sua carreira com mentoria direta de especialistas.',
          },
          {
            eyebrow: 'Bootcamps ao Vivo',
            text: 'Entregue projetos reais em bootcamps intensivos ao vivo.',
          },
          {
            eyebrow: 'Laboratórios Práticos',
            text: 'Transforme conhecimento em impacto mensurável em semanas.',
          },
        ]
      : language === 'es'
        ? [
            {
              eyebrow: 'Masterclasses',
              text: t('heroTitle'),
            },
            {
              eyebrow: 'Mentoría 1 a 1',
              text: 'Impulsa tu carrera con mentoría directa de expertos activos.',
            },
            {
              eyebrow: 'Bootcamps en Vivo',
              text: 'Construye proyectos reales en bootcamps intensivos en vivo.',
            },
            {
              eyebrow: 'Laboratorios Prácticos',
              text: 'Convierte tus ideas en habilidades de impacto en semanas.',
            },
          ]
        : [
            {
              eyebrow: 'Masterclasses',
              text: t('heroTitle'),
            },
            {
              eyebrow: '1-on-1 Mentoring',
              text: 'Accelerate your career with direct practitioner mentoring.',
            },
            {
              eyebrow: 'Live Bootcamps',
              text: 'Ship production-grade work inside intensive live bootcamps.',
            },
            {
              eyebrow: 'Applied Labs',
              text: 'Turn bold ideas into measurable skills, faster than ever.',
            },
          ];

  const activePhraseIdxRef = useRef(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const stickyStoryRef = useRef<HTMLDivElement>(null);
  const getStartedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const listener = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  // Auto-advance hero 3-bullet slideshow
  useEffect(() => {
    if (prefersReducedMotion || heroSlides.length === 0) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, heroSlides.length]);

  const exitClearTimerRef = useRef<number | null>(null);

  const transitionToPhrase = (nextIdx: number) => {
    const prev = activePhraseIdxRef.current;
    if (prev === nextIdx) return;
    activePhraseIdxRef.current = nextIdx;
    setExitingPhraseIdx(prev);
    setActivePhraseIdx(nextIdx);
    if (exitClearTimerRef.current) window.clearTimeout(exitClearTimerRef.current);
    exitClearTimerRef.current = window.setTimeout(() => {
      setExitingPhraseIdx(null);
    }, 820);
  };

  // Alternate welcome headline across core services (enter left -> exit top)
  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = window.setTimeout(() => {
      const next = (activePhraseIdxRef.current + 1) % 4;
      transitionToPhrase(next);
    }, 4000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [activePhraseIdx, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (exitClearTimerRef.current) window.clearTimeout(exitClearTimerRef.current);
    };
  }, []);

  // Smooth compositor-only scroll progress for About Us -> Our Vision transition
  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      const stageEl = stageRef.current;
      const storyEl = stickyStoryRef.current;

      if (stageEl) {
        const rect = stageEl.getBoundingClientRect();
        onVideoVisibilityChange(rect.bottom > window.innerHeight * 0.35);
      }

      if (storyEl) {
        const rect = storyEl.getBoundingClientRect();
        const scrollable = rect.height - window.innerHeight;
        if (scrollable > 0) {
          const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
          setStoryProgress(progress);
        }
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

  const jumpToPanel = (panel: 'about' | 'vision') => {
    const storyEl = stickyStoryRef.current;
    if (!storyEl) return;
    const rect = storyEl.getBoundingClientRect();
    const topAbsolute = window.scrollY + rect.top;
    const scrollable = rect.height - window.innerHeight;
    const targetOffset =
      panel === 'about'
        ? topAbsolute + scrollable * 0.16
        : topAbsolute + scrollable * 0.82;
    window.scrollTo({
      top: targetOffset,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  // Interpolate About Us vs Our Vision smoothly from storyProgress (0..1)
  const aboutOpacity =
    storyProgress < 0.08
      ? 0.2 + (storyProgress / 0.08) * 0.8
      : storyProgress <= 0.44
        ? 1
        : Math.max(0, 1 - (storyProgress - 0.44) / 0.16);

  const visionOpacity =
    storyProgress < 0.46
      ? 0
      : storyProgress >= 0.62
        ? 1
        : (storyProgress - 0.46) / 0.16;

  const isVisionActive = storyProgress >= 0.52;

  return (
    <div ref={stageRef} className="relative">
      {/* Fixed looping summit GIF video background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#09090B]">
        {!gifFailed && heroVideoGifUrl ? (
          <img
            src={heroVideoGifUrl}
            alt="Summit speaker presenting product announcements on stage"
            referrerPolicy="no-referrer"
            onError={() => setGifFailed(true)}
            className="h-full w-full object-cover object-center opacity-80"
          />
        ) : (
          <div
            className="h-full w-full"
            style={{
              background:
                'radial-gradient(circle at 72% 35%, rgba(245,158,11,0.16), transparent 50%), radial-gradient(circle at 20% 70%, rgba(56,189,248,0.1), transparent 48%), #09090B',
            }}
          />
        )}

        {/* Measured readability scrims over every video frame */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090B]/92 via-[#09090B]/68 to-[#09090B]/48" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-[#09090B]/65" />
      </div>

      {/* SECTION 1: Full-screen Hero */}
      <section
        id="hero"
        className="relative z-10 flex min-h-screen flex-col justify-center px-5 pb-20 pt-24 sm:px-8 lg:px-12"
      >
        <div className="mx-auto w-full max-w-[1320px]">
          <div className="max-w-2xl">
            <div className="relative min-h-[188px] overflow-hidden py-1 sm:min-h-[222px] lg:min-h-[262px]">
              {exitingPhraseIdx !== null && exitingPhraseIdx !== activePhraseIdx && (
                <div
                  key={`exit-${exitingPhraseIdx}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1"
                >
                  <div className="mb-4 flex items-center gap-3 opacity-55">
                    <span className="inline-block h-[2px] w-6 bg-amber-400/50" />
                    <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-amber-300/60">
                      {heroPhrases[exitingPhraseIdx].eyebrow}
                    </span>
                  </div>
                  <p className="font-display text-[clamp(2.35rem,5.2vw,4.35rem)] font-semibold leading-[1.06] tracking-tight text-current [text-wrap:balance]">
                    <PhraseWords
                      text={heroPhrases[exitingPhraseIdx].text}
                      seed={exitingPhraseIdx}
                      exiting
                    />
                  </p>
                </div>
              )}

              <div key={`active-${activePhraseIdx}`} className="relative">
                <div className="mb-4 flex items-center gap-3">
                  <span className="inline-block h-[2px] w-6 bg-amber-400" aria-hidden="true" />
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-amber-300">
                    {heroPhrases[activePhraseIdx].eyebrow}
                  </span>
                </div>
                <h1 className="font-display text-[clamp(2.35rem,5.2vw,4.35rem)] font-semibold leading-[1.06] tracking-tight text-white [text-wrap:balance]">
                  <PhraseWords
                    text={heroPhrases[activePhraseIdx].text}
                    seed={activePhraseIdx}
                  />
                </h1>
              </div>
            </div>

            {/* Subtle phrase selector dots for instant preview */}
            <div
              className="mt-3 flex items-center gap-2"
              role="tablist"
              aria-label="Featured services"
            >
              {heroPhrases.map((phrase, idx) => {
                const isActive = idx === activePhraseIdx;
                return (
                  <button
                    key={phrase.eyebrow}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={phrase.eyebrow}
                    onClick={() => transitionToPhrase(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      isActive
                        ? 'w-7 bg-amber-400'
                        : 'w-2 bg-white/25 hover:bg-white/50'
                    }`}
                  />
                );
              })}
            </div>

            {/* Dynamic 3-bullet benefit slideshow */}
            <div className="mt-8 border-t border-white/15 pt-6">
              <div className="relative min-h-[124px] sm:min-h-[108px]">
                {heroSlides.map((slide, idx) => {
                  const isActive = idx === activeSlide;
                  return (
                    <div
                      key={slide.id}
                      aria-hidden={!isActive}
                      className={`transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isActive
                          ? 'relative opacity-100 translate-y-0'
                          : 'pointer-events-none absolute inset-0 opacity-0 translate-y-3'
                      }`}
                    >
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-xs font-medium text-amber-400 tabular-nums">
                          {slide.indexLabel}
                        </span>
                        <h2 className="font-display text-lg font-medium text-white sm:text-xl">
                          {slide.title}
                        </h2>
                      </div>
                      <p className="mt-2.5 max-w-xl pl-7 text-[15px] leading-relaxed text-zinc-300">
                        {slide.description}
                      </p>
                      <p className="mt-2 pl-7 text-xs text-zinc-400 tabular-nums">
                        {slide.metric}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Minimal interactive slide selectors */}
              <div
                className="mt-6 flex items-center gap-3"
                role="tablist"
                aria-label="Platform highlights"
              >
                {heroSlides.map((slide, idx) => {
                  const isActive = idx === activeSlide;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Highlight ${idx + 1}: ${slide.title}`}
                      onClick={() => setActiveSlide(idx)}
                      className="group relative flex h-8 flex-1 max-w-[110px] items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                      <span className="relative h-[2px] w-full overflow-hidden rounded-full bg-white/20">
                        {isActive && (
                          <span
                            key={`progress-${activeSlide}-${prefersReducedMotion}`}
                            className={`absolute inset-0 bg-amber-400 ${
                              prefersReducedMotion ? '' : 'animate-slide-progress'
                            }`}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary CTA */}
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                ref={getStartedRef}
                type="button"
                onClick={onGetStarted}
                className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-[#09090B] transition-all duration-200 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
              >
                <span>{t('getStarted')}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => jumpToPanel('about')}
                className="inline-flex items-center gap-1.5 whitespace-nowrap px-2 py-2 text-sm font-medium text-zinc-200 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <span>{t('aboutUs')}</span>
                <ChevronDown className="h-4 w-4 text-zinc-400" />
              </button>
            </div>

            {/* Mobile social icons inside hero flow */}
            <div className="mt-10 flex items-center gap-2.5 md:hidden" aria-label="Social links">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  aria-label={item.label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#09090B]/60 text-zinc-300 backdrop-blur-md transition-colors hover:border-white/35 hover:text-white"
                >
                  <SocialGlyph type={item.icon} className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom-right scroll cue */}
        <button
          type="button"
          onClick={() => jumpToPanel('about')}
          className="absolute bottom-6 right-5 hidden items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-white sm:right-8 lg:right-12 md:inline-flex"
        >
          <span>{t('scrollToExplore')}</span>
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      </section>

      {/* SECTION 2: Sticky Scroll Glassmorphism Story (About Us -> Our Vision) */}
      <div
        id="about"
        ref={stickyStoryRef}
        className="relative z-10 lg:h-[220vh]"
      >
        <span id="vision" className="sr-only" aria-hidden="true" />

        {/* Desktop sticky stage */}
        <div className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:items-center lg:px-12">
          <div className="mx-auto w-full max-w-[1320px]">
            <div className="w-full max-w-[560px] rounded-2xl border border-white/12 bg-[#0B0B0E]/72 p-9 shadow-2xl shadow-black/40 backdrop-blur-2xl">
              {/* Interactive panel switcher */}
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div className="flex items-center gap-5" role="tablist" aria-label="Story panels">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={!isVisionActive}
                    onClick={() => jumpToPanel('about')}
                    className={`whitespace-nowrap pb-1 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      !isVisionActive
                        ? 'text-white border-b border-amber-400'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {t('aboutUs')}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isVisionActive}
                    onClick={() => jumpToPanel('vision')}
                    className={`whitespace-nowrap pb-1 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      isVisionActive
                        ? 'text-white border-b border-amber-400'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {t('ourVision')}
                  </button>
                </div>

                <span className="font-mono text-xs text-zinc-400 tabular-nums">
                  {isVisionActive ? '02 / 02' : '01 / 02'}
                </span>
              </div>

              {/* Cross-fading content panels */}
              <div className="relative mt-7 min-h-[340px]">
                {/* About Us Panel */}
                <div
                  className={`transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isVisionActive ? 'pointer-events-none absolute inset-0' : 'relative'
                  }`}
                  style={{
                    opacity: aboutOpacity,
                    transform: `translateY(${isVisionActive ? -14 : 0}px)`,
                  }}
                >
                  <h2 className="font-display text-3xl font-semibold tracking-tight text-white [text-wrap:balance]">
                    {t('aboutHeading')}
                  </h2>
                  <p className="mt-4 text-[15px] leading-relaxed text-zinc-300">
                    EKO brings together engineering leaders, design directors, founders,
                    and data architects directly from global technical summits. Every series strips
                    away filler to focus on real trade-offs, production architectures, and
                    repeatable execution.
                  </p>

                  <div className="mt-8 grid grid-cols-3 gap-6 border-t border-white/10 pt-6">
                    <div>
                      <p className="font-mono text-2xl font-medium text-white tabular-nums">180+</p>
                      <p className="mt-1 text-xs text-zinc-400">Summit instructors</p>
                    </div>
                    <div>
                      <p className="font-mono text-2xl font-medium text-white tabular-nums">42k+</p>
                      <p className="mt-1 text-xs text-zinc-400">Active learners</p>
                    </div>
                    <div>
                      <p className="font-mono text-2xl font-medium text-amber-400 tabular-nums">
                        4.9 ★
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">Average rating</p>
                    </div>
                  </div>
                </div>

                {/* Our Vision Panel */}
                <div
                  className={`transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isVisionActive ? 'relative' : 'pointer-events-none absolute inset-0'
                  }`}
                  style={{
                    opacity: visionOpacity,
                    transform: `translateY(${isVisionActive ? 0 : 14}px)`,
                  }}
                >
                  <h2 className="font-display text-3xl font-semibold tracking-tight text-white [text-wrap:balance]">
                    {t('visionHeading')}
                  </h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-zinc-300">
                    Our vision is a living curriculum where practical breakthroughs become
                    structured, accessible craft within weeks instead of years.
                  </p>

                  <ul className="mt-6 space-y-4 border-t border-white/10 pt-5">
                    <li className="flex items-start gap-3.5">
                      <span className="mt-0.5 font-mono text-xs text-amber-400 tabular-nums">
                        01.
                      </span>
                      <div>
                        <p className="text-sm font-medium text-white">Practitioner-led rigor</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                          Every lesson is authored by someone actively shipping at scale.
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3.5">
                      <span className="mt-0.5 font-mono text-xs text-amber-400 tabular-nums">
                        02.
                      </span>
                      <div>
                        <p className="text-sm font-medium text-white">Depth without friction</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                          Crisp chapters, downloadable frameworks, and zero bloated lectures.
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3.5">
                      <span className="mt-0.5 font-mono text-xs text-amber-400 tabular-nums">
                        03.
                      </span>
                      <div>
                        <p className="text-sm font-medium text-white">Continuously refreshed</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                          Courses evolve alongside new tooling, benchmarks, and market realities.
                        </p>
                      </div>
                    </li>
                  </ul>

                  <button
                    type="button"
                    onClick={onExploreCourses}
                    className="mt-7 inline-flex items-center gap-2 whitespace-nowrap text-sm font-medium text-amber-400 transition-colors hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <span>{t('exploreCatalog')}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Scroll progress hairline */}
              <div className="mt-7 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full origin-left bg-amber-400 transition-transform duration-150"
                  style={{ transform: `scaleX(${Math.max(0.08, storyProgress)})` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet stacked glassmorphism panels for zero-latency readability */}
        <div className="space-y-6 px-5 pb-20 sm:px-8 lg:hidden">
          <div className="rounded-2xl border border-white/12 bg-[#0B0B0E]/78 p-6 backdrop-blur-2xl sm:p-8">
            <p className="text-xs font-medium text-amber-400">01 · {t('aboutUs')}</p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white">
              Built for operators who outgrew generic courses.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              EKO brings together engineering leaders, design directors, founders, and data
              architects directly from global technical summits. Every series focuses on real
              trade-offs and repeatable execution.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
              <div>
                <p className="font-mono text-lg font-medium text-white tabular-nums">180+</p>
                <p className="text-xs text-zinc-400">Instructors</p>
              </div>
              <div>
                <p className="font-mono text-lg font-medium text-white tabular-nums">42k+</p>
                <p className="text-xs text-zinc-400">Learners</p>
              </div>
              <div>
                <p className="font-mono text-lg font-medium text-amber-400 tabular-nums">4.9 ★</p>
                <p className="text-xs text-zinc-400">Rating</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/12 bg-[#0B0B0E]/78 p-6 backdrop-blur-2xl sm:p-8">
            <p className="text-xs font-medium text-amber-400">02 · {t('ourVision')}</p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white">
              Closing the gap between the summit stage and Monday morning.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              A living curriculum where practical breakthroughs become structured craft within weeks
              instead of years.
            </p>
            <ul className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm text-zinc-300">
              <li>
                <span className="mr-2 font-mono text-xs text-amber-400">01.</span>
                Practitioner-led rigor from teams shipping at scale.
              </li>
              <li>
                <span className="mr-2 font-mono text-xs text-amber-400">02.</span>
                Depth without friction or bloated lectures.
              </li>
              <li>
                <span className="mr-2 font-mono text-xs text-amber-400">03.</span>
                Continuously refreshed alongside industry benchmarks.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
