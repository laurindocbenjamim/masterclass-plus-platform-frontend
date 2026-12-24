/** Shared frontend types for dynamic lesson content loaded from the backend. */

export interface DataTableSpec {
  title?: string;
  columns: string[];
  rows: string[][];
  note?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  dataTable?: DataTableSpec;
}

export interface QuizMetaConfig {
  timeLimitMin: number;
  passingGradePercent: number;
  totalAttempts: number;
  totalMarks: number;
}

export type SlideLayout =
  | 'title'
  | 'index'
  | 'concept'
  | 'pillars'
  | 'matrix'
  | 'components'
  | 'template'
  | 'takeaways'
  | 'assignment'
  | 'split-bullets';

export interface IntroSlideItem {
  label: string;
  detail: string;
  tag?: string;
}

export interface IntroSlideMatrixCell {
  title: string;
  audience: string;
  focus: string;
}

export interface IntroSlideTemplateRow {
  section: string;
  purpose: string;
  length: string;
}

export interface BusinessPlanIntroSlide {
  id: string;
  slideNumber: number;
  sectionLabel: string;
  layout: SlideLayout;
  title: string;
  subtitle?: string;
  accentNote?: string;
  artKey?: string;
  estimatedSec: number;
  narration: string;
  indexItems?: string[];
  indexJumpMap?: number[];
  bulletItems?: IntroSlideItem[];
  matrixCells?: IntroSlideMatrixCell[];
  templateRows?: IntroSlideTemplateRow[];
  assignmentPrompt?: string;
  checklist?: string[];
  dataTable?: DataTableSpec;
}

export interface QuizEntry {
  meta: QuizMetaConfig;
  questions: QuizQuestion[];
}

export interface LessonVideoInfo {
  id: string;
  course_id: string;
  module_id: string;
  lesson_id: string;
  title: string;
  provider: string;
  library_id: string;
  video_id: string;
  play_url: string;
  iframe_url: string;
  status: string;
}

export interface CourseContentPayload {
  courseId: string;
  slides: Record<string, BusinessPlanIntroSlide[]>;
  quizzes: Record<string, QuizEntry>;
  videos: Record<string, LessonVideoInfo>;
  defaultQuizMeta: QuizMetaConfig;
}
