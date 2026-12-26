import type {
  DetailedCourseRecord,
  LessonItemKind,
  ModuleLessonGroup,
  ModuleLessonItem,
} from '../types/course';
import type {
  DataTableSpec,
  InteractiveTextLessonData,
  LabDetails,
  LessonContentPayload,
  LessonFileAsset,
  OrderingActionCard,
  PatternMatchItem,
  PatternMeaningOption,
  PeerPromptItem,
  QuizQuestion,
  ReadingContent,
  SignalWaveform,
  TranscriptCue,
} from '../types/content';

export type {
  DataTableSpec,
  InteractiveTextLessonData,
  LabDetails,
  LessonContentPayload,
  LessonFileAsset,
  LessonItemKind,
  ModuleLessonGroup,
  ModuleLessonItem,
  OrderingActionCard,
  PatternMatchItem,
  PatternMeaningOption,
  PeerPromptItem,
  QuizQuestion,
  ReadingContent,
  SignalWaveform,
  TranscriptCue,
};

export interface LessonProgressSeed {
  completed: Record<string, boolean>;
  grades: Record<string, number | 'pending'>;
}

export function buildAllModuleGroups(record: DetailedCourseRecord): {
  moduleIdx: number;
  moduleTitle: string;
  groups: ModuleLessonGroup[];
}[] {
  return record.seriesCourses.map((mod, idx) => ({
    moduleIdx: idx,
    moduleTitle: mod.title,
    // Module lesson groups are seeded from the backend course record.
    groups: mod.customGroups ?? [],
  }));
}

export function formatTimeSec(totalSec: number): string {
  const clamped = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
