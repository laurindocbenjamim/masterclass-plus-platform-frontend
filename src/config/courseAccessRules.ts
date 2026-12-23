import type { DetailedCourseRecord } from '../server/courseDatabase';

/**
 * ============================================================================
 * Centralized Course Access & Progression Rules
 * ----------------------------------------------------------------------------
 * Edit the values in `COURSE_ACCESS_RULES` below to change trial access,
 * payment gating, sequential unlocking, or strict video completion behavior
 * across the entire application from one single place.
 * ============================================================================
 */

export interface CourseRuleSettings {
  /** If true, non-free courses only allow access to `freeTrialModuleCount` modules until paid. */
  enableTrialPaywall: boolean;
  /** Number of initial modules open for free trial before payment is required (default: 1). */
  freeTrialModuleCount: number;
  /** If true, module N stays locked until module N-1 is completed. */
  requireSequentialCompletion: boolean;
  /** If true, videos cannot be skipped and must reach completion before unlocking next lesson. */
  enforceFullVideoWatch: boolean;
  /** Override whether the course is completely free (bypasses the trial paywall). */
  isFree?: boolean;
}

export interface GlobalCourseAccessConfig {
  defaults: CourseRuleSettings;
  /** Add any course ID here to make all its modules completely free (no payment required). */
  freeCourseIds: string[];
  /** Per-course rule overrides keyed by course ID (e.g., 'mde-c12', 'masterclass-data-engineering'). */
  courseOverrides: Record<string, Partial<CourseRuleSettings>>;
}

export const COURSE_ACCESS_RULES: GlobalCourseAccessConfig = {
  defaults: {
    enableTrialPaywall: true,
    freeTrialModuleCount: 1, // Only Module 1 is unlocked in trial mode
    requireSequentialCompletion: true,
    enforceFullVideoWatch: false,
  },

  // Courses listed here bypass payment gating completely.
  freeCourseIds: [
    // Example: 'applied-data-storytelling',
  ],

  // Course-specific overrides.
  courseOverrides: {
    'mde-c12': {
      enableTrialPaywall: true,
      freeTrialModuleCount: 1, // Module 1 (What Is Big Data?) is free trial; Modules 2-7 require payment
      requireSequentialCompletion: true,
      enforceFullVideoWatch: true, // Videos must be watched completely to unlock the next lesson
    },
    'masterclass-data-engineering': {
      enableTrialPaywall: true,
      freeTrialModuleCount: 1, // Course 1 is free trial; Courses 2-16 require payment
      requireSequentialCompletion: true,
      enforceFullVideoWatch: false,
    },
  },
};

export type AccessLockReason = 'ok' | 'payment_required' | 'sequence_locked';

export interface ResolvedCourseRules {
  isFree: boolean;
  enableTrialPaywall: boolean;
  freeTrialModuleCount: number;
  requiresPaymentAfterTrial: boolean;
  requireSequentialCompletion: boolean;
  enforceFullVideoWatch: boolean;
}

export interface AccessCheckResult {
  allowed: boolean;
  reason: AccessLockReason;
}

/**
 * Resolves the effective access rules for a course record.
 */
export function resolveCourseRules(
  record: Pick<DetailedCourseRecord, 'id' | 'course' | 'strictSequentialVideos'>
): ResolvedCourseRules {
  const override = COURSE_ACCESS_RULES.courseOverrides[record.id] ?? {};
  const isFreeFromList = COURSE_ACCESS_RULES.freeCourseIds.includes(record.id);
  const isFreeFromPrice = record.course.price <= 0;
  const isFree = override.isFree ?? (isFreeFromList || isFreeFromPrice);

  const enableTrialPaywall =
    override.enableTrialPaywall ?? COURSE_ACCESS_RULES.defaults.enableTrialPaywall;

  const freeTrialModuleCount = Math.max(
    0,
    override.freeTrialModuleCount ?? COURSE_ACCESS_RULES.defaults.freeTrialModuleCount
  );

  const requireSequentialCompletion =
    override.requireSequentialCompletion ??
    COURSE_ACCESS_RULES.defaults.requireSequentialCompletion;

  const enforceFullVideoWatch =
    override.enforceFullVideoWatch ??
    (Boolean(record.strictSequentialVideos) ||
      COURSE_ACCESS_RULES.defaults.enforceFullVideoWatch);

  return {
    isFree,
    enableTrialPaywall,
    freeTrialModuleCount,
    requiresPaymentAfterTrial: !isFree && enableTrialPaywall,
    requireSequentialCompletion,
    enforceFullVideoWatch,
  };
}

/**
 * Guard check for accessing a specific module (0-indexed).
 * Checks payment/trial paywall first, then sequential completion.
 */
export function checkModuleAccess(params: {
  record: Pick<DetailedCourseRecord, 'id' | 'course' | 'strictSequentialVideos'>;
  moduleIdx: number;
  hasPaid: boolean;
  isPrevModuleCompleted: boolean;
}): AccessCheckResult {
  const rules = resolveCourseRules(params.record);

  // Guard 1: Trial paywall for paid courses
  if (
    rules.requiresPaymentAfterTrial &&
    !params.hasPaid &&
    params.moduleIdx >= rules.freeTrialModuleCount
  ) {
    return { allowed: false, reason: 'payment_required' };
  }

  // Guard 2: Sequential completion across modules
  if (
    rules.requireSequentialCompletion &&
    params.moduleIdx > 0 &&
    !params.isPrevModuleCompleted
  ) {
    return { allowed: false, reason: 'sequence_locked' };
  }

  return { allowed: true, reason: 'ok' };
}

/**
 * Guard check for accessing a specific lesson inside a course.
 * Checks module trial/payment paywall first, then previous lesson completion when sequential mode is enabled.
 */
export function checkLessonAccess(params: {
  record: Pick<DetailedCourseRecord, 'id' | 'course' | 'strictSequentialVideos'>;
  moduleIdx: number;
  lessonPosition: number;
  hasPaid: boolean;
  isPrevLessonCompleted: boolean;
  isPrevModuleCompleted: boolean;
}): AccessCheckResult {
  const moduleCheck = checkModuleAccess({
    record: params.record,
    moduleIdx: params.moduleIdx,
    hasPaid: params.hasPaid,
    isPrevModuleCompleted: params.isPrevModuleCompleted,
  });

  if (!moduleCheck.allowed) {
    return moduleCheck;
  }

  const rules = resolveCourseRules(params.record);

  if (
    rules.enforceFullVideoWatch &&
    params.lessonPosition > 0 &&
    !params.isPrevLessonCompleted
  ) {
    return { allowed: false, reason: 'sequence_locked' };
  }

  return { allowed: true, reason: 'ok' };
}
