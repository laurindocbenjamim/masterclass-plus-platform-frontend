/**
 * Compatibility barrel for the former hardcoded platform data module.
 *
 * Course catalog records, faculty, testimonials, hero slides, and course
 * content are now loaded dynamically from the backend database. This module
 * keeps only the shared type contracts and fixed category taxonomy.
 */

export type {
  Course,
  CourseAdvisorKnowledge,
  CourseCategory,
  CourseInstructorRef,
  CourseModuleItem,
  CourseOutcomeMetric,
  CourseReviewRecord,
  CourseSeriesItem,
  DetailedCourseRecord,
  HeroSlide,
  LessonItemKind,
  ModuleLessonGroup,
  ModuleLessonItem,
  TeamMember,
  Testimonial,
  VisualMotif,
} from '../types/course';

export { COURSE_CATEGORIES, SEARCH_QUICK_TAGS } from '../types/course';
