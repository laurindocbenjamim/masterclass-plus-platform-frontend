import { Link } from 'react-router-dom';
import { EkoLogo } from '../components/EkoLogo';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { useCourseCatalog } from '../context/CourseCatalogContext';
import { usePageSeo } from '../utils/seo';

export function SitemapPage() {
  const { courses } = useCourseCatalog();
  usePageSeo({
    title: 'Sitemap — .eko+',
    description:
      'Complete HTML and XML sitemap index for .eko+ courses, mentoring, bootcamps, kemetiz biological data platform, authentication routes, and SEO resources.',
    path: '/sitemap',
  });

  const primaryRoutes = [
    { path: '/', label: '.eko+ Home & Landing Experience' },
    { path: '/mentoring', label: '1-on-1 Mentoring — Mentors & Pricing' },
    { path: '/bootcamp', label: 'Live Bootcamps — Cohorts & Syllabus' },
    { path: '/kemetiz', label: 'kemetiz — Biological Data & Chemometrics' },
    { path: '/eko', label: 'kemetiz (Alias Route)' },
    { path: '/courses', label: 'All Courses Catalog' },
    { path: '/my-learning', label: 'My Learning Hub' },
    { path: '/login', label: 'Member Login' },
    { path: '/register', label: 'Create Account / Register' },
    { path: '/dashboard', label: 'Course Dashboard (Demo)' },
    { path: '/sitemap', label: 'HTML Sitemap' },
  ];

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      <header className="flex items-center justify-between border-b border-white/[0.08] px-5 py-5 sm:px-8 lg:px-12">
        <Link
          to="/"
          className="inline-flex items-center transition-opacity hover:opacity-90"
          aria-label=".eko+ home"
        >
          <EkoLogo surface="dark" imgClassName="h-7 w-auto" />
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to home</span>
        </Link>
      </header>

      <main className="mx-auto max-w-[1040px] px-5 py-16 sm:px-8">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-white">
          Sitemap
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
          Directory of all public routes, course detail pages, and crawler maps for search
          engine indexing.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-2">
          <section className="rounded-xl border border-white/[0.08] bg-[#111114] p-6">
            <h2 className="font-display text-lg font-semibold text-white">Core Routes</h2>
            <ul className="mt-4 divide-y divide-white/[0.06] text-sm">
              {primaryRoutes.map((route) => (
                <li key={route.path} className="py-2.5">
                  <Link
                    to={route.path}
                    className="flex items-center justify-between text-zinc-300 transition-colors hover:text-amber-400"
                  >
                    <span>{route.label}</span>
                    <span className="font-mono text-xs text-zinc-500">{route.path}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-white/[0.08] bg-[#111114] p-6">
            <h2 className="font-display text-lg font-semibold text-white">
              SEO &amp; Crawler Maps
            </h2>
            <ul className="mt-4 divide-y divide-white/[0.06] text-sm">
              <li className="py-2.5">
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between text-zinc-300 transition-colors hover:text-amber-400"
                >
                  <span>XML Sitemap</span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-zinc-500">
                    /sitemap.xml
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </a>
              </li>
              <li className="py-2.5">
                <a
                  href="/robots.txt"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between text-zinc-300 transition-colors hover:text-amber-400"
                >
                  <span>Robots Directives</span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-zinc-500">
                    /robots.txt
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </a>
              </li>
            </ul>
            <p className="mt-5 text-xs leading-relaxed text-zinc-500">
              Dynamic canonical links, OpenGraph tags, Twitter cards, and Schema.org JSON-LD are
              updated automatically on every client route transition.
            </p>
          </section>
        </div>

        <section className="mt-10 rounded-xl border border-white/[0.08] bg-[#111114] p-6">
          <h2 className="font-display text-lg font-semibold text-white">
            Course Detail Pages ({courses.length})
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {courses.map((course) => (
              <li key={course.id}>
                <Link
                  to={`/courses/${course.id}`}
                  className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#15151A] px-4 py-3 text-sm text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
                >
                  <span className="truncate pr-3">{course.title}</span>
                  <span className="shrink-0 font-mono text-xs text-amber-400 tabular-nums">
                    ${course.price}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
