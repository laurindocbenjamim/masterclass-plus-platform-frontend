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


export interface TranscriptCue {
  id: string;
  timeSec: number;
  timeLabel: string;
  speaker: string;
  text: string;
}

export interface LessonFileAsset {
  id: string;
  name: string;
  format: string;
  size: string;
  description: string;
}

export interface PeerPromptItem {
  id: string;
  label: string;
  context: string;
  boldQuestion: string;
  defaultAnswer: string;
  rubricIntro: string;
  rubricExamples: string[];
  rubricNote: string;
}

export interface ReadingContent {
  intro: string;
  bullets: string[];
  paragraphs: string[];
}

export interface LabDetails {
  intro: string;
  launchNote: string;
  appName: string;
  steps: string[];
  starterCode: string;
  sampleOutput: string;
}

export interface OrderingActionCard {
  id: string;
  title: string;
  description: string;
}

export type SignalWaveform = 'steady' | 'dips' | 'nodata' | 'intermittent';

export interface PatternMatchItem {
  letter: 'A' | 'B' | 'C' | 'D';
  title: string;
  subtitle: string;
  waveform: SignalWaveform;
  accentHex: string;
  meaningId: string;
}

export interface PatternMeaningOption {
  id: string;
  label: string;
}

export interface InteractiveTextLessonData {
  eyebrow: string;
  coachLineOrder: string;
  coachLineMatch: string;
  scenario: {
    speaker: string;
    role: string;
    quote: string;
  };
  orderStep: {
    title: string;
    prompt: string;
    initialCards: OrderingActionCard[];
    correctOrderIds: string[];
    explanation: string;
  };
  matchStep: {
    title: string;
    prompt: string;
    graphColumnTitle: string;
    meaningColumnTitle: string;
    patterns: PatternMatchItem[];
    meanings: PatternMeaningOption[];
    explanation: string;
  };
}

/** Backend-resolved per-lesson content (replaces the former frontend generators). */
export interface LessonContentPayload {
  courseId: string;
  moduleId: string;
  lessonId: string;
  title: string;
  kind: string;
  transcriptCues: TranscriptCue[];
  files: LessonFileAsset[];
  reading: ReadingContent;
  quizQuestions: QuizQuestion[];
  peerPrompts: PeerPromptItem[];
  lab: LabDetails;
  interactiveText: InteractiveTextLessonData;
  structuredPlan: StructuredPlanContent;
  labWorkspace: LabWorkspaceData;
}


export interface StructuredPlanAct {
  id: string;
  act: string;
  title: string;
  pages: string;
  iconKey: string;
  summary: string;
  tip: string;
}

export interface StructuredPlanSequenceItem {
  id: string;
  title: string;
  role: string;
  iconKey: string;
}

export interface StructuredPlanAudienceProfile {
  id: string;
  label: string;
  iconKey: string;
  length: string;
  readTime: string;
  leadFocus: string;
  prioritize: string[];
  mustHaveMetric: string;
}

export interface StructuredPlanContent {
  stageLabels: { id: number; label: string; xp: number }[];
  acts: StructuredPlanAct[];
  correctSequence: StructuredPlanSequenceItem[];
  initialScrambledIds: string[];
  audienceProfiles: StructuredPlanAudienceProfile[];
  readinessItems: string[];
}

export interface LabDatasetRow {
  price: number;
  mileage: number;
  engType: string;
  year: number;
  model: string;
  [key: string]: string | number;
}

export interface LabExercise {
  id: number;
  instruction: string;
  sql: string;
  previewColumns: string[];
  previewRows: Record<string, string | number>[];
}

export interface LabWorkspaceData {
  tableName: string;
  defaultQuery: string;
  validColumns: string[];
  rows: LabDatasetRow[];
  exercises: LabExercise[];
}
