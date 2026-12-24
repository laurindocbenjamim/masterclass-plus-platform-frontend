import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { AvatarPortrait } from './AvatarPortrait';
import { useLanguage } from '../context/LanguageContext';

export function TestimonialsSection() {
  const { t } = useLanguage();
  const { siteContent, loading, error } = useSiteContent();
  const testimonials = siteContent.testimonials;
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const handleScroll = () => {
      const firstCard = track.firstElementChild as HTMLElement | null;
      if (!firstCard) return;
      const cardStep = firstCard.offsetWidth + 24;
      const idx = Math.round(track.scrollLeft / cardStep);
      setActiveIndex(Math.max(0, Math.min(testimonials.length - 1, idx)));
    };

    track.addEventListener('scroll', handleScroll, { passive: true });
    return () => track.removeEventListener('scroll', handleScroll);
  }, [testimonials.length]);

  const scrollByCards = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const firstCard = track.firstElementChild as HTMLElement | null;
    if (!firstCard) return;
    const cardStep = firstCard.offsetWidth + 24;
    track.scrollBy({
      left: direction * cardStep,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="testimonials"
      className="relative z-10 border-t border-white/[0.08] bg-[#0C0C0F] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {t('testimonials')}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-zinc-400">
              Verified outcomes from engineering leaders, founders, designers, and executives who
              applied ClassHarmony (CH+) playbooks inside their teams.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="font-mono text-xs text-zinc-400 tabular-nums">
              {testimonials.length > 0 ? String(activeIndex + 1).padStart(2, '0') : '00'} /{' '}
              {String(testimonials.length).padStart(2, '0')}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByCards(-1)}
                aria-label="Previous testimonial"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#141418] text-zinc-200 transition-colors duration-200 hover:border-white/35 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByCards(1)}
                aria-label="Next testimonial"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#141418] text-zinc-200 transition-colors duration-200 hover:border-white/35 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width horizontal review slideshow */}
      <div className="mt-12">
        <div
          ref={trackRef}
          className="no-scrollbar mx-auto flex max-w-[1440px] snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-4 sm:px-8 lg:px-12"
        >
          {loading && (
            <p className="px-5 text-sm text-zinc-400 sm:px-8 lg:px-12">
              Loading testimonials from the backend…
            </p>
          )}
          {!loading && error && (
            <p className="px-5 text-sm text-rose-300 sm:px-8 lg:px-12">{error}</p>
          )}
          {testimonials.map((item) => (
            <article
              key={item.id}
              className="flex w-[86vw] max-w-[440px] shrink-0 snap-start flex-col justify-between rounded-xl border border-white/[0.08] bg-[#131317] p-7 transition-colors duration-200 hover:border-white/[0.18] sm:w-[420px]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1" aria-label={`${item.rating} out of 5 stars`}>
                    {[0, 1, 2, 3, 4].map((starIdx) => (
                      <Star
                        key={starIdx}
                        className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <span className="font-mono text-xs font-medium text-white tabular-nums">
                    {item.rating.toFixed(1)}
                  </span>
                </div>

                <blockquote className="mt-5 text-[15px] leading-relaxed text-zinc-200">
                  “{item.quote}”
                </blockquote>

                <p className="mt-5 border-t border-white/[0.08] pt-4 text-xs font-medium text-amber-400">
                  {item.outcome}
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3.5">
                <AvatarPortrait
                  variant={item.avatarVariant}
                  name={item.name}
                  className="h-12 w-12"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{item.name}</p>
                  <p className="truncate text-xs text-zinc-400">
                    {item.role} · {item.company}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
