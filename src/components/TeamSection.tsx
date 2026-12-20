import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { TEAM_MEMBERS } from '../data/platformData';
import { EditorialArtwork } from './EditorialArtwork';

interface TeamSectionProps {
  onSelectInstructor: (instructorName: string) => void;
}

export function TeamSection({ onSelectInstructor }: TeamSectionProps) {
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
      setActiveIndex(Math.min(TEAM_MEMBERS.length - 1, Math.max(0, idx)));
    };

    track.addEventListener('scroll', handleScroll, { passive: true });
    return () => track.removeEventListener('scroll', handleScroll);
  }, []);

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
      id="team"
      className="relative z-10 border-t border-white/[0.08] bg-[#09090B] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Meet Our Team
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-zinc-400">
              Practitioners, summit speakers, and faculty leads actively directing engineering,
              design, finance, and AI teams around the world.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="font-mono text-xs text-zinc-400 tabular-nums">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(TEAM_MEMBERS.length).padStart(2, '0')}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByCards(-1)}
                aria-label="Previous team member"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#121216] text-zinc-200 transition-colors duration-200 hover:border-white/35 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByCards(1)}
                aria-label="Next team member"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#121216] text-zinc-200 transition-colors duration-200 hover:border-white/35 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width horizontal carousel */}
      <div className="mt-12">
        <div
          ref={trackRef}
          className="no-scrollbar mx-auto flex max-w-[1440px] snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-4 sm:px-8 lg:px-12"
        >
          {TEAM_MEMBERS.map((member) => (
            <article
              key={member.id}
              className="group flex w-[84vw] max-w-[360px] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#111114] transition-colors duration-200 hover:border-white/[0.2] sm:w-[340px]"
            >
              {/* Studio-lit editorial portrait backdrop with monogram */}
              <div className="relative h-60 w-full overflow-hidden">
                <EditorialArtwork
                  motif={member.motif}
                  accentHex={member.accentHex}
                  className="h-full w-full"
                />
                <div className="absolute inset-0 flex flex-col justify-between p-6">
                  <div className="flex justify-end">
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-white/90 tabular-nums">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {member.rating.toFixed(1)}
                    </span>
                  </div>
                  <div className="flex items-end gap-4">
                    <div
                      className="flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-[#09090B]/70 font-display text-xl font-semibold tracking-tight text-white backdrop-blur-md"
                      aria-hidden="true"
                    >
                      {member.initials}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs text-amber-400">{member.role}</p>
                <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-white">
                  {member.name}
                </h3>
                <p className="mt-1 text-xs text-zinc-400">{member.specialty}</p>
                <p className="mt-4 text-sm leading-relaxed text-zinc-400">{member.bio}</p>

                <div className="mt-auto flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs">
                  <span className="font-mono text-zinc-400 tabular-nums">
                    {member.coursesCount} {member.coursesCount === 1 ? 'course' : 'courses'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectInstructor(member.name)}
                    className="font-medium text-zinc-200 transition-colors hover:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    View courses
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
