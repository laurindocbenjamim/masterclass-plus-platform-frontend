import { useMemo, useState } from 'react';
import { ArrowUpRight, Eye, Star } from 'lucide-react';
import { Course } from '../data/platformData';
import { useLanguage } from '../context/LanguageContext';
import { useCourseCatalog } from '../context/CourseCatalogContext';

interface TopCoursesSectionProps {
  onOpenCourse: (course: Course) => void;
}

type SortMode = 'rating' | 'views';

export function TopCoursesSection({ onOpenCourse }: TopCoursesSectionProps) {
  const { t } = useLanguage();
  const { courses, loading, error } = useCourseCatalog();
  const [sortMode, setSortMode] = useState<SortMode>('rating');

  const topCourses = useMemo(() => {
    const list = [...courses];
    if (sortMode === 'rating') {
      list.sort((a, b) => b.rating - a.rating || b.views - a.views);
    } else {
      list.sort((a, b) => b.views - a.views || b.rating - a.rating);
    }
    return list.slice(0, 6);
  }, [courses, sortMode]);

  const totalViewsK = useMemo(() => {
    const sum = courses.reduce((acc, c) => acc + c.views, 0);
    return Math.round(sum / 1000);
  }, [courses]);

  return (
    <section
      id="top-courses"
      className="relative z-10 border-t border-white/[0.08] bg-[#0C0C0F] px-5 py-24 sm:px-8 lg:px-12 lg:py-32"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[340px_1fr] lg:gap-16">
          {/* Sticky left-aligned summary panel */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              {t('topCourses')}
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-zinc-400">
              Ranked by verified learner reviews and completed viewing sessions across our global
              cohort. Updated weekly from member feedback.
            </p>

            {/* Summary metrics */}
            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-white/[0.08] pt-6">
              <div>
                <p className="font-mono text-2xl font-medium text-amber-400 tabular-nums">
                  4.9 ★
                </p>
                <p className="mt-1 text-xs text-zinc-400">Peak series rating</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-medium text-white tabular-nums">
                  {totalViewsK}k+
                </p>
                <p className="mt-1 text-xs text-zinc-400">Total catalog views</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-medium text-white tabular-nums">94%</p>
                <p className="mt-1 text-xs text-zinc-400">Average completion</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-medium text-white tabular-nums">12</p>
                <p className="mt-1 text-xs text-zinc-400">Countries represented</p>
              </div>
            </div>

            {/* Interactive sort control */}
            <div className="mt-8 border-t border-white/[0.08] pt-6">
              <p className="mb-3 text-xs font-medium text-zinc-400">Rank by</p>
              <div className="inline-flex rounded-lg border border-white/10 bg-[#141418] p-1">
                <button
                  type="button"
                  onClick={() => setSortMode('rating')}
                  aria-pressed={sortMode === 'rating'}
                  className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 ${
                    sortMode === 'rating'
                      ? 'bg-white text-[#09090B]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Highest Rated
                </button>
                <button
                  type="button"
                  onClick={() => setSortMode('views')}
                  aria-pressed={sortMode === 'views'}
                  className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 ${
                    sortMode === 'views'
                      ? 'bg-white text-[#09090B]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Most Viewed
                </button>
              </div>
            </div>
          </aside>

          {/* Right-hand ranked list/grid of top-rated courses */}
          <div key={sortMode} className="space-y-4">
            {loading && (
              <div className="rounded-xl border border-white/[0.08] bg-[#131317] p-8 text-center text-sm text-zinc-400">
                Loading top courses from the backend…
              </div>
            )}
            {!loading && error && (
              <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-8 text-center text-sm text-rose-300">
                {error}
              </div>
            )}
            {topCourses.map((course, idx) => (
              <article
                key={course.id}
                style={{ animationDelay: `${idx * 40}ms` }}
                className="animate-card-in group rounded-xl border border-white/[0.08] bg-[#131317] transition-colors duration-200 hover:border-white/[0.2]"
              >
                <button
                  type="button"
                  onClick={() => onOpenCourse(course)}
                  className="flex w-full flex-col gap-5 p-6 text-left sm:flex-row sm:items-center sm:justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400"
                >
                  <div className="flex items-start gap-5">
                    <span className="mt-1 font-mono text-sm font-medium text-zinc-500 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400">
                        <span className="font-medium text-zinc-300">{course.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{course.instructor}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{course.duration}</span>
                      </div>

                      <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-white transition-colors duration-200 group-hover:text-amber-300 sm:text-xl">
                        {course.title}
                      </h3>

                      <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-400">
                        {course.description}
                      </p>
                    </div>
                  </div>

                  {/* Prominent rating score and view count */}
                  <div className="flex shrink-0 items-center justify-between gap-6 border-t border-white/[0.08] pt-4 sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                    <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-2">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-base font-medium text-white tabular-nums">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        {course.rating.toFixed(1)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs text-zinc-400 tabular-nums">
                        <Eye className="h-3.5 w-3.5 text-zinc-500" />
                        {course.viewsLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-mono font-medium text-zinc-200 tabular-nums">
                        ${course.price}
                      </span>
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-zinc-400 transition-colors group-hover:text-white">
                        <span>Preview</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
