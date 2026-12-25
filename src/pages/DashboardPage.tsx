import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ClipboardCheck,
  FileText,
  FlaskConical,
  Globe,
  HelpCircle,
  ListChecks,
  Lock,
  MessageSquare,
  Play,
  PlayCircle,
  Search,
  Star,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useCourseCatalog } from '../context/CourseCatalogContext';
import type { DetailedCourseRecord } from '../types/course';
import {
  checkLessonAccess,
  checkModuleAccess,
  resolveCourseRules,
} from '../config/courseAccessRules';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { ProfileMenu } from '../components/ProfileMenu';
import { detectInjectionAttempt, sanitizeSearchQuery } from '../utils/security';
import { usePageSeo } from '../utils/seo';
import {
  formatTimeSec,
  LessonItemKind,
  ModuleLessonItem,
} from '../utils/lessonData';

type SidebarSection =
  | 'material'
  | 'grades'
  | 'notes'
  | 'discussions'
  | 'messages'
  | 'info';

interface SavedNote {
  id: string;
  moduleIdx: number;
  text: string;
  timestamp: string;
}

interface DiscussionPost {
  id: string;
  author: string;
  role: string;
  message: string;
  timeAgo: string;
}

export function DashboardPage() {
  const { courseId } = useParams();
  const { records, loading, error, reload } = useCourseCatalog();
  const { enrolledCourseIds } = useAuth();
  const record =
    (courseId ? records.find((item) => item.id === courseId) : undefined) ??
    records.find((item) => item.id === enrolledCourseIds[0]) ??
    records[0];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B] text-sm text-zinc-400">
        Loading course workspace from the backend…
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#09090B] px-6 text-center text-sm text-rose-300">
        <p>{error ?? 'The requested course could not be found.'}</p>
        <button
          type="button"
          onClick={() => void reload()}
          className="rounded-full border border-white/15 px-4 py-1.5 text-xs text-zinc-200 hover:border-amber-400/50 hover:text-amber-300"
        >
          Retry
        </button>
      </div>
    );
  }

  return <DashboardPageContent courseId={courseId} record={record} allRecords={records} />;
}

