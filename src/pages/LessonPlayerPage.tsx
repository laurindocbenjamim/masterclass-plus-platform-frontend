import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Download,
  ExternalLink,
  FileText,
  Flag,
  Globe,
  Headphones,
  HelpCircle,
  Link2,
  Loader2,
  Lock,
  Maximize2,
  MessageSquare,
  Minimize2,
  Unlock,
  PanelLeftOpen,
  Pause,
  PictureInPicture2,
  Play,
  RectangleHorizontal,
  RotateCcw,
  RotateCw,
  Search,
  Settings,
  StickyNote,
  Target,
  Terminal,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { TEAM_MEMBERS } from '../data/platformData';
import { STATIC_COURSE_DB } from '../server/courseDatabase';
import {
  checkLessonAccess,
  checkModuleAccess,
  resolveCourseRules,
} from '../config/courseAccessRules';
import { ProfileMenu } from '../components/ProfileMenu';
import {
  buildAllModuleGroups,
  buildInitialProgress,
  buildInteractiveTextLessonData,
  buildLabData,
  buildLessonFiles,
  buildPeerReviewData,
  buildQuizQuestions,
  buildReadingContent,
  buildTranscriptCues,
  formatTimeSec,
  LessonItemKind,
  ModuleLessonItem,
} from '../utils/lessonData';
import { InteractiveTextLesson } from '../components/InteractiveTextLesson';
import {
  PrivateLessonComment,
  PrivateLessonComments,
} from '../components/PrivateLessonComments';
import { HighlightedNarrationText } from '../components/HighlightedNarrationText';
import { SlideshowVideoPlayer } from '../components/SlideshowVideoPlayer';
import {
  BUSINESS_PLAN_INTRO_SLIDES,
  BUSINESS_PLAN_INTRO_SLIDESHOW_ID,
} from '../data/businessPlanIntroSlides';
import {
  BUSINESS_PLAN_VALUE_PROP_SLIDES,
  BUSINESS_PLAN_VALUE_PROP_SLIDESHOW_ID,
} from '../data/businessPlanValuePropSlides';
import {
  BUSINESS_PLAN_FINANCIAL_SLIDES,
  BUSINESS_PLAN_FINANCIAL_SLIDESHOW_ID,
} from '../data/businessPlanFinancialSlides';
import {
  BUSINESS_PLAN_MARKETING_SLIDES,
  BUSINESS_PLAN_MARKETING_SLIDESHOW_ID,
} from '../data/businessPlanMarketingSlides';
import {
  BUSINESS_PLAN_SUSTAINABILITY_SLIDES,
  BUSINESS_PLAN_SUSTAINABILITY_SLIDESHOW_ID,
} from '../data/businessPlanSustainabilitySlides';
import {
  BUSINESS_PLAN_RISK_SLIDES,
  BUSINESS_PLAN_RISK_SLIDESHOW_ID,
} from '../data/businessPlanRiskSlides';
import {
  BUSINESS_PLAN_PITCH_SLIDES,
  BUSINESS_PLAN_PITCH_SLIDESHOW_ID,
} from '../data/businessPlanPitchSlides';
import {
  BUSINESS_PLAN_CHARTER_SLIDES,
  BUSINESS_PLAN_CHARTER_SLIDESHOW_ID,
} from '../data/businessPlanCharterSlides';
import {
  BUSINESS_PLAN_SWOT_SLIDES,
  BUSINESS_PLAN_SWOT_SLIDESHOW_ID,
} from '../data/businessPlanSwotSlides';
import {
  BUSINESS_PLAN_TAM_SLIDES,
  BUSINESS_PLAN_TAM_SLIDESHOW_ID,
} from '../data/businessPlanTamSlides';
import {
  BUSINESS_PLAN_QUIZZES,
  DEFAULT_QUIZ_META,
} from '../data/businessPlanQuizzes';
import {
  GamifiedQuizRunner,
  QuizAttemptResult,
} from '../components/GamifiedQuizRunner';
import { QuizSpecsAndAttempts } from '../components/QuizSpecsAndAttempts';
import { StructuringPlanLesson } from '../components/StructuringPlanLesson';
import { BusinessPlanLabWorkspace } from '../components/BusinessPlanLabWorkspace';
import { labIdToType } from '../data/businessPlanLabs';
import { useServerNarration } from '../hooks/useServerNarration';
import { downloadLessonTranscript } from '../utils/downloadTranscript';
import { detectInjectionAttempt, sanitizeSearchQuery } from '../utils/security';
import { usePageSeo } from '../utils/seo';

type RightRailTab = 'transcript' | 'notes' | 'files' | null;

interface TimestampNote {
  id: string;
  lessonId: string;
  timeLabel: string;
  text: string;
}

interface QuizSubmissionRecord {
  answers: number[];
  scorePercent: number;
  submittedAt: string;
  passed: boolean;
}

function LabArtwork() {
  return (
    <svg
      viewBox="0 0 220 140"
      className="h-32 w-48 shrink-0 select-none sm:h-36 sm:w-52"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="labCyan" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id="labAmber" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      {/* Left interlocking arc */}
      <path
        d="M 88 26 A 40 40 0 0 0 58 96"
        fill="none"
        stroke="url(#labCyan)"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M 88 26 A 40 40 0 0 0 52 54"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="16"
        strokeLinecap="round"
        strokeOpacity="0.9"
      />
      {/* Shadow plate */}
      <path
        d="M 122 30 A 44 44 0 0 1 168 88"
        fill="none"
        stroke="#09090B"
        strokeWidth="18"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
      {/* Right interlocking arc */}
      <path
        d="M 136 28 A 42 42 0 0 1 166 96"
        fill="none"
        stroke="url(#labCyan)"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M 130 112 A 42 42 0 0 1 104 62"
        fill="none"
        stroke="url(#labAmber)"
        strokeWidth="14"
        strokeLinecap="round"
      />
      {/* Subtle geometric accent nodes */}
      <circle cx="108" cy="40" r="5" fill="#FDE68A" />
      <circle cx="114" cy="108" r="4" fill="#38BDF8" fillOpacity="0.85" />
    </svg>
  );
}

function AssessmentArtwork() {
  return (
    <svg
      viewBox="0 0 220 140"
      className="h-32 w-48 shrink-0 select-none sm:h-36 sm:w-52"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mcBase" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#78350F" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id="mcCard" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#27272A" />
          <stop offset="100%" stopColor="#141418" />
        </linearGradient>
        <linearGradient id="mcGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      {/* Isometric pedestal */}
      <polygon points="110,72 162,98 110,124 58,98" fill="url(#mcBase)" stroke="#F59E0B" strokeOpacity="0.35" strokeWidth="1" />
      <polygon points="58,98 110,124 110,132 58,106" fill="#18181B" stroke="#F59E0B" strokeOpacity="0.2" strokeWidth="1" />
      <polygon points="162,98 110,124 110,132 162,106" fill="#0F0F12" stroke="#F59E0B" strokeOpacity="0.2" strokeWidth="1" />
      <ellipse cx="110" cy="96" rx="22" ry="11" fill="#09090B" fillOpacity="0.9" />
      {/* Floating amber booklet */}
      <g transform="translate(18,46) rotate(-14)">
        <rect x="0" y="0" width="32" height="24" rx="3" fill="url(#mcGold)" />
        <rect x="4" y="4" width="24" height="3" rx="1.5" fill="#09090B" fillOpacity="0.45" />
        <rect x="4" y="10" width="16" height="2.5" rx="1.25" fill="#09090B" fillOpacity="0.3" />
      </g>
      {/* Main floating slate notebook */}
      <g transform="translate(86,18) rotate(-12)">
        <rect x="0" y="0" width="52" height="60" rx="5" fill="url(#mcCard)" stroke="#F59E0B" strokeOpacity="0.55" strokeWidth="1.25" />
        <rect x="8" y="10" width="36" height="4" rx="2" fill="#F59E0B" fillOpacity="0.85" />
        <rect x="8" y="20" width="28" height="3" rx="1.5" fill="#E4E4E7" fillOpacity="0.45" />
        <rect x="8" y="28" width="32" height="3" rx="1.5" fill="#E4E4E7" fillOpacity="0.28" />
        <rect x="8" y="36" width="22" height="3" rx="1.5" fill="#E4E4E7" fillOpacity="0.2" />
        <circle cx="40" cy="48" r="5" fill="#10B981" fillOpacity="0.25" stroke="#10B981" strokeWidth="1.2" />
        <polyline points="37.8,48 39.4,49.8 42.6,46.4" fill="none" stroke="#34D399" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* Right floating card */}
      <g transform="translate(160,42) rotate(14)">
        <rect x="0" y="0" width="28" height="38" rx="4" fill="#18181B" stroke="#38BDF8" strokeOpacity="0.55" strokeWidth="1.2" />
        <rect x="5" y="7" width="18" height="3" rx="1.5" fill="#38BDF8" fillOpacity="0.8" />
        <rect x="5" y="14" width="14" height="2.5" rx="1.25" fill="#E4E4E7" fillOpacity="0.35" />
        <rect x="5" y="20" width="16" height="2.5" rx="1.25" fill="#E4E4E7" fillOpacity="0.25" />
      </g>
    </svg>
  );
}

function GoalPieIndicator({ count, target }: { count: number; target: number }) {
  const ratio = Math.min(1, Math.max(0, count / target));
  const r = 16;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - ratio);

  return (
    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
      <svg viewBox="0 0 40 40" className="h-11 w-11 -rotate-90" aria-hidden="true">
        <circle cx="20" cy="20" r={r} fill="#18181E" stroke="rgba(255,255,255,0.12)" strokeWidth="4" />
        <circle
          cx="20"
          cy="20"
          r={r}
          fill="none"
          stroke={ratio >= 1 ? '#34D399' : '#F59E0B'}
          strokeWidth="4"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      <Flag
        className={`h-3.5 w-3.5 ${
          ratio >= 1 ? 'text-emerald-400' : 'text-amber-400'
        }`}
      />
    </div>
  );
}

