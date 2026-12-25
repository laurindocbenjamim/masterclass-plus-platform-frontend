import { ArrowRight, ArrowUpRight, Star } from 'lucide-react';
import { Course, CourseCategory } from '../data/platformData';
import { EditorialArtwork } from './EditorialArtwork';
import { useLanguage } from '../context/LanguageContext';
import { useCourseCatalog } from '../context/CourseCatalogContext';
import { useSiteContent } from '../context/SiteContentContext';

interface CoursesSectionProps {
  selectedCategory: CourseCategory;
  onSelectCategory: (category: CourseCategory) => void;
  onOpenCourse: (course: Course) => void;
  onStartCourse: (course: Course) => void;
}

export function CoursesSection({
  selectedCategory,
  onSelectCategory,
  onOpenCourse,
  onStartCourse,
}: CoursesSectionProps) {
  const { t, translateCategory, translateLevel } = useLanguage();
  const { courses, loading, error, reload } = useCourseCatalog();
  const { siteContent } = useSiteContent();
  const categories = siteContent.courseCategories ?? (['All'] as CourseCategory[]);
  const filteredCourses =
    selectedCategory === 'All'
      ? courses
      : courses.filter((course) => course.category === selectedCategory);

  const countForCategory = (category: CourseCategory) =>
    category === 'All'
      ? courses.length
      : courses.filter((c) => c.category === category).length;

  return (
    <section
      id="courses"
      className="relative z-10 border-t border-white/[0.08] bg-[#09090B] px-5 py-24 sm:px-8 lg:px-12 lg:py-32"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[260px_1fr] lg:gap-16">
          {/* Sticky left category sidebar */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {t('coursesTitle')}
            </h2>
            <p className="mt-3 max-w-[240px] text-sm leading-relaxed text-zinc-400">
              Focused masterclasses filtered by discipline. Select a category to browse the
              curriculum.
            </p>

            {/* Desktop vertical category menu */}
            <nav
              className="mt-8 hidden flex-col border-t border-white/[0.08] lg:flex"
              aria-label="Course categories"
            >
              {categories.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => onSelectCategory(category)}
                    aria-pressed={isActive}
                    className={`group flex items-center justify-between border-b border-white/[0.08] py-3.5 text-left text-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      isActive
                        ? 'font-medium text-white'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 whitespace-nowrap">
                      <span
                        className={`h-[2px] transition-all duration-200 ${
                          isActive
                            ? 'w-4 bg-amber-400'
                            : 'w-0 bg-zinc-600 group-hover:w-2.5'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{translateCategory(category)}</span>
                    </span>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isActive ? 'text-amber-400' : 'text-zinc-500'
                      }`}
                    >
                      {String(countForCategory(category)).padStart(2, '0')}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Mobile/tablet horizontal category selector */}
            <div
              className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1 lg:hidden"
              role="group"
              aria-label="Course categories"
            >
              {categories.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => onSelectCategory(category)}
                    aria-pressed={isActive}
                    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-200 ${
                      isActive
                        ? 'bg-white text-[#09090B]'
                        : 'border border-white/10 bg-[#121216] text-zinc-300 hover:text-white'
                    }`}
                  >
                    <span>{translateCategory(category)}</span>
                    <span
                      className={`font-mono tabular-nums ${
                        isActive ? 'text-[#09090B]/70' : 'text-zinc-500'
                      }`}
                    >
                      {countForCategory(category)}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right-hand filterable course card grid */}
          <div>
            <div className="mb-8 flex items-baseline justify-between border-b border-white/[0.08] pb-4">
              <p className="text-sm text-zinc-300">
                Showing{' '}
                <span className="font-mono font-medium text-white tabular-nums">
                  {filteredCourses.length}
                </span>{' '}
                {filteredCourses.length === 1 ? 'course' : 'courses'}
                {selectedCategory !== 'All' ? ` · ${translateCategory(selectedCategory)}` : ''}
              </p>
              {selectedCategory !== 'All' && (
                <button
                  type="button"
                  onClick={() => onSelectCategory('All')}
                  className="text-xs font-medium text-amber-400 transition-colors hover:text-amber-300"
                >
                  {t('showAll')}
                </button>
              )}
            </div>

            {loading && (
              <div
                className="rounded-xl border border-white/[0.08] bg-[#111114] p-10 text-center text-sm text-zinc-400"
                data-testid="catalog-loading"
              >
                Loading courses from the backend…
              </div>
            )}

            {!loading && error && (
              <div
                className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-10 text-center"
                data-testid="catalog-error"
              >
                <p className="text-sm text-rose-300">{error}</p>
                <button
                  type="button"
                  onClick={() => void reload()}
                  className="mt-4 rounded-full border border-white/15 px-4 py-1.5 text-xs text-zinc-200 hover:border-amber-400/50 hover:text-amber-300"
                >
                  Retry
                </button>
              </div>
            )}

            <div
              key={selectedCategory}
              className="grid grid-cols-1 gap-6 md:grid-cols-2"
            >
              {filteredCourses.map((course, idx) => (
                <article
                  key={course.id}
                  data-testid={`course-card-${course.id}`}
                  style={{ animationDelay: `${Math.min(idx, 6) * 40}ms` }}
                  className="animate-card-in group flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#111114] transition-colors duration-200 hover:border-white/[0.18]"
                >
                  <div
                    onClick={() => onOpenCourse(course)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenCourse(course);
                      }
                    }}
                    className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400"
                  >
                    <EditorialArtwork
                      motif={course.motif}
                      accentHex={course.accentHex}
                      className="h-44 w-full"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    {/* Metadata kicker & price */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400">
                        <span className="font-medium text-zinc-300">
                          {translateCategory(course.category)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{course.duration}</span>
                        <span aria-hidden="true">·</span>
                        <span>{translateLevel(course.level)}</span>
                      </div>
                      <span className="shrink-0 font-mono text-base font-medium text-white tabular-nums">
                        ${course.price}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-semibold leading-snug tracking-tight text-white transition-colors duration-200 group-hover:text-amber-300">
                      <button
                        type="button"
                        onClick={() => onOpenCourse(course)}
                        className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                      >
                        {course.title}
                      </button>
                    </h3>

                    <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-zinc-400">
                      {course.description}
                    </p>

                    <div className="mt-auto pt-5">
                      <div className="flex items-center justify-between gap-3 text-xs text-zinc-500">
                        <span className="truncate">
                          {course.instructor} · {course.lessons} lessons
                        </span>
                        <div className="flex shrink-0 items-center gap-2 tabular-nums">
                          <span className="inline-flex items-center gap-1 font-mono font-medium text-white">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {course.rating.toFixed(1)}
                          </span>
                          <span aria-hidden="true" className="text-zinc-600">
                            ·
                          </span>
                          <span className="font-mono text-zinc-400">{course.viewsLabel}</span>
                        </div>
                      </div>

                      {/* Syllabus + Start Now buttons side by side */}
                      <div className="mt-4 flex items-center gap-2.5 border-t border-white/[0.07] pt-4">
                        <button
                          type="button"
                          onClick={() => onOpenCourse(course)}
                          className="inline-flex h-9 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-white/12 bg-[#16161B] px-3.5 text-xs font-medium text-zinc-200 transition-colors duration-150 hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                        >
                          <span>{t('syllabus')}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onStartCourse(course)}
                          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-white px-3.5 text-xs font-semibold text-[#09090B] transition-colors duration-150 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                        >
                          <span>{t('startNow')}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
