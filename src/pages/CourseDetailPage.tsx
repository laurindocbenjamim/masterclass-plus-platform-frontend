import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, Star } from 'lucide-react';
import { COURSES, TEAM_MEMBERS } from '../data/platformData';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { useAuth } from '../context/AuthContext';
import { usePageSeo } from '../utils/seo';

export function CourseDetailPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { loginDemoUser } = useAuth();

  const course = useMemo(() => COURSES.find((c) => c.id === courseId), [courseId]);
  const instructor = useMemo(
    () => (course ? TEAM_MEMBERS.find((m) => m.name === course.instructor) : undefined),
    [course]
  );

  usePageSeo({
    title: course ? `${course.title} — +masterclass` : 'Course Not Found — +masterclass',
    description: course
      ? course.description
      : 'Explore practitioner-led masterclasses across Business, Tech, Design, Leadership, and Data & AI.',
    path: course ? `/courses/${course.id}` : '/courses',
    type: 'article',
    jsonLd: course
      ? {
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: course.title,
          description: course.description,
          provider: {
            '@type': 'Organization',
            name: '+masterclass by kemetizlab',
          },
          offers: {
            '@type': 'Offer',
            price: String(course.price),
            priceCurrency: 'USD',
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: String(course.rating),
            ratingCount: String(Math.round(course.views / 12)),
          },
        }
      : undefined,
  });

  if (!course) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-5 text-center text-zinc-100">
        <h1 className="font-display text-3xl font-semibold text-white">Course not found</h1>
        <p className="mt-2 text-sm text-zinc-400">
          This masterclass may have moved or been updated.
        </p>
        <Link
          to="/courses"
          className="mt-6 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-amber-400"
        >
          Browse all courses
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      <header className="flex items-center justify-between border-b border-white/[0.08] px-5 py-5 sm:px-8 lg:px-12">
        <Link
          to="/"
          className="inline-flex items-center font-display text-lg font-semibold tracking-tight text-white"
        >
          <span className="mr-0.5 text-amber-400">+</span>
          <span>masterclass</span>
        </Link>

        <div className="flex items-center gap-4">
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Catalog</span>
          </Link>
          <Link
            to="/login"
            className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
          >
            Login
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] px-5 py-12 sm:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400">
              <span className="font-medium text-amber-400">{course.category}</span>
              <span aria-hidden="true">·</span>
              <span>{course.level}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{course.duration}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{course.lessons} lessons</span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl [text-wrap:balance]">
              {course.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-300">
              {course.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-6 text-sm tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-mono font-medium text-white">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {course.rating.toFixed(1)} rating
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-zinc-400">
                <Eye className="h-4 w-4 text-zinc-500" />
                {course.viewsLabel}
              </span>
            </div>

            <div className="mt-10 border-t border-white/[0.08] pt-8">
              <h2 className="font-display text-xl font-semibold text-white">Syllabus</h2>
              <ol className="mt-5 space-y-4">
                {course.syllabus.map((item, idx) => (
                  <li key={item} className="flex items-start gap-4 text-sm text-zinc-300">
                    <span className="mt-0.5 font-mono text-xs text-amber-400 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#111114]">
              <EditorialArtwork
                motif={course.motif}
                accentHex={course.accentHex}
                className="h-48 w-full"
              />
              <div className="p-6">
                <p className="text-xs text-zinc-400">Full Series Access</p>
                <p className="mt-1 font-mono text-3xl font-medium text-white tabular-nums">
                  ${course.price}{' '}
                  <span className="font-sans text-xs font-normal text-zinc-500">USD</span>
                </p>

                <button
                  type="button"
                  onClick={() => {
                    loginDemoUser(course.id);
                    navigate(`/dashboard/${course.id}`);
                  }}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-semibold text-[#09090B] transition-colors hover:bg-amber-400"
                >
                  <span>Start Now</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <Link
                  to={`/register?next=/dashboard/${course.id}`}
                  className="mt-3 block rounded-full border border-white/15 py-2.5 text-center text-xs font-medium text-zinc-200 transition-colors hover:border-white/35 hover:text-white"
                >
                  Register Account First
                </Link>
              </div>
            </div>

            {instructor && (
              <div className="flex items-center gap-4 rounded-xl border border-white/[0.08] bg-[#111114] p-5">
                <img
                  src={instructor.photoUrl}
                  alt={instructor.name}
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 rounded-full object-cover object-top ring-1 ring-white/15"
                />
                <div>
                  <p className="font-display text-base font-semibold text-white">
                    {instructor.name}
                  </p>
                  <p className="text-xs text-amber-400">{instructor.role}</p>
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