export function LessonPlayerPage() {
  const { courseId, moduleIdx: rawModuleIdx, lessonId } = useParams();
  const navigate = useNavigate();
  const {
    user,
    enrolledCourseIds,
    enrollCourse,
    hasPaidCourse,
    purchaseCourse,
    loginDemoUser,
  } = useAuth();
  const { t, locale, shortCode, openLanguageModal } = useLanguage();

  const allRecords = useMemo(() => Object.values(STATIC_COURSE_DB), []);
  const record =
    (courseId ? STATIC_COURSE_DB[courseId] : undefined) ??
    STATIC_COURSE_DB[enrolledCourseIds[0]] ??
    allRecords[0];

  const allModules = useMemo(() => buildAllModuleGroups(record), [record]);
  const flatItems = useMemo(
    () =>
      allModules.flatMap((mod) =>
        mod.groups.flatMap((group) =>
          group.items.map((item) => ({
            item,
            moduleIdx: mod.moduleIdx,
            moduleTitle: mod.moduleTitle,
            groupId: group.id,
          }))
        )
      ),
    [allModules]
  );

  const parsedModIdx = Number(rawModuleIdx ?? 0);
  const currentEntry =
    flatItems.find((entry) => entry.item.id === lessonId) ??
    flatItems.find((entry) => entry.moduleIdx === parsedModIdx) ??
    flatItems[0];

  const currentLesson = currentEntry.item;
  const activeModuleIdx = currentEntry.moduleIdx;
  const activeModuleTitle = currentEntry.moduleTitle;
  const currentFlatIndex = flatItems.findIndex((e) => e.item.id === currentLesson.id);
  const nextEntry = flatItems[currentFlatIndex + 1] ?? flatItems[0];
  const prerequisiteEntry = currentFlatIndex > 0 ? flatItems[currentFlatIndex - 1] : null;

  // Ensure auth demo user & enrollment
  useEffect(() => {
    if (!user) {
      loginDemoUser(record.id);
    } else if (!enrolledCourseIds.includes(record.id)) {
      enrollCourse(record.id);
    }
  }, [user, record.id, enrolledCourseIds, loginDemoUser, enrollCourse]);

  // Persistent-within-session progress & grades
  const initialSeed = useMemo(() => buildInitialProgress(record), [record]);
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>(
    initialSeed.completed
  );
  const [gradesMap, setGradesMap] = useState<Record<string, number | 'pending'>>(
    initialSeed.grades
  );
  const [dailyCompletedCount, setDailyCompletedCount] = useState(0);
  const isQuizLockedByPrereq =
    (currentLesson.kind === 'practice' || currentLesson.kind === 'graded') &&
    Boolean(prerequisiteEntry) &&
    !completedIds[prerequisiteEntry!.item.id];

  // Sync seed when switching courses
  useEffect(() => {
    const seed = buildInitialProgress(record);
    setCompletedIds(seed.completed);
    setGradesMap(seed.grades);
    setDailyCompletedCount(0);
  }, [record]);

  // Sidebar & layout state
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [goalExpanded, setGoalExpanded] = useState(true);
  const [expandedModules, setExpandedModules] = useState<Record<number, boolean>>({
    0: true,
  });
  const [rightRailTab, setRightRailTab] = useState<RightRailTab>(null);
  const [theaterMode, setTheaterMode] = useState(false);
  const [miniPlayer, setMiniPlayer] = useState(false);

  // Video & Reading narration state
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [muted, setMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [slideshowSlideIdx, setSlideshowSlideIdx] = useState(0);
  const [slideshowJumpRequest, setSlideshowJumpRequest] = useState<{
    slideIndex: number;
    nonce: number;
  } | null>(null);
  const [subtitlesOn, setSubtitlesOn] = useState(true);
  const [showQuietPrompt, setShowQuietPrompt] = useState(true);
  const [audioBoostEnabled, setAudioBoostEnabled] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [skipLockEnabled, setSkipLockEnabled] = useState(true);
  const [maxWatchedMap, setMaxWatchedMap] = useState<Record<string, number>>({});

  // Reactions & transcript search & notes
  const [reactionMap, setReactionMap] = useState<Record<string, 'like' | 'dislike' | null>>({});
  const [transcriptQuery, setTranscriptQuery] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [noteWarning, setNoteWarning] = useState('');
  const [notes, setNotes] = useState<TimestampNote[]>([]);
  const [privateCommentsByKey, setPrivateCommentsByKey] = useState<
    Record<string, PrivateLessonComment[]>
  >({});

  // Quiz & feedback state
  const [quizActive, setQuizActive] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submissions, setSubmissions] = useState<Record<string, QuizSubmissionRecord>>({});
  const [quizAttemptsByLesson, setQuizAttemptsByLesson] = useState<
    Record<string, QuizAttemptResult[]>
  >({});
  const [showFeedbackPanel, setShowFeedbackPanel] = useState<'none' | 'submission' | 'feedback'>('none');
  const [showIntegrityModal, setShowIntegrityModal] = useState(false);

  // Peer Review & Lab state
  const [peerTab, setPeerTab] = useState<'instructions' | 'submission' | 'discussions'>('submission');
  const [peerAnswers, setPeerAnswers] = useState<Record<string, string>>({});
  const [peerSubmittedDate, setPeerSubmittedDate] = useState<string | null>(null);
  const [peerReplyInput, setPeerReplyInput] = useState('');
  const [peerReplyWarning, setPeerReplyWarning] = useState('');
  const [peerDiscussions, setPeerDiscussions] = useState([
    {
      id: 'pd1',
      author: 'Maya Lin',
      role: 'Staff Engineer',
      timeAgo: '2d ago',
      message: 'Tip: keep each example concise and explicitly state why it meets the real-time or trade-off criterion in the rubric.',
    },
    {
      id: 'pd2',
      author: 'Daniel Costa',
      role: 'Solutions Architect',
      timeAgo: '4d ago',
      message: 'I used eCommerce checkouts and airline seat reservations for Prompt 1 — peer feedback came back within a few hours.',
    },
  ]);
  const [labAgreed, setLabAgreed] = useState(false);
  const [showLabInstructions, setShowLabInstructions] = useState(false);
  const [labSandboxOpen, setLabSandboxOpen] = useState(false);
  const [labStepChecks, setLabStepChecks] = useState<Record<number, boolean>>({});
  const [labOutputShown, setLabOutputShown] = useState(false);

  // Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2600);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Reset transient state when switching lessons
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(currentLesson.kind === 'reading' ? 5 : 0);
    setShowSettingsMenu(false);
    setQuizActive(false);
    setShowFeedbackPanel('none');
    setSelectedAnswers({});
    setTranscriptQuery('');
    setMobileSidebarOpen(false);
    setPeerTab('submission');
    setLabAgreed(false);
    setShowLabInstructions(false);
    setLabSandboxOpen(false);
    setLabOutputShown(false);
    setExpandedModules((prev) => ({ ...prev, [activeModuleIdx]: true }));
    if (currentLesson.kind !== 'video') {
      setRightRailTab(null);
      setTheaterMode(false);
      setMiniPlayer(false);
    }
  }, [currentLesson.id, currentLesson.kind, activeModuleIdx]);

  const totalDurationSec =
    currentLesson.durationSec ??
    (currentLesson.kind === 'reading' ? 64 : currentLesson.durationMin * 60);

  const courseRules = useMemo(() => resolveCourseRules(record), [record]);
  const hasPaid = hasPaidCourse(record.id);
  const strictVideoLock = courseRules.enforceFullVideoWatch;
  const isCurrentCompleted = Boolean(completedIds[currentLesson.id]);
  const maxWatchedForCurrent = Math.max(
    maxWatchedMap[currentLesson.id] ?? 0,
    isCurrentCompleted ? totalDurationSec : 0
  );
  const isFirstWatchLocked =
    currentLesson.kind === 'video' &&
    (strictVideoLock || skipLockEnabled) &&
    !isCurrentCompleted;

  const activeSlideshowSlides =
    record.id === 'business-plan-development-v1' &&
    currentLesson.id === BUSINESS_PLAN_INTRO_SLIDESHOW_ID
      ? BUSINESS_PLAN_INTRO_SLIDES
      : record.id === 'business-plan-development-v1' &&
          currentLesson.id === BUSINESS_PLAN_VALUE_PROP_SLIDESHOW_ID
        ? BUSINESS_PLAN_VALUE_PROP_SLIDES
        : record.id === 'business-plan-development-v1' &&
            currentLesson.id === BUSINESS_PLAN_FINANCIAL_SLIDESHOW_ID
          ? BUSINESS_PLAN_FINANCIAL_SLIDES
          : record.id === 'business-plan-development-v1' &&
              currentLesson.id === BUSINESS_PLAN_MARKETING_SLIDESHOW_ID
            ? BUSINESS_PLAN_MARKETING_SLIDES
            : record.id === 'business-plan-development-v1' &&
                currentLesson.id === BUSINESS_PLAN_SUSTAINABILITY_SLIDESHOW_ID
              ? BUSINESS_PLAN_SUSTAINABILITY_SLIDES
              : record.id === 'business-plan-development-v1' &&
                  currentLesson.id === BUSINESS_PLAN_RISK_SLIDESHOW_ID
                ? BUSINESS_PLAN_RISK_SLIDES
                  : record.id === 'business-plan-development-v1' &&
                      currentLesson.id === BUSINESS_PLAN_PITCH_SLIDESHOW_ID
                    ? BUSINESS_PLAN_PITCH_SLIDES
                    : record.id === 'business-plan-development-v1' &&
                        currentLesson.id === BUSINESS_PLAN_CHARTER_SLIDESHOW_ID
                      ? BUSINESS_PLAN_CHARTER_SLIDES
                      : record.id === 'business-plan-development-v1' &&
                          currentLesson.id === BUSINESS_PLAN_SWOT_SLIDESHOW_ID
                        ? BUSINESS_PLAN_SWOT_SLIDES
                        : record.id === 'business-plan-development-v1' &&
                            currentLesson.id === BUSINESS_PLAN_TAM_SLIDESHOW_ID
                          ? BUSINESS_PLAN_TAM_SLIDES
                          : null;

  const isIntroSlideshow = Boolean(activeSlideshowSlides);

  const handleDownloadTranscript = () => {
    const sections = activeSlideshowSlides
      ? activeSlideshowSlides.map((slide) => ({
          heading: `Slide ${slide.slideNumber} (${slide.sectionLabel}) — ${slide.title}`,
          body: slide.narration,
        }))
      : transcriptCues.map((cue) => ({
          heading: `[${cue.timeLabel}] ${cue.speaker}`,
          body: cue.text,
        }));

    downloadLessonTranscript({
      courseTitle: record.course.title,
      lessonTitle: currentLesson.title,
      instructorName: record.course.instructor,
      sections,
    });
    triggerToast('Transcript downloaded.');
  };

  // Timer progression for video / reading audio narration
  useEffect(() => {
    if (!isPlaying || isIntroSlideshow) return;
    if (currentLesson.kind !== 'video' && currentLesson.kind !== 'reading') return;
    const stepMs = Math.max(200, Math.round(1000 / playbackSpeed));
    const timer = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= totalDurationSec) {
          setIsPlaying(false);
          return totalDurationSec;
        }
        return prev + 1;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, playbackSpeed, totalDurationSec, currentLesson.kind]);

  // Track farthest watched second & auto-mark video complete at >= 99%
  useEffect(() => {
    if (isIntroSlideshow || currentLesson.kind !== 'video' || totalDurationSec <= 0) return;

    setMaxWatchedMap((prev) => {
      const existing = prev[currentLesson.id] ?? 0;
      if (currentTime > existing) {
        return { ...prev, [currentLesson.id]: currentTime };
      }
      return prev;
    });

    if (currentTime / totalDurationSec >= 0.99 && !completedIds[currentLesson.id]) {
      setCompletedIds((prev) => ({ ...prev, [currentLesson.id]: true }));
      setDailyCompletedCount((c) => c + 1);
      triggerToast(t('videoCompletedToast'));
    }
  }, [currentTime, totalDurationSec, currentLesson.id, currentLesson.kind, completedIds, t]);

  const handleVideoSeek = (targetSec: number) => {
    const clampedTarget = Math.max(0, Math.min(totalDurationSec, targetSec));
    if (isFirstWatchLocked && clampedTarget > maxWatchedForCurrent + 0.5) {
      setCurrentTime(maxWatchedForCurrent);
      triggerToast(t('skipLockedToast'));
      return;
    }
    setCurrentTime(clampedTarget);
  };

  // Keyboard shortcuts (Space, T for theater mode, Escape)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const inField =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (event.key === 'Escape') {
        setShowSettingsMenu(false);
        setShowIntegrityModal(false);
        setMobileSidebarOpen(false);
      }
      if (inField) return;
      if (
        (event.key === 't' || event.key === 'T') &&
        currentLesson.kind === 'video'
      ) {
        setTheaterMode((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentLesson.kind]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && playerContainerRef.current) {
        await playerContainerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      triggerToast('Fullscreen is restricted by the current browser frame.');
    }
  };

  usePageSeo({
    title: `${currentLesson.title} — ${record.course.title} | ClassHarmony (CH+)`,
    description: `Study ${currentLesson.title} inside ${record.course.title} on ClassHarmony (CH+).`,
    path: `/dashboard/${record.id}/module/${activeModuleIdx}/lesson/${currentLesson.id}`,
    noIndex: true,
  });

  const activeUser = user ?? {
    name: 'Alex Morgan',
    email: 'alex.morgan@classharmony-demo.com',
    initials: 'AM',
    role: 'Engineering Manager',
  };

  const transcriptCues = useMemo(
    () =>
      buildTranscriptCues(
        currentLesson.title,
        activeModuleTitle,
        record.course.instructor,
        record.partnerName,
        record.course.category
      ),
    [currentLesson.title, activeModuleTitle, record]
  );

  const filteredCues = useMemo(() => {
    const q = transcriptQuery.trim().toLowerCase();
    if (!q) return transcriptCues;
    return transcriptCues.filter(
      (c) =>
        c.text.toLowerCase().includes(q) ||
        c.speaker.toLowerCase().includes(q) ||
        c.timeLabel.includes(q)
    );
  }, [transcriptCues, transcriptQuery]);

  const activeCue = useMemo(() => {
    let found = transcriptCues[0];
    for (const cue of transcriptCues) {
      if (currentTime >= cue.timeSec) found = cue;
    }
    return found;
  }, [transcriptCues, currentTime]);

  const lessonFiles = useMemo(
    () => buildLessonFiles(activeModuleTitle, record.course.category),
    [activeModuleTitle, record.course.category]
  );

  const readingContent = useMemo(
    () =>
      buildReadingContent(
        activeModuleTitle,
        record.course.category,
        record.tools
      ),
    [activeModuleTitle, record.course.category, record.tools]
  );

  const readingNarrationSegments = useMemo(() => {
    const countWords = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
    const introOffset = 0;
    let cursor = countWords(readingContent.intro);
    const bulletOffsets = readingContent.bullets.map((b) => {
      const start = cursor;
      cursor += countWords(b);
      return start;
    });
    const paraOffsets = readingContent.paragraphs.map((p) => {
      const start = cursor;
      cursor += countWords(p);
      return start;
    });
    const fullText = [
      readingContent.intro,
      ...readingContent.bullets,
      ...readingContent.paragraphs,
    ].join(' ');
    return { introOffset, bulletOffsets, paraOffsets, fullText };
  }, [readingContent]);

  const readingNarration = useServerNarration({
    text: readingNarrationSegments.fullText,
    language: locale,
    voice: 'Kore',
  });

  const interactiveTextData = useMemo(
    () => buildInteractiveTextLessonData(activeModuleTitle, record.course.category),
    [activeModuleTitle, record.course.category]
  );

  const customQuizEntry = BUSINESS_PLAN_QUIZZES[currentLesson.id];

  const quizQuestions = useMemo(
    () =>
      customQuizEntry
        ? customQuizEntry.questions
        : buildQuizQuestions(
            currentLesson.title,
            activeModuleTitle,
            record.course.category,
            currentLesson.kind === 'graded' ? 'graded' : 'practice'
          ),
    [
      customQuizEntry,
      currentLesson.title,
      currentLesson.kind,
      activeModuleTitle,
      record.course.category,
    ]
  );

  const quizMeta = useMemo(
    () =>
      customQuizEntry
        ? customQuizEntry.meta
        : {
            ...DEFAULT_QUIZ_META,
            totalMarks: quizQuestions.length,
          },
    [customQuizEntry, quizQuestions.length]
  );

  const lessonAttempts = quizAttemptsByLesson[currentLesson.id] ?? [];

  const handleRecordQuizAttempt = (result: QuizAttemptResult, autoNotify = true) => {
    setQuizAttemptsByLesson((prev) => ({
      ...prev,
      [currentLesson.id]: [result, ...(prev[currentLesson.id] ?? [])],
    }));
    setSubmissions((prev) => ({
      ...prev,
      [currentLesson.id]: {
        answers: result.answers,
        scorePercent: result.scorePercent,
        submittedAt: result.submittedAt,
        passed: result.passed,
      },
    }));
    setGradesMap((prev) => {
      const existing = prev[currentLesson.id];
      const nextBest =
        typeof existing === 'number'
          ? Math.max(existing, result.scorePercent)
          : result.scorePercent;
      return { ...prev, [currentLesson.id]: nextBest };
    });
    if (result.passed) {
      if (!completedIds[currentLesson.id]) {
        setDailyCompletedCount((c) => c + 1);
      }
      setCompletedIds((prev) => ({ ...prev, [currentLesson.id]: true }));
    }
    setQuizActive(false);
    setShowFeedbackPanel('feedback');
    if (autoNotify) {
      triggerToast(
        result.passed
          ? `Quiz passed! Score: ${result.scorePercent}%`
          : `Attempt ${result.attemptNumber} recorded (${result.scorePercent}%). Passing grade is ${quizMeta.passingGradePercent}%.`
      );
    }
  };

  const peerPrompts = useMemo(
    () => buildPeerReviewData(activeModuleTitle, record.course.category),
    [activeModuleTitle, record.course.category]
  );

  const labDetails = useMemo(
    () =>
      buildLabData(
        currentLesson.title,
        activeModuleTitle,
        record.course.category,
        record.partnerName
      ),
    [currentLesson.title, activeModuleTitle, record.course.category, record.partnerName]
  );

  const facultyExperts = useMemo(() => {
    const lead = TEAM_MEMBERS.find((m) => m.name === record.course.instructor);
    const others = TEAM_MEMBERS.filter((m) => m.id !== lead?.id);
    return lead ? [lead, ...others.slice(0, 4)] : TEAM_MEMBERS.slice(0, 5);
  }, [record.course.instructor]);

  const lessonNotes = notes.filter((n) => n.lessonId === currentLesson.id);
  const currentReaction = reactionMap[currentLesson.id] ?? null;
  const isCompleted = Boolean(completedIds[currentLesson.id]);
  const progressPct = Math.min(100, Math.round((currentTime / totalDurationSec) * 100));

  const isModuleCompleted = (modIdx: number) => {
    const mod = allModules[modIdx];
    if (!mod) return false;
    const items = mod.groups.flatMap((g) => g.items);
    return items.length > 0 && items.every((i) => Boolean(completedIds[i.id]));
  };

  const getModuleAccess = (modIdx: number) =>
    checkModuleAccess({
      record,
      moduleIdx: modIdx,
      hasPaid,
      isPrevModuleCompleted: modIdx <= 0 ? true : isModuleCompleted(modIdx - 1),
    });

  const isModuleLocked = (modIdx: number) => !getModuleAccess(modIdx).allowed;

  const getLessonAccess = (itemId: string) => {
    const pos = flatItems.findIndex((e) => e.item.id === itemId);
    const entry = pos >= 0 ? flatItems[pos] : null;
    if (!entry) return { allowed: true, reason: 'ok' as const };
    return checkLessonAccess({
      record,
      moduleIdx: entry.moduleIdx,
      lessonPosition: pos,
      hasPaid,
      isPrevLessonCompleted:
        pos <= 0 ? true : Boolean(completedIds[flatItems[pos - 1].item.id]),
      isPrevModuleCompleted:
        entry.moduleIdx <= 0 ? true : isModuleCompleted(entry.moduleIdx - 1),
    });
  };

  const isLessonLocked = (itemId: string) => !getLessonAccess(itemId).allowed;

  const goToLesson = (modIdx: number, item: ModuleLessonItem) => {
    const modAccess = getModuleAccess(modIdx);
    if (!modAccess.allowed) {
      triggerToast(
        modAccess.reason === 'payment_required'
          ? t('paymentRequiredToast')
          : t('lockedModuleToast')
      );
      return;
    }
    const lessonAccess = getLessonAccess(item.id);
    if (!lessonAccess.allowed) {
      triggerToast(
        lessonAccess.reason === 'payment_required'
          ? t('paymentRequiredToast')
          : t('watchFullVideoToast')
      );
      return;
    }
    navigate(`/dashboard/${record.id}/module/${modIdx}/lesson/${item.id}`);
  };

  const handleGoNext = () => {
    if (
      strictVideoLock &&
      currentLesson.kind === 'video' &&
      !currentLesson.contentPending &&
      !completedIds[currentLesson.id]
    ) {
      triggerToast(t('watchFullVideoToast'));
      return;
    }
    const nextCompleted = { ...completedIds, [currentLesson.id]: true };
    if (!completedIds[currentLesson.id]) {
      setCompletedIds(nextCompleted);
      setDailyCompletedCount((prev) => prev + 1);
    }
    const prevDone =
      nextEntry.moduleIdx <= 0
        ? true
        : (allModules[nextEntry.moduleIdx - 1]?.groups
            .flatMap((g) => g.items)
            .every((i) => Boolean(nextCompleted[i.id])) ?? true);
    const nextAccess = checkModuleAccess({
      record,
      moduleIdx: nextEntry.moduleIdx,
      hasPaid,
      isPrevModuleCompleted: prevDone,
    });
    if (!nextAccess.allowed) {
      triggerToast(
        nextAccess.reason === 'payment_required'
          ? t('paymentRequiredToast')
          : t('lockedModuleToast')
      );
      return;
    }
    navigate(
      `/dashboard/${record.id}/module/${nextEntry.moduleIdx}/lesson/${nextEntry.item.id}`
    );
  };

  const toggleComplete = (itemId: string) => {
    const entry = flatItems.find((e) => e.item.id === itemId);
    if (strictVideoLock && entry?.item.kind === 'video' && !completedIds[itemId]) {
      triggerToast(t('watchFullVideoToast'));
      return;
    }
    if (isLessonLocked(itemId)) {
      triggerToast(t('watchFullVideoToast'));
      return;
    }
    setCompletedIds((prev) => {
      const nextVal = !prev[itemId];
      if (nextVal) {
        setDailyCompletedCount((c) => c + 1);
      }
      return { ...prev, [itemId]: nextVal };
    });
  };

  const cycleSpeed = () => {
    const speeds = [1, 1.25, 1.5, 2];
    const nextIdx = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
    setPlaybackSpeed(speeds[nextIdx]);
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
        id: `n-${Date.now()}`,
        lessonId: currentLesson.id,
        timeLabel: formatTimeSec(currentTime),
        text: clean,
      },
      ...prev,
    ]);
    setNoteInput('');
    triggerToast(t('savedNoteToast'));
  };

  const handleQuizSubmit = (event: FormEvent) => {
    event.preventDefault();
    const answeredCount = quizQuestions.filter((q) => selectedAnswers[q.id] !== undefined).length;
    if (answeredCount < quizQuestions.length) {
      triggerToast('Please answer every question before submitting.');
      return;
    }
    const correctCount = quizQuestions.filter(
      (q) => selectedAnswers[q.id] === q.correctIndex
    ).length;
    const scorePercent = Math.round((correctCount / quizQuestions.length) * 100);
    const passed = scorePercent >= 70;
    const submittedAt = new Date().toLocaleString(locale, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
    const ansArray = quizQuestions.map((q) => selectedAnswers[q.id] ?? 0);

    setSubmissions((prev) => ({
      ...prev,
      [currentLesson.id]: {
        answers: ansArray,
        scorePercent,
        submittedAt,
        passed,
      },
    }));
    setGradesMap((prev) => ({
      ...prev,
      [currentLesson.id]: scorePercent,
    }));
    if (passed || currentLesson.kind === 'practice') {
      if (!completedIds[currentLesson.id]) {
        setDailyCompletedCount((c) => c + 1);
      }
      setCompletedIds((prev) => ({ ...prev, [currentLesson.id]: true }));
    }
    setQuizActive(false);
    setShowFeedbackPanel('feedback');
    triggerToast(`${t('quizSubmittedToast')} (${scorePercent}%)`);
  };

  const getItemSubtitle = (item: ModuleLessonItem): string => {
    const formattedDuration =
      typeof item.durationSec === 'number'
        ? formatTimeSec(item.durationSec)
        : `${item.durationMin} min`;
    const pendingSuffix = item.contentPending ? ' · Pending' : '';
    if (item.kind === 'video') return `${t('videoType')} · ${formattedDuration}${pendingSuffix}`;
    if (item.kind === 'reading') return `${t('readingType')} · ${formattedDuration}${pendingSuffix}`;
    if (item.kind === 'text') return `${t('textLessonType')} · ${formattedDuration}${pendingSuffix}`;
    if (item.kind === 'lab') return `${t('labAppType')} · ${formattedDuration}${pendingSuffix}`;
    if (item.contentPending) {
      return `${item.kind === 'graded' ? t('gradedAssignment') : item.kind === 'peer' ? t('peerGradedAssignment') : 'Quiz'} · Pending`;
    }
    const grade = gradesMap[item.id];
    if (item.kind === 'peer') {
      const scoreLabel = typeof grade === 'number' ? `${grade}%` : '100%';
      return `${t('peerGradedAssignment')} · ${t('gradeLabel')}: ${scoreLabel}`;
    }
    if (item.kind === 'practice') {
      const status =
        typeof grade === 'number' ? `${t('gradeLabel')}: ${grade}%` : t('resultsPendingLabel');
      return `${t('practiceAssignment')} · ${status}`;
    }
    const scoreLabel = typeof grade === 'number' ? `${grade}%` : '100%';
    return `${t('gradedAssignment')} · ${t('gradeLabel')}: ${scoreLabel}`;
  };

  const getKindBadgeColor = (kind: LessonItemKind) => {
    if (kind === 'video') return 'text-amber-400';
    if (kind === 'reading') return 'text-sky-400';
    if (kind === 'text') return 'text-amber-300';
    if (kind === 'lab') return 'text-cyan-400';
    return 'text-emerald-400';
  };

  const activeGradeValue = gradesMap[currentLesson.id];
  const activeSubmission = submissions[currentLesson.id];
  const effectiveGradePercent =
    typeof activeGradeValue === 'number'
      ? activeGradeValue
      : currentLesson.kind === 'graded'
        ? 100
        : null;
  const isGradedPassed = effectiveGradePercent !== null && effectiveGradePercent >= 70;

  const submittedDateLabel =
    activeSubmission?.submittedAt ??
    new Date(2026, 0, 3, currentLesson.kind === 'graded' ? 13 : 13, currentLesson.kind === 'graded' ? 11 : 6).toLocaleString(
      locale,
      { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }
    );

  const dueDateLabel = new Date(2026, 0, 15, 7, 59).toLocaleString(locale, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const renderSidebarContent = (isMobileDrawer = false) => (
    <div className="flex h-full flex-col">
      {/* Sidebar Header: Course Title + Close button */}
      <div className="flex items-start justify-between gap-2 border-b border-white/[0.08] px-4 py-4">
        <Link
          to={`/dashboard/${record.id}`}
          className="font-display text-[16px] font-semibold leading-snug text-white transition-colors hover:text-amber-400"
        >
          {record.course.title}
        </Link>
        <button
          type="button"
          onClick={() =>
            isMobileDrawer ? setMobileSidebarOpen(false) : setSidebarOpen(false)
          }
          aria-label={t('closeSidebar')}
          className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Today's Goal Card */}
      <div className="border-b border-white/[0.06] p-3.5">
        <div className="rounded-xl border border-white/[0.1] bg-[#16161C] p-3.5">
          <button
            type="button"
            onClick={() => setGoalExpanded((prev) => !prev)}
            className="flex w-full items-center justify-between gap-2 text-left"
          >
            <div>
              <p className="text-[12.5px] font-semibold text-white">
                {t('todaysGoal')} · {Math.min(dailyCompletedCount, 3)}/3 {t('itemsLabel')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <GoalPieIndicator count={dailyCompletedCount} target={3} />
              {goalExpanded ? (
                <ChevronUp className="h-4 w-4 text-zinc-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-zinc-400" />
              )}
            </div>
          </button>
          {goalExpanded && (
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-zinc-400">
              {dailyCompletedCount >= 3 ? t('goalCompleteSubtitle') : t('goalSubtitle')}
            </p>
          )}
        </div>
      </div>

      {/* Scrollable Module & Lesson Accordions */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3">
        {courseRules.requiresPaymentAfterTrial && !hasPaid && (
          <div className="mb-3 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3">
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
        {allModules.map((mod) => {
          const isOpen = expandedModules[mod.moduleIdx] ?? false;
          const modAccess = getModuleAccess(mod.moduleIdx);
          const modLocked = !modAccess.allowed;
          const needsPayment = modAccess.reason === 'payment_required';
          const modDone = isModuleCompleted(mod.moduleIdx);
          return (
            <div key={mod.moduleIdx} className="mb-2 border-b border-white/[0.05] pb-2 last:border-b-0">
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
                  setExpandedModules((prev) => ({
                    ...prev,
                    [mod.moduleIdx]: !isOpen,
                  }));
                }}
                title={
                  needsPayment
                    ? t('paymentRequiredToast')
                    : modLocked
                      ? t('completePreviousHint')
                      : mod.moduleTitle
                }
                className={`flex w-full items-start justify-between gap-2 rounded-lg px-2 py-2 text-left transition-colors ${
                  modLocked ? 'text-zinc-500 hover:bg-white/[0.02]' : 'hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  {modLocked ? (
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        needsPayment
                          ? 'bg-amber-400/15 text-amber-300'
                          : 'bg-white/[0.08] text-zinc-300'
                      }`}
                    >
                      <Lock className="h-3.5 w-3.5" />
                    </span>
                  ) : modDone ? (
                    <CheckCircle2 className="mt-1 h-4.5 w-4.5 shrink-0 text-emerald-400" />
                  ) : (
                    <Circle className="mt-1 h-4.5 w-4.5 shrink-0 text-amber-400/80" />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`font-mono text-[11px] font-medium ${
                        needsPayment ? 'text-amber-400/90' : 'text-zinc-500'
                      }`}
                    >
                      {t('moduleWord')} {mod.moduleIdx + 1}
                      {needsPayment
                        ? ` · ${t('paymentLockedLabel')}`
                        : modLocked
                          ? ` · ${t('moduleLockedLabel')}`
                          : ''}
                    </p>
                    <p
                      className={`mt-0.5 text-[13px] font-semibold leading-snug ${
                        modLocked ? 'text-zinc-400' : 'text-white'
                      }`}
                    >
                      {mod.moduleTitle}
                    </p>
                  </div>
                </div>
                {!modLocked &&
                  (isOpen ? (
                    <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-zinc-400" />
                  ) : (
                    <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-zinc-400" />
                  ))}
              </button>

              {isOpen && !modLocked && (
                <div className="mt-1.5 space-y-3">
                  {mod.groups.map((group) => (
                    <div key={group.id}>
                      <p className="px-2 pb-1.5 text-[11px] font-medium leading-snug text-zinc-400">
                        {group.title}
                      </p>
                      <ul className="space-y-0.5">
                        {group.items.map((item) => {
                          const isCurrent = item.id === currentLesson.id;
                          const done = Boolean(completedIds[item.id]);
                          const lessonLocked = isLessonLocked(item.id);
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => goToLesson(mod.moduleIdx, item)}
                                title={lessonLocked ? t('watchFullVideoToast') : item.title}
                                className={`flex w-full items-start gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                                  lessonLocked
                                    ? 'cursor-not-allowed border-transparent text-zinc-500 opacity-70'
                                    : isCurrent
                                      ? 'border-amber-400/50 bg-amber-400/12 text-white'
                                      : 'border-transparent text-zinc-300 hover:bg-white/[0.04] hover:text-white'
                                }`}
                              >
                                <span
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleComplete(item.id);
                                  }}
                                  className="mt-0.5 shrink-0"
                                >
                                  {lessonLocked ? (
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/[0.08] text-zinc-300">
                                      <Lock className="h-3 w-3" />
                                    </span>
                                  ) : done ? (
                                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                                  ) : (
                                    <Circle className="h-4 w-4 text-zinc-600 hover:text-amber-400" />
                                  )}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span
                                    className={`block text-[12.5px] leading-snug ${
                                      lessonLocked
                                        ? 'font-medium text-zinc-400'
                                        : isCurrent
                                          ? 'font-semibold text-white'
                                          : 'font-medium text-zinc-200'
                                    }`}
                                  >
                                    {item.title}
                                  </span>
                                  <span className="mt-0.5 block text-[11px] text-zinc-400 tabular-nums">
                                    {getItemSubtitle(item)}
                                    {lessonLocked ? ` · ${t('lessonLockedBadge')}` : ''}
                                  </span>
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="ch-light-theme flex min-h-screen flex-col bg-[#FFFFFF] text-slate-900">
      {/* FOCUSED MINIMAL TOP BAR matching reference screenshots */}
      <header className="sticky top-0 z-40 flex h-[60px] shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#09090B]/95 px-4 backdrop-blur-xl sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          {/* Open sidebar toggle when collapsed or on mobile */}
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label={t('openSidebar')}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#111114] text-zinc-300 hover:border-amber-400/50 hover:text-amber-400 lg:hidden"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>

          {!sidebarOpen && (
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label={t('openSidebar')}
              className="hidden h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#111114] text-zinc-300 hover:border-amber-400/50 hover:text-amber-400 lg:inline-flex"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}

          <Link
            to="/"
            className="inline-flex shrink-0 items-center font-display text-lg font-semibold tracking-tight text-white"
          >
            <span>ClassHarmony</span>
            <span className="ml-1 text-amber-400">(CH+)</span>
          </Link>

          <span className="hidden h-5 w-px bg-white/12 sm:block" aria-hidden="true" />
          <span className="hidden truncate font-mono text-[11px] font-medium tracking-wider text-zinc-400 sm:block">
            {record.partnerName}
          </span>

          <Link
            to={`/dashboard/${record.id}`}
            className="ml-1 hidden items-center gap-1.5 rounded-lg border border-white/10 bg-[#111114] px-2.5 py-1 text-[11.5px] font-medium text-zinc-300 transition-colors hover:border-amber-400/50 hover:text-amber-400 md:inline-flex"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>{t('backToCourse')}</span>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => triggerToast(`${t('helpCenter')}: Press T for Theater Mode on video lessons.`)}
            aria-label={t('helpCenter')}
            className="hidden h-8 w-8 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white sm:inline-flex"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={openLanguageModal}
            aria-label={t('changeLanguage')}
            title={t('changeLanguage')}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/10 bg-[#111114] px-2.5 text-[11px] font-medium text-zinc-300 transition-colors hover:border-amber-400/50 hover:text-amber-400"
          >
            <Globe className="h-3.5 w-3.5" />
            <span className="font-mono">{shortCode}</span>
          </button>
          <ProfileMenu
            initials={activeUser.initials}
            userName={activeUser.name}
            onNotify={triggerToast}
          />
        </div>
      </header>

      {/* BODY LAYOUT: Left Collapsible Sidebar + Main Stage + Optional Right Utility Rail */}
      <div className="flex min-h-0 flex-1">
        {/* Desktop Collapsible Left Sidebar */}
        {sidebarOpen && (
          <aside className="hidden w-[300px] shrink-0 border-r border-white/[0.08] bg-[#111114] lg:sticky lg:top-[60px] lg:block lg:h-[calc(100vh-60px)]">
            {renderSidebarContent(false)}
          </aside>
        )}

        {/* Mobile Drawer Sidebar */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <aside className="relative z-10 h-full w-[300px] max-w-[85vw] border-r border-white/10 bg-[#111114] shadow-2xl">
              {renderSidebarContent(true)}
            </aside>
          </div>
        )}

        {/* CENTER CONTENT + OPTIONAL RIGHT RAIL */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-w-0 flex-1">
            {/* MAIN LESSON STAGE */}
            <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:px-10">
              {currentLesson.contentPending && (
                <div className="mx-auto max-w-[780px] rounded-2xl border border-white/10 bg-[#111114] p-8 sm:p-10">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                    <span>{record.course.title}</span>
                    <span>·</span>
                    <span className="text-amber-400">
                      {currentLesson.kind === 'video'
                        ? t('videoType')
                        : currentLesson.kind === 'reading'
                          ? t('readingType')
                          : 'Quiz'}
                    </span>
                    {(currentLesson.kind === 'video' || currentLesson.kind === 'reading') && (
                      <>
                        <span>·</span>
                        <span className="tabular-nums">
                          {typeof currentLesson.durationSec === 'number'
                            ? formatTimeSec(currentLesson.durationSec)
                            : `${currentLesson.durationMin} min`}
                        </span>
                      </>
                    )}
                  </div>
                  <h1 className="mt-3 font-display text-2xl font-semibold text-white sm:text-3xl">
                    {currentLesson.title}
                  </h1>
                  <div className="mt-6 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-10 text-center">
                    <p className="text-sm font-medium text-zinc-200">
                      Content not added yet
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                      This topic is registered in the course outline. Video media, reading material, or quiz questions can be attached here when ready.
                    </p>
                  </div>
                </div>
              )}

              {/* ============================================= */}
              {/* 1. VIDEO LESSON VIEW (Screenshots 1 & 2)      */}
              {/* ============================================= */}
              {!currentLesson.contentPending && currentLesson.kind === 'video' && (
                <div className={`mx-auto ${theaterMode ? 'max-w-full' : 'max-w-[960px]'}`}>
                  {activeSlideshowSlides ? (
                    <SlideshowVideoPlayer
                      key={currentLesson.id}
                      slides={activeSlideshowSlides}
                      courseTitle={record.course.title}
                      lessonTitle={currentLesson.title}
                      instructorName={record.course.instructor}
                      language={locale}
                      isCompleted={isCurrentCompleted}
                      strictVideoLock={strictVideoLock}
                      skipLockEnabled={skipLockEnabled}
                      theaterMode={theaterMode}
                      onToggleSkipLock={() =>
                        setSkipLockEnabled((prev) => {
                          const next = !prev;
                          triggerToast(next ? t('skipLockedLabel') : t('skipUnlockedLabel'));
                          return next;
                        })
                      }
                      onToggleTheaterMode={() => setTheaterMode((prev) => !prev)}
                      onComplete={() => {
                        setCompletedIds((prev) =>
                          prev[currentLesson.id]
                            ? prev
                            : { ...prev, [currentLesson.id]: true }
                        );
                        setDailyCompletedCount((c) => c + 1);
                        triggerToast(t('videoCompletedToast'));
                      }}
                      onNotify={triggerToast}
                      onSlideStateChange={({ slideIndex }) => setSlideshowSlideIdx(slideIndex)}
                      jumpRequest={slideshowJumpRequest}
                    />
                  ) : (
                  <>
                  {/* Video Player Frame */}
                  <div
                    ref={playerContainerRef}
                    className={`relative overflow-hidden rounded-2xl border border-white/12 bg-[#0D0D12] shadow-2xl shadow-black/60 transition-all ${
                      miniPlayer ? 'mx-auto max-w-[540px]' : 'w-full'
                    }`}
                  >
                    {/* 16:9 Studio Presentation Canvas */}
                    <div
                      className="relative aspect-video w-full cursor-pointer select-none overflow-hidden bg-gradient-to-br from-[#16161D] via-[#0E0E13] to-[#09090B]"
                      onClick={() => setIsPlaying((prev) => !prev)}
                    >
                      {/* Subtle ambient amber stage light */}
                      <div
                        className="pointer-events-none absolute inset-0 opacity-35"
                        style={{
                          background:
                            'radial-gradient(ellipse at 50% 0%, rgba(245,158,11,0.22), transparent 62%)',
                        }}
                        aria-hidden="true"
                      />

                      {/* Lecture Slide Content: Subject Matter Experts Panel */}
                      <div className="relative z-10 flex h-full flex-col justify-between p-5 pb-20 sm:p-8 sm:pb-24">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-400">
                              {record.partnerName} · {t('moduleWord')} {activeModuleIdx + 1}
                            </p>
                            <h2 className="mt-1 font-display text-lg font-semibold text-white sm:text-2xl md:text-3xl">
                              Subject Matter Experts &amp; Faculty
                            </h2>
                          </div>
                          {audioBoostEnabled && (
                            <span className="hidden rounded-full border border-emerald-400/30 bg-emerald-400/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-300 sm:inline-flex">
                              {t('autoBoostOn')}
                            </span>
                          )}
                        </div>

                        {/* Top Row of Experts (2 featured) */}
                        <div className="my-auto grid grid-cols-2 gap-4 pt-3 sm:grid-cols-3 sm:gap-5 md:grid-cols-5">
                          {facultyExperts.map((member, idx) => {
                            const isSpotlight = idx === Math.floor((currentTime / 40) % facultyExperts.length);
                            return (
                              <div
                                key={member.id}
                                className={`flex flex-col items-center text-center transition-all duration-300 ${
                                  idx >= 3 ? 'hidden md:flex' : idx >= 2 ? 'hidden sm:flex' : 'flex'
                                } ${isSpotlight && isPlaying ? 'scale-105' : 'opacity-90'}`}
                              >
                                <div
                                  className={`aspect-square w-16 overflow-hidden rounded-xl border-2 bg-[#18181D] shadow-lg sm:w-20 lg:w-24 ${
                                    isSpotlight && isPlaying
                                      ? 'border-amber-400 shadow-amber-500/25'
                                      : 'border-white/20'
                                  }`}
                                >
                                  <img
                                    src={member.photoUrl}
                                    alt={member.name}
                                    className="h-full w-full object-cover object-top"
                                  />
                                </div>
                                <p className="mt-2 line-clamp-1 font-display text-[11px] font-semibold text-white sm:text-xs">
                                  {member.name}
                                </p>
                                <p className="line-clamp-2 text-[10px] leading-tight text-zinc-400">
                                  {member.role}
                                </p>
                              </div>
                            );
                          })}
                        </div>

                        {/* Live Subtitles Caption Bar */}
                        {subtitlesOn && (
                          <div className="mx-auto max-w-2xl rounded-lg bg-black/75 px-4 py-1.5 text-center text-xs leading-snug text-zinc-100 backdrop-blur-sm sm:text-[13px]">
                            <span className="font-semibold text-amber-400">
                              {activeCue.speaker}:{' '}
                            </span>
                            {activeCue.text}
                          </div>
                        )}
                      </div>

                      {/* Dismissible "Is this video too quiet?" Floating Card */}
                      {showQuietPrompt && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-3 top-3 z-20 flex max-w-[300px] items-start gap-2.5 rounded-xl border border-white/15 bg-[#111116]/95 p-3 shadow-2xl backdrop-blur-md sm:right-4 sm:top-4"
                        >
                          <Headphones className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                          <div className="min-w-0 flex-1">
                            <p className="text-[12px] font-semibold text-white">
                              {t('quietAudioTitle')}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                              {t('quietAudioDesc')}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setAudioBoostEnabled(true);
                              setMuted(false);
                              setShowQuietPrompt(false);
                              triggerToast(t('autoBoostOn'));
                            }}
                            className="shrink-0 rounded-lg border border-amber-400/50 bg-amber-400/12 px-2.5 py-1 text-[11px] font-semibold text-amber-300 transition-colors hover:bg-amber-400 hover:text-[#09090B]"
                          >
                            {t('enableBtn')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowQuietPrompt(false)}
                            aria-label="Dismiss audio prompt"
                            className="text-zinc-500 hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Centered Play Overlay when paused */}
                      {!isPlaying && (
                        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/25">
                          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/25 bg-[#09090B]/75 text-white shadow-2xl backdrop-blur-sm transition-transform sm:h-20 sm:w-20">
                            <Play className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" />
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Video Bottom Control Bar */}
                    <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#09090B] via-[#09090B]/92 to-transparent px-4 pb-3 pt-7">
                      {/* Interactive Scrubber with max-watched horizon when skip-locked */}
                      <div className="relative mb-2.5 flex items-center">
                        <div className="relative h-1 w-full overflow-hidden rounded-full bg-white/20">
                          {isFirstWatchLocked && maxWatchedForCurrent > 0 && (
                            <div
                              className="absolute inset-y-0 left-0 rounded-full bg-white/30"
                              style={{
                                width: `${Math.min(100, Math.round((maxWatchedForCurrent / totalDurationSec) * 100))}%`,
                              }}
                            />
                          )}
                          <div
                            className="relative h-full rounded-full bg-amber-400 transition-all"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={totalDurationSec}
                          value={currentTime}
                          onChange={(e) => handleVideoSeek(Number(e.target.value))}
                          aria-label="Seek video progress"
                          className={`absolute inset-0 h-4 w-full opacity-0 ${
                            isFirstWatchLocked ? 'cursor-not-allowed' : 'cursor-pointer'
                          }`}
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-zinc-200">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <button
                            type="button"
                            onClick={() => setIsPlaying((prev) => !prev)}
                            aria-label={isPlaying ? 'Pause' : 'Play'}
                            className="rounded-lg p-1.5 hover:bg-white/10 hover:text-amber-400"
                          >
                            {isPlaying ? (
                              <Pause className="h-4.5 w-4.5" />
                            ) : (
                              <Play className="h-4.5 w-4.5 fill-current" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setMuted((prev) => !prev)}
                            aria-label={muted ? 'Unmute' : 'Mute'}
                            className="rounded-lg p-1.5 hover:bg-white/10 hover:text-amber-400"
                          >
                            {muted ? (
                              <VolumeX className="h-4.5 w-4.5 text-rose-400" />
                            ) : (
                              <Volume2 className="h-4.5 w-4.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleVideoSeek(currentTime - 10)}
                            aria-label="Rewind 10 seconds"
                            className="rounded-lg p-1.5 hover:bg-white/10 hover:text-amber-400"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </button>
                          <span className="font-mono text-xs tabular-nums text-zinc-300">
                            {formatTimeSec(currentTime)} / {formatTimeSec(totalDurationSec)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleVideoSeek(currentTime + 10)}
                            aria-label="Forward 10 seconds"
                            title={
                              isFirstWatchLocked && currentTime >= maxWatchedForCurrent
                                ? t('skipLockedToast')
                                : 'Forward 10 seconds'
                            }
                            className={`rounded-lg p-1.5 transition-colors ${
                              isFirstWatchLocked && currentTime >= maxWatchedForCurrent
                                ? 'cursor-not-allowed text-zinc-600 hover:bg-white/5'
                                : 'hover:bg-white/10 hover:text-amber-400'
                            }`}
                          >
                            <RotateCw className="h-4 w-4" />
                          </button>
                          <span
                            className={`hidden font-mono text-[10px] tabular-nums sm:inline-block ${
                              isCurrentCompleted ? 'text-emerald-400' : 'text-zinc-500'
                            }`}
                          >
                            {progressPct}%
                          </span>
                        </div>

                        <div className="relative flex items-center gap-1.5 sm:gap-2.5">
                          {strictVideoLock && !isCurrentCompleted ? (
                            <span
                              title={t('strictVideoTooltip')}
                              className="inline-flex items-center gap-1 rounded-md border border-amber-400/45 bg-amber-400/15 px-2 py-1 text-[11px] font-medium text-amber-300"
                            >
                              <Lock className="h-3.5 w-3.5" />
                              <span className="hidden lg:inline">{t('strictVideoLockLabel')}</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setSkipLockEnabled((prev) => {
                                  const next = !prev;
                                  triggerToast(
                                    next ? t('skipLockedLabel') : t('skipUnlockedLabel')
                                  );
                                  return next;
                                });
                              }}
                              title={
                                isFirstWatchLocked
                                  ? t('skipLockedTooltip')
                                  : t('skipUnlockedTooltip')
                              }
                              aria-label={
                                isFirstWatchLocked
                                  ? t('skipLockedTooltip')
                                  : t('skipUnlockedTooltip')
                              }
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                                isFirstWatchLocked
                                  ? 'border-amber-400/40 bg-amber-400/12 text-amber-300 hover:bg-amber-400/20'
                                  : 'border-white/10 bg-white/[0.04] text-zinc-400 hover:border-white/25 hover:text-white'
                              }`}
                            >
                              {isFirstWatchLocked ? (
                                <Lock className="h-3.5 w-3.5" />
                              ) : (
                                <Unlock className="h-3.5 w-3.5" />
                              )}
                              <span className="hidden lg:inline">
                                {isFirstWatchLocked
                                  ? t('skipLockedLabel')
                                  : t('skipUnlockedLabel')}
                              </span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={cycleSpeed}
                            className="rounded-md px-2 py-1 font-mono text-xs font-semibold hover:bg-white/10 hover:text-amber-400"
                          >
                            {playbackSpeed}x
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowSettingsMenu((prev) => !prev)}
                            aria-label="Player settings"
                            className="rounded-lg p-1.5 hover:bg-white/10 hover:text-amber-400"
                          >
                            <Settings className="h-4 w-4" />
                          </button>
                          {showSettingsMenu && (
                            <div className="absolute bottom-10 right-0 z-30 w-48 rounded-xl border border-white/15 bg-[#141418] p-2 shadow-2xl">
                              <button
                                type="button"
                                onClick={() => setSubtitlesOn((prev) => !prev)}
                                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-white/[0.06]"
                              >
                                <span>{t('subtitlesLabel')}</span>
                                <span
                                  className={`font-semibold ${
                                    subtitlesOn ? 'text-amber-400' : 'text-zinc-500'
                                  }`}
                                >
                                  {subtitlesOn ? 'ON' : 'OFF'}
                                </span>
                              </button>
                              <div className="flex items-center justify-between px-3 py-2 text-xs text-zinc-400">
                                <span>Quality</span>
                                <span className="font-mono text-zinc-200">1080p HD</span>
                              </div>
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => setMiniPlayer((prev) => !prev)}
                            title={t('miniPlayer')}
                            aria-label={t('miniPlayer')}
                            className={`hidden rounded-lg p-1.5 hover:bg-white/10 sm:inline-flex ${
                              miniPlayer ? 'text-amber-400' : ''
                            }`}
                          >
                            <PictureInPicture2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setTheaterMode((prev) => !prev)}
                            title={`${t('theaterMode')} (T)`}
                            aria-label={t('theaterMode')}
                            className={`hidden rounded-lg p-1.5 hover:bg-white/10 md:inline-flex ${
                              theaterMode ? 'text-amber-400' : ''
                            }`}
                          >
                            <RectangleHorizontal className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={toggleFullscreen}
                            title={t('fullscreenLabel')}
                            aria-label={t('fullscreenLabel')}
                            className="rounded-lg p-1.5 hover:bg-white/10 hover:text-amber-400"
                          >
                            {isFullscreen ? (
                              <Minimize2 className="h-4 w-4" />
                            ) : (
                              <Maximize2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  </>
                  )}

                  {/* Title Row + Save Note + Reactions */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className={`font-mono text-[11px] uppercase tracking-wider ${getKindBadgeColor(currentLesson.kind)}`}>
                        {t('videoType')} · {currentLesson.durationMin} min
                      </p>
                      <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-white sm:text-[26px]">
                        {currentLesson.title}
                      </h1>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadTranscript}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#141418] px-3.5 py-2 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/[0.08] hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download transcript</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRightRailTab('notes')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-400/10 px-3.5 py-2 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-400 hover:text-[#09090B]"
                      >
                        <StickyNote className="h-3.5 w-3.5" />
                        <span>{t('saveNoteBtn')}</span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-white/[0.08] pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setReactionMap((prev) => ({
                          ...prev,
                          [currentLesson.id]: currentReaction === 'like' ? null : 'like',
                        }));
                        triggerToast(t('likedToast'));
                      }}
                      aria-label="Like lesson"
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                        currentReaction === 'like'
                          ? 'border-amber-400/50 bg-amber-400/15 text-amber-400'
                          : 'border-white/10 bg-[#111114] text-zinc-400 hover:text-white'
                      }`}
                    >
                      <ThumbsUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReactionMap((prev) => ({
                          ...prev,
                          [currentLesson.id]: currentReaction === 'dislike' ? null : 'dislike',
                        }));
                        triggerToast(t('dislikedToast'));
                      }}
                      aria-label="Dislike lesson"
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                        currentReaction === 'dislike'
                          ? 'border-rose-400/50 bg-rose-400/15 text-rose-400'
                          : 'border-white/10 bg-[#111114] text-zinc-400 hover:text-white'
                      }`}
                    >
                      <ThumbsDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerToast(t('issueReportedToast'))}
                      aria-label={t('reportIssue')}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#111114] px-3 text-xs text-zinc-400 transition-colors hover:text-white"
                    >
                      <Flag className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{t('reportIssue')}</span>
                    </button>
                  </div>
                </div>
              )}

              {!currentLesson.contentPending && currentLesson.kind === 'video' && (() => {
                const activeUserId = user?.id ?? activeUser.email;
                const bucketKey = `${activeUserId}::${record.id}::${currentLesson.id}`;
                const userVideoComments = privateCommentsByKey[bucketKey] ?? [];
                return (
                  <PrivateLessonComments
                    userId={activeUserId}
                    userName={activeUser.name}
                    userInitials={activeUser.initials}
                    courseId={record.id}
                    lessonId={currentLesson.id}
                    comments={userVideoComments}
                    onSaveComment={(entry) =>
                      setPrivateCommentsByKey((prev) => ({
                        ...prev,
                        [bucketKey]: [entry, ...(prev[bucketKey] ?? [])],
                      }))
                    }
                    onUpdateComment={(commentId, nextText) =>
                      setPrivateCommentsByKey((prev) => ({
                        ...prev,
                        [bucketKey]: (prev[bucketKey] ?? []).map((item) =>
                          item.id === commentId
                            ? { ...item, text: nextText, edited: true }
                            : item
                        ),
                      }))
                    }
                    onDeleteComment={(commentId) =>
                      setPrivateCommentsByKey((prev) => ({
                        ...prev,
                        [bucketKey]: (prev[bucketKey] ?? []).filter(
                          (item) => item.id !== commentId
                        ),
                      }))
                    }
                    onNotify={triggerToast}
                  />
                );
              })()}

              {/* ============================================= */}
              {/* 2. SUMMARY / READING VIEW (Screenshot 3)      */}
              {/* ============================================= */}
              {!currentLesson.contentPending && currentLesson.kind === 'text' && (
                <InteractiveTextLesson
                  lessonTitle={currentLesson.title}
                  moduleTitle={activeModuleTitle}
                  instructorName={record.course.instructor}
                  instructorPhotoUrl={facultyExperts[0]?.photoUrl}
                  data={interactiveTextData}
                  isCompleted={isCompleted}
                  onCompleteLesson={() => {
                    if (!completedIds[currentLesson.id]) {
                      setDailyCompletedCount((c) => c + 1);
                      setCompletedIds((prev) => ({
                        ...prev,
                        [currentLesson.id]: true,
                      }));
                      triggerToast(
                        `${currentLesson.title}: ${t('completedStatus')} — next quiz unlocked!`
                      );
                    }
                  }}
                  onContinueNext={handleGoNext}
                  onNotify={triggerToast}
                />
              )}

              {!currentLesson.contentPending &&
                currentLesson.kind === 'reading' &&
                record.id === 'business-plan-development-v1' &&
                currentLesson.id === 'bpd-v1-l2' && (
                  <StructuringPlanLesson
                    courseTitle={record.course.title}
                    lessonTitle={currentLesson.title}
                    instructorName={record.course.instructor}
                    isCompleted={isCompleted}
                    onComplete={() => {
                      if (!completedIds[currentLesson.id]) {
                        setDailyCompletedCount((c) => c + 1);
                      }
                      setCompletedIds((prev) => ({
                        ...prev,
                        [currentLesson.id]: true,
                      }));
                    }}
                    onStartNextQuiz={() =>
                      navigate(
                        `/dashboard/${record.id}/module/${activeModuleIdx}/lesson/bpd-v1-q2`
                      )
                    }
                    onNotify={triggerToast}
                  />
                )}

              {!currentLesson.contentPending &&
                currentLesson.kind === 'reading' &&
                !(
                  record.id === 'business-plan-development-v1' &&
                  currentLesson.id === 'bpd-v1-l2'
                ) && (
                <article className="mx-auto max-w-[780px] rounded-2xl border border-white/[0.08] bg-[#111114] p-6 sm:p-10">
                  <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                    {currentLesson.title}
                  </h1>

                  {/* Server-Powered Audio Narration Bar with live word highlighting */}
                  <div className="mt-7 flex items-center gap-3 rounded-2xl border border-amber-400/40 bg-[#0D0D12] px-4 py-3 sm:gap-4 sm:px-5">
                    <button
                      type="button"
                      disabled={readingNarration.isLoading}
                      onClick={readingNarration.togglePlay}
                      aria-label={readingNarration.isPlaying ? 'Pause narration' : 'Play narration'}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-[#16161C] text-white transition-colors hover:border-amber-400/60 hover:text-amber-400 disabled:opacity-70"
                    >
                      {readingNarration.isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                      ) : readingNarration.isPlaying ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                      )}
                    </button>

                    <span className="shrink-0 font-mono text-xs text-zinc-300 tabular-nums">
                      {formatTimeSec(readingNarration.currentTime)} /{' '}
                      {formatTimeSec(readingNarration.duration || totalDurationSec)}
                    </span>

                    <div className="relative flex flex-1 items-center">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                        <div
                          className="h-full rounded-full bg-amber-400 transition-all"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round(
                                (readingNarration.currentTime /
                                  Math.max(1, readingNarration.duration || totalDurationSec)) *
                                  100
                              )
                            )}%`,
                          }}
                        />
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={readingNarration.duration || totalDurationSec}
                        step={0.1}
                        value={readingNarration.currentTime}
                        onChange={(e) => readingNarration.seek(Number(e.target.value))}
                        aria-label={t('audioNarration')}
                        className="absolute inset-0 h-5 w-full cursor-pointer opacity-0"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={readingNarration.cycleSpeed}
                      className="shrink-0 rounded-md px-1.5 py-1 font-mono text-xs font-semibold text-zinc-200 hover:text-amber-400"
                    >
                      {readingNarration.playbackSpeed}x
                    </button>
                    <button
                      type="button"
                      onClick={readingNarration.toggleMute}
                      aria-label={readingNarration.muted ? 'Unmute' : 'Mute'}
                      className="shrink-0 text-zinc-300 hover:text-amber-400"
                    >
                      {readingNarration.muted ? (
                        <VolumeX className="h-4 w-4 text-rose-400" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerToast(
                          `${t('audioNarration')}: ${readingNarration.playbackSpeed}x server voice.`
                        )
                      }
                      aria-label="Audio settings"
                      className="hidden shrink-0 text-zinc-400 hover:text-white sm:inline-flex"
                    >
                      <Settings className="h-4 w-4" />
                    </button>
                  </div>

                  {readingNarration.error && (
                    <p className="mt-3 text-xs text-rose-400">{readingNarration.error}</p>
                  )}

                  {/* Reading Body Prose with real-time word-by-word highlight */}
                  <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-zinc-300">
                    <p className="font-medium text-white">{t('inThisLesson')}</p>
                    <p>
                      <HighlightedNarrationText
                        text={readingContent.intro}
                        startOffset={readingNarrationSegments.introOffset}
                        activeWordIndex={readingNarration.activeWordIndex}
                        isActivePlayback={
                          readingNarration.isPlaying || readingNarration.currentTime > 0
                        }
                        onWordClick={readingNarration.seekToWord}
                      />
                    </p>
                    <ul className="list-disc space-y-3 pl-6 text-zinc-300 marker:text-amber-400">
                      {readingContent.bullets.map((bullet, bIdx) => (
                        <li key={bullet}>
                          <HighlightedNarrationText
                            text={bullet}
                            startOffset={readingNarrationSegments.bulletOffsets[bIdx]}
                            activeWordIndex={readingNarration.activeWordIndex}
                            isActivePlayback={
                              readingNarration.isPlaying || readingNarration.currentTime > 0
                            }
                            onWordClick={readingNarration.seekToWord}
                          />
                        </li>
                      ))}
                    </ul>
                    {readingContent.paragraphs.map((para, pIdx) => (
                      <p key={para}>
                        <HighlightedNarrationText
                          text={para}
                          startOffset={readingNarrationSegments.paraOffsets[pIdx]}
                          activeWordIndex={readingNarration.activeWordIndex}
                          isActivePlayback={
                            readingNarration.isPlaying || readingNarration.currentTime > 0
                          }
                          onWordClick={readingNarration.seekToWord}
                        />
                      </p>
                    ))}
                  </div>

                  {/* Bottom Reading Actions */}
                  <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-white/[0.08] pt-6">
                    <button
                      type="button"
                      onClick={handleGoNext}
                      className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-amber-400"
                    >
                      {t('goToNextItem')}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleComplete(currentLesson.id)}
                      className={`inline-flex items-center gap-2 text-sm font-semibold transition-colors ${
                        isCompleted
                          ? 'text-emerald-400 hover:text-emerald-300'
                          : 'text-zinc-400 hover:text-amber-400'
                      }`}
                    >
                      <Check className="h-4 w-4" />
                      <span>
                        {isCompleted ? t('completedStatus') : t('markAsComplete')}
                      </span>
                    </button>
                  </div>
                </article>
              )}

              {/* ============================================= */}
              {/* 3. PRACTICE & GRADED QUIZ (Screenshots 4 & 5) */}
              {/* ============================================= */}
              {!currentLesson.contentPending && (currentLesson.kind === 'practice' || currentLesson.kind === 'graded') && (
                <div className="mx-auto max-w-[880px] space-y-4">
                  {/* Update Notice Banner for Graded Quiz (Screenshot 5) */}
                  {currentLesson.kind === 'graded' && (
                    <div className="flex items-start gap-3 rounded-xl border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <span>{t('assessmentUpdatedNotice')}</span>
                    </div>
                  )}

                  {/* Main Assessment Card */}
                  <section className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[#111114] shadow-2xl shadow-black/40">
                    {/* Hero Banner Header */}
                    <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] bg-gradient-to-br from-[#191820] via-[#14141B] to-[#0E0E12] p-6 sm:flex-row sm:items-center sm:p-9">
                      <div className="max-w-lg">
                        <p className="font-mono text-xs font-medium tracking-wider text-amber-400">
                          {currentLesson.kind === 'graded'
                            ? t('gradedAssignment')
                            : t('practiceAssignment')}
                        </p>
                        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                          {currentLesson.title}
                        </h1>

                        {currentLesson.kind === 'graded' && (
                          <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                            {t('integrityNotice')}{' '}
                            <button
                              type="button"
                              onClick={() => setShowIntegrityModal(true)}
                              className="font-medium text-amber-400 underline underline-offset-2 hover:text-amber-300"
                            >
                              {t('integrityPolicy')}
                            </button>
                          </p>
                        )}

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                          {currentLesson.kind === 'graded' ? (
                            <>
                              {isQuizLockedByPrereq && prerequisiteEntry ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    navigate(
                                      `/dashboard/${record.id}/module/${prerequisiteEntry.moduleIdx}/lesson/${prerequisiteEntry.item.id}`
                                    )
                                  }
                                  className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-amber-300"
                                >
                                  <span>Go to lesson</span>
                                  <ArrowRight className="h-4 w-4" />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={handleGoNext}
                                  className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-amber-400"
                                >
                                  {t('goToNextItem')}
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={isQuizLockedByPrereq}
                                onClick={() => {
                                  if (isQuizLockedByPrereq && prerequisiteEntry) {
                                    triggerToast(
                                      `Complete "${prerequisiteEntry.item.title}" before starting ${currentLesson.title}.`
                                    );
                                    return;
                                  }
                                  setQuizActive(true);
                                  setShowFeedbackPanel('none');
                                }}
                                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                                  isQuizLockedByPrereq
                                    ? 'cursor-not-allowed border border-white/10 bg-white/[0.04] text-zinc-500'
                                    : 'text-amber-400 hover:bg-amber-400/10 hover:text-amber-300'
                                }`}
                              >
                                {isQuizLockedByPrereq && <Lock className="h-3.5 w-3.5" />}
                                <span>
                                  {activeSubmission ? t('retakeAssignment') : t('resumeAssignment')}
                                </span>
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={isQuizLockedByPrereq}
                                onClick={() => {
                                  if (isQuizLockedByPrereq && prerequisiteEntry) {
                                    triggerToast(
                                      `Complete "${prerequisiteEntry.item.title}" before starting ${currentLesson.title}.`
                                    );
                                    return;
                                  }
                                  setQuizActive(true);
                                  setShowFeedbackPanel('none');
                                }}
                                className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors ${
                                  isQuizLockedByPrereq
                                    ? 'cursor-not-allowed border border-white/10 bg-white/[0.04] text-zinc-500'
                                    : 'bg-white text-[#09090B] hover:bg-amber-400'
                                }`}
                              >
                                {isQuizLockedByPrereq && <Lock className="h-3.5 w-3.5" />}
                                <span>
                                  {activeSubmission ? t('retakeAssignment') : t('resumeAssignment')}
                                </span>
                              </button>
                              {isQuizLockedByPrereq && prerequisiteEntry && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    navigate(
                                      `/dashboard/${record.id}/module/${prerequisiteEntry.moduleIdx}/lesson/${prerequisiteEntry.item.id}`
                                    )
                                  }
                                  className="inline-flex items-center gap-2 rounded-lg border border-amber-400/45 bg-amber-400/10 px-4 py-2.5 text-sm font-semibold text-amber-200 transition-colors hover:bg-amber-400/20 hover:text-white"
                                >
                                  <span>Go to lesson</span>
                                  <ArrowRight className="h-4 w-4" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      <div className="hidden sm:block">
                        <AssessmentArtwork />
                      </div>
                    </div>

                    {/* Quiz Specifications & Attempts History matching user screenshots */}
                    <QuizSpecsAndAttempts
                      courseTitle={record.course.title}
                      meta={quizMeta}
                      questionCount={quizQuestions.length}
                      attempts={lessonAttempts}
                      canSkip={currentLesson.kind !== 'graded'}
                      prerequisiteLocked={isQuizLockedByPrereq}
                      prerequisiteLessonTitle={prerequisiteEntry?.item.title}
                      onGoToPrerequisite={
                        prerequisiteEntry
                          ? () =>
                              navigate(
                                `/dashboard/${record.id}/module/${prerequisiteEntry.moduleIdx}/lesson/${prerequisiteEntry.item.id}`
                              )
                          : undefined
                      }
                      onStartOrRetry={() => {
                        if (isQuizLockedByPrereq && prerequisiteEntry) {
                          triggerToast(
                            `Complete "${prerequisiteEntry.item.title}" before starting ${currentLesson.title}.`
                          );
                          return;
                        }
                        if (lessonAttempts.length >= quizMeta.totalAttempts) {
                          triggerToast('Maximum attempts reached for this quiz.');
                          return;
                        }
                        setQuizActive(true);
                        setShowFeedbackPanel('none');
                      }}
                      onSkipOrContinue={handleGoNext}
                    />

                    {/* Default 2-column Summary + What to expect kept cleanly below */}
                    <div className="border-t border-white/[0.08] p-6 sm:p-8">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_250px]">
                          {/* Left Status / Passed Card */}
                          {currentLesson.kind === 'graded' ? (
                            <div
                              className={`rounded-xl border p-5 ${
                                isGradedPassed
                                  ? 'border-emerald-400/30 bg-emerald-500/[0.1]'
                                  : 'border-amber-400/30 bg-amber-500/[0.08]'
                              }`}
                            >
                              <p className="text-sm font-semibold text-white">
                                {isGradedPassed ? t('youPassed') : t('notPassedYet')}
                              </p>
                              <p className="mt-1 text-xs text-zinc-300">
                                {t('passThresholdNotice')}
                              </p>
                              <div className="mt-4 flex flex-wrap items-center gap-3">
                                <span
                                  className={`font-display text-3xl font-bold tabular-nums ${
                                    isGradedPassed ? 'text-emerald-400' : 'text-amber-400'
                                  }`}
                                >
                                  {effectiveGradePercent ?? 100}%
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setShowFeedbackPanel((prev) =>
                                      prev === 'feedback' ? 'none' : 'feedback'
                                    )
                                  }
                                  className="rounded-lg border border-white/15 bg-[#09090B]/70 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-amber-400/50 hover:text-amber-300"
                                >
                                  {t('viewFeedback')}
                                </button>
                              </div>
                              <p className="mt-4 text-xs text-zinc-400 tabular-nums">
                                {t('submittedPrefix')} {submittedDateLabel}.
                              </p>
                            </div>
                          ) : (
                            <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-5">
                              <p className="text-sm font-semibold text-white">
                                {activeSubmission
                                  ? `${t('completedStatus')} — ${activeSubmission.scorePercent}%`
                                  : t('submittedResultsPending')}
                              </p>
                              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setShowFeedbackPanel((prev) =>
                                      prev === 'submission' ? 'none' : 'submission'
                                    )
                                  }
                                  className="rounded-lg border border-white/18 bg-[#09090B]/80 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-amber-400/60 hover:text-amber-300"
                                >
                                  {t('viewSubmission')}
                                </button>
                                <button
                                  type="button"
                                  disabled={!activeSubmission}
                                  onClick={() =>
                                    setShowFeedbackPanel((prev) =>
                                      prev === 'feedback' ? 'none' : 'feedback'
                                    )
                                  }
                                  className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                                    activeSubmission
                                      ? 'border-white/18 bg-[#09090B]/80 text-white hover:border-amber-400/60 hover:text-amber-300'
                                      : 'cursor-not-allowed border-white/10 bg-white/[0.04] text-zinc-500'
                                  }`}
                                >
                                  {t('viewFeedback')}
                                </button>
                              </div>
                              <p className="mt-4 text-xs text-zinc-400 tabular-nums">
                                {t('submittedPrefix')} {submittedDateLabel}.
                              </p>
                            </div>
                          )}

                          {/* Right "What to expect" Card */}
                          <div className="rounded-xl border border-white/[0.1] bg-[#0D0D12] p-5">
                            <h2 className="text-sm font-semibold text-white">
                              {t('whatToExpect')}
                            </h2>
                            <ul className="mt-3.5 space-y-3 text-xs text-zinc-300">
                              {currentLesson.kind === 'graded' ? (
                                <>
                                  <li className="flex items-start gap-2.5">
                                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
                                    <span className="tabular-nums">
                                      {t('dueLabel')} {dueDateLabel}
                                    </span>
                                  </li>
                                  <li className="flex items-start gap-2.5">
                                    <Target className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                                    <span>{t('attemptsEvery8h')}</span>
                                  </li>
                                </>
                              ) : (
                                <>
                                  <li className="flex items-start gap-2.5">
                                    <Target className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                                    <span>{t('unlimitedAttempts')}</span>
                                  </li>
                                  <li className="flex items-start gap-2.5">
                                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
                                    <span className="tabular-nums">
                                      {quizQuestions.length} {t('questionsCount')} · {currentLesson.durationMin} min
                                    </span>
                                  </li>
                                </>
                              )}
                            </ul>
                          </div>
                        </div>

                        {/* Expandable Submission / Feedback Review */}
                        {showFeedbackPanel !== 'none' && (
                          <div className="mt-5 space-y-3 rounded-xl border border-white/10 bg-[#0D0D12] p-5">
                            <div className="flex items-center justify-between">
                              <h3 className="text-sm font-semibold text-white">
                                {showFeedbackPanel === 'feedback'
                                  ? t('viewFeedback')
                                  : t('viewSubmission')}
                              </h3>
                              <button
                                type="button"
                                onClick={() => setShowFeedbackPanel('none')}
                                className="text-xs text-zinc-400 hover:text-white"
                              >
                                {t('closeBtn')}
                              </button>
                            </div>
                            {quizQuestions.map((q, idx) => {
                              const picked = activeSubmission?.answers[idx] ?? q.correctIndex;
                              const isCorrect = picked === q.correctIndex;
                              return (
                                <div
                                  key={q.id}
                                  className="rounded-lg border border-white/[0.07] bg-[#14141A] p-3.5 text-xs"
                                >
                                  <p className="font-semibold text-white">
                                    {idx + 1}. {q.prompt}
                                  </p>
                                  <p className="mt-1.5 text-zinc-300">
                                    Selected:{' '}
                                    <span className={isCorrect ? 'text-emerald-400' : 'text-amber-400'}>
                                      {q.options[picked]}
                                    </span>
                                  </p>
                                  {showFeedbackPanel === 'feedback' && (
                                    <p className="mt-1.5 text-zinc-400">{q.explanation}</p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Report an issue button */}
                        <button
                          type="button"
                          onClick={() => triggerToast(t('issueReportedToast'))}
                          className="mt-6 inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
                        >
                          <Flag className="h-3.5 w-3.5" />
                          <span>{t('reportIssue')}</span>
                        </button>
                    </div>
                  </section>

                  {/* Full-screen Gamified Quiz Runner opened on Resume assignment / Start Quiz / Retry Quiz */}
                  {quizActive && !isQuizLockedByPrereq && (
                    <GamifiedQuizRunner
                      quizTitle={currentLesson.title}
                      courseTitle={record.course.title}
                      questions={quizQuestions}
                      meta={quizMeta}
                      nextAttemptNumber={lessonAttempts.length + 1}
                      onFinish={(result) => handleRecordQuizAttempt(result, true)}
                      onQuit={(partial) => {
                        if (partial) {
                          handleRecordQuizAttempt(partial, false);
                          triggerToast(
                            `Quiz exited — Attempt ${partial.attemptNumber} saved (${partial.scorePercent}%).`
                          );
                        } else {
                          setQuizActive(false);
                        }
                      }}
                    />
                  )}
                </div>
              )}

              {/* ============================================= */}
              {/* 4. PEER REVIEWED ASSIGNMENT (Screenshot 1)    */}
              {/* ============================================= */}
              {!currentLesson.contentPending && currentLesson.kind === 'peer' && (
                <div className="mx-auto max-w-[960px]">
                  <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-[34px]">
                    {t('gradedPeerHeading')}
                  </h1>

                  {/* Underline Tabs: Instructions / My submission / Discussions */}
                  <div className="mt-7 flex items-center gap-6 border-b border-white/[0.1]">
                    {(
                      [
                        { id: 'instructions', label: t('tabInstructions') },
                        { id: 'submission', label: t('tabMySubmission') },
                        { id: 'discussions', label: t('tabDiscussions') },
                      ] as const
                    ).map((tab) => {
                      const active = peerTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setPeerTab(tab.id)}
                          className={`border-b-2 pb-3 text-sm font-medium transition-colors ${
                            active
                              ? 'border-amber-400 text-white'
                              : 'border-transparent text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* TAB: MY SUBMISSION */}
                  {peerTab === 'submission' && (
                    <div className="mt-7">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <h2 className="font-display text-xl font-semibold text-white sm:text-2xl">
                            {activeModuleTitle}
                          </h2>
                          <p className="mt-1 text-xs text-zinc-400 tabular-nums">
                            {t('submittedPrefix')}{' '}
                            {peerSubmittedDate ??
                              new Date(2024, 0, 18).toLocaleDateString(locale, {
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            try {
                              navigator.clipboard?.writeText(window.location.href);
                            } catch {
                              // Clipboard may be restricted inside sandboxed iframe
                            }
                            triggerToast(t('linkCopiedToast'));
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 transition-colors hover:text-amber-300"
                        >
                          <Link2 className="h-3.5 w-3.5" />
                          <span>{t('shareableLink')}</span>
                        </button>
                      </div>

                      {/* 2-Column PROMPT | RUBRIC Split Cards */}
                      <div className="mt-6 space-y-5">
                        {peerPrompts.map((prompt) => {
                          const userAnswer =
                            peerAnswers[prompt.id] ?? prompt.defaultAnswer;
                          return (
                            <div
                              key={prompt.id}
                              className="overflow-hidden rounded-xl border border-white/[0.1] bg-[#111114]"
                            >
                              <div className="grid grid-cols-1 divide-y divide-white/[0.08] md:grid-cols-[1.08fr_0.92fr] md:divide-x md:divide-y-0">
                                {/* Left: Prompt + Submitted Response */}
                                <div className="p-6">
                                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-300">
                                    {t('promptLabel')} {prompt.label}
                                  </p>
                                  <p className="mt-5 text-[14px] leading-relaxed text-amber-200/90">
                                    {prompt.context}{' '}
                                    <strong className="font-semibold text-amber-300">
                                      {prompt.boldQuestion}
                                    </strong>
                                  </p>
                                  <p className="mt-5 rounded-lg border border-white/[0.07] bg-[#0D0D12] p-4 text-[14px] leading-relaxed text-zinc-100">
                                    {userAnswer}
                                  </p>
                                </div>

                                {/* Right: Rubric */}
                                <div className="bg-[#0E0E13] p-6">
                                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-300">
                                    {t('rubricLabel')}
                                  </p>
                                  <p className="mt-5 text-[13.5px] leading-relaxed text-zinc-300">
                                    {prompt.rubricIntro}
                                  </p>
                                  <ul className="mt-4 list-disc space-y-1.5 pl-5 text-[13.5px] text-zinc-200 marker:text-amber-400">
                                    {prompt.rubricExamples.map((ex) => (
                                      <li key={ex}>{ex}</li>
                                    ))}
                                  </ul>
                                  <p className="mt-5 text-[13px] italic leading-relaxed text-zinc-400">
                                    <strong className="font-semibold not-italic text-zinc-200">
                                      {t('rubricNoteLabel')}
                                    </strong>{' '}
                                    {prompt.rubricNote}
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* TAB: INSTRUCTIONS & EDIT SUBMISSION */}
                  {peerTab === 'instructions' && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const nowLabel = new Date().toLocaleDateString(locale, {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        });
                        setPeerSubmittedDate(nowLabel);
                        setGradesMap((prev) => ({ ...prev, [currentLesson.id]: 100 }));
                        if (!completedIds[currentLesson.id]) {
                          setDailyCompletedCount((c) => c + 1);
                        }
                        setCompletedIds((prev) => ({ ...prev, [currentLesson.id]: true }));
                        setPeerTab('submission');
                        triggerToast(t('submissionUpdatedToast'));
                      }}
                      className="mt-7 space-y-6 rounded-2xl border border-white/[0.1] bg-[#111114] p-6 sm:p-8"
                    >
                      <div>
                        <h2 className="font-display text-xl font-semibold text-white">
                          {t('peerInstructionsHeading')}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                          {t('peerInstructionsDesc')}
                        </p>
                      </div>

                      {peerPrompts.map((prompt) => (
                        <div key={prompt.id} className="space-y-2.5">
                          <label
                            htmlFor={`peer-${prompt.id}`}
                            className="block text-sm font-medium text-white"
                          >
                            <span className="mr-2 font-mono text-xs text-amber-400">
                              {t('promptLabel')} {prompt.label}
                            </span>
                            {prompt.boldQuestion}
                          </label>
                          <textarea
                            id={`peer-${prompt.id}`}
                            rows={4}
                            maxLength={600}
                            value={peerAnswers[prompt.id] ?? prompt.defaultAnswer}
                            onChange={(e) =>
                              setPeerAnswers((prev) => ({
                                ...prev,
                                [prompt.id]: e.target.value,
                              }))
                            }
                            className="w-full rounded-xl border border-white/12 bg-[#0D0D12] p-3.5 text-sm leading-relaxed text-white placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
                          />
                        </div>
                      ))}

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="submit"
                          className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-amber-400"
                        >
                          {t('submitSubmissionBtn')}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* TAB: DISCUSSIONS */}
                  {peerTab === 'discussions' && (
                    <div className="mt-7 rounded-2xl border border-white/[0.1] bg-[#111114] p-6 sm:p-7">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="h-4.5 w-4.5 text-amber-400" />
                        <h2 className="font-display text-lg font-semibold text-white">
                          {t('tabDiscussions')}
                        </h2>
                      </div>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (detectInjectionAttempt(peerReplyInput)) {
                            setPeerReplyWarning(t('advisorBlockedWarning'));
                            return;
                          }
                          const clean = sanitizeSearchQuery(peerReplyInput);
                          if (!clean) return;
                          setPeerReplyWarning('');
                          setPeerDiscussions((prev) => [
                            {
                              id: `pd-${Date.now()}`,
                              author: activeUser.name,
                              role: 'Learner',
                              timeAgo: 'Just now',
                              message: clean,
                            },
                            ...prev,
                          ]);
                          setPeerReplyInput('');
                        }}
                        className="mt-5 flex gap-2.5"
                      >
                        <input
                          type="text"
                          maxLength={240}
                          value={peerReplyInput}
                          onChange={(e) => {
                            setPeerReplyInput(e.target.value);
                            if (peerReplyWarning) setPeerReplyWarning('');
                          }}
                          placeholder={t('replyPlaceholder')}
                          className="flex-1 rounded-xl border border-white/12 bg-[#0D0D12] px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="shrink-0 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
                        >
                          {t('postReplyBtn')}
                        </button>
                      </form>
                      {peerReplyWarning && (
                        <p className="mt-2 text-xs text-rose-400">{peerReplyWarning}</p>
                      )}
                      <div className="mt-6 space-y-3.5">
                        {peerDiscussions.map((post) => (
                          <div
                            key={post.id}
                            className="rounded-xl border border-white/[0.08] bg-[#0D0D12] p-4"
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
                    </div>
                  )}
                </div>
              )}

              {/* ============================================= */}
              {/* 5. HANDS-ON LAB VIEW (Screenshot 2)           */}
              {/* ============================================= */}
              {!currentLesson.contentPending && currentLesson.kind === 'lab' && (
                record.id === 'business-plan-development-v1' ? (
                  <div className="mx-auto max-w-[1040px]">
                    <BusinessPlanLabWorkspace
                      userId={user?.email || user?.name || 'demo-learner'}
                      userName={user?.name || 'Learner'}
                      courseId={record.id}
                      courseTitle={record.course.title}
                      instructorName={record.course.instructor}
                      initialLabType={labIdToType(currentLesson.id) ?? undefined}
                      onLabApproved={(approvedLabId) => {
                        setCompletedIds((prev) => {
                          if (prev[approvedLabId]) return prev;
                          setDailyCompletedCount((c) => c + 1);
                          return { ...prev, [approvedLabId]: true };
                        });
                      }}
                      onNotify={triggerToast}
                    />
                  </div>
                ) : (
                <div className="mx-auto max-w-[900px] space-y-6">
                  {/* Top Banner Card with interlocking ring artwork */}
                  <section className="flex flex-col justify-between gap-6 rounded-2xl border border-white/[0.1] bg-gradient-to-br from-[#131823] via-[#12131A] to-[#0D0E12] p-7 sm:flex-row sm:items-center sm:p-9">
                    <div className="max-w-lg">
                      <p className="font-mono text-xs font-medium tracking-wider text-cyan-400">
                        {t('practiceAppItem')}
                      </p>
                      <h1 className="mt-2 font-display text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl">
                        {currentLesson.title}
                      </h1>
                    </div>
                    <div className="hidden sm:block">
                      <LabArtwork />
                    </div>
                  </section>

                  {/* Lab Body Copy + Honor Code + Launch App */}
                  <div className="px-1 sm:px-3">
                    <div className="max-w-2xl space-y-4 text-[14.5px] leading-relaxed text-zinc-300">
                      <p>{labDetails.intro}</p>
                      <p>
                        {labDetails.launchNote}{' '}
                        <button
                          type="button"
                          onClick={() => setShowLabInstructions((prev) => !prev)}
                          className="inline-flex items-center gap-1 font-medium text-amber-400 underline underline-offset-2 hover:text-amber-300"
                        >
                          <span>{t('labInstructionsLink')}</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </button>
                        .
                      </p>
                      <p className="text-zinc-200">
                        <strong className="font-semibold text-white">
                          {t('labNotePrefix')}
                        </strong>{' '}
                        {t('labNoteBody')}
                      </p>
                    </div>

                    {/* Optional Expandable Instructions Checklist */}
                    {showLabInstructions && (
                      <div className="mt-6 max-w-2xl rounded-xl border border-cyan-400/25 bg-[#11151C] p-5">
                        <h2 className="font-display text-sm font-semibold text-white">
                          {t('labInstructionsTitle')}
                        </h2>
                        <ul className="mt-3 space-y-2.5 text-sm text-zinc-300">
                          {labDetails.steps.map((step, idx) => {
                            const checked = Boolean(labStepChecks[idx]);
                            return (
                              <li key={step}>
                                <label className="flex cursor-pointer items-start gap-2.5">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() =>
                                      setLabStepChecks((prev) => ({
                                        ...prev,
                                        [idx]: !checked,
                                      }))
                                    }
                                    className="mt-1 accent-cyan-400"
                                  />
                                  <span
                                    className={
                                      checked ? 'text-zinc-500 line-through' : 'text-zinc-200'
                                    }
                                  >
                                    {idx + 1}. {step}
                                  </span>
                                </label>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    {/* Privacy Notice & Honor Code Gate */}
                    <div className="mt-9 max-w-2xl border-t border-white/[0.08] pt-6">
                      <p className="text-xs leading-relaxed text-zinc-400">
                        {t('labPrivacyNotice')}
                      </p>

                      <div className="mt-5">
                        <p className="text-sm font-semibold text-white">
                          {t('honorCodeTitle')}
                        </p>
                        <label className="mt-3 inline-flex cursor-pointer items-center gap-2.5 text-sm text-zinc-200">
                          <input
                            type="checkbox"
                            checked={labAgreed}
                            onChange={(e) => setLabAgreed(e.target.checked)}
                            className="h-4 w-4 rounded accent-amber-400"
                          />
                          <span>{t('honorCodeAgree')}</span>
                        </label>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        {labAgreed ? (
                          <a
                            href={`/dashboard/${record.id}/module/${activeModuleIdx}/lesson/${currentLesson.id}/lab`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-amber-400"
                          >
                            <span>{t('launchAppBtn')}</span>
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg border border-white/10 bg-white/[0.08] px-5 py-2.5 text-sm font-semibold text-zinc-500"
                          >
                            <span>{t('launchAppBtn')}</span>
                            <ExternalLink className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Built-in Interactive Lab Sandbox Panel when launched */}
                    {labSandboxOpen && (
                      <section className="mt-7 overflow-hidden rounded-2xl border border-cyan-400/30 bg-[#0D1016] shadow-2xl">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#121620] px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <Terminal className="h-4 w-4 text-cyan-400" />
                            <h2 className="font-display text-sm font-semibold text-white">
                              {t('labSandboxTitle')} — {labDetails.appName}
                            </h2>
                          </div>
                          <button
                            type="button"
                            onClick={() => setLabSandboxOpen(false)}
                            aria-label={t('closeBtn')}
                            className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 divide-y divide-white/[0.08] lg:grid-cols-[1.2fr_0.8fr] lg:divide-x lg:divide-y-0">
                          <div className="p-5">
                            <pre className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#090B0F] p-4 font-mono text-xs leading-relaxed text-cyan-200">
                              {labDetails.starterCode}
                            </pre>
                            <div className="mt-4 flex flex-wrap items-center gap-3">
                              <button
                                type="button"
                                onClick={() => setLabOutputShown(true)}
                                className="rounded-lg bg-cyan-400 px-4 py-2 text-xs font-semibold text-[#09090B] transition-colors hover:bg-cyan-300"
                              >
                                {t('runSnippetBtn')}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (!completedIds[currentLesson.id]) {
                                    setDailyCompletedCount((c) => c + 1);
                                  }
                                  setCompletedIds((prev) => ({
                                    ...prev,
                                    [currentLesson.id]: true,
                                  }));
                                  triggerToast(t('labCompletedToast'));
                                }}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-400/12 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-400/20"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>{t('markLabCompleteBtn')}</span>
                              </button>
                            </div>
                            {labOutputShown && (
                              <pre className="mt-4 overflow-x-auto rounded-xl border border-emerald-400/25 bg-[#090E0C] p-4 font-mono text-[11.5px] leading-relaxed text-emerald-300">
                                {labDetails.sampleOutput}
                              </pre>
                            )}
                          </div>

                          <div className="p-5">
                            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                              {t('labInstructionsTitle')}
                            </p>
                            <ul className="mt-3 space-y-2.5 text-xs text-zinc-300">
                              {labDetails.steps.map((step, idx) => (
                                <li key={step} className="flex items-start gap-2">
                                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </section>
                    )}

                    <button
                      type="button"
                      onClick={() => triggerToast(t('issueReportedToast'))}
                      className="mt-7 inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
                    >
                      <Flag className="h-3.5 w-3.5" />
                      <span>{t('reportIssue')}</span>
                    </button>
                  </div>
                </div>
                )
              )}
            </main>

            {/* OPTIONAL RIGHT SLIDE-OUT DRAWER (Transcript / Notes / Files) */}
            {!currentLesson.contentPending && currentLesson.kind === 'video' && rightRailTab && !theaterMode && (
              <aside className="hidden w-[300px] shrink-0 flex-col border-l border-white/[0.08] bg-[#111114] xl:flex">
                <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3.5">
                  <h2 className="font-display text-sm font-semibold text-white">
                    {rightRailTab === 'transcript'
                      ? t('transcriptLabel')
                      : rightRailTab === 'notes'
                        ? t('notesNav')
                        : t('filesLabel')}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setRightRailTab(null)}
                    aria-label={t('closeBtn')}
                    className="rounded-lg p-1 text-zinc-400 hover:bg-white/[0.08] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                  {rightRailTab === 'transcript' && (
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={handleDownloadTranscript}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#0D0D12] px-3 py-2 text-xs font-semibold text-zinc-200 transition-colors hover:border-amber-400/50 hover:text-amber-300"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download transcript (.txt)</span>
                      </button>
                      <div className="flex items-center gap-2 rounded-lg border border-white/12 bg-[#0D0D12] px-3 py-2">
                        <Search className="h-3.5 w-3.5 text-zinc-500" />
                        <input
                          type="text"
                          value={transcriptQuery}
                          onChange={(e) => setTranscriptQuery(e.target.value)}
                          placeholder={t('searchTranscript')}
                          className="w-full bg-transparent text-xs text-white placeholder:text-zinc-500 focus:outline-none"
                        />
                      </div>
                      <div className="space-y-2.5">
                        {activeSlideshowSlides
                          ? activeSlideshowSlides.filter((slide) => {
                              const q = transcriptQuery.trim().toLowerCase();
                              if (!q) return true;
                              return (
                                slide.title.toLowerCase().includes(q) ||
                                slide.narration.toLowerCase().includes(q)
                              );
                            }).map((slide) => {
                              const idx = slide.slideNumber - 1;
                              const isCurrentSlide = idx === slideshowSlideIdx;
                              return (
                                <button
                                  key={slide.id}
                                  type="button"
                                  onClick={() =>
                                    setSlideshowJumpRequest({
                                      slideIndex: idx,
                                      nonce: Date.now(),
                                    })
                                  }
                                  className={`block w-full rounded-lg border p-3 text-left text-xs leading-relaxed transition-colors ${
                                    isCurrentSlide
                                      ? 'border-[#0B87A6] bg-[#0B87A6]/15 text-white'
                                      : 'border-white/[0.06] bg-[#0D0D12] text-zinc-300 hover:border-white/20'
                                  }`}
                                >
                                  <span className="font-mono text-[10px] font-semibold text-[#38BDF8] tabular-nums">
                                    Slide {slide.slideNumber} · {slide.title}
                                  </span>
                                  <p className="mt-1">{slide.narration}</p>
                                </button>
                              );
                            })
                          : filteredCues.map((cue) => {
                              const isCurrentCue = activeCue.id === cue.id;
                              return (
                                <button
                                  key={cue.id}
                                  type="button"
                                  onClick={() => {
                                    handleVideoSeek(cue.timeSec);
                                    setIsPlaying(true);
                                  }}
                                  className={`block w-full rounded-lg border p-3 text-left text-xs leading-relaxed transition-colors ${
                                    isCurrentCue
                                      ? 'border-amber-400/45 bg-amber-400/10 text-white'
                                      : 'border-white/[0.06] bg-[#0D0D12] text-zinc-300 hover:border-white/20'
                                  }`}
                                >
                                  <span className="font-mono text-[10px] font-semibold text-amber-400 tabular-nums">
                                    {cue.timeLabel} · {cue.speaker}
                                  </span>
                                  <p className="mt-1">{cue.text}</p>
                                </button>
                              );
                            })}
                      </div>
                    </div>
                  )}

                  {rightRailTab === 'notes' && (
                    <div className="space-y-4">
                      <form onSubmit={handleSaveNote} className="space-y-2.5">
                        <textarea
                          rows={3}
                          maxLength={320}
                          value={noteInput}
                          onChange={(e) => {
                            setNoteInput(e.target.value);
                            if (noteWarning) setNoteWarning('');
                          }}
                          placeholder={`${t('notePlaceholder')} (${formatTimeSec(currentTime)})`}
                          className="w-full rounded-lg border border-white/12 bg-[#0D0D12] p-3 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
                        />
                        {noteWarning && (
                          <p className="text-[11px] text-rose-400">{noteWarning}</p>
                        )}
                        <button
                          type="submit"
                          className="w-full rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
                        >
                          {t('saveNoteBtn')} @ {formatTimeSec(currentTime)}
                        </button>
                      </form>

                      <div className="space-y-2.5 border-t border-white/[0.08] pt-4">
                        {lessonNotes.length === 0 ? (
                          <p className="text-xs text-zinc-400">{t('noNotesYet')}</p>
                        ) : (
                          lessonNotes.map((n) => (
                            <div
                              key={n.id}
                              className="rounded-lg border border-white/[0.08] bg-[#0D0D12] p-3 text-xs"
                            >
                              <p className="font-mono text-[10px] text-amber-400 tabular-nums">
                                {n.timeLabel}
                              </p>
                              <p className="mt-1 leading-relaxed text-zinc-200">{n.text}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {rightRailTab === 'files' && (
                    <div className="space-y-3">
                      {lessonFiles.map((file) => (
                        <div
                          key={file.id}
                          className="rounded-xl border border-white/[0.08] bg-[#0D0D12] p-3.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="break-all text-xs font-semibold text-white">
                              {file.name}
                            </p>
                            <span className="shrink-0 rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                              {file.format}
                            </span>
                          </div>
                          <p className="mt-1.5 text-[11px] leading-snug text-zinc-400">
                            {file.description}
                          </p>
                          <div className="mt-3 flex items-center justify-between">
                            <span className="font-mono text-[10px] text-zinc-500">
                              {file.size}
                            </span>
                            <button
                              type="button"
                              onClick={() => triggerToast(`${t('downloadBtn')}: ${file.name}`)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400 hover:text-amber-300"
                            >
                              <Download className="h-3 w-3" />
                              <span>{t('downloadBtn')}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </aside>
            )}

            {/* RIGHT VERTICAL UTILITY RAIL (Transcript / Notes / Files) on Video Lessons */}
            {!currentLesson.contentPending && currentLesson.kind === 'video' && !theaterMode && (
              <aside className="hidden w-[68px] shrink-0 flex-col items-center gap-2 border-l border-white/[0.08] bg-[#0D0D11] py-4 md:flex">
                {(
                  [
                    { id: 'transcript', label: t('transcriptLabel'), icon: FileText },
                    { id: 'notes', label: t('notesNav'), icon: StickyNote },
                    { id: 'files', label: t('filesLabel'), icon: Download },
                  ] as const
                ).map(({ id, label, icon: Icon }) => {
                  const active = rightRailTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setRightRailTab((prev) => (prev === id ? null : id))}
                      className={`flex w-14 flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-[10px] font-medium transition-colors ${
                        active
                          ? 'border border-amber-400/40 bg-amber-400/12 text-amber-300'
                          : 'border border-transparent text-zinc-400 hover:bg-white/[0.05] hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </aside>
            )}
          </div>

          {/* BOTTOM STICKY ACTION BAR ("Go to next item ->") matching all 5 screenshots */}
          <footer className="sticky bottom-0 z-30 flex items-center justify-between gap-4 border-t border-white/[0.08] bg-[#09090B]/95 px-4 py-3 backdrop-blur-xl sm:px-8">
            <p className="hidden truncate text-xs text-zinc-400 sm:block">
              <span className="font-mono text-amber-400">
                {t('moduleWord')} {activeModuleIdx + 1}
              </span>{' '}
              · {currentLesson.title}
            </p>
            <button
              type="button"
              onClick={handleGoNext}
              className={`ml-auto inline-flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                strictVideoLock && currentLesson.kind === 'video' && !currentLesson.contentPending && !isCompleted
                  ? 'cursor-not-allowed border border-white/10 bg-white/[0.08] text-zinc-400'
                  : 'bg-white text-[#09090B] hover:bg-amber-400'
              }`}
            >
              {strictVideoLock && currentLesson.kind === 'video' && !currentLesson.contentPending && !isCompleted && (
                <Lock className="h-3.5 w-3.5" />
              )}
              <span>{t('goToNextItem')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </footer>
        </div>
      </div>

      {/* Integrity Notice Modal */}
      {showIntegrityModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowIntegrityModal(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#111114] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-white">
                {t('integrityPolicy')}
              </h2>
              <button
                type="button"
                onClick={() => setShowIntegrityModal(false)}
                aria-label={t('closeBtn')}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              Complete each graded quiz independently using your course notes and
              studio briefings. Passing requires a score of at least 70% within
              your available attempts.
            </p>
            <button
              type="button"
              onClick={() => setShowIntegrityModal(false)}
              className="mt-5 w-full rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
            >
              {t('closeBtn')}
            </button>
          </div>
        </div>
      )}

      {/* Compact Drawer Modal for Transcript/Notes/Files on smaller (<xl) viewports */}
      {!currentLesson.contentPending && currentLesson.kind === 'video' && rightRailTab && !theaterMode && (
        <div className="fixed inset-0 z-50 flex justify-end xl:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setRightRailTab(null)}
          />
          <div className="relative z-10 flex h-full w-[320px] max-w-[90vw] flex-col border-l border-white/15 bg-[#111114] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3.5">
              <h2 className="font-display text-sm font-semibold text-white">
                {rightRailTab === 'transcript'
                  ? t('transcriptLabel')
                  : rightRailTab === 'notes'
                    ? t('notesNav')
                    : t('filesLabel')}
              </h2>
              <button
                type="button"
                onClick={() => setRightRailTab(null)}
                aria-label={t('closeBtn')}
                className="rounded-lg p-1 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {rightRailTab === 'transcript' && (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadTranscript}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#0D0D12] px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-amber-400/50 hover:text-amber-300"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download transcript (.txt)</span>
                  </button>
                  {activeSlideshowSlides
                    ? activeSlideshowSlides.map((slide) => {
                        const idx = slide.slideNumber - 1;
                        return (
                          <button
                            key={slide.id}
                            type="button"
                            onClick={() => {
                              setSlideshowJumpRequest({ slideIndex: idx, nonce: Date.now() });
                              setRightRailTab(null);
                            }}
                            className={`block w-full rounded-lg border p-3 text-left text-xs ${
                              idx === slideshowSlideIdx
                                ? 'border-[#0B87A6] bg-[#0B87A6]/15 text-white'
                                : 'border-white/[0.08] bg-[#0D0D12] text-zinc-300'
                            }`}
                          >
                            <span className="font-mono text-[10px] text-[#38BDF8]">
                              Slide {slide.slideNumber} · {slide.title}
                            </span>
                            <p className="mt-1">{slide.narration}</p>
                          </button>
                        );
                      })
                    : filteredCues.map((cue) => (
                        <button
                          key={cue.id}
                          type="button"
                          onClick={() => {
                            handleVideoSeek(cue.timeSec);
                            setIsPlaying(true);
                            setRightRailTab(null);
                          }}
                          className="block w-full rounded-lg border border-white/[0.08] bg-[#0D0D12] p-3 text-left text-xs text-zinc-300"
                        >
                          <span className="font-mono text-[10px] text-amber-400">
                            {cue.timeLabel} · {cue.speaker}
                          </span>
                          <p className="mt-1">{cue.text}</p>
                        </button>
                      ))}
                </div>
              )}
              {rightRailTab === 'notes' && (
                <form onSubmit={handleSaveNote} className="space-y-3">
                  <textarea
                    rows={4}
                    maxLength={320}
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder={`${t('notePlaceholder')} (${formatTimeSec(currentTime)})`}
                    className="w-full rounded-lg border border-white/12 bg-[#0D0D12] p-3 text-xs text-white placeholder:text-zinc-500"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
                  >
                    {t('saveNoteBtn')} @ {formatTimeSec(currentTime)}
                  </button>
                </form>
              )}
              {rightRailTab === 'files' && (
                <div className="space-y-3">
                  {lessonFiles.map((file) => (
                    <div
                      key={file.id}
                      className="rounded-lg border border-white/[0.08] bg-[#0D0D12] p-3 text-xs"
                    >
                      <p className="font-semibold text-white">{file.name}</p>
                      <p className="mt-1 text-zinc-400">{file.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-16 left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/15 bg-[#141418] px-5 py-2.5 text-xs font-medium text-white shadow-2xl"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
