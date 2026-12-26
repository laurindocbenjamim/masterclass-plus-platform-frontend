import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  Bell,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  HelpCircle,
  Lock,
  MoreHorizontal,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useCourseCatalog } from '../context/CourseCatalogContext';
import { Footer } from '../components/Footer';
import { ContactModal } from '../components/ContactModal';
import { SearchModal } from '../components/SearchModal';
import { ProfileMenu } from '../components/ProfileMenu';
import { detectInjectionAttempt, sanitizeSearchQuery, sanitizeText } from '../utils/security';
import { usePageSeo } from '../utils/seo';

type LearningTab = 'in-progress' | 'completed' | 'skills' | 'certificates';

const DAYS_OF_WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SUGGESTED_GOALS = [
  'Machine Learning Engineer',
  'AI Platform Architect',
  'Principal Systems Engineer',
  'Product Design Director',
  'Chief Financial Officer',
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function getCalendarCells(year: number, month: number): Array<number | null> {
  const firstDayJs = new Date(year, month, 1).getDay(); // 0=Sun..6=Sat
  const startOffset = (firstDayJs + 6) % 7; // Convert to Mon=0..Sun=6
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < startOffset; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
  return cells;
}

function IsometricHorizonIllustration() {
  return (
    <svg
      viewBox="0 0 260 170"
      aria-hidden="true"
      className="hidden h-36 w-56 shrink-0 md:block lg:h-40 lg:w-64"
    >
      <defs>
        <linearGradient id="iso-amber" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="iso-slate" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#27272A" />
          <stop offset="100%" stopColor="#141418" />
        </linearGradient>
      </defs>

      {/* Soft platform glow */}
      <ellipse cx="145" cy="142" rx="88" ry="18" fill="rgba(245,158,11,0.12)" />

      {/* Isometric doorway pavilion */}
      <polygon points="150,48 202,74 202,126 150,100" fill="url(#iso-slate)" stroke="rgba(255,255,255,0.14)" />
      <polygon points="150,48 180,34 232,60 202,74" fill="#1E1E24" stroke="rgba(255,255,255,0.12)" />
      <polygon points="202,74 232,60 232,112 202,126" fill="#0F0F13" stroke="rgba(255,255,255,0.1)" />

      {/* Warm amber glowing arch door */}
      <path
        d="M174 112 V80 C174 71, 190 73, 190 83 V120 Z"
        fill="url(#iso-amber)"
      />

      {/* Ascending isometric steps */}
      {[0, 1, 2, 3, 4].map((step) => {
        const x = 90 + step * 14;
        const y = 132 - step * 8;
        return (
          <g key={step}>
            <polygon
              points={`${x},${y} ${x + 32},${y - 14} ${x + 44},${y - 8} ${x + 12},${y + 6}`}
              fill={step === 4 ? 'rgba(245,158,11,0.35)' : '#1C1C22'}
              stroke="rgba(255,255,255,0.14)"
            />
            <polygon
              points={`${x},${y} ${x + 12},${y + 6} ${x + 12},${y + 13} ${x},${y + 7}`}
              fill="#111115"
            />
          </g>
        );
      })}

      {/* Minimalist geometric pines */}
      <g>
        <line x1="72" y1="90" x2="72" y2="122" stroke="#52525B" strokeWidth="2.5" />
        <polygon points="72,48 54,84 90,84" fill="#27272A" stroke="rgba(255,255,255,0.14)" />
        <polygon points="72,34 58,64 86,64" fill="#3F3F46" stroke="rgba(255,255,255,0.16)" />
      </g>
      <g>
        <line x1="112" y1="74" x2="112" y2="96" stroke="#52525B" strokeWidth="2" />
        <polygon points="112,38 98,68 126,68" fill="rgba(245,158,11,0.22)" stroke="#F59E0B" strokeOpacity="0.6" />
      </g>

      {/* Beacon dot */}
      <circle cx="92" cy="144" r="5" fill="#F59E0B" />
      <circle cx="92" cy="144" r="10" fill="none" stroke="rgba(245,158,11,0.35)" />
    </svg>
  );
}

export function MyLearningPage() {
  const navigate = useNavigate();
  const { user, enrolledCourseIds, completedLessons, enrollCourse, updatePreferences } = useAuth();
  const { t, shortCode, openLanguageModal } = useLanguage();
  const {
    records: catalogRecords,
    loading: catalogLoading,
    error: catalogError,
  } = useCourseCatalog();

  const [activeTab, setActiveTab] = useState<LearningTab>('in-progress');
  const [careerGoal, setCareerGoal] = useState(
    user?.careerGoal ?? 'Machine Learning Engineer'
  );
  const [showGoalEditor, setShowGoalEditor] = useState(false);
  const [goalInput, setGoalInput] = useState(
    user?.careerGoal ?? 'Machine Learning Engineer'
  );
  const [goalError, setGoalError] = useState('');

  const [headerSearch, setHeaderSearch] = useState('');
  const [showExploreMenu, setShowExploreMenu] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Calendar state starting at Dec 2026 (matching app date & reference screenshot)
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11); // December (0-indexed)

  // Pagination state
  const [pageSize, setPageSize] = useState(4);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (!user?.careerGoal) return;
    setCareerGoal(user.careerGoal);
    setGoalInput(user.careerGoal);
  }, [user?.careerGoal]);

  usePageSeo({
    title: 'My Learning — ClassHarmony (CH+)',
    description:
      'Track your in-progress courses, completed masterclasses, gained skills, certificates, and learning calendar on ClassHarmony (CH+).',
    path: '/my-learning',
    noIndex: true,
  });

  const activeUser = user ?? { name: '', initials: '', email: '' };
  // Combine user's enrolled courses with catalog records loaded from the backend.
  const recordById = useMemo(
    () => new Map(catalogRecords.map((record) => [record.id, record])),
    [catalogRecords]
  );

  const learningRecords = useMemo(() => {
    const enrolled = enrolledCourseIds
      .map((id) => recordById.get(id))
      .filter((rec): rec is NonNullable<typeof rec> => Boolean(rec));
    const additional = catalogRecords
      .filter((rec) => !enrolledCourseIds.includes(rec.id))
      .slice(0, 4);
    return [...enrolled, ...additional];
  }, [catalogRecords, enrolledCourseIds, recordById]);

  const enrichedItems = useMemo(() => {
    const estDates = [
      'Apr 28, 2027',
      'Feb 14, 2027',
      'Mar 11, 2027',
      'Jan 19, 2027',
      'May 02, 2027',
      'Jun 08, 2027',
    ];
    return learningRecords.map((rec, idx) => {
      const done = (completedLessons[rec.id] ?? []).length;
      const total = rec.course.syllabus.length || 4;
      const pct = Math.min(100, Math.round((done / total) * 100));
      const nextModuleIndex = Math.min(done, total - 1);
      const nextModuleTitle = rec.course.syllabus[nextModuleIndex] ?? 'Course Outline';
      const nextType = idx % 2 === 0 ? 'Reading' : 'Video';
      const nextMinutes = [10, 4, 6, 8, 12, 5][idx % 6];

      return {
        record: rec,
        done,
        total,
        percent: pct,
        estimatedCompletion: estDates[idx % estDates.length],
        nextModuleTitle,
        nextType,
        nextMinutes,
      };
    });
  }, [learningRecords, completedLessons]);

  const inProgressItems = enrichedItems.filter((item) => item.percent < 100);
  const completedItems = enrichedItems.filter((item) => item.percent === 100);

  const totalPages = Math.max(1, Math.ceil(inProgressItems.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedInProgress = inProgressItems.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  // Aggregate real stats from completed lessons
  const stats = useMemo(() => {
    const itemsCompleted = Object.values(completedLessons).reduce((sum, arr) => sum + arr.length, 0);
    return {
      dailyGoals: itemsCompleted > 0 ? Math.min(7, Math.ceil(itemsCompleted / 2)) : 0,
      itemsCompleted,
      minutesLearned: itemsCompleted * 14 + 4,
    };
  }, [completedLessons]);

  const skillsSummary = useMemo(() => {
    const map = new Map<string, number>();
    enrolledCourseIds.forEach((id) => {
      const rec = recordById.get(id);
      if (!rec) return;
      const done = (completedLessons[id] ?? []).length;
      const ratio = rec.course.syllabus.length > 0 ? done / rec.course.syllabus.length : 0;
      rec.skills.slice(0, 5).forEach((skill) => {
        const current = map.get(skill) ?? 0;
        map.set(skill, Math.max(current, Math.round(ratio * 100)));
      });
    });
    return Array.from(map.entries()).map(([name, pct]) => ({ name, pct }));
  }, [enrolledCourseIds, completedLessons, recordById]);

  const calendarCells = useMemo(() => getCalendarCells(calYear, calMonth), [calYear, calMonth]);
  const isCurrentDec2026 = calYear === 2026 && calMonth === 11;

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  };

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const handleSaveGoal = async (event: FormEvent) => {
    event.preventDefault();
    if (detectInjectionAttempt(goalInput)) {
      setGoalError('Unsafe markup or script characters were blocked.');
      return;
    }
    const clean = sanitizeText(goalInput, 60);
    if (clean.length < 3) {
      setGoalError('Career goal must be at least 3 characters.');
      return;
    }
    setGoalError('');
    try {
      await updatePreferences({ career_goal: clean });
      setCareerGoal(clean);
      setGoalInput(clean);
      setShowGoalEditor(false);
      triggerToast(`Career goal updated to ${clean}.`);
    } catch (error) {
      setGoalError(
        error instanceof Error ? error.message : 'Could not save your career goal.'
      );
    }
  };

  const handleHeaderSearch = (event: FormEvent) => {
    event.preventDefault();
    const safe = sanitizeSearchQuery(headerSearch);
    navigate(safe ? `/courses?q=${encodeURIComponent(safe)}` : '/courses');
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      {/* Top Navigation Bar matching adapted ClassHarmony (CH+) theme */}
      <header className="sticky top-0 z-40 flex h-[68px] items-center justify-between gap-4 border-b border-white/[0.08] bg-[#09090B]/92 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
        <div className="flex items-center gap-5 shrink-0">
          <Link
            to="/"
            className="inline-flex items-center whitespace-nowrap font-display text-xl font-semibold tracking-tight text-white hover:opacity-85"
          >
            <span>ClassHarmony</span>
            <span className="ml-1 text-amber-400">(CH+)</span>
          </Link>

          <nav className="hidden items-center gap-5 text-[13.5px] font-medium text-zinc-300 md:flex">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowExploreMenu((prev) => !prev)}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1.5 transition-colors hover:text-white"
              >
                <span>{t('explore')}</span>
                <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
              </button>
              {showExploreMenu && (
                <div
                  onMouseLeave={() => setShowExploreMenu(false)}
                  className="absolute left-0 top-11 z-50 w-52 rounded-xl border border-white/12 bg-[#111114] p-2 shadow-2xl shadow-black/60"
                >
                  {['Data & AI', 'Business', 'Tech', 'Design', 'Leadership'].map((cat) => (
                    <Link
                      key={cat}
                      to={`/courses?category=${encodeURIComponent(cat)}`}
                      onClick={() => setShowExploreMenu(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-white/[0.06] hover:text-amber-400"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <Link
              to="/my-learning"
              className="whitespace-nowrap font-semibold text-amber-400"
            >
              {t('myLearning')}
            </Link>
            <Link
              to="/courses"
              className="whitespace-nowrap transition-colors hover:text-white"
            >
              {t('catalog')}
            </Link>
          </nav>
        </div>

        {/* Center Search Input */}
        <form
          onSubmit={handleHeaderSearch}
          className="hidden max-w-[400px] flex-1 items-center rounded-full border border-white/12 bg-[#111114] py-1 pl-4 pr-1.5 focus-within:border-amber-400/70 lg:flex"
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
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#09090B] transition-colors hover:bg-amber-400"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        {/* Right Career Goal + Utility Icons + Profile Menu */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => triggerToast('Daily goals update automatically as you complete modules.')}
            aria-label="Help"
            className="hidden h-9 w-9 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.06] hover:text-white sm:inline-flex"
          >
            <HelpCircle className="h-4.5 w-4.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setGoalInput(careerGoal);
              setShowGoalEditor(true);
            }}
            className="hidden whitespace-nowrap text-xs text-zinc-400 transition-colors hover:text-white xl:inline-flex xl:items-center xl:gap-1"
          >
            <span>{t('careerGoalPrefix')}</span>
            <span className="font-medium text-white underline decoration-zinc-600 underline-offset-2">
              {careerGoal}
            </span>
          </button>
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
          <button
            type="button"
            onClick={() =>
              triggerToast(`${inProgressItems.length} active tracks ready to resume.`)
            }
            aria-label="Notifications"
            className="hidden h-9 w-9 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.06] hover:text-white sm:inline-flex"
          >
            <Bell className="h-4.5 w-4.5" />
          </button>
          <ProfileMenu
            initials={activeUser.initials}
            userName={activeUser.name}
            avatarUrl={user?.avatarUrl}
            onNotify={triggerToast}
          />
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-5 pb-20 pt-10 sm:px-8">
        {(catalogLoading || catalogError) && (
          <div
            className={`mb-6 rounded-xl border px-4 py-3 text-xs ${
              catalogError
                ? 'border-rose-500/25 bg-rose-500/5 text-rose-300'
                : 'border-white/10 bg-white/[0.03] text-zinc-400'
            }`}
          >
            {catalogError ?? 'Loading your courses from the backend…'}
          </div>
        )}
        {/* Hero Greeting Row matching screenshot */}
        <section className="flex flex-col items-start justify-between gap-6 pb-8 md:flex-row md:items-center">
          <div className="flex items-center gap-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-amber-400/35 bg-amber-400/15 font-display text-2xl font-semibold text-amber-300 sm:h-[72px] sm:w-[72px]">
              {activeUser.initials.slice(0, 1)}
            </div>

            <div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {getGreeting() === 'Good morning'
                  ? t('goodMorning')
                  : getGreeting() === 'Good afternoon'
                    ? t('goodAfternoon')
                    : t('goodEvening')}
                , {activeUser.name.split(' ')[0]}
              </h1>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-400">
                <span>
                  {t('goalSentence')}{' '}
                  <strong className="font-medium text-white underline decoration-zinc-600 underline-offset-2">
                    {careerGoal}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setGoalInput(careerGoal);
                    setGoalError('');
                    setShowGoalEditor(true);
                  }}
                  data-testid="career-goal-edit"
                  className="text-xs font-medium text-amber-400 hover:text-amber-300"
                >
                  {t('editGoal')}
                </button>
              </p>
            </div>
          </div>

          <IsometricHorizonIllustration />
        </section>

        {/* Tabs Bar matching screenshot */}
        <div className="border-b border-white/[0.08]">
          <div
            role="tablist"
            aria-label="My learning sections"
            className="no-scrollbar flex items-center gap-7 overflow-x-auto"
          >
            {(
              [
                { id: 'in-progress', label: t('inProgress') },
                { id: 'completed', label: t('completed') },
                { id: 'skills', label: t('skills') },
                { id: 'certificates', label: t('certificates') },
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
                  className={`relative shrink-0 whitespace-nowrap pb-3.5 text-sm font-medium transition-colors ${
                    isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <span
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-amber-400"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Content Grid */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
          {/* LEFT COLUMN */}
          <div className="min-w-0">
            {/* IN PROGRESS TAB */}
            {activeTab === 'in-progress' && (
              <div>
                <div className="space-y-4">
                  {paginatedInProgress.map((item) => {
                    const { record, percent, estimatedCompletion, nextModuleTitle, nextType, nextMinutes } = item;
                    const hasStarted = percent > 0;
                    return (
                      <article
                        key={record.id}
                        className="relative flex flex-col gap-5 rounded-xl border border-white/[0.08] bg-[#111114] p-5 transition-colors hover:border-white/[0.16] md:flex-row md:items-center md:justify-between"
                      >
                        {/* Left info block */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2.5 text-xs text-zinc-400">
                            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-white/10 bg-[#18181D] font-mono text-[10px] font-semibold text-amber-400">
                              {record.partnerName.slice(0, 2)}
                            </span>
                            <span className="truncate font-medium text-zinc-300">
                              {record.partnerName}
                            </span>
                          </div>

                          <h2 className="mt-2.5 font-display text-[17px] font-semibold leading-snug text-white">
                            <Link
                              to={`/courses/${record.id}`}
                              className="transition-colors hover:text-amber-300"
                            >
                              {record.course.title}
                            </Link>
                          </h2>

                          <p className="mt-1.5 text-xs text-zinc-400 tabular-nums">
                            Course · {percent}% complete · Estimated completion:{' '}
                            {estimatedCompletion}
                          </p>

                          {hasStarted && (
                            <div className="mt-3 h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-white/[0.08]">
                              <div
                                className="h-full rounded-full bg-amber-400 transition-all duration-300"
                                style={{ width: `${Math.max(4, percent)}%` }}
                              />
                            </div>
                          )}
                        </div>

                        {/* Right nested module card + CTA + overflow menu */}
                        <div className="flex items-center gap-3">
                          <div className="flex min-w-0 flex-1 items-center justify-between gap-4 rounded-xl border border-white/[0.07] bg-[#16161B] px-4 py-3.5 md:w-[330px] md:flex-initial">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-white">
                                {nextModuleTitle}
                              </p>
                              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-zinc-400 tabular-nums">
                                {nextType === 'Reading' ? (
                                  <BookOpen className="h-3.5 w-3.5 text-zinc-500" />
                                ) : (
                                  <Play className="h-3.5 w-3.5 text-zinc-500" />
                                )}
                                <span>
                                  {nextType} ({nextMinutes} minutes)
                                </span>
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                enrollCourse(record.id);
                                navigate(`/dashboard/${record.id}`);
                              }}
                              className="shrink-0 whitespace-nowrap rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#09090B] transition-colors hover:bg-amber-400"
                            >
                              {hasStarted ? t('resumeBtn') : t('getStartedBtn')}
                            </button>
                          </div>

                          {/* Overflow ••• menu */}
                          <div className="relative">
                            <button
                              type="button"
                              aria-label="Course options"
                              onClick={() =>
                                setOpenMenuId((prev) => (prev === record.id ? null : record.id))
                              }
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                            {openMenuId === record.id && (
                              <div
                                onMouseLeave={() => setOpenMenuId(null)}
                                className="absolute right-0 top-9 z-30 w-44 rounded-xl border border-white/12 bg-[#141418] p-1.5 shadow-2xl shadow-black/60"
                              >
                                <Link
                                  to={`/courses/${record.id}`}
                                  onClick={() => setOpenMenuId(null)}
                                  className="block rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-white/[0.06] hover:text-amber-400"
                                >
                                  Open Course Overview
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => {
                                    enrollCourse(record.id);
                                    setOpenMenuId(null);
                                    navigate(`/dashboard/${record.id}`);
                                  }}
                                  className="block w-full rounded-lg px-3 py-2 text-left text-xs text-zinc-200 hover:bg-white/[0.06] hover:text-amber-400"
                                >
                                  Launch Player
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Pagination Bar matching Screenshot 2 */}
                <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-400">
                  <div className="flex items-center gap-2">
                    <label htmlFor="results-per-page" className="text-zinc-300">
                      {t('resultsPerPage')}
                    </label>
                    <select
                      id="results-per-page"
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="rounded-md border border-white/12 bg-[#111114] px-2 py-1 font-mono text-white focus:border-amber-400 focus:outline-none"
                    >
                      <option value={4}>4</option>
                      <option value={6}>6</option>
                      <option value={8}>8</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safePage === 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      aria-label="Previous page"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-35"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const pageNum = idx + 1;
                      const isCurrent = pageNum === safePage;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => setCurrentPage(pageNum)}
                          className={`inline-flex h-8 w-8 items-center justify-center font-mono text-xs transition-colors ${
                            isCurrent
                              ? 'border-b-2 border-amber-400 font-semibold text-white'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      disabled={safePage === totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      aria-label="Next page"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-35"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* COMPLETED TAB */}
            {activeTab === 'completed' && (
              <div className="rounded-xl border border-white/[0.08] bg-[#111114] p-10 text-center">
                {completedItems.length === 0 ? (
                  <>
                    <Award className="mx-auto h-9 w-9 text-zinc-600" />
                    <h2 className="mt-4 font-display text-xl font-semibold text-white">
                      No completed courses yet
                    </h2>
                    <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
                      Finish all modules inside any enrolled series to earn your verified
                      ClassHarmony (CH+) certificate here.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('in-progress')}
                      className="mt-6 rounded-full bg-white px-6 py-2.5 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
                    >
                      Continue In-Progress Courses
                    </button>
                  </>
                ) : (
                  <div className="space-y-4 text-left">
                    {completedItems.map(({ record }) => (
                      <div
                        key={record.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#16161B] p-5"
                      >
                        <div>
                          <p className="text-xs text-amber-400">
                            {record.partnerName} · {t('completedStatus')}
                          </p>
                          <h3 className="mt-1 font-display text-lg font-semibold text-white">
                            {record.course.title}
                          </h3>
                        </div>
                        <Link
                          to={`/courses/${record.id}`}
                          className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
                        >
                          View Course
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SKILLS TAB */}
            {activeTab === 'skills' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {skillsSummary.map((skill) => (
                  <div
                    key={skill.name}
                    className="rounded-xl border border-white/[0.08] bg-[#111114] p-5"
                  >
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-white">{skill.name}</span>
                      <span className="font-mono text-xs text-amber-400 tabular-nums">
                        {skill.pct}%
                      </span>
                    </div>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                      <div
                        className="h-full rounded-full bg-amber-400"
                        style={{ width: `${Math.max(8, skill.pct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* CERTIFICATES TAB */}
            {activeTab === 'certificates' && (
              <div className="space-y-4">
                {enrolledCourseIds.map((id) => {
                  const rec = recordById.get(id);
                  if (!rec) return null;
                  const done = (completedLessons[id] ?? []).length;
                  const total = rec.course.syllabus.length || 4;
                  const isEarned = done >= total;
                  return (
                    <div
                      key={id}
                      className="flex flex-col gap-4 rounded-xl border border-white/[0.08] bg-[#111114] p-6 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#16161B] text-amber-400">
                          {isEarned ? <Award className="h-6 w-6" /> : <Lock className="h-5 w-5 text-zinc-500" />}
                        </div>
                        <div>
                          <p className="text-xs text-zinc-400">
                            {rec.partnerName} · {isEarned ? 'Certificate Ready' : `${done}/${total} modules completed`}
                          </p>
                          <h3 className="mt-1 font-display text-base font-semibold text-white">
                            {rec.course.title}
                          </h3>
                        </div>
                      </div>
                      <Link
                        to={`/dashboard/${id}`}
                        className="shrink-0 rounded-full bg-white px-5 py-2 text-center text-xs font-semibold text-[#09090B] hover:bg-amber-400"
                      >
                        {isEarned ? 'View Certificate' : 'Finish Modules'}
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT STICKY SIDEBAR: Calendar, Stats & Recent Certificates */}
          <aside className="space-y-5 lg:sticky lg:top-[92px] lg:self-start">
            {/* Monthly Calendar + Last 4 Weeks Card */}
            <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#111114]">
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-semibold text-white">
                    {MONTH_NAMES[calMonth]} {calYear}
                  </h2>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      aria-label="Previous month"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.08] hover:text-white"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextMonth}
                      aria-label="Next month"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.08] hover:text-white"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Weekday Header */}
                <div className="mt-4 grid grid-cols-7 gap-y-2 text-center text-[11px] font-medium text-zinc-500">
                  {DAYS_OF_WEEK.map((day) => (
                    <span key={day}>{day}</span>
                  ))}
                </div>

                {/* Date Grid */}
                <div className="mt-2 grid grid-cols-7 gap-y-1.5 text-center text-xs tabular-nums">
                  {calendarCells.map((day, idx) => {
                    if (day === null) return <span key={`empty-${idx}`} />;
                    const isToday = isCurrentDec2026 && day === 22;
                    const hasActivity = isCurrentDec2026 && (day === 18 || day === 20 || day === 22);
                    return (
                      <div key={day} className="flex flex-col items-center justify-center">
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-full ${
                            isToday
                              ? 'border-2 border-amber-400 font-semibold text-white'
                              : 'text-zinc-300'
                          }`}
                        >
                          {day}
                        </span>
                        {hasActivity && !isToday && (
                          <span className="mt-0.5 h-1 w-1 rounded-full bg-amber-400" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    1+ daily goals completed
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-[2px] w-3 bg-amber-400" />
                    All daily goals completed
                  </span>
                </div>
              </div>

              {/* Last 4 Weeks Metrics */}
              <div className="border-t border-white/[0.08] p-5">
                <p className="text-xs font-medium text-zinc-400">{t('last4Weeks')}</p>
                <div className="mt-3.5 grid grid-cols-3 gap-3">
                  <div>
                    <p className="font-mono text-xl font-medium text-white tabular-nums">
                      {stats.dailyGoals}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-tight text-zinc-500">
                      {t('dailyGoalsCompleted')}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-xl font-medium text-white tabular-nums">
                      {stats.itemsCompleted}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-tight text-zinc-500">
                      {t('itemsCompleted')}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-xl font-medium text-amber-400 tabular-nums">
                      {stats.minutesLearned}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-tight text-zinc-500">
                      {t('minutesLearned')}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Certificates Card matching screenshot */}
            <div className="rounded-xl border border-white/[0.08] bg-[#111114] p-5">
              <h2 className="font-display text-sm font-semibold text-white">
                {t('recentCertificates')}
              </h2>
              <div className="mt-4 flex items-start gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#18181D] text-zinc-400">
                  <Lock className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold leading-snug text-white">
                    Enterprise AI Systems &amp; Production
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/courses/enterprise-ai-architecture')}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#09090B] transition-colors hover:bg-amber-400"
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>{t('unlockWithPlus')}</span>
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer
        onOpenContact={() => setIsContactOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
      />

      {/* Edit Career Goal Modal */}
      {showGoalEditor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={t('editCareerGoalTitle')}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGoalEditor(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#111114] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-white">
                {t('editCareerGoalTitle')}
              </h2>
              <button
                type="button"
                onClick={() => setShowGoalEditor(false)}
                aria-label="Close"
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveGoal} className="mt-4 space-y-4">
              <div>
                <label htmlFor="career-goal-input" className="block text-xs font-medium text-zinc-300">
                  Target Role
                </label>
                <input
                  id="career-goal-input"
                  data-testid="career-goal-input"
                  type="text"
                  maxLength={60}
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
                {goalError && <p className="mt-1 text-xs text-rose-400">{goalError}</p>}
              </div>

              <div className="flex flex-wrap gap-2">
                {SUGGESTED_GOALS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGoalInput(g)}
                    className="rounded-md border border-white/10 bg-[#17171C] px-2.5 py-1 text-[11px] text-zinc-300 hover:border-amber-400/50 hover:text-white"
                  >
                    {g}
                  </button>
                ))}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowGoalEditor(false)}
                  className="rounded-full px-4 py-2 text-xs font-medium text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  data-testid="career-goal-save"
                  className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
                >
                  Save goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectCourse={(course) => navigate(`/courses/${course.id}`)}
      />

      <ContactModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
      />

      {toastMsg && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/15 bg-[#141418] px-5 py-2.5 text-xs font-medium text-white shadow-2xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