function DashboardPageContent({
  courseId,
  record,
  allRecords,
}: {
  courseId: string | undefined;
  record: DetailedCourseRecord;
  allRecords: DetailedCourseRecord[];
}) {
  const navigate = useNavigate();
  const {
    user,
    enrolledCourseIds,
    enrollCourse,
    hasPaidCourse,
    purchaseCourse,
    loginDemoUser,
    authReady,
  } = useAuth();
  const {
    t,
    locale,
    shortCode,
    translateCategory,
    translateLevel,
    openLanguageModal,
  } = useLanguage();

  const [isLoading, setIsLoading] = useState(true);
  const [sidebarSection, setSidebarSection] = useState<SidebarSection>('material');
  const [materialOpen, setMaterialOpen] = useState(true);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [activeModuleIdx, setActiveModuleIdx] = useState(0);
  const [showObjectives, setShowObjectives] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [completedItemIds, setCompletedItemIds] = useState<Record<string, boolean>>({});
  const [showCertModal, setShowCertModal] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Notes & Discussion state (in React memory only)
  const [noteInput, setNoteInput] = useState('');
  const [noteWarning, setNoteWarning] = useState('');
  const [notes, setNotes] = useState<SavedNote[]>([]);
  const [replyInput, setReplyInput] = useState('');
  const [replyWarning, setReplyWarning] = useState('');
  const [discussions, setDiscussions] = useState<DiscussionPost[]>([
    {
      id: 'd1',
      author: 'Maya Lin',
      role: 'Staff Engineer',
      message:
        'The checklist in Module 1 helped our platform team cut onboarding friction during our quarterly architecture review.',
      timeAgo: '2d ago',
    },
    {
      id: 'd2',
      author: 'Daniel Costa',
      role: 'Data Architect',
      message:
        'Curious how others balance batch latency vs. streaming complexity in the applied practice exercise.',
      timeAgo: '5d ago',
    },
  ]);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      loginDemoUser(record.id);
    } else if (!enrolledCourseIds.includes(record.id)) {
      enrollCourse(record.id);
    }
  }, [authReady, user, record.id, enrolledCourseIds, loginDemoUser, enrollCourse]);

  // Brief clean loading transition mirroring reference screenshot 1
  useEffect(() => {
    setIsLoading(true);
    setActiveModuleIdx(0);
    setSidebarSection('material');
    setShowObjectives(false);
    setActiveSearch('');
    setSearchQuery('');
    const timer = window.setTimeout(() => setIsLoading(false), 260);
    return () => window.clearTimeout(timer);
  }, [record.id]);

  // Load ALL modules/courses from the static database (e.g., all 16 courses of the Data Engineering certificate)
  const moduleList = useMemo(() => record.seriesCourses, [record.seriesCourses]);
  const activeModule = moduleList[activeModuleIdx] ?? moduleList[0];

  const allModuleGroups = useMemo(
    () => moduleList.map((mod) => mod.customGroups ?? []),
    [moduleList]
  );

  const moduleGroups = allModuleGroups[activeModuleIdx] ?? [];

  const courseRules = useMemo(() => resolveCourseRules(record), [record]);
  const hasPaid = hasPaidCourse(record.id);
  const strictVideoLock = courseRules.enforceFullVideoWatch;

  const isModuleCompleted = (idx: number) => {
    const items = (allModuleGroups[idx] ?? []).flatMap((g) => g.items);
    return items.length > 0 && items.every((i) => Boolean(completedItemIds[i.id]));
  };

  const getModuleAccess = (idx: number) =>
    checkModuleAccess({
      record,
      moduleIdx: idx,
      hasPaid,
      isPrevModuleCompleted: idx <= 0 ? true : isModuleCompleted(idx - 1),
    });

  const isModuleLocked = (idx: number) => !getModuleAccess(idx).allowed;

  const flatCourseLessons = useMemo(
    () =>
      allModuleGroups.flatMap((groups, modIdx) =>
        groups.flatMap((g) => g.items.map((item) => ({ modIdx, item })))
      ),
    [allModuleGroups]
  );

  const getLessonAccess = (itemId: string) => {
    const pos = flatCourseLessons.findIndex((e) => e.item.id === itemId);
    const entry = pos >= 0 ? flatCourseLessons[pos] : null;
    if (!entry) return { allowed: true, reason: 'ok' as const };
    return checkLessonAccess({
      record,
      moduleIdx: entry.modIdx,
      lessonPosition: pos,
      hasPaid,
      isPrevLessonCompleted:
        pos <= 0 ? true : Boolean(completedItemIds[flatCourseLessons[pos - 1].item.id]),
      isPrevModuleCompleted:
        entry.modIdx <= 0 ? true : isModuleCompleted(entry.modIdx - 1),
    });
  };

  const isLessonLocked = (itemId: string) => !getLessonAccess(itemId).allowed;

  // Initialize first few items as completed for existing pre-seeded courses, keeping fresh/strict courses unlocked at Lesson 1 only
  useEffect(() => {
    if (
      record.id !== 'masterclass-data-engineering' &&
      record.id !== 'business-plan-development-v1' &&
      !strictVideoLock
    ) {
      setCompletedItemIds((prev) => {
        const next = { ...prev };
        const firstGroups = allModuleGroups[0] ?? [];
        firstGroups.forEach((group, gIdx) => {
          group.items.forEach((item, iIdx) => {
            if (next[item.id] === undefined) {
              if (gIdx === 0 && iIdx !== 3) next[item.id] = true;
              else if (gIdx === 1) next[item.id] = true;
            }
          });
        });
        return next;
      });
    }

    setExpandedGroups((prev) => {
      const next = { ...prev };
      moduleGroups.forEach((g) => {
        if (next[g.id] === undefined) next[g.id] = true;
      });
      return next;
    });
  }, [record.id, allModuleGroups, moduleGroups]);

  const helpfulCourses = useMemo(
    () => allRecords.filter((rec) => rec.id !== record.id).slice(0, 2),
    [allRecords, record.id]
  );

  const activeUser = user ?? {
    name: 'Alex Morgan',
    email: 'alex.morgan@classharmony-demo.com',
    initials: 'AM',
    role: 'Engineering Manager',
  };

  usePageSeo({
    title: `${record.course.title} — ClassHarmony (CH+)`,
    description: `Active e-learning workspace for ${record.course.title} on ClassHarmony (CH+).`,
    path: courseId ? `/dashboard/${courseId}` : '/dashboard',
    noIndex: true,
  });

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  };

  const toggleItemComplete = (itemId: string) => {
    setCompletedItemIds((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  const handleCourseSearch = (event: FormEvent) => {
    event.preventDefault();
    if (detectInjectionAttempt(searchQuery)) {
      triggerToast('Unsafe characters removed from search.');
      return;
    }
    const clean = sanitizeSearchQuery(searchQuery);
    setActiveSearch(clean);
    setSidebarSection('material');
  };

  const handleSaveNote = (event: FormEvent) => {
    event.preventDefault();
    if (detectInjectionAttempt(noteInput)) {
      setNoteWarning(t('advisorBlockedWarning'));
      return;
    }
    const clean = sanitizeSearchQuery(noteInput);
    if (!clean) return;
    setNoteWarning('');
    setNotes((prev) => [
      {
        id: `note-${Date.now()}`,
        moduleIdx: activeModuleIdx,
        text: clean,
        timestamp: new Date().toLocaleTimeString(locale, {
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
      ...prev,
    ]);
    setNoteInput('');
  };

  const handlePostReply = (event: FormEvent) => {
    event.preventDefault();
    if (detectInjectionAttempt(replyInput)) {
      setReplyWarning(t('advisorBlockedWarning'));
      return;
    }
    const clean = sanitizeSearchQuery(replyInput);
    if (!clean) return;
    setReplyWarning('');
    setDiscussions((prev) => [
      {
        id: `post-${Date.now()}`,
        author: activeUser.name,
        role: 'Learner',
        message: clean,
        timeAgo: 'Just now',
      },
      ...prev,
    ]);
    setReplyInput('');
  };

  const allCurrentItems = useMemo(
    () => moduleGroups.flatMap((g) => g.items),
    [moduleGroups]
  );

  const remainingVideoMinutes = allCurrentItems
    .filter((item) => item.kind === 'video' && !completedItemIds[item.id])
    .reduce((sum, item) => sum + item.durationMin, 0);

  const isTopicFinished =
    allCurrentItems.length > 0 &&
    allCurrentItems.every((item) => Boolean(completedItemIds[item.id]));

  const nextResumeItem =
    allCurrentItems.find((item) => !completedItemIds[item.id]) ?? allCurrentItems[0];

  const todayFormatted = new Date().toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const filteredGroups = useMemo(() => {
    if (!activeSearch) return moduleGroups;
    const q = activeSearch.toLowerCase();
    return moduleGroups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (i) =>
            i.title.toLowerCase().includes(q) ||
            i.kind.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [moduleGroups, activeSearch]);

  const moduleNotes = notes.filter((n) => n.moduleIdx === activeModuleIdx);

  const renderLessonIcon = (item: ModuleLessonItem, done: boolean) => {
    if (done) {
      return <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-400" />;
    }
    if (item.kind === 'video') {
      return <PlayCircle className="h-4.5 w-4.5 shrink-0 text-amber-400" />;
    }
    if (item.kind === 'reading') {
      return <BookOpen className="h-4.5 w-4.5 shrink-0 text-sky-400" />;
    }
    if (item.kind === 'text') {
      return <ListChecks className="h-4.5 w-4.5 shrink-0 text-amber-300" />;
    }
    if (item.kind === 'lab') {
      return <FlaskConical className="h-4.5 w-4.5 shrink-0 text-cyan-400" />;
    }
    if (item.kind === 'peer') {
      return <Users className="h-4.5 w-4.5 shrink-0 text-amber-300" />;
    }
    return <ClipboardCheck className="h-4.5 w-4.5 shrink-0 text-zinc-400" />;
  };

  const getKindLabel = (kind: LessonItemKind) => {
    if (kind === 'video') return t('videoType');
    if (kind === 'reading') return t('readingType');
    if (kind === 'text') return t('textLessonType');
    if (kind === 'practice') return t('practiceQuizType');
    if (kind === 'lab') return t('labAppType');
    if (kind === 'peer') return t('peerGradedAssignment');
    return t('gradedQuizType');
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      {/* TOP BAR matching reference screenshots in dark obsidian/amber theme */}
      <header className="sticky top-0 z-40 flex h-[68px] items-center justify-between gap-4 border-b border-white/[0.08] bg-[#09090B]/95 px-4 backdrop-blur-xl sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-6">
          <Link
            to="/"
            className="inline-flex shrink-0 items-center font-display text-xl font-semibold tracking-tight text-white"
          >
            <span>ClassHarmony</span>
            <span className="ml-1 text-amber-400">(CH+)</span>
          </Link>

          <Link
            to={`/courses/${record.id}?tab=courses`}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/12 bg-[#111114] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-amber-400/50 hover:text-amber-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t('backToSyllabus')}</span>
          </Link>

          <form
            onSubmit={handleCourseSearch}
            className="hidden max-w-[440px] flex-1 overflow-hidden rounded-lg border border-white/15 bg-[#111114] focus-within:border-amber-400/70 md:flex"
          >
            <input
              type="text"
              maxLength={80}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (!e.target.value) setActiveSearch('');
              }}
              placeholder={t('searchInCourse')}
              className="w-full min-w-0 bg-transparent px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 bg-white px-4 py-2 text-xs font-semibold text-[#09090B] transition-colors hover:bg-amber-400"
            >
              <Search className="h-3.5 w-3.5" />
              <span>{t('searchBtn')}</span>
            </button>
          </form>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => triggerToast(`${t('helpCenter')}: Use Course Info or Discussion Forums.`)}
            aria-label={t('helpCenter')}
            className="hidden h-9 w-9 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white sm:inline-flex"
          >
            <HelpCircle className="h-4.5 w-4.5" />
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
            onClick={() => triggerToast(`All ${moduleList.length} modules synced.`)}
            aria-label="Notifications"
            className="hidden h-9 w-9 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white sm:inline-flex"
          >
            <Bell className="h-4.5 w-4.5" />
          </button>
          <ProfileMenu
            initials={activeUser.initials}
            userName={activeUser.name}
            onNotify={triggerToast}
          />
        </div>
      </header>

      {/* MAIN 3-COLUMN WORKSPACE */}
      <div className="mx-auto grid max-w-[1520px] grid-cols-1 gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_290px]">
        {/* LEFT NAVIGATION SIDEBAR */}
        <aside className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#111114] p-4 lg:sticky lg:top-[88px] lg:row-span-2 lg:max-h-[calc(100vh-108px)] lg:self-start lg:overflow-y-auto xl:row-span-1">
          {/* Partner Emblem + Course Title */}
          <div className="flex items-center gap-2.5 px-2">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/12 bg-[#0B0B0F] font-display text-xs font-bold text-white">
              <span className="text-amber-400">+</span>m
            </span>
            <span className="truncate font-mono text-[11px] font-medium tracking-wider text-zinc-400">
              {record.partnerName}
            </span>
          </div>

          <h2 className="mt-3.5 px-2 font-display text-[17px] font-semibold leading-snug text-white">
            <Link
              to={`/courses/${record.id}`}
              className="transition-colors hover:text-amber-400"
            >
              {record.course.title}
            </Link>
          </h2>

          {/* Course Material Accordion */}
          <div className="mt-6 border-t border-white/[0.07] pt-4">
            <button
              type="button"
              onClick={() => setMaterialOpen((prev) => !prev)}
              className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm font-semibold text-white hover:bg-white/[0.04]"
            >
              <span>{t('courseMaterial')}</span>
              {materialOpen ? (
                <ChevronUp className="h-4 w-4 text-zinc-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-zinc-400" />
              )}
            </button>

            {materialOpen && (
              <>
                {courseRules.requiresPaymentAfterTrial && !hasPaid && (
                  <div className="mt-2 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      <span>{t('trialModeBadge')}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        purchaseCourse(record.id);
                        triggerToast(t('courseUnlockedToast'));
                      }}
                      className="mt-2 w-full rounded-lg bg-amber-400 px-3 py-1.5 text-[11.5px] font-semibold text-[#09090B] transition-colors hover:bg-amber-300"
                    >
                      {t('upgradeToUnlockBtn')} · €{record.course.price}
                    </button>
                  </div>
                )}
                <ul className="mt-1.5 max-h-[420px] space-y-1 overflow-y-auto pr-1">
                  {moduleList.map((mod, idx) => {
                    const isActive =
                      sidebarSection === 'material' && activeModuleIdx === idx;
                    const modDone = isModuleCompleted(idx);
                    const modAccess = getModuleAccess(idx);
                    const modLocked = !modAccess.allowed;
                    const needsPayment = modAccess.reason === 'payment_required';
                    return (
                      <li key={mod.id}>
                        <button
                          type="button"
                          onClick={() => {
                            if (modLocked) {
                              triggerToast(
                                needsPayment
                                  ? t('paymentRequiredToast')
                                  : t('lockedModuleToast')
                              );
                              return;
                            }
                            setSidebarSection('material');
                            setActiveModuleIdx(idx);
                            setShowObjectives(false);
                          }}
                          title={
                            needsPayment
                              ? t('paymentRequiredToast')
                              : modLocked
                                ? t('completePreviousHint')
                                : mod.title
                          }
                          className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13.5px] transition-colors ${
                            isActive
                              ? 'border border-amber-400/40 bg-amber-400/12 font-semibold text-white'
                              : modLocked
                                ? 'border border-transparent text-zinc-500 hover:bg-white/[0.03] hover:text-zinc-300'
                                : 'border border-transparent text-zinc-300 hover:bg-white/[0.05] hover:text-white'
                          }`}
                        >
                          {modLocked ? (
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                                needsPayment
                                  ? 'bg-amber-400/15 text-amber-300'
                                  : 'bg-white/[0.08] text-zinc-300'
                              }`}
                            >
                              <Lock className="h-3.5 w-3.5" />
                            </span>
                          ) : modDone ? (
                            <CheckCircle2
                              className={`h-5 w-5 shrink-0 ${
                                isActive ? 'text-amber-400' : 'text-emerald-400'
                              }`}
                            />
                          ) : (
                            <Circle
                              className={`h-5 w-5 shrink-0 ${
                                isActive ? 'text-amber-400' : 'text-zinc-500'
                              }`}
                            />
                          )}
                          <span className="min-w-0 flex-1 truncate">
                            {t('moduleWord')} {idx + 1}
                          </span>
                          {modLocked && (
                            <span
                              className={`shrink-0 font-mono text-[9.5px] uppercase tracking-wider ${
                                needsPayment ? 'text-amber-400/90' : 'text-zinc-600'
                              }`}
                            >
                              {needsPayment
                                ? t('paymentLockedLabel')
                                : t('moduleLockedLabel')}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>

          {/* Secondary Workspace Links matching screenshot */}
          <nav className="mt-3 space-y-0.5 border-t border-white/[0.07] pt-3 text-[13.5px]">
            {(
              [
                { id: 'grades', label: t('gradesNav') },
                { id: 'notes', label: t('notesNav') },
                { id: 'discussions', label: t('discussionForumsNav') },
                { id: 'messages', label: t('messagesNav') },
              ] as const
            ).map((item) => {
              const active = sidebarSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSidebarSection(item.id)}
                  className={`block w-full rounded-lg px-3 py-2 text-left transition-colors ${
                    active
                      ? 'bg-white/[0.08] font-semibold text-amber-400'
                      : 'text-zinc-300 hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            {/* Resources Collapsible */}
            <div>
              <button
                type="button"
                onClick={() => setResourcesOpen((prev) => !prev)}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-zinc-300 transition-colors hover:bg-white/[0.04] hover:text-white"
              >
                <span>{t('resourcesNav')}</span>
                {resourcesOpen ? (
                  <ChevronUp className="h-3.5 w-3.5 text-zinc-500" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
                )}
              </button>
              {resourcesOpen && (
                <ul className="ml-3 space-y-1 border-l border-white/10 pl-3 py-1 text-xs text-zinc-400">
                  <li>
                    <button
                      type="button"
                      onClick={() => triggerToast('Architecture PDF guide opened.')}
                      className="py-1 hover:text-amber-400"
                    >
                      Reference Playbook (PDF)
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => triggerToast('Template repository link copied.')}
                      className="py-1 hover:text-amber-400"
                    >
                      Starter Templates
                    </button>
                  </li>
                </ul>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSidebarSection('info')}
              className={`block w-full rounded-lg px-3 py-2 text-left transition-colors ${
                sidebarSection === 'info'
                  ? 'bg-white/[0.08] font-semibold text-amber-400'
                  : 'text-zinc-300 hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              {t('courseInfoNav')}
            </button>
          </nav>
        </aside>

        {/* CENTER MAIN PANEL */}
        <main className="min-w-0 space-y-5">
          {isLoading ? (
            /* Brief Loading Screen matching screenshot 1 */
            <div className="flex min-h-[560px] flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#111114] p-10">
              <div className="h-14 w-14 animate-spin rounded-full border-4 border-white/10 border-t-amber-400" />
              <p className="mt-5 font-display text-lg font-medium text-white">
                {t('loadingText')}
              </p>
            </div>
          ) : (
            <>
              {/* COURSE MATERIAL VIEW (Screenshots 2 & 3) */}
              {sidebarSection === 'material' && (
                <>
                  {/* Certificate Banner Card — shown only when the course/topic is finished */}
                  {isTopicFinished && (
                    <section className="relative overflow-hidden rounded-2xl border border-amber-400/20 bg-gradient-to-br from-[#141419] via-[#111115] to-[#0D0D10] p-6 sm:p-7">
                      <div
                        className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full opacity-20 blur-3xl"
                        style={{
                          background:
                            'radial-gradient(circle, #F59E0B 0%, transparent 70%)',
                        }}
                        aria-hidden="true"
                      />

                      <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="max-w-lg">
                          <p className="font-mono text-xs font-medium tracking-[0.2em] text-amber-400">
                            {record.partnerName}
                          </p>
                          <h1 className="mt-2 font-display text-xl font-semibold leading-snug text-white sm:text-2xl">
                            {t('congratsCertTitle')} {record.course.title} {t('certSuffix')}
                          </h1>
                          <p className="mt-2 text-xs text-zinc-400 tabular-nums">
                            {record.seriesCount} {t('courseSeriesSuffix')} · {todayFormatted}
                          </p>
                          <div className="mt-5 flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                triggerToast(`${t('addToLinkedInBtn')}: Credential link ready.`)
                              }
                              className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#09090B] transition-colors hover:bg-amber-400"
                            >
                              {t('addToLinkedInBtn')}
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowCertModal(true)}
                              className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-2 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-400/20"
                            >
                              {t('viewCareerCertBtn')}
                            </button>
                          </div>
                        </div>

                        {/* Stylized Miniature Certificate Graphic */}
                        <div className="hidden w-[210px] shrink-0 rotate-[1deg] rounded-xl border border-white/15 bg-[#09090B]/90 p-4 shadow-2xl shadow-black/60 sm:block">
                          <div className="flex items-center justify-between border-b border-white/10 pb-2">
                            <span className="font-display text-[10px] font-semibold text-white">
                              ClassHarmony <span className="text-amber-400">(CH+)</span>
                            </span>
                            <Award className="h-3.5 w-3.5 text-amber-400" />
                          </div>
                          <p className="mt-2.5 text-[9px] uppercase tracking-wider text-zinc-500">
                            {t('certSuffix')}
                          </p>
                          <p className="mt-1 line-clamp-2 font-display text-[11px] font-semibold text-white">
                            {activeUser.name}
                          </p>
                          <p className="mt-1 line-clamp-2 text-[9px] leading-snug text-zinc-400">
                            {record.course.title}
                          </p>
                          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2">
                            <span className="h-1 w-10 rounded-full bg-amber-400/60" />
                            <span className="font-mono text-[8px] text-zinc-500">
                              {todayFormatted}
                            </span>
                          </div>
                        </div>
                      </div>
                    </section>
                  )}

                  {/* Active Module Overview & Expandable Lesson Groups */}
                  <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 sm:p-7">
                    <h2 className="font-display text-2xl font-semibold tracking-tight text-white">
                      {activeModule.title}
                    </h2>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-400">
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <PlayCircle className="h-3.5 w-3.5 text-amber-400" />
                        {remainingVideoMinutes} {t('videosLeft')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5 text-zinc-400" />
                        {t('allReadingsComplete')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1.5">
                        <ClipboardCheck className="h-3.5 w-3.5 text-emerald-400" />
                        {t('allAssessmentsComplete')}
                      </span>
                    </div>

                    <p className="mt-4 max-w-3xl text-sm leading-relaxed text-zinc-300">
                      {activeModule.summary}
                    </p>

                    {/* Learning Objectives Toggle */}
                    <button
                      type="button"
                      onClick={() => setShowObjectives((prev) => !prev)}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 transition-colors hover:text-amber-300"
                    >
                      <span>
                        {showObjectives
                          ? t('hideLearningObjectives')
                          : t('showLearningObjectives')}
                      </span>
                      {showObjectives ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    {showObjectives && (
                      <ul className="mt-3 space-y-2 rounded-xl border border-white/[0.07] bg-[#0D0D11] p-4">
                        {activeModule.whatYouWillLearn.map((obj) => (
                          <li
                            key={obj}
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-300"
                          >
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Active Search Indicator */}
                    {activeSearch && (
                      <div className="mt-5 flex items-center justify-between rounded-lg border border-amber-400/25 bg-amber-400/10 px-3.5 py-2 text-xs text-amber-200">
                        <span>
                          Filtered by: <strong>{activeSearch}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSearch('');
                            setSearchQuery('');
                          }}
                          className="font-semibold text-amber-400 hover:underline"
                        >
                          Clear
                        </button>
                      </div>
                    )}

                    {/* Lesson Group Accordions matching screenshots 2 & 3 */}
                    <div className="mt-6 space-y-4">
                      {filteredGroups.map((group) => {
                        const isOpen = expandedGroups[group.id] ?? true;
                        const allDone = group.items.every(
                          (item) => completedItemIds[item.id]
                        );
                        return (
                          <div
                            key={group.id}
                            className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0E0E12]"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedGroups((prev) => ({
                                  ...prev,
                                  [group.id]: !isOpen,
                                }))
                              }
                              className="flex w-full items-center justify-between gap-3 bg-[#15151B] px-5 py-3.5 text-left transition-colors hover:bg-[#191920]"
                            >
                              <span className="font-display text-sm font-semibold text-white">
                                {group.title}
                              </span>
                              <div className="flex shrink-0 items-center gap-2.5">
                                {allDone && (
                                  <span className="rounded-md border border-emerald-400/30 bg-emerald-400/12 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                                    {t('completeBadge')}
                                  </span>
                                )}
                                {isOpen ? (
                                  <ChevronUp className="h-4 w-4 text-zinc-400" />
                                ) : (
                                  <ChevronDown className="h-4 w-4 text-zinc-400" />
                                )}
                              </div>
                            </button>

                            {isOpen && (
                              <ul className="divide-y divide-white/[0.06]">
                                {group.items.map((item) => {
                                  const done = Boolean(completedItemIds[item.id]);
                                  const lessonLocked = isLessonLocked(item.id);
                                  const isResumeTarget =
                                    !lessonLocked && nextResumeItem?.id === item.id;
                                  return (
                                    <li
                                      key={item.id}
                                      className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors ${
                                        lessonLocked
                                          ? 'opacity-65'
                                          : isResumeTarget
                                            ? 'bg-amber-400/[0.07]'
                                            : 'hover:bg-white/[0.03]'
                                      }`}
                                    >
                                      <div className="flex min-w-0 flex-1 items-center gap-3.5">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (lessonLocked) {
                                              triggerToast(t('watchFullVideoToast'));
                                              return;
                                            }
                                            if (strictVideoLock && item.kind === 'video' && !done) {
                                              triggerToast(t('watchFullVideoToast'));
                                              return;
                                            }
                                            toggleItemComplete(item.id);
                                          }}
                                          aria-label={
                                            lessonLocked
                                              ? `${item.title} (${t('lessonLockedBadge')})`
                                              : `Toggle completion for ${item.title}`
                                          }
                                          className={
                                            lessonLocked
                                              ? 'cursor-not-allowed'
                                              : 'transition-transform hover:scale-110'
                                          }
                                        >
                                          {lessonLocked ? (
                                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-zinc-300">
                                              <Lock className="h-3.5 w-3.5" />
                                            </span>
                                          ) : (
                                            renderLessonIcon(item, done)
                                          )}
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (lessonLocked) {
                                              triggerToast(t('watchFullVideoToast'));
                                              return;
                                            }
                                            navigate(
                                              `/dashboard/${record.id}/module/${activeModuleIdx}/lesson/${item.id}`
                                            );
                                          }}
                                          className={`min-w-0 text-left ${
                                            lessonLocked ? 'cursor-not-allowed' : ''
                                          }`}
                                        >
                                          <p
                                            className={`truncate text-[13.5px] font-medium ${
                                              lessonLocked
                                                ? 'text-zinc-400'
                                                : isResumeTarget
                                                  ? 'text-white'
                                                  : 'text-zinc-200 hover:text-amber-300'
                                            }`}
                                          >
                                            {item.title}
                                            {lessonLocked && (
                                              <span className="ml-2 rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-zinc-400">
                                                {t('lessonLockedBadge')}
                                              </span>
                                            )}
                                          </p>
                                          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11.5px] text-zinc-400 tabular-nums">
                                            <span>{getKindLabel(item.kind)}</span>
                                            {item.kind === 'video' ||
                                            item.kind === 'reading' ||
                                            item.kind === 'text' ||
                                            item.kind === 'lab' ? (
                                              <>
                                                <span>
                                                  ·{' '}
                                                  {typeof item.durationSec === 'number'
                                                    ? formatTimeSec(item.durationSec)
                                                    : `${item.durationMin} min`}
                                                </span>
                                                {item.contentPending && (
                                                  <span className="ml-1 rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
                                                    Content pending
                                                  </span>
                                                )}
                                              </>
                                            ) : item.contentPending ? (
                                              <span>· Content pending</span>
                                            ) : (
                                              <>
                                                <span>· {t('submittedLabel')}</span>
                                                <span>
                                                  · {t('gradeLabel')}: {item.gradeLabel}
                                                </span>
                                                {(item.kind === 'graded' ||
                                                  item.kind === 'peer') && (
                                                  <span className="ml-1 rounded bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-medium text-zinc-300">
                                                    {t('gradedBadge')}
                                                  </span>
                                                )}
                                              </>
                                            )}
                                          </p>
                                        </button>
                                      </div>

                                      {isResumeTarget && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            navigate(
                                              `/dashboard/${record.id}/module/${activeModuleIdx}/lesson/${item.id}`
                                            )
                                          }
                                          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-4 py-1.5 text-xs font-semibold text-[#09090B] transition-colors hover:bg-amber-400"
                                        >
                                          <Play className="h-3 w-3 fill-current" />
                                          <span>{t('resumeBtn')}</span>
                                        </button>
                                      )}
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </>
              )}

              {/* GRADES VIEW */}
              {sidebarSection === 'grades' && (
                <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 sm:p-7">
                  <h1 className="font-display text-2xl font-semibold text-white">
                    {t('gradesNav')}
                  </h1>
                  <div className="mt-5 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-white/[0.08] text-xs text-zinc-400">
                        <tr>
                          <th className="py-3 pr-4 font-medium">Assessment</th>
                          <th className="py-3 px-4 font-medium">Status</th>
                          <th className="py-3 px-4 font-medium">Weight</th>
                          <th className="py-3 pl-4 text-right font-medium">
                            {t('gradeLabel')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06] text-zinc-200">
                        {moduleList.map((mod, idx) => (
                          <tr key={mod.id}>
                            <td className="py-3.5 pr-4 font-medium">
                              {t('moduleWord')} {idx + 1}: {mod.title}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="rounded bg-emerald-400/12 px-2 py-0.5 text-xs font-medium text-emerald-300">
                                {t('submittedLabel')}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-xs text-zinc-400 tabular-nums">
                              {Math.round(100 / moduleList.length)}%
                            </td>
                            <td className="py-3.5 pl-4 text-right font-mono text-amber-400 tabular-nums">
                              100%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* NOTES VIEW */}
              {sidebarSection === 'notes' && (
                <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 sm:p-7">
                  <h1 className="font-display text-2xl font-semibold text-white">
                    {t('notesNav')} — {t('moduleWord')} {activeModuleIdx + 1}
                  </h1>
                  <form onSubmit={handleSaveNote} className="mt-5 space-y-3">
                    <textarea
                      rows={3}
                      maxLength={320}
                      value={noteInput}
                      onChange={(e) => {
                        setNoteInput(e.target.value);
                        if (noteWarning) setNoteWarning('');
                      }}
                      placeholder={t('notePlaceholder')}
                      className="w-full rounded-xl border border-white/12 bg-[#0D0D11] p-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
                    />
                    {noteWarning && (
                      <p className="text-xs text-rose-400">{noteWarning}</p>
                    )}
                    <button
                      type="submit"
                      className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
                    >
                      {t('saveNoteBtn')}
                    </button>
                  </form>

                  <div className="mt-6 space-y-3 border-t border-white/[0.08] pt-5">
                    {moduleNotes.length === 0 ? (
                      <p className="text-sm text-zinc-400">{t('noNotesYet')}</p>
                    ) : (
                      moduleNotes.map((note) => (
                        <div
                          key={note.id}
                          className="rounded-xl border border-white/[0.08] bg-[#0D0D11] p-4"
                        >
                          <p className="text-sm text-zinc-200">{note.text}</p>
                          <p className="mt-2 font-mono text-[11px] text-zinc-500">
                            {note.timestamp}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              )}

              {/* DISCUSSION FORUMS VIEW */}
              {sidebarSection === 'discussions' && (
                <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 sm:p-7">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-amber-400" />
                    <h1 className="font-display text-2xl font-semibold text-white">
                      {t('discussionForumsNav')}
                    </h1>
                  </div>
                  <form onSubmit={handlePostReply} className="mt-5 flex gap-2.5">
                    <input
                      type="text"
                      maxLength={240}
                      value={replyInput}
                      onChange={(e) => {
                        setReplyInput(e.target.value);
                        if (replyWarning) setReplyWarning('');
                      }}
                      placeholder={t('replyPlaceholder')}
                      className="flex-1 rounded-xl border border-white/12 bg-[#0D0D11] px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="shrink-0 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
                    >
                      {t('postReplyBtn')}
                    </button>
                  </form>
                  {replyWarning && (
                    <p className="mt-2 text-xs text-rose-400">{replyWarning}</p>
                  )}

                  <div className="mt-6 space-y-4">
                    {discussions.map((post) => (
                      <div
                        key={post.id}
                        className="rounded-xl border border-white/[0.08] bg-[#0D0D11] p-4"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-white">
                            {post.author}{' '}
                            <span className="font-normal text-zinc-400">
                              · {post.role}
                            </span>
                          </span>
                          <span className="text-zinc-500">{post.timeAgo}</span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                          {post.message}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* MESSAGES VIEW */}
              {sidebarSection === 'messages' && (
                <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 sm:p-7">
                  <h1 className="font-display text-2xl font-semibold text-white">
                    {t('messagesNav')}
                  </h1>
                  <div className="mt-5 space-y-3">
                    <div className="rounded-xl border border-amber-400/25 bg-amber-400/[0.07] p-5">
                      <p className="text-xs font-semibold text-amber-400">
                        {record.course.instructor} · {record.partnerName}
                      </p>
                      <h2 className="mt-1 font-display text-lg font-semibold text-white">
                        Welcome to {record.course.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                        Work through each module at your own pace. Focus on the applied
                        checklists and graded quizzes to unlock your shareable credential.
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* COURSE INFO VIEW */}
              {sidebarSection === 'info' && (
                <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 sm:p-7">
                  <h1 className="font-display text-2xl font-semibold text-white">
                    {t('courseInfoNav')}
                  </h1>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                    {record.heroSubtitle}
                  </p>
                  <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div className="rounded-xl border border-white/[0.07] bg-[#0D0D11] p-4">
                      <p className="text-xs text-zinc-500">Category</p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {translateCategory(record.course.category)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/[0.07] bg-[#0D0D11] p-4">
                      <p className="text-xs text-zinc-500">Level</p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {translateLevel(record.course.level)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/[0.07] bg-[#0D0D11] p-4">
                      <p className="text-xs text-zinc-500">Rating</p>
                      <p className="mt-1 font-mono text-sm font-semibold text-amber-400">
                        {record.course.rating.toFixed(1)} ★
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/[0.07] bg-[#0D0D11] p-4">
                      <p className="text-xs text-zinc-500">{t('instructor')}</p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {record.course.instructor}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={`/courses/${record.id}`}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Open Course Overview</span>
                  </Link>
                </section>
              )}
            </>
          )}
        </main>

        {/* RIGHT SIDEBAR: Helpful Courses + Rate This Course */}
        <aside className="min-w-0 space-y-5 lg:col-start-2 lg:grid lg:grid-cols-2 lg:gap-5 lg:space-y-0 xl:sticky xl:top-[88px] xl:col-start-3 xl:block xl:max-h-[calc(100vh-108px)] xl:self-start xl:space-y-5 xl:overflow-y-auto">
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
            <h3 className="font-display text-[15px] font-semibold text-white">
              {t('helpfulCoursesTitle')}
            </h3>
            <div className="mt-4 space-y-4">
              {helpfulCourses.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => navigate(`/dashboard/${rec.id}`)}
                  className="group flex w-full items-start gap-3 text-left"
                >
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#0B0B0F]">
                    <EditorialArtwork
                      motif={rec.course.motif}
                      accentHex={rec.course.accentHex}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                      {rec.partnerName}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-snug text-zinc-200 transition-colors group-hover:text-amber-400">
                      {rec.course.title}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400 tabular-nums">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {rec.course.rating.toFixed(1)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
            <h3 className="font-display text-[15px] font-semibold text-white">
              {t('rateThisCourse')}
            </h3>
            <div className="mt-3.5 flex items-center gap-2">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((starVal) => {
                  const active = starVal <= userRating;
                  return (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => {
                        setUserRating(starVal);
                        triggerToast(`${t('thanksForRating')}: ${starVal} / 5`);
                      }}
                      aria-label={`Rate ${starVal} out of 5 stars`}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          active
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-zinc-600 hover:text-amber-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <span className="text-xs text-zinc-400 tabular-nums">
                {userRating > 0 ? `${userRating} / 5` : t('noRating')}
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* CAREER CERTIFICATE PREVIEW MODAL */}
      {showCertModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCertModal(false);
          }}
        >
          <div className="w-full max-w-lg rounded-2xl border border-amber-400/35 bg-[#111114] p-7 shadow-2xl">
            <div className="flex items-start justify-between">
              <span className="font-display text-lg font-semibold text-white">
                ClassHarmony <span className="text-amber-400">(CH+)</span>
              </span>
              <button
                type="button"
                onClick={() => setShowCertModal(false)}
                aria-label="Close certificate"
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 rounded-xl border border-white/10 bg-[#0B0B0F] p-6 text-center">
              <Award className="mx-auto h-10 w-10 text-amber-400" />
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                {t('certSuffix')}
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-white">
                {activeUser.name}
              </h2>
              <p className="mt-2 text-sm text-zinc-300">{record.course.title}</p>
              <p className="mt-4 font-mono text-xs text-zinc-500">
                {record.partnerName} · {todayFormatted}
              </p>
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/15 bg-[#141418] px-5 py-2.5 text-xs font-medium text-white shadow-2xl"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
