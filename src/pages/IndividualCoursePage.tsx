import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  Globe,
  HelpCircle,
  Home,
  Info,
  Lock,
  MessageSquareText,
  Play,
  PlayCircle,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import type { DetailedCourseRecord } from '../types/course';
import {
  checkModuleAccess,
  resolveCourseRules,
} from '../config/courseAccessRules';
import { fetchCourseDetailById } from '../services/courseApi';
import { CourseAdvisorSidebar } from '../components/CourseAdvisorSidebar';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { ProfileMenu } from '../components/ProfileMenu';
import { sanitizeSearchQuery } from '../utils/security';
import { usePageSeo } from '../utils/seo';

type SingleTab = 'about' | 'modules' | 'outcomes' | 'reviews';

interface SubModuleBreakdown {
  id: string;
  order: number;
  title: string;
  durationLabel?: string;
  hours: number;
  videosCount: number;
  readingsCount: number;
  quizzesCount: number;
  summary: string;
  whatYouWillLearn?: string[];
}

export function IndividualCoursePage() {
  const { courseId, moduleId } = useParams();
  const navigate = useNavigate();
  const {
    user,
    enrolledCourseIds,
    enrollCourse,
    hasPaidCourse,
    purchaseCourse,
  } = useAuth();
  const {
    t,
    locale,
    shortCode,
    translateCategory,
    translateLevel,
    translateBreadcrumb,
    openLanguageModal,
  } = useLanguage();

  const [record, setRecord] = useState<DetailedCourseRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<SingleTab>('about');
  const [expandedModuleIdx, setExpandedModuleIdx] = useState<number>(0);
  const [showAdvisor, setShowAdvisor] = useState(true);
  const [showLanguages, setShowLanguages] = useState(false);
  const [showExploreMenu, setShowExploreMenu] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setActiveTab('about');
      setExpandedModuleIdx(0);
      setShowLanguages(false);
      const res = await fetchCourseDetailById(courseId ?? '');
      if (!active) return;
      if (res.ok && res.data) {
        setRecord(res.data);
      } else {
        setRecord(null);
      }
      setLoading(false);
    };
    void load();
    return () => {
      active = false;
    };
  }, [courseId, moduleId]);

  const topic = useMemo(() => {
    if (!record) return null;
    return (
      record.seriesCourses.find((item) => item.id === moduleId) ??
      record.seriesCourses[0]
    );
  }, [record, moduleId]);

  const subModules: SubModuleBreakdown[] = useMemo(() => {
    if (!topic || !record) return [];
    if (topic.courseModules && topic.courseModules.length > 0) {
      return topic.courseModules.map((mod) => ({
        id: mod.id,
        order: mod.order,
        title: mod.title,
        durationLabel: mod.duration,
        hours: mod.hours,
        videosCount: mod.videosCount,
        readingsCount: mod.readingsCount,
        quizzesCount: mod.quizzesCount,
        summary: mod.summary,
        whatYouWillLearn: mod.whatYouWillLearn,
      }));
    }
    const labels = [
      'Core Foundations & Mental Models',
      'Architecture Patterns & Trade-offs',
      'Applied Implementation Lab',
      'Production Review & Capstone Check',
      'Benchmarking & Quality Standards',
      'Synthesis & Next Steps',
    ];
    return Array.from({ length: topic.modules }).map((_, idx) => ({
      id: `${topic.id}-sub-${idx + 1}`,
      order: idx + 1,
      title: labels[idx % labels.length],
      hours: Math.max(2, Math.round(topic.hours / topic.modules)),
      videosCount: 3 + (idx % 3),
      readingsCount: 1 + (idx % 2),
      quizzesCount: 1,
      summary: topic.whatYouWillLearn[idx % topic.whatYouWillLearn.length],
    }));
  }, [topic, record]);

  usePageSeo({
    title: topic ? `${topic.title} — ClassHarmony (CH+)` : 'Course — ClassHarmony (CH+)',
    description: topic ? topic.summary : 'Individual course welcome page on ClassHarmony (CH+).',
    path:
      courseId && moduleId
        ? `/courses/${courseId}/module/${moduleId}`
        : '/courses',
    type: 'article',
  });

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  };

  const handleHeaderSearch = (event: FormEvent) => {
    event.preventDefault();
    const safe = sanitizeSearchQuery(headerSearch);
    navigate(safe ? `/courses?q=${encodeURIComponent(safe)}` : '/courses');
  };

  const requireLogin = (nextPath: string): boolean => {
    if (user) return true;
    navigate(`/login?next=${encodeURIComponent(nextPath)}`);
    return false;
  };

  const handlePurchase = (courseId: string) => {
    if (!requireLogin(courseId ? `/courses/${courseId}` : '/courses')) return;
    void purchaseCourse(courseId);
    triggerToast(t('courseUnlockedToast'));
  };

  const handleGoToCourse = () => {
    if (!record) return;
    if (!requireLogin(`/courses/${record.id}/module/${moduleId ?? ''}`)) return;
    void enrollCourse(record.id);
    if (topic?.courseModules && topic.courseModules.length > 0) {
      navigate(`/dashboard/${topic.id}`);
      return;
    }
    navigate(`/dashboard/${record.id}`);
  };

  if (loading) {
    return (
      <div className="ch-light-theme min-h-screen bg-[#FFFFFF] text-slate-900">
        <header className="flex h-[68px] items-center justify-between border-b border-white/[0.08] bg-[#09090B] px-6">
          <Link to="/" className="font-display text-xl font-semibold text-white">
            ClassHarmony <span className="ml-0.5 text-amber-400">(CH+)</span>
          </Link>
          <div className="h-9 w-9 animate-pulse rounded-full bg-white/10" />
        </header>
        <div className="mx-auto max-w-5xl space-y-5 px-6 py-16">
          <div className="h-6 w-48 animate-pulse rounded-lg bg-white/[0.06]" />
          <div className="h-12 w-3/4 animate-pulse rounded-lg bg-white/[0.06]" />
          <div className="h-24 w-full animate-pulse rounded-2xl bg-white/[0.04]" />
        </div>
      </div>
    );
  }

  if (!record || !topic) {
    return (
      <div className="ch-light-theme flex min-h-screen flex-col items-center justify-center bg-[#FFFFFF] px-6 text-center text-slate-900">
        <h1 className="font-display text-3xl font-semibold text-white">Course not found</h1>
        <Link
          to="/courses"
          className="mt-6 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-amber-400"
        >
          {t('allCourses')}
        </Link>
      </div>
    );
  }

  const startDateLabel = new Date().toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
  });

  const isEnrolled = enrolledCourseIds.includes(record.id);

  return (
    <div className="ch-light-theme min-h-screen bg-[#FFFFFF] text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 flex h-[68px] items-center justify-between gap-4 border-b border-white/[0.08] bg-[#09090B]/92 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
        <div className="flex shrink-0 items-center gap-5">
          <Link
            to="/"
            className="inline-flex items-center whitespace-nowrap font-display text-xl font-semibold tracking-tight text-white"
          >
            <span>ClassHarmony</span>
            <span className="ml-1 text-amber-400">(CH+)</span>
          </Link>

          <nav className="hidden items-center gap-5 text-[13.5px] font-medium text-zinc-300 md:flex">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowExploreMenu((prev) => !prev)}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1.5 hover:text-white"
              >
                <span>{t('explore')}</span>
                <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
              </button>
              {showExploreMenu && (
                <div
                  onMouseLeave={() => setShowExploreMenu(false)}
                  className="absolute left-0 top-11 z-50 w-56 rounded-xl border border-white/12 bg-[#111114] p-2 shadow-2xl shadow-black/60"
                >
                  {['Data & AI', 'Business', 'Tech', 'Design', 'Leadership'].map((cat) => (
                    <Link
                      key={cat}
                      to={`/courses?category=${encodeURIComponent(cat)}`}
                      onClick={() => setShowExploreMenu(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-white/[0.06] hover:text-amber-400"
                    >
                      {translateCategory(cat)}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <Link to="/my-learning" className="whitespace-nowrap hover:text-white">
              {t('myLearning')}
            </Link>
            <Link to="/courses" className="whitespace-nowrap hover:text-white">
              {t('catalog')}
            </Link>
          </nav>
        </div>

        <form
          onSubmit={handleHeaderSearch}
          className="hidden max-w-[420px] flex-1 items-center rounded-full border border-white/12 bg-[#111114] py-1 pl-4 pr-1.5 focus-within:border-amber-400/70 lg:flex"
        >
          <input
            type="text"
            maxLength={100}
            value={headerSearch}
            onChange={(e) => setHeaderSearch(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full min-w-0 bg-transparent text-[13.5px] text-white placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Search catalog"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#09090B] hover:bg-amber-400"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => triggerToast(`${t('helpCenter')}: Use the Course Guide on the right.`)}
            aria-label={t('helpCenter')}
            className="hidden h-9 w-9 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.06] hover:text-white sm:inline-flex"
          >
            <HelpCircle className="h-4.5 w-4.5" />
          </button>
          <button
            type="button"
            onClick={() => setShowAdvisor((prev) => !prev)}
            aria-label="Toggle Course Guide"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              showAdvisor
                ? 'bg-amber-400/15 text-amber-400 ring-1 ring-amber-400/30'
                : 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            <Sparkles className="h-4.5 w-4.5" />
          </button>
          <button
            type="button"
            onClick={openLanguageModal}
            aria-label={t('changeLanguage')}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-[#111114] px-2.5 text-xs font-medium text-zinc-300 hover:border-amber-400/50 hover:text-amber-400"
          >
            <Globe className="h-4 w-4" />
            <span className="font-mono">{shortCode}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              triggerToast(`${t('courseWord')} ${topic.order} ready to launch.`)
            }
            aria-label="Notifications"
            className="hidden h-9 w-9 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.06] hover:text-white sm:inline-flex"
          >
            <Bell className="h-4.5 w-4.5" />
          </button>
          {user ? (
            <ProfileMenu
              initials={user.initials}
              userName={user.name}
              avatarUrl={user.avatarUrl}
              onNotify={triggerToast}
            />
          ) : (
            <Link
              to="/login"
              className="rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-400/20"
            >
              Sign in
            </Link>
          )}
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px] flex-col lg:flex-row">
        <main className="min-w-0 flex-1 bg-[#09090B]">
          {/* Breadcrumbs back to Parent Series */}
          <div className="flex flex-wrap items-center gap-1.5 px-5 py-3.5 text-[12.5px] text-zinc-400 sm:px-8 lg:px-12">
            <Link to="/" aria-label={t('home')} className="hover:text-white">
              <Home className="h-3.5 w-3.5" />
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
            <Link to="/courses" className="hover:text-white">
              {t('categories')}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
            <Link
              to={`/courses?category=${encodeURIComponent(record.course.category)}`}
              className="hover:text-white"
            >
              {translateBreadcrumb(record.categoryBreadcrumb)}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
            <Link
              to={`/courses/${record.id}`}
              className="max-w-[200px] truncate hover:text-amber-400"
            >
              {record.course.title}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
            <span className="truncate font-medium text-zinc-200">
              {t('courseWord')} {topic.order}
            </span>
          </div>

          {/* INDIVIDUAL COURSE HERO (distinct from full series page) */}
          <section className="relative overflow-hidden border-y border-white/[0.06] bg-gradient-to-br from-[#0F0F14] via-[#0B0B0F] to-[#09090B] px-5 pb-16 pt-9 sm:px-8 lg:px-12">
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-20 blur-3xl"
              style={{
                background: `radial-gradient(circle, ${topic.accentHex} 0%, transparent 70%)`,
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.25fr_0.75fr]">
              <div>
                <Link
                  to={`/courses/${record.id}`}
                  className="inline-flex items-center gap-2 text-xs font-medium text-amber-400 transition-colors hover:text-amber-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>
                    {t('partOfSeries')} {record.course.title}
                  </span>
                </Link>

                <div className="mt-4 flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/12 bg-[#141418] font-display text-xs font-bold text-white">
                    <span className="text-amber-400">+</span>m
                  </span>
                  <span className="font-mono text-xs tracking-[0.2em] text-zinc-300">
                    {record.partnerName} · {t('courseWord')} {topic.order}
                  </span>
                </div>

                <h1 className="mt-4 font-display text-[clamp(1.85rem,3.3vw,2.7rem)] font-semibold leading-[1.12] tracking-tight text-white [text-wrap:balance]">
                  {topic.title}
                </h1>

                <p className="mt-3.5 max-w-2xl text-[15px] leading-relaxed text-zinc-300">
                  {topic.summary}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3 text-[13px] text-zinc-300">
                  <span className="font-medium text-white">
                    {t('instructor')}: {record.course.instructor}
                  </span>
                  <span aria-hidden="true" className="text-zinc-600">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-white tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {topic.rating.toFixed(1)}
                  </span>
                  <span aria-hidden="true" className="text-zinc-600">
                    ·
                  </span>
                  <span className="text-zinc-400">
                    {translateLevel(record.course.level)}
                  </span>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={handleGoToCourse}
                    className="inline-flex min-w-[190px] flex-col items-center justify-center rounded-full bg-white px-7 py-3 text-[#09090B] shadow-lg shadow-black/40 transition-colors hover:bg-amber-400"
                  >
                    <span className="inline-flex items-center gap-2 text-sm font-semibold">
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {t('goToCourseBtn')}
                    </span>
                    <span className="mt-0.5 text-[11px] font-medium text-zinc-600">
                      {isEnrolled ? t('continueLearning') : `${t('startsPrefix')} ${startDateLabel}`}
                    </span>
                  </button>

                  <Link
                    to={`/courses/${record.id}?tab=courses`}
                    className="inline-flex h-12 items-center rounded-full border border-white/15 bg-[#121216] px-6 text-xs font-semibold text-zinc-200 transition-colors hover:border-amber-400/50 hover:text-white"
                  >
                    {t('viewFullSeriesBtn')}
                  </Link>
                </div>

                <p className="mt-4 text-xs text-zinc-400">{t('singleCourseIncluded')}</p>
              </div>

              {/* Right Preview Card */}
              <div className="hidden overflow-hidden rounded-2xl border border-white/12 bg-[#111114] shadow-2xl shadow-black/60 lg:block">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <EditorialArtwork
                    motif={topic.motif}
                    accentHex={topic.accentHex}
                    className="h-full w-full"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-[#09090B]/35">
                    <button
                      type="button"
                      onClick={handleGoToCourse}
                      aria-label={t('goToCourseBtn')}
                      className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-[#09090B] shadow-xl transition-transform hover:scale-105 hover:bg-amber-400"
                    >
                      <Play className="ml-0.5 h-6 w-6 fill-current" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between px-5 py-3.5 text-xs text-zinc-400">
                  <span className="font-mono text-amber-400">
                    {topic.modules} {t('modulesWord')} · {topic.hours} {t('hoursWord')}
                  </span>
                  <span>{record.partnerName}</span>
                </div>
              </div>
            </div>
          </section>

          {/* 4-COLUMN QUICK FACTS CARD */}
          <div className="relative z-20 -mt-9 px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 divide-y divide-white/[0.08] rounded-2xl border border-white/[0.12] bg-[#121216]/95 shadow-2xl shadow-black/50 backdrop-blur-xl sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
              <div className="p-5">
                <button
                  type="button"
                  onClick={() => setActiveTab('modules')}
                  className="font-display text-[17px] font-semibold text-white underline decoration-zinc-600 underline-offset-4 hover:text-amber-400"
                >
                  {topic.modules} {t('modulesWord')}
                </button>
                <p className="mt-1.5 text-[12.5px] leading-snug text-zinc-400">
                  {t('moduleInsightDesc')}
                </p>
              </div>

              <div className="p-5">
                <p className="inline-flex items-center gap-1.5 font-mono text-[17px] font-medium text-white tabular-nums">
                  <span>{topic.rating.toFixed(1)}</span>
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                </p>
                <p className="mt-1.5 text-[12.5px] text-zinc-400 tabular-nums">
                  {t('fromReviewsPrefix')} {Math.round(record.reviewCount / 6).toLocaleString(locale)}{' '}
                  {t('reviewsWord')}
                </p>
              </div>

              <div className="p-5">
                <p className="font-display text-[17px] font-semibold text-white tabular-nums">
                  {topic.hours} {t('hoursWord')}
                </p>
                <p className="mt-1.5 text-[12.5px] text-zinc-400">
                  {t('approxHoursPrefix')} {topic.hours} {t('hoursToComplete')}
                </p>
              </div>

              <div className="p-5">
                <p className="font-display text-[17px] font-semibold text-white">
                  {t('flexibleSchedule')}
                </p>
                <p className="mt-1.5 inline-flex items-center gap-1 text-[12.5px] text-zinc-400">
                  <span>{t('paceOwn')}</span>
                  <Info className="h-3.5 w-3.5 text-zinc-500" />
                </p>
              </div>
            </div>
          </div>

          {/* SECTION TABS */}
          <div className="mt-9 border-b border-white/[0.08] px-5 sm:px-8 lg:px-12">
            <div role="tablist" className="no-scrollbar flex items-center gap-2 overflow-x-auto sm:gap-6">
              {(
                [
                  { id: 'about', label: t('tabAbout') },
                  { id: 'modules', label: t('tabModules') },
                  { id: 'outcomes', label: t('tabOutcomes') },
                  { id: 'reviews', label: t('tabReviews') },
                ] as const
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative shrink-0 whitespace-nowrap px-3 py-3 text-[13.5px] font-medium transition-colors ${
                      isActive
                        ? 'rounded-t-md bg-white/[0.05] text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                    {isActive && (
                      <span className="absolute inset-x-0 bottom-0 h-[2px] bg-amber-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* TAB CONTENT */}
          <div className="px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
            {activeTab === 'about' && (
              <div className="max-w-4xl space-y-10">
                <section>
                  <h2 className="font-display text-[22px] font-semibold text-white">
                    {t('whatYouWillLearn')}
                  </h2>
                  <ul className="mt-5 grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
                    {topic.whatYouWillLearn.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-[14px] leading-relaxed text-zinc-300"
                      >
                        <Check className="mt-1 h-4 w-4 shrink-0 text-amber-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section>
                  <h2 className="font-display text-[22px] font-semibold text-white">
                    {t('skillsYouWillGain')}
                  </h2>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {topic.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-white/[0.08] bg-[#131318] px-3 py-1.5 text-[12.5px] font-medium text-zinc-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>

                <section className="border-t border-white/[0.08] pt-8">
                  <h2 className="font-display text-[22px] font-semibold text-white">
                    {t('detailsToKnow')}
                  </h2>
                  <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-3">
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#141418] text-amber-400">
                        <Award className="h-4.5 w-4.5" />
                      </span>
                      <div>
                        <p className="text-[13.5px] font-semibold text-white">{t('shareableCert')}</p>
                        <p className="mt-0.5 text-xs text-zinc-400">{t('addToLinkedIn')}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#141418] text-emerald-400">
                        <ClipboardCheck className="h-4.5 w-4.5" />
                      </span>
                      <div>
                        <p className="text-[13.5px] font-semibold text-white">
                          {t('assessmentsIncluded')}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-400">{t('quizzesIncludedDesc')}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#141418] text-zinc-200">
                        <MessageSquareText className="h-4.5 w-4.5" />
                      </span>
                      <div>
                        <p className="text-[13.5px] font-semibold text-white">{t('taughtInEnglish')}</p>
                        <button
                          type="button"
                          onClick={() => setShowLanguages((prev) => !prev)}
                          className="mt-0.5 text-xs font-medium text-amber-400 hover:underline"
                        >
                          {record.languagesCount} {t('languagesAvailableSuffix')}
                        </button>
                        {showLanguages && (
                          <p className="mt-1.5 text-[11px] text-zinc-400">
                            {t('subtitlesAvailableIn')} {record.languages.join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'modules' && (
              <div className="max-w-4xl space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-white">
                    {t('individualModulesHeading').replace('{count}', String(subModules.length))}
                  </h2>
                  <p className="mt-2 text-sm text-zinc-400">{t('individualModulesDesc')}</p>
                  {(() => {
                    const rules = resolveCourseRules({
                      id: topic.id,
                      course: record.course,
                      strictSequentialVideos: topic.strictSequentialVideos,
                    });
                    const paid = hasPaidCourse(topic.id) || hasPaidCourse(record.id);
                    return (
                      <div className="mt-3 flex flex-wrap items-center gap-2.5">
                        {rules.requiresPaymentAfterTrial && !paid && (
                          <div className="inline-flex flex-wrap items-center gap-3 rounded-lg border border-amber-400/35 bg-amber-400/10 px-3.5 py-2 text-xs font-medium text-amber-200">
                            <span className="inline-flex items-center gap-1.5">
                              <Lock className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                              {t('trialModeBadge')}
                            </span>
                            <button
                              type="button"
                              onClick={() => handlePurchase(record.id)}
                              className="rounded-md bg-amber-400 px-2.5 py-1 text-[11px] font-semibold text-[#09090B] hover:bg-amber-300"
                            >
                              {t('upgradeToUnlockBtn')}
                            </button>
                          </div>
                        )}
                        {topic.strictSequentialVideos && (
                          <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-300">
                            <Lock className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                            <span>{t('sequentialVideoNotice')}</span>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>

                <div className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111114]">
                  {subModules.map((sub, idx) => {
                    const isOpen = expandedModuleIdx === idx;
                    const paid = hasPaidCourse(topic.id) || hasPaidCourse(record.id);
                    const access = checkModuleAccess({
                      record: {
                        id: topic.id,
                        course: record.course,
                        strictSequentialVideos: topic.strictSequentialVideos,
                      },
                      moduleIdx: idx,
                      hasPaid: paid,
                      isPrevModuleCompleted: idx === 0,
                    });
                    const isLockedPreview = !access.allowed;
                    const needsPayment = access.reason === 'payment_required';
                    return (
                      <div key={sub.id} className="px-5 py-5 sm:px-6">
                        <button
                          type="button"
                          onClick={() => setExpandedModuleIdx(isOpen ? -1 : idx)}
                          className="flex w-full items-center justify-between gap-4 text-left"
                        >
                          <div className="flex min-w-0 items-start gap-3.5">
                            {isLockedPreview && (
                              <span
                                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                                  needsPayment
                                    ? 'bg-amber-400/15 text-amber-300'
                                    : 'bg-white/[0.08] text-zinc-300'
                                }`}
                              >
                                <Lock className="h-4 w-4" />
                              </span>
                            )}
                            <div className="min-w-0">
                              <h3 className="font-display text-base font-semibold text-white sm:text-lg">
                                {sub.title}
                              </h3>
                              <p className="mt-1 text-xs text-zinc-400 tabular-nums">
                                {t('moduleWord')} {sub.order}
                                {needsPayment
                                  ? ` · ${t('paymentLockedLabel')}`
                                  : isLockedPreview
                                    ? ` · ${t('moduleLockedLabel')}`
                                    : ''}{' '}
                                · {sub.durationLabel ?? `${sub.hours} ${t('hoursWord')}`}
                              </p>
                            </div>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-amber-400">
                            <span className="hidden sm:inline">{t('viewModuleDetails')}</span>
                            {isOpen ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </span>
                        </button>

                        {isOpen && (
                          <div className="mt-4 space-y-4 border-t border-white/[0.06] pt-4">
                            <p className="text-sm leading-relaxed text-zinc-300">{sub.summary}</p>
                            {sub.whatYouWillLearn && sub.whatYouWillLearn.length > 0 && (
                              <ul className="space-y-1.5 text-xs text-zinc-300">
                                {sub.whatYouWillLearn.map((obj) => (
                                  <li key={obj} className="flex items-start gap-2">
                                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                                    <span>{obj}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
                              <span className="inline-flex items-center gap-1.5">
                                <PlayCircle className="h-4 w-4 text-amber-400" />
                                {sub.videosCount} videos
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <BookOpen className="h-4 w-4 text-sky-400" />
                                {sub.readingsCount} readings
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <ClipboardCheck className="h-4 w-4 text-emerald-400" />
                                {sub.quizzesCount} quiz
                              </span>
                            </div>
                            {needsPayment ? (
                              <button
                                type="button"
                                onClick={() => handlePurchase(record.id)}
                                className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2 text-xs font-semibold text-[#09090B] hover:bg-amber-300"
                              >
                                <Lock className="h-3.5 w-3.5" />
                                <span>{t('upgradeToUnlockBtn')}</span>
                              </button>
                            ) : isLockedPreview ? (
                              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-400">
                                <Lock className="h-3.5 w-3.5" />
                                <span>{t('completePreviousHint')}</span>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={handleGoToCourse}
                                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
                              >
                                <Play className="h-3.5 w-3.5 fill-current" />
                                <span>{t('startModuleBtn')}</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'outcomes' && (
              <div className="max-w-4xl space-y-6">
                <h2 className="font-display text-2xl font-semibold text-white">
                  {t('outcomesHeading')}
                </h2>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  {record.outcomeMetrics.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-xl border border-white/[0.08] bg-[#111114] p-6"
                    >
                      <p className="font-mono text-3xl font-medium text-amber-400 tabular-nums">
                        {m.value}
                      </p>
                      <p className="mt-1.5 text-sm font-semibold text-white">{m.label}</p>
                      <p className="mt-2 text-xs text-zinc-400">{m.detail}</p>
                    </div>
                  ))}
                </div>
                <Link
                  to={`/courses/${record.id}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#121216] px-5 py-2.5 text-xs font-semibold text-zinc-200 hover:border-amber-400/50 hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{t('individualCourseBack')}</span>
                </Link>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="max-w-4xl divide-y divide-white/[0.08] rounded-2xl border border-white/[0.08] bg-[#111114] px-6">
                {record.reviews.map((rev) => (
                  <article key={rev.id} className="py-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white">{rev.author}</span>
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-white">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {rev.rating}.0
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm font-medium text-zinc-200">{rev.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-400">{rev.comment}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </main>

        <CourseAdvisorSidebar
          record={record}
          isOpen={showAdvisor}
          onClose={() => setShowAdvisor(false)}
        />
      </div>

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#141418] px-5 py-2.5 text-xs font-medium text-white shadow-2xl"
        >
          <span>{toastMsg}</span>
          <button type="button" onClick={() => setToastMsg(null)} aria-label="Dismiss">
            <X className="h-3.5 w-3.5 text-zinc-400" />
          </button>
        </div>
      )}
    </div>
  );
}
