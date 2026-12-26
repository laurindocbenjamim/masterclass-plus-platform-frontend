import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Award,
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Globe,
  GraduationCap,
  HelpCircle,
  Home,
  Info,
  MessageSquareText,
  Play,
  Quote,
  Search,
  Sparkles,
  Star,
  TrendingUp,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useSiteContent } from '../context/SiteContentContext';
import type { DetailedCourseRecord } from '../types/course';
import { fetchCourseDetailById } from '../services/courseApi';
import { CourseAdvisorSidebar } from '../components/CourseAdvisorSidebar';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { AvatarPortrait } from '../components/AvatarPortrait';
import { ProfileMenu } from '../components/ProfileMenu';
import { sanitizeSearchQuery } from '../utils/security';
import { usePageSeo } from '../utils/seo';

type DetailTab = 'about' | 'outcomes' | 'courses' | 'testimonials' | 'reviews';

function PartnerLogo({
  name,
  style,
}: {
  name: string;
  style: DetailedCourseRecord['partnerStyle'];
}) {
  if (style === 'mono') {
    return (
      <div className="inline-flex items-center gap-2 font-mono text-lg font-medium tracking-[0.22em] text-zinc-200 sm:text-xl">
        <span>{name}</span>
        <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
      </div>
    );
  }
  if (style === 'serif') {
    return (
      <div className="font-display text-xl font-semibold tracking-[0.14em] text-zinc-200 sm:text-2xl">
        {name}
      </div>
    );
  }
  return (
    <div className="inline-flex items-center gap-2.5 font-display text-xl font-semibold tracking-tight text-zinc-200 sm:text-2xl">
      <span className="inline-block h-5 w-1.5 rounded-sm bg-amber-400" aria-hidden="true" />
      <span>{name}</span>
    </div>
  );
}

