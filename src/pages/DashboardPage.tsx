import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Globe,
  LogOut,
  Play,
  Star,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { COURSES, TEAM_MEMBERS } from '../data/platformData';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { ProfileMenu } from '../components/ProfileMenu';
import { usePageSeo } from '../utils/seo';

export function DashboardPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const {
    user,
    enrolledCourseIds,
    completedLessons,
    loginDemoUser,
    toggleLessonComplete,
    logout,
  } = useAuth();
  const { t, shortCode, openLanguageModal } = useLanguage();

  // Auto-authenticate demo user if someone navigates directly to /dashboard
  useEffect(() => {
    if (!user) {
      loginDemoUser(courseId);
    }
  }, [user, courseId, loginDemoUser]);

  const activeCourse =
    COURSES.find((c) => c.id === courseId) ??
    COURSES.find((c) => c.id === enrolledCourseIds[0]) ??
    COURSES[0];

  const [selectedLesson, setSelectedLesson] = useState(0);

  useEffect(() => {
    setSelectedLesson(0);
  }, [activeCourse.id]);

  const enrolledCourses = COURSES.filter((c) => enrolledCourseIds.includes(c.id));
  const completedList = completedLessons[activeCourse.id] ?? [];
  const totalModules = activeCourse.syllabus.length;
  const progressPercent =
    totalModules > 0 ? Math.round((completedList.length / totalModules) * 100) : 0;

  const instructorInfo = TEAM_MEMBERS.find((m) => m.name === activeCourse.instructor);

  usePageSeo({
    title: `${activeCourse.title} — Course Dashboard`,
    description: `Active learning dashboard for ${activeCourse.title} on +masterclass.`,
    path: courseId ? `/dashboard/${courseId}` : '/dashboard',
    noIndex: true,
  });

  const activeUser = user ?? {
    name: 'Alex Morgan',
    email: 'alex.morgan@masterclass-demo.com',
    initials: 'AM',
    role: 'Engineering Manager',
    provider: 'demo' as const,
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      {/* Dashboard Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.08] bg-[#09090B]/90 px-5 py-4 backdrop-blur-xl sm:px-8">
        <div className="flex items-center gap-5">
          <Link
            to="/"
            className="inline-flex items-center font-display text-lg font-semibold tracking-tight text-white"
          >
            <span className="mr-0.5 text-amber-400">+</span>
            <span>masterclass</span>
          </Link>
          <span className="hidden h-4 w-px bg-white/15 sm:block" aria-hidden="true" />
          <Link
            to="/my-learning"
            className="hidden whitespace-nowrap text-xs font-medium text-amber-400 transition-colors hover:text-amber-300 sm:inline-flex"
          >
            {t('myLearning')}
          </Link>
          <span className="hidden h-4 w-px bg-white/15 sm:block" aria-hidden="true" />
          <Link
            to="/courses"
            className="hidden items-center gap-1.5 whitespace-nowrap text-xs font-medium text-zinc-400 transition-colors hover:text-white sm:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t('allCourses')}</span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-xs font-medium text-white">{activeUser.name}</p>
            <p className="text-[11px] text-zinc-500">
              {activeUser.provider === 'demo' ? 'Demo Learner Session' : activeUser.email}
            </p>
          </div>
          <button
            type="button"
            onClick={openLanguageModal}
            aria-label={t('changeLanguage')}
            title={t('changeLanguage')}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-[#111114] px-2.5 text-xs font-medium text-zinc-300 transition-colors hover:border-amber-400/50 hover:text-amber-400"
          >
            <Globe className="h-4 w-4" />
            <span className="font-mono">{shortCode}</span>
          </button>
          <ProfileMenu initials={activeUser.initials} userName={activeUser.name} />
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/12 bg-[#121216] px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t('logOut')}</span>
          </button>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[290px_1fr] lg:py-10">
        {/* Left Sidebar: Enrolled Courses & Summary */}
        <aside className="space-y-6">
          <div className="rounded-xl border border-white/[0.08] bg-[#111114] p-5">
            <p className="text-xs font-medium text-zinc-400">{t('activeProfile')}</p>
            <p className="mt-1.5 font-display text-lg font-semibold text-white">
              {activeUser.name}
            </p>
            <p className="text-xs text-zinc-500">{activeUser.role}</p>

            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-4 text-xs">
              <div>
                <p className="font-mono text-lg font-medium text-white tabular-nums">
                  {enrolledCourses.length}
                </p>
                <p className="text-zinc-500">{t('enrolled')}</p>
              </div>
              <div>
                <p className="font-mono text-lg font-medium text-amber-400 tabular-nums">
                  {progressPercent}%
                </p>
                <p className="text-zinc-500">{t('currentTrack')}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#111114] p-4">
            <p className="px-2 pb-3 text-xs font-medium text-zinc-400">{t('yourCourses')}</p>
            <ul className="space-y-1.5">
              {enrolledCourses.map((course) => {
                const isSelected = course.id === activeCourse.id;
                const done = (completedLessons[course.id] ?? []).length;
                const pct = Math.round((done / course.syllabus.length) * 100);
                return (
                  <li key={course.id}>
                    <button
                      type="button"
                      onClick={() => navigate(`/dashboard/${course.id}`)}
                      className={`w-full rounded-lg px-3 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'bg-white/[0.09] text-white'
                          : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                      }`}
                    >
                      <p className="line-clamp-1 text-xs font-medium">{course.title}</p>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500">
                        <span>{course.category}</span>
                        <span className="font-mono tabular-nums">{pct}%</span>
                      </div>
                      <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full bg-amber-400 transition-all duration-200"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>

            <Link
              to="/courses"
              className="mt-4 block rounded-lg border border-dashed border-white/15 py-2.5 text-center text-xs font-medium text-zinc-400 transition-colors hover:border-white/30 hover:text-white"
            >
              {t('browseMoreCourses')}
            </Link>
          </div>
        </aside>

        {/* Main Learning Workspace */}
        <main className="space-y-6">
          {/* Course Video Stage */}
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111114]">
            <div className="relative aspect-[16/8.2] w-full overflow-hidden bg-[#0D0D10]">
              <EditorialArtwork
                motif={activeCourse.motif}
                accentHex={activeCourse.accentHex}
                className="h-full w-full"
              />
              <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-[#09090B]/95 via-[#09090B]/45 to-transparent p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-medium text-amber-400">
                    Module {String(selectedLesson + 1).padStart(2, '0')} · {activeCourse.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-300 tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-zinc-400" />
                    {activeCourse.duration} total
                  </span>
                </div>

                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                  <div className="max-w-2xl">
                    <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                      {activeCourse.syllabus[selectedLesson]}
                    </h1>
                    <p className="mt-2 text-xs text-zinc-300">
                      {activeCourse.title} · {activeCourse.instructor}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleLessonComplete(activeCourse.id, selectedLesson)}
                    className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#09090B] transition-colors hover:bg-amber-400"
                  >
                    {completedList.includes(selectedLesson) ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>{t('completedStatus')}</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>{t('markComplete')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] px-6 py-4 text-xs text-zinc-400">
              <div className="flex items-center gap-4 tabular-nums">
                <span className="inline-flex items-center gap-1 font-mono text-white">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {activeCourse.rating.toFixed(1)}
                </span>
                <span>{activeCourse.viewsLabel}</span>
                <span>{activeCourse.lessons} lessons</span>
              </div>
              <span className="font-mono text-amber-400 tabular-nums">
                {completedList.length} / {totalModules} modules completed ({progressPercent}%)
              </span>
            </div>
          </div>

          {/* Curriculum Modules & Instructor Card */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.45fr_0.9fr]">
            <div className="rounded-xl border border-white/[0.08] bg-[#111114] p-6">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-amber-400" />
                <h2 className="font-display text-lg font-semibold text-white">
                  {t('courseModules')}
                </h2>
              </div>

              <ol className="mt-5 divide-y divide-white/[0.07]">
                {activeCourse.syllabus.map((moduleTitle, idx) => {
                  const isActive = idx === selectedLesson;
                  const isDone = completedList.includes(idx);
                  return (
                    <li key={moduleTitle} className="py-3">
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedLesson(idx)}
                          className="flex flex-1 items-start gap-3 text-left"
                        >
                          <span
                            className={`mt-0.5 font-mono text-xs tabular-nums ${
                              isActive ? 'text-amber-400' : 'text-zinc-500'
                            }`}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span
                            className={`text-sm leading-snug transition-colors ${
                              isActive
                                ? 'font-medium text-white'
                                : 'text-zinc-300 hover:text-white'
                            }`}
                          >
                            {moduleTitle}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleLessonComplete(activeCourse.id, idx)}
                          aria-label={isDone ? 'Mark module incomplete' : 'Mark module complete'}
                          className="mt-0.5 shrink-0 text-zinc-400 transition-colors hover:text-amber-400"
                        >
                          {isDone ? (
                            <CheckCircle2 className="h-4.5 w-4.5 text-amber-400" />
                          ) : (
                            <Circle className="h-4.5 w-4.5" />
                          )}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Instructor Panel */}
            <div className="rounded-xl border border-white/[0.08] bg-[#111114] p-6">
              <p className="text-xs font-medium text-zinc-400">{t('instructor')}</p>
              <div className="mt-4 flex items-center gap-4">
                {instructorInfo ? (
                  <img
                    src={instructorInfo.photoUrl}
                    alt={instructorInfo.name}
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 rounded-full object-cover object-top ring-1 ring-white/15"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 font-display text-sm font-semibold text-white">
                    {activeCourse.instructor
                      .split(' ')
                      .map((p) => p[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                )}
                <div>
                  <p className="font-display text-base font-semibold text-white">
                    {activeCourse.instructor}
                  </p>
                  <p className="text-xs text-zinc-400">{activeCourse.instructorRole}</p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                {activeCourse.description}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs">
                <span className="text-zinc-500">{t('includedAccess')}</span>
                <span className="font-mono font-medium text-white tabular-nums">
                  ${activeCourse.price} USD
                </span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
