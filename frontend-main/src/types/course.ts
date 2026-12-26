/**
 * Shared frontend course domain types.
 *
 * All course records, series, module lesson groups, faculty, testimonials,
 * category taxonomy, facets, and access rules are loaded dynamically from the
 * backend API. Only shared type contracts live in the frontend.
 */

export type CourseCategory =
  | 'All'
  | 'Business'
  | 'Tech'
  | 'Design'
  | 'Leadership'
  | 'Data & AI';

export type VisualMotif =
  | 'orbit'
  | 'grid'
  | 'prism'
  | 'wave'
  | 'monolith'
  | 'contour';

export interface HeroSlide {
  id: string;
  indexLabel: string;
  title: string;
  description: string;
  metric: string;
}

export interface Course {
  id: string;
  title: string;
  category: Exclude<CourseCategory, 'All'>;
  instructor: string;
  instructorRole: string;
  duration: string;
  lessons: number;
  level: 'Foundation' | 'Intermediate' | 'Executive';
  price: number;
  rating: number;
  views: number;
  viewsLabel: string;
  description: string;
  motif: VisualMotif;
  accentHex: string;
  featured?: boolean;
  syllabus: string[];
}

export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  specialty: string;
  bio: string;
  coursesCount: number;
  rating: number;
  accentHex: string;
  motif: VisualMotif;
  photoUrl: string;
}

export interface Testimonial {
  id: string;
  name: string;
  initials: string;
  role: string;
  company: string;
  rating: number;
  courseTaken: string;
  outcome: string;
  quote: string;
  avatarVariant: 'daniel' | 'priya' | 'thomas' | 'hannah' | 'samuel' | 'rachel';
}

export type LessonItemKind =
  | 'video'
  | 'reading'
  | 'practice'
  | 'graded'
  | 'lab'
  | 'peer'
  | 'text';

export interface ModuleLessonItem {
  id: string;
  title: string;
  kind: LessonItemKind;
  durationMin: number;
  durationSec?: number;
  gradeLabel?: string;
  contentPending?: boolean;
}

export interface ModuleLessonGroup {
  id: string;
  title: string;
  items: ModuleLessonItem[];
}

export interface CourseModuleItem {
  id: string;
  order: number;
  title: string;
  duration: string;
  hours: number;
  videosCount: number;
  readingsCount: number;
  quizzesCount: number;
  summary: string;
  whatYouWillLearn: string[];
}

export interface CourseSeriesItem {
  id: string;
  order: number;
  title: string;
  duration: string;
  hours: number;
  rating: number;
  modules: number;
  accentHex: string;
  motif: VisualMotif;
  summary: string;
  whatYouWillLearn: string[];
  skills: string[];
  courseModules?: CourseModuleItem[];
  customGroups?: ModuleLessonGroup[];
  strictSequentialVideos?: boolean;
}

export interface CourseOutcomeMetric {
  label: string;
  value: string;
  detail: string;
}

export interface CourseReviewRecord {
  id: string;
  author: string;
  role: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
}

export interface CourseAdvisorKnowledge {
  hireabilityAnswer: string;
  alternativesAnswer: string;
  backgroundAnswer: string;
  careerTargetAnswers: Record<string, string>;
}

export interface CourseInstructorRef {
  name: string;
  role: string;
  photoUrl?: string;
  initials: string;
  organization: string;
  coursesCount: number;
  learnersLabel: string;
}

export interface DetailedCourseRecord {
  id: string;
  course: Course;
  partnerName: string;
  partnerStyle: 'stacked' | 'serif' | 'mono' | 'geometric';
  categoryBreadcrumb: string;
  subcategoryBreadcrumb: string;
  seriesCount: number;
  enrolledCount: number;
  reviewCount: number;
  ratingBreakdown: [number, number, number, number, number];
  scheduleLabel: string;
  paceLabel: string;
  trending: boolean;
  heroSubtitle: string;
  instructors: CourseInstructorRef[];
  additionalInstructorsCount: number;
  promoPriceYearly: string;
  promoPriceMonthly: string;
  whatYouWillLearn: string[];
  skills: string[];
  tools: string[];
  languagesCount: number;
  languages: string[];
  seriesCourses: CourseSeriesItem[];
  outcomeMetrics: CourseOutcomeMetric[];
  targetRoles: string[];
  reviews: CourseReviewRecord[];
  advisor: CourseAdvisorKnowledge;
  strictSequentialVideos?: boolean;
  /** Per-course access rules seeded from the backend catalog record. */
  accessRules?: {
    isFree?: boolean;
    enableTrialPaywall?: boolean;
    freeTrialModuleCount?: number;
    requireSequentialCompletion?: boolean;
    enforceFullVideoWatch?: boolean;
  };
}

export interface SiteContentPayload {
  teamMembers: TeamMember[];
  testimonials: Testimonial[];
  heroSlides: HeroSlide[];
  heroVideoGifUrl: string;
  courseCategories?: CourseCategory[];
  searchQuickTags?: CourseCategory[];
}