export function CourseDetailPage() {
  const { courseId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, enrolledCourseIds, enrollCourse } = useAuth();
  const { siteContent } = useSiteContent();
  const testimonials = siteContent.testimonials;
  const {
    t,
    locale,
    shortCode,
    translateCategory,
    translateLevel,
    translateBreadcrumb,
    openLanguageModal,
  } = useLanguage();

  const tabParam = searchParams.get('tab');
  const initialTab: DetailTab =
    tabParam === 'courses' ||
    tabParam === 'outcomes' ||
    tabParam === 'testimonials' ||
    tabParam === 'reviews'
      ? tabParam
      : 'about';

  const [record, setRecord] = useState<DetailedCourseRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [activeTab, setActiveTab] = useState<DetailTab>(initialTab);
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(null);
  const [showAllInstructors, setShowAllInstructors] = useState(false);
  const [featuredTestimonialIdx, setFeaturedTestimonialIdx] = useState(0);
  const [showPromoBanner, setShowPromoBanner] = useState(true);
  const [showAdvisor, setShowAdvisor] = useState(true);
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [showLanguages, setShowLanguages] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');
  const [showExploreMenu, setShowExploreMenu] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Fetch course record from the static database server
  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setNotFound(false);
      setActiveTab(initialTab);
      setShowAllSkills(false);
      setShowLanguages(false);
      setShowAllInstructors(false);

      const res = await fetchCourseDetailById(courseId ?? '');
      if (!active) return;

      if (res.ok && res.data) {
        setRecord(res.data);
        setExpandedTopicId(res.data.seriesCourses[0]?.id ?? null);
      } else {
        setRecord(null);
        setNotFound(true);
      }
      setLoading(false);
    };
    void load();
    return () => {
      active = false;
    };
  }, [courseId]);

  usePageSeo({
    title: record
      ? `${record.course.title} — ClassHarmony (CH+)`
      : 'Loading Course — ClassHarmony (CH+)',
    description: record
      ? record.heroSubtitle
      : 'Explore practitioner-led masterclasses on ClassHarmony (CH+).',
    path: courseId ? `/courses/${courseId}` : '/courses',
    type: 'article',
    jsonLd: record
      ? {
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: record.course.title,
          description: record.course.description,
          provider: {
            '@type': 'Organization',
            name: `${record.partnerName} · ClassHarmony (CH+)`,
          },
          offers: {
            '@type': 'Offer',
            price: String(record.course.price),
            priceCurrency: 'USD',
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: String(record.course.rating),
            reviewCount: String(record.reviewCount),
          },
        }
      : undefined,
  });

  const handleHeaderSearch = (event: FormEvent) => {
    event.preventDefault();
    const safe = sanitizeSearchQuery(headerSearch);
    if (!safe) {
      navigate('/courses');
      return;
    }
    navigate(`/courses?q=${encodeURIComponent(safe)}`);
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 2600);
  };

  const isEnrolled = record ? enrolledCourseIds.includes(record.id) : false;

  const startDateLabel = new Date().toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
  });

  const handleEnrollOrContinue = () => {
    if (!record) return;
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/courses/${record.id}`)}`);
      return;
    }
    void enrollCourse(record.id);
    navigate(`/dashboard/${record.id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090B] text-zinc-100">
        <header className="flex h-[68px] items-center justify-between border-b border-white/[0.08] bg-[#09090B] px-6">
          <Link to="/" className="inline-flex items-center font-display text-xl font-semibold tracking-tight text-white">
            <span>ClassHarmony</span>
            <span className="ml-1 text-amber-400">(CH+)</span>
          </Link>
          <div className="h-9 w-9 animate-pulse rounded-full bg-white/10" />
        </header>
        <div className="mx-auto max-w-5xl space-y-6 px-6 py-16">
          <div className="h-8 w-44 animate-pulse rounded-lg bg-white/[0.06]" />
          <div className="h-14 w-3/4 animate-pulse rounded-lg bg-white/[0.06]" />
          <div className="h-6 w-2/3 animate-pulse rounded-lg bg-white/[0.05]" />
          <div className="mt-10 h-28 w-full animate-pulse rounded-2xl bg-white/[0.04]" />
        </div>
      </div>
    );
  }

  if (notFound || !record) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-6 text-center text-zinc-100">
        <Link to="/" className="mb-8 inline-flex items-center font-display text-2xl font-semibold text-white">
          <span>ClassHarmony</span>
          <span className="ml-1 text-amber-400">(CH+)</span>
        </Link>
        <h1 className="font-display text-3xl font-semibold text-white">Course not found</h1>
        <p className="mt-2 max-w-md text-sm text-zinc-400">
          The requested record was not found in the static course database.
        </p>
        <Link
          to="/courses"
          className="mt-6 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-amber-400"
        >
          Browse Catalog
        </Link>
      </div>
    );
  }

  const visibleSkills = showAllSkills ? record.skills : record.skills.slice(0, 9);

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      {/* TOP NAVIGATION BAR adapted to ClassHarmony (CH+) obsidian aesthetic */}
      <header className="sticky top-0 z-40 flex h-[68px] items-center justify-between gap-4 border-b border-white/[0.08] bg-[#09090B]/92 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
        <div className="flex items-center gap-5 shrink-0">
          <Link
            to="/"
            className="inline-flex items-center whitespace-nowrap font-display text-xl font-semibold tracking-tight text-white transition-opacity hover:opacity-85"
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
                  className="absolute left-0 top-11 z-50 w-56 rounded-xl border border-white/12 bg-[#111114] p-2 shadow-2xl shadow-black/60"
                >
                  {['Data & AI', 'Business', 'Tech', 'Design', 'Leadership'].map((cat) => (
                    <Link
                      key={cat}
                      to={`/courses?category=${encodeURIComponent(cat)}`}
                      onClick={() => setShowExploreMenu(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-amber-400"
                    >
                      {translateCategory(cat)}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <Link
              to="/my-learning"
              className="whitespace-nowrap transition-colors hover:text-white"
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
          className="hidden max-w-[440px] flex-1 items-center rounded-full border border-white/12 bg-[#111114] py-1 pl-4 pr-1.5 transition-colors focus-within:border-amber-400/70 lg:flex"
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

        {/* Right Utility Icons + Profile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => triggerToast('Help guides are available inside your Dashboard.')}
            aria-label="Help"
            className="hidden h-9 w-9 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white sm:inline-flex"
          >
            <HelpCircle className="h-4.5 w-4.5" />
          </button>
          <button
            type="button"
            onClick={() => setShowAdvisor((prev) => !prev)}
            aria-label="Toggle Course Advisor"
            title="Toggle Course Advisor"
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
            title={t('changeLanguage')}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-[#111114] px-2.5 text-xs font-medium text-zinc-300 transition-colors hover:border-amber-400/50 hover:text-amber-400"
          >
            <Globe className="h-4 w-4" />
            <span className="font-mono">{shortCode}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              triggerToast(`Enrolled in ${enrolledCourseIds.length} active ClassHarmony (CH+) programs.`)
            }
            aria-label="Notifications"
            className="hidden h-9 w-9 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white sm:inline-flex"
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

      {/* Main Layout: Content Column + Right Sticky Advisor Sidebar */}
      <div className="mx-auto flex max-w-[1600px] flex-col lg:flex-row">
        {/* LEFT MAIN COLUMN */}
        <main className="min-w-0 flex-1 bg-[#09090B]">
          {/* Breadcrumbs */}
          <div className="flex flex-wrap items-center gap-1.5 px-5 py-3.5 text-[12.5px] text-zinc-400 sm:px-8 lg:px-12">
            <Link to="/" aria-label="Home" className="transition-colors hover:text-white">
              <Home className="h-3.5 w-3.5" />
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
            <Link to="/courses" className="transition-colors hover:text-white">
              {t('categories')}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
            <Link
              to={`/courses?category=${encodeURIComponent(record.course.category)}`}
              className="transition-colors hover:text-white"
            >
              {translateBreadcrumb(record.categoryBreadcrumb)}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
            <span className="font-medium text-zinc-200">
              {translateBreadcrumb(record.subcategoryBreadcrumb)}
            </span>
          </div>

          {/* Dismissible Amber-Obsidian Promo Strip */}
          {showPromoBanner && (
            <div className="relative flex items-center justify-center border-y border-amber-400/25 bg-amber-400/12 px-10 py-2.5 text-center text-[13px] text-amber-100">
              <p>
                {t('promoBannerStart')}{' '}
                <strong className="font-semibold text-white">{record.promoPriceYearly}</strong> (
                {record.promoPriceMonthly}).{' '}
                <button
                  type="button"
                  onClick={handleEnrollOrContinue}
                  className="font-semibold text-amber-400 underline underline-offset-2 transition-colors hover:text-amber-300"
                >
                  {t('promoBannerSave')}
                </button>
              </p>
              <button
                type="button"
                onClick={() => setShowPromoBanner(false)}
                aria-label="Dismiss promotion banner"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-amber-200/70 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* HERO SECTION adapted to dark obsidian + warm amber rim arc */}
          <section className="relative overflow-hidden border-b border-white/[0.06] bg-gradient-to-br from-[#0F0F13] via-[#0B0B0F] to-[#09090B] px-5 pb-16 pt-10 sm:px-8 lg:px-12 lg:pt-12">
            {/* Subtle ambient amber radial glow matching landing page */}
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full opacity-20 blur-3xl"
              style={{
                background: `radial-gradient(circle, ${record.course.accentHex} 0%, transparent 70%)`,
              }}
              aria-hidden="true"
            />

            {/* Subtle architectural arc decoration on right */}
            <svg
              viewBox="0 0 420 420"
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 right-[4%] hidden h-[390px] w-[390px] text-white/[0.045] md:block"
            >
              <path
                d="M210 30 A180 180 0 1 1 30 210"
                fill="none"
                stroke="currentColor"
                strokeWidth="72"
                strokeLinecap="butt"
              />
            </svg>

            <div className="relative z-10 max-w-2xl">
              <PartnerLogo name={record.partnerName} style={record.partnerStyle} />

              <h1 className="mt-5 font-display text-[clamp(2rem,3.6vw,2.95rem)] font-semibold leading-[1.1] tracking-tight text-white [text-wrap:balance]">
                {record.course.title}
              </h1>

              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-zinc-300">
                {record.heroSubtitle}
              </p>

              {/* Instructors Avatar Cluster + Trending indicator */}
              <div className="mt-6 flex flex-wrap items-center gap-3 text-[13px] text-zinc-300">
                <div className="flex -space-x-2">
                  {record.instructors.map((inst) =>
                    inst.photoUrl ? (
                      <img
                        key={inst.name}
                        src={inst.photoUrl}
                        alt={inst.name}
                        referrerPolicy="no-referrer"
                        className="h-7 w-7 rounded-full object-cover object-top ring-2 ring-[#0B0B0F]"
                      />
                    ) : (
                      <span
                        key={inst.name}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[10px] font-semibold text-white ring-2 ring-[#0B0B0F]"
                      >
                        {inst.initials}
                      </span>
                    )
                  )}
                </div>

                <span>
                  {t('instructorsLabel')}{' '}
                  <button
                    type="button"
                    onClick={() => setActiveTab('courses')}
                    className="font-medium text-white underline decoration-zinc-500 underline-offset-2 transition-colors hover:text-amber-400"
                  >
                    {record.course.instructor}
                  </button>{' '}
                  <strong className="font-medium text-zinc-400">
                    +{record.additionalInstructorsCount} {t('moreCount')}
                  </strong>
                </span>

                {record.trending && (
                  <span className="inline-flex items-center gap-1 text-[12px] font-medium text-amber-400">
                    <span aria-hidden="true" className="text-zinc-600">
                      ·
                    </span>
                    <TrendingUp className="h-3.5 w-3.5" />
                    {t('trendingNow')}
                  </span>
                )}
              </div>

              {/* Primary CTA + Trial Copy */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleEnrollOrContinue}
                  className="inline-flex min-w-[204px] flex-col items-center justify-center rounded-full bg-white px-7 py-3 text-[#09090B] shadow-lg shadow-black/40 transition-colors hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
                >
                  <span className="text-[14px] font-semibold">
                    {isEnrolled ? t('goToCoursePlayer') : t('enrollForFree')}
                  </span>
                  <span className="mt-0.5 text-[11px] font-medium text-zinc-600">
                    {isEnrolled ? t('continueLearning') : `${t('startsPrefix')} ${startDateLabel}`}
                  </span>
                </button>

                <div className="text-[13px] text-zinc-300">
                  <p className="font-medium text-white">{t('startTrial')}</p>
                  <p className="mt-0.5 font-mono text-xs text-zinc-400 tabular-nums">
                    {t('standaloneAccess')} ${record.course.price} USD
                  </p>
                </div>
              </div>

              {/* Enrolled count & Plus label */}
              <div className="mt-6 space-y-1.5 text-[13px] text-zinc-400">
                <p className="tabular-nums">
                  <strong className="font-semibold text-white">
                    {record.enrolledCount.toLocaleString(locale)}
                  </strong>{' '}
                  {t('alreadyEnrolled')}
                </p>
                <p className="flex flex-wrap items-center gap-1.5">
                  <span>{t('includedWith')}</span>
                  <span className="font-display text-[13px] font-semibold text-white">
                    ClassHarmony <span className="text-amber-400">(CH+)</span> Plus
                  </span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('outcomes')}
                    className="text-zinc-300 underline underline-offset-2 transition-colors hover:text-amber-400"
                  >
                    {t('learnMore')}
                  </button>
                </p>
              </div>
            </div>
          </section>

          {/* FLOATING 4-COLUMN SUMMARY STATS CARD in elevated charcoal */}
          <div className="relative z-20 -mt-9 px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 divide-y divide-white/[0.08] rounded-2xl border border-white/[0.12] bg-[#121216]/95 shadow-2xl shadow-black/50 backdrop-blur-xl sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
              <div className="p-6">
                <button
                  type="button"
                  onClick={() => setActiveTab('courses')}
                  className="text-left font-display text-[17px] font-semibold text-white underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-amber-400"
                >
                  {record.seriesCount} {t('courseSeriesSuffix')}
                </button>
                <p className="mt-2 text-[12.5px] leading-snug text-zinc-400">
                  {t('earnCredentialDesc')}
                </p>
              </div>

              <div className="p-6">
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className="inline-flex items-center gap-1.5 font-mono text-[17px] font-medium text-white underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-amber-400 tabular-nums"
                >
                  <span>{record.course.rating.toFixed(1)}</span>
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                </button>
                <p className="mt-2 text-[12.5px] leading-snug text-zinc-400 tabular-nums">
                  {t('fromReviewsPrefix')} {record.reviewCount.toLocaleString(locale)}{' '}
                  {t('reviewsOfProgram')}
                </p>
              </div>

              <div className="p-6">
                <p className="font-display text-[17px] font-semibold text-white">
                  {translateLevel(record.course.level)} · {t('levelSuffix')}
                </p>
                <p className="mt-2 inline-flex items-center gap-1 text-[12.5px] text-zinc-400">
                  <span>{t('recommendedExp')}</span>
                  <Info className="h-3.5 w-3.5 text-zinc-500" />
                </p>
              </div>

              <div className="p-6">
                <p className="font-display text-[17px] font-semibold text-white">
                  {t('flexibleSchedule')}
                </p>
                <p className="mt-2 text-[12.5px] leading-snug text-zinc-400">
                  {record.scheduleLabel}
                  <br />
                  {t('paceOwn')}
                </p>
              </div>
            </div>
          </div>

          {/* SECTION TABS BAR adapted to dark hairline & amber indicator */}
          <div className="mt-9 border-b border-white/[0.08] px-5 sm:px-8 lg:px-12">
            <div
              role="tablist"
              aria-label="Course sections"
              className="no-scrollbar flex items-center gap-2 overflow-x-auto sm:gap-6"
            >
              {(
                [
                  { id: 'about', label: t('tabAbout') },
                  { id: 'outcomes', label: t('tabOutcomes') },
                  { id: 'courses', label: t('tabCourses') },
                  { id: 'testimonials', label: t('tabTestimonials') },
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

          {/* TAB CONTENT AREA */}
          <div className="px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
            {/* ABOUT TAB */}
            {activeTab === 'about' && (
              <div className="max-w-4xl space-y-11">
                {/* What you'll learn */}
                <section>
                  <h2 className="font-display text-[22px] font-semibold tracking-tight text-white">
                    {t('whatYouWillLearn')}
                  </h2>
                  <ul className="mt-5 grid grid-cols-1 gap-x-10 gap-y-4 md:grid-cols-2">
                    {record.whatYouWillLearn.map((item) => (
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

                {/* Skills you'll gain */}
                <section>
                  <h2 className="font-display text-[22px] font-semibold tracking-tight text-white">
                    {t('skillsYouWillGain')}
                  </h2>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {visibleSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-white/[0.08] bg-[#131318] px-3 py-1.5 text-[12.5px] font-medium text-zinc-200"
                      >
                        {skill}
                      </span>
                    ))}
                    {record.skills.length > 9 && (
                      <button
                        type="button"
                        onClick={() => setShowAllSkills((prev) => !prev)}
                        className="px-2 py-1 text-[12.5px] font-medium text-amber-400 underline underline-offset-2 transition-colors hover:text-amber-300"
                      >
                        {showAllSkills ? t('showLess') : t('showAll')}
                      </button>
                    )}
                  </div>
                </section>

                {/* Tools you'll learn */}
                <section>
                  <h2 className="font-display text-[22px] font-semibold tracking-tight text-white">
                    {t('toolsYouWillLearn')}
                  </h2>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {record.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-md border border-white/[0.08] bg-[#111114] px-3 py-1.5 text-[12.5px] font-medium text-zinc-300"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </section>

                {/* Details to know */}
                <section className="border-t border-white/[0.08] pt-8">
                  <h2 className="font-display text-[22px] font-semibold tracking-tight text-white">
                    {t('detailsToKnow')}
                  </h2>
                  <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#141418] text-amber-400">
                        <Award className="h-4.5 w-4.5" />
                      </span>
                      <div>
                        <p className="text-[14px] font-semibold text-white">
                          {t('shareableCert')}
                        </p>
                        <p className="mt-0.5 text-[13px] text-zinc-400">
                          {t('addToLinkedIn')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#141418] text-zinc-200">
                        <MessageSquareText className="h-4.5 w-4.5" />
                      </span>
                      <div>
                        <p className="text-[14px] font-semibold text-white">
                          {t('taughtInEnglish')}
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowLanguages((prev) => !prev)}
                          className="mt-0.5 text-[13px] font-medium text-amber-400 transition-colors hover:text-amber-300 hover:underline"
                        >
                          {record.languagesCount} {t('languagesAvailableSuffix')}
                        </button>
                        {showLanguages && (
                          <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                            {t('subtitlesAvailableIn')} {record.languages.join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* OUTCOMES TAB */}
            {activeTab === 'outcomes' && (
              <div className="max-w-4xl space-y-8">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-white">
                    {t('outcomesHeading')}
                  </h2>
                  <p className="mt-2 text-sm text-zinc-400">
                    {t('outcomesSubtextPrefix')} {record.course.title}.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  {record.outcomeMetrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-xl border border-white/[0.08] bg-[#111114] p-6"
                    >
                      <p className="font-mono text-3xl font-medium text-amber-400 tabular-nums">
                        {metric.value}
                      </p>
                      <p className="mt-1.5 text-sm font-semibold text-white">
                        {metric.label}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                        {metric.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#111114] p-6">
                  <h3 className="font-display text-lg font-semibold text-white">
                    {t('targetCareerPaths')}
                  </h3>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {record.targetRoles.map((role) => (
                      <span
                        key={role}
                        className="rounded-md border border-amber-400/25 bg-amber-400/10 px-4 py-2 text-sm font-medium text-amber-300"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* COURSES TAB — 2-column accordion layout matching reference screenshots in dark obsidian/amber theme */}
            {activeTab === 'courses' && (
              <div className="space-y-12">
                <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_320px]">
                  {/* LEFT: Topic Accordion Card + Certificate & Degree Footer */}
                  <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111114]">
                    <div className="divide-y divide-white/[0.08]">
                      {record.seriesCourses.map((topic) => {
                        const isExpanded = expandedTopicId === topic.id;
                        return (
                          <div key={topic.id} className="px-5 py-5 sm:px-7">
                            {/* Accordion Header Row */}
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedTopicId((prev) =>
                                  prev === topic.id ? null : topic.id
                                )
                              }
                              aria-expanded={isExpanded}
                              className="group flex w-full items-center justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg"
                            >
                              <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                                {/* Compact Rounded Topic Artwork */}
                                <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-white/[0.1] bg-[#0B0B0F] sm:h-[60px] sm:w-[92px]">
                                  <EditorialArtwork
                                    motif={topic.motif}
                                    accentHex={topic.accentHex}
                                    className="h-full w-full"
                                  />
                                  <span
                                    className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#09090B]/55 via-transparent to-transparent"
                                    aria-hidden="true"
                                  />
                                </div>

                                <div className="min-w-0">
                                  <h3 className="truncate font-display text-[16px] font-semibold text-white sm:text-[17px]">
                                    <Link
                                      to={`/courses/${record.id}/module/${topic.id}`}
                                      onClick={(e) => e.stopPropagation()}
                                      className="underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-amber-300 hover:decoration-amber-400/70"
                                    >
                                      {topic.title}
                                    </Link>
                                  </h3>
                                  <p className="mt-1.5 text-[12.5px] text-zinc-400 tabular-nums">
                                    {t('courseWord')} {topic.order} · {topic.hours} {t('hoursWord')}
                                  </p>
                                </div>
                              </div>

                              <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-amber-400">
                                {isExpanded && (
                                  <span className="hidden sm:inline">{t('courseDetails')}</span>
                                )}
                                {isExpanded ? (
                                  <ChevronUp className="h-4.5 w-4.5" />
                                ) : (
                                  <ChevronDown className="h-4.5 w-4.5 text-zinc-400 transition-colors group-hover:text-amber-400" />
                                )}
                              </span>
                            </button>

                            {/* Expanded Course Details */}
                            {isExpanded && (
                              <div className="mt-6 space-y-6 border-t border-white/[0.06] pt-5 sm:pl-[112px]">
                                <div>
                                  <h4 className="text-[13.5px] font-semibold text-white">
                                    {t('whatYouWillLearn')}
                                  </h4>
                                  <ul className="mt-3 space-y-2.5">
                                    {topic.whatYouWillLearn.map((point) => (
                                      <li
                                        key={point}
                                        className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-zinc-300"
                                      >
                                        <Check className="mt-1 h-4 w-4 shrink-0 text-amber-400" />
                                        <span>{point}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                <div>
                                  <h4 className="text-[13.5px] font-semibold text-white">
                                    {t('skillsYouWillGain')}
                                  </h4>
                                  <div className="mt-3 flex flex-wrap gap-2">
                                    {topic.skills.map((skill) => (
                                      <span
                                        key={skill}
                                        className="rounded-md border border-white/[0.08] bg-[#16161C] px-2.5 py-1 text-[12px] font-medium text-zinc-200"
                                      >
                                        {skill}
                                      </span>
                                    ))}
                                  </div>
                                </div>

                                <div className="pt-1">
                                  <Link
                                    to={`/courses/${record.id}/module/${topic.id}`}
                                    className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#09090B] transition-colors hover:bg-amber-400"
                                  >
                                    <Play className="h-3.5 w-3.5 fill-current" />
                                    <span>{t('openInPlayer')}</span>
                                  </Link>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Certificate & Degree Pathway Section matching screenshot 2 */}
                    <div className="space-y-6 border-t border-white/[0.08] bg-[#0F0F13] px-5 py-7 sm:px-7">
                      <div className="flex items-start gap-4">
                        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-400/12 text-amber-400">
                          <Award className="h-6 w-6" />
                        </span>
                        <div>
                          <h3 className="font-display text-[17px] font-semibold text-white">
                            {t('earnCareerCertTitle')}
                          </h3>
                          <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-zinc-400">
                            {t('earnCareerCertDesc')}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4 border-t border-white/[0.06] pt-6">
                        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-[#16161C] text-zinc-200">
                          <GraduationCap className="h-6 w-6" />
                        </span>
                        <div className="space-y-3">
                          <div>
                            <h3 className="font-display text-[17px] font-semibold text-white">
                              {t('buildTowardDegreeTitle')}
                            </h3>
                            <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-zinc-400">
                              {t('buildTowardDegreeDesc')}
                            </p>
                            <button
                              type="button"
                              onClick={() => setActiveTab('outcomes')}
                              className="mt-2 text-[13px] font-semibold text-amber-400 underline underline-offset-2 transition-colors hover:text-amber-300"
                            >
                              {t('viewEligibleDegrees')}
                            </button>
                          </div>

                          <div className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-[#131318] p-3.5 text-[12px] leading-relaxed text-zinc-400">
                            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/10 bg-[#0B0B0F] font-mono text-[10px] font-bold text-amber-400">
                              +M
                            </span>
                            <p>{t('creditNote')}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT: Instructors & Offered By Card matching screenshot 1 */}
                  <aside className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 xl:sticky xl:top-[88px]">
                    <h3 className="font-display text-[17px] font-semibold text-white">
                      {t('instructorsCardTitle')}
                    </h3>

                    <div className="mt-5 space-y-5">
                      {(showAllInstructors
                        ? record.instructors
                        : record.instructors.slice(0, 3)
                      ).map((inst) => (
                        <div key={inst.name} className="flex items-start gap-3.5">
                          {inst.photoUrl ? (
                            <img
                              src={inst.photoUrl}
                              alt={inst.name}
                              referrerPolicy="no-referrer"
                              className="h-11 w-11 shrink-0 rounded-full object-cover object-top ring-1 ring-white/15"
                            />
                          ) : (
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-xs font-semibold text-amber-300">
                              {inst.initials}
                            </div>
                          )}
                          <div className="min-w-0 text-[12.5px] leading-snug">
                            <p className="truncate font-semibold text-white underline decoration-zinc-600 underline-offset-2">
                              {inst.name}
                            </p>
                            <p className="mt-0.5 text-zinc-400">{inst.organization}</p>
                            <p className="mt-1 font-mono text-[11.5px] text-zinc-500 tabular-nums">
                              {inst.coursesCount} {t('coursesCountWord')} · {inst.learnersLabel}{' '}
                              {t('learnersWord')}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {record.instructors.length > 3 && (
                      <button
                        type="button"
                        onClick={() => setShowAllInstructors((prev) => !prev)}
                        className="mt-5 text-[12.5px] font-semibold text-amber-400 transition-colors hover:text-amber-300 hover:underline"
                      >
                        {showAllInstructors
                          ? t('showFewerInstructors')
                          : `${t('viewAllInstructorsPrefix')} ${record.instructors.length + record.additionalInstructorsCount} ${t('instructorsCardTitle').toLowerCase()}`}
                      </button>
                    )}

                    <div className="mt-6 border-t border-white/[0.08] pt-6">
                      <h4 className="font-display text-[16px] font-semibold text-white">
                        {t('offeredBy')}
                      </h4>
                      <div className="mt-4 flex items-center gap-3.5">
                        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-[#0B0B0F] font-display text-sm font-bold text-white">
                          <span className="text-amber-400">+</span>m
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white underline decoration-zinc-600 underline-offset-2">
                            {record.partnerName}
                          </p>
                          <button
                            type="button"
                            onClick={() => setActiveTab('about')}
                            className="mt-0.5 text-[12.5px] font-medium text-amber-400 transition-colors hover:text-amber-300 hover:underline"
                          >
                            {t('learnMore')}
                          </button>
                        </div>
                      </div>
                    </div>
                  </aside>
                </div>

                {/* Featured Career Testimonial Carousel matching screenshot 2 bottom */}
                <section className="space-y-6 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-[28px]">
                      {t('whyChooseHeading')}
                    </h2>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={testimonials.length === 0}
                        onClick={() =>
                          setFeaturedTestimonialIdx(
                            (prev) =>
                              (prev - 1 + Math.max(1, testimonials.length)) %
                              Math.max(1, testimonials.length)
                          )
                        }
                        aria-label="Previous story"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#121216] text-zinc-300 transition-colors hover:border-amber-400/60 hover:text-white"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={testimonials.length === 0}
                        onClick={() =>
                          setFeaturedTestimonialIdx(
                            (prev) => (prev + 1) % Math.max(1, testimonials.length)
                          )
                        }
                        aria-label="Next story"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#121216] text-zinc-300 transition-colors hover:border-amber-400/60 hover:text-white"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const featured = testimonials[featuredTestimonialIdx];
                    if (!featured) {
                      return (
                        <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-8 text-sm text-zinc-400">
                          Loading learner stories…
                        </div>
                      );
                    }
                    return (
                      <div className="grid grid-cols-1 items-center gap-8 rounded-2xl border border-white/[0.08] bg-[#111114] p-6 sm:p-8 md:grid-cols-[240px_1fr]">
                        <div className="flex flex-col items-center md:items-start">
                          <div className="flex h-44 w-44 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B0F]">
                            <AvatarPortrait
                              variant={featured.avatarVariant}
                              name={featured.name}
                              className="h-32 w-32"
                            />
                          </div>
                        </div>

                        <div className="space-y-4">
                          <Quote className="h-7 w-7 text-amber-400/80" />
                          <blockquote className="font-display text-xl font-medium leading-snug text-white sm:text-2xl">
                            {featured.quote}
                          </blockquote>
                          <div className="border-t border-white/[0.08] pt-4">
                            <p className="text-sm font-semibold text-white">
                              {featured.name}
                            </p>
                            <p className="text-xs text-zinc-400">
                              {featured.role}, {featured.company} ·{' '}
                              <span className="text-amber-400">{featured.outcome}</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </section>
              </div>
            )}

            {/* TESTIMONIALS TAB */}
            {activeTab === 'testimonials' && (
              <div className="max-w-4xl">
                <h2 className="font-display text-2xl font-semibold text-white">
                  {t('testimonialsTabHeading')}
                </h2>
                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                  {record.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-white/[0.08] bg-[#111114] p-6"
                    >
                      <div className="flex items-center gap-1 text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-zinc-200">
                        “{rev.comment}”
                      </p>
                      <div className="mt-4 border-t border-white/[0.08] pt-3">
                        <p className="text-sm font-semibold text-white">{rev.author}</p>
                        <p className="text-xs text-zinc-400">{rev.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* REVIEWS TAB */}
            {activeTab === 'reviews' && (
              <div className="max-w-4xl space-y-8">
                <div className="grid grid-cols-1 gap-8 rounded-xl border border-white/[0.08] bg-[#111114] p-6 md:grid-cols-[200px_1fr]">
                  <div className="flex flex-col items-start justify-center">
                    <p className="font-mono text-5xl font-medium text-white tabular-nums">
                      {record.course.rating.toFixed(1)}
                    </p>
                    <div className="mt-2 flex items-center gap-1 text-amber-400">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-zinc-400 tabular-nums">
                      {record.reviewCount.toLocaleString(locale)} {t('reviewsWord')}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {[5, 4, 3, 2, 1].map((stars, idx) => (
                      <div key={stars} className="flex items-center gap-3 text-xs">
                        <span className="w-16 font-medium text-zinc-300 tabular-nums">
                          {stars} {t('starsWord')}
                        </span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
                          <div
                            className="h-full rounded-full bg-amber-400"
                            style={{ width: `${record.ratingBreakdown[idx]}%` }}
                          />
                        </div>
                        <span className="w-9 text-right font-mono text-zinc-400 tabular-nums">
                          {record.ratingBreakdown[idx]}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="divide-y divide-white/[0.08]">
                  {record.reviews.map((rev) => (
                    <article key={rev.id} className="py-5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white">{rev.author}</span>
                          <span className="text-xs text-zinc-500">· {rev.date}</span>
                        </div>
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-white tabular-nums">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {rev.rating}.0
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-medium text-zinc-200">{rev.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-zinc-400">{rev.comment}</p>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>

        {/* RIGHT-HAND STICKY ADVISOR PANEL adapted to dark obsidian */}
        <CourseAdvisorSidebar
          record={record}
          isOpen={showAdvisor}
          onClose={() => setShowAdvisor(false)}
        />
      </div>

      {/* Subtle Toast feedback */}
      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/15 bg-[#141418] px-5 py-2.5 text-xs font-medium text-white shadow-2xl">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
