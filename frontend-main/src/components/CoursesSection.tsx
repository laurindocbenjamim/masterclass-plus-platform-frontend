import { Link } from 'react-router-dom';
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
      className="relative z-10 border-t border-slate-200 bg-[#FFFFFF] px-5 py-24 text-slate-900 sm:px-8 lg:px-12 lg:py-32"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[260px_1fr] lg:gap-16">
          {/* Sticky left category sidebar */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              {t('coursesTitle')}
            </h2>
            <p className="mt-3 max-w-[240px] text-sm leading-relaxed text-slate-600">
              Focused masterclasses filtered by discipline. Select a category to browse the
              curriculum.
            </p>

            {/* Desktop vertical category menu */}
            <nav
              className="mt-8 hidden flex-col border-t border-slate-200 lg:flex"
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
                    className={`group flex items-center justify-between border-b border-slate-200 py-3.5 text-left text-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                      isActive
                        ? 'font-semibold text-slate-950'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 whitespace-nowrap">
                      <span
                        className={`h-[2px] transition-all duration-200 ${
                          isActive
                            ? 'w-4 bg-amber-500'
                            : 'w-0 bg-slate-300 group-hover:w-2.5'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{translateCategory(category)}</span>
                    </span>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isActive ? 'text-amber-600' : 'text-slate-400'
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
                        ? 'bg-[#09090B] text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{translateCategory(category)}</span>
                    <span
                      className={`font-mono tabular-nums ${
                        isActive ? 'text-white/70' : 'text-slate-400'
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
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <p className="text-sm text-slate-600">
                Showing{' '}
                <span className="font-mono font-semibold text-slate-950 tabular-nums">
                  {filteredCourses.length}
                </span>{' '}
                {filteredCourses.length === 1 ? 'course' : 'courses'}
                {selectedCategory !== 'All' ? ` · ${translateCategory(selectedCategory)}` : ''}
              </p>
              <div className="flex items-center gap-4">
                {selectedCategory !== 'All' && (
                  <button
                    type="button"
                    onClick={() => onSelectCategory('All')}
                    className="text-xs font-medium text-amber-700 transition-colors hover:text-amber-600"
                  >
                    {t('showAll')}
                  </button>
                )}
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#09090B] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-amber-500 hover:text-[#09090B]"
                >
                  <span>{t('allCourses')}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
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
                  className="animate-card-in group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_28px_rgba(15,23,42,0.07)]"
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
                    className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500"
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
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">
                          {translateCategory(course.category)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{course.duration}</span>
                        <span aria-hidden="true">·</span>
                        <span>{translateLevel(course.level)}</span>
                      </div>
                      <span className="shrink-0 font-mono text-base font-semibold text-slate-950 tabular-nums">
                        ${course.price}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-semibold leading-snug tracking-tight text-slate-950 transition-colors duration-200 group-hover:text-amber-700">
                      <button
                        type="button"
                        onClick={() => onOpenCourse(course)}
                        className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      >
                        {course.title}
                      </button>
                    </h3>

                    <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                      {course.description}
                    </p>

                    <div className="mt-auto pt-5">
                      <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                        <span className="truncate">
                          {course.instructor} · {course.lessons} lessons
                        </span>
                        <div className="flex shrink-0 items-center gap-2 tabular-nums">
                          <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-900">
                            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                            {course.rating.toFixed(1)}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="font-mono text-slate-500">{course.viewsLabel}</span>
                        </div>
                      </div>

                      {/* Syllabus + Start Now buttons side by side */}
                      <div className="mt-4 flex items-center gap-2.5 border-t border-slate-100 pt-4">
                        <button
                          type="button"
                          onClick={() => onOpenCourse(course)}
                          className="inline-flex h-9 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-xs font-medium text-slate-800 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                        >
                          <span>{t('syllabus')}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onStartCourse(course)}
                          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#09090B] px-3.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-amber-500 hover:text-[#09090B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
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
