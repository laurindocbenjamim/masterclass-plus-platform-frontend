import { STATIC_COURSE_DB, DetailedCourseRecord } from '../server/courseDatabase';
import { sanitizeSearchQuery, sanitizeText } from '../utils/security';

export interface ApiResponse<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
  source: 'static-db-server';
  latencyMs: number;
}

const SIMULATED_LATENCY_MS = 140;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

/**
 * Mimics a backend GET /api/courses/:courseId request against the static database.
 */
export async function fetchCourseDetailById(
  rawCourseId: string
): Promise<ApiResponse<DetailedCourseRecord>> {
  const start = performance.now();
  await delay(SIMULATED_LATENCY_MS);

  const safeId = sanitizeText(rawCourseId, 80).toLowerCase();
  const record = Object.prototype.hasOwnProperty.call(STATIC_COURSE_DB, safeId)
    ? STATIC_COURSE_DB[safeId]
    : undefined;

  const latencyMs = Math.max(1, Math.round(performance.now() - start));

  if (!record) {
    return {
      ok: false,
      status: 404,
      data: null,
      error: 'Course record was not found in the database.',
      source: 'static-db-server',
      latencyMs,
    };
  }

  return {
    ok: true,
    status: 200,
    data: record,
    source: 'static-db-server',
    latencyMs,
  };
}

/**
 * Mimics a backend GET /api/courses?q=... search query against the static database.
 */
export async function searchCoursesFromDb(
  rawQuery: string
): Promise<ApiResponse<DetailedCourseRecord[]>> {
  const start = performance.now();
  await delay(90);

  const safeQuery = sanitizeSearchQuery(rawQuery).toLowerCase();
  const all = Object.values(STATIC_COURSE_DB);
  const filtered = safeQuery
    ? all.filter(
        (rec) =>
          rec.course.title.toLowerCase().includes(safeQuery) ||
          rec.course.category.toLowerCase().includes(safeQuery) ||
          rec.partnerName.toLowerCase().includes(safeQuery) ||
          rec.course.instructor.toLowerCase().includes(safeQuery) ||
          rec.skills.some((s) => s.toLowerCase().includes(safeQuery)) ||
          rec.tools.some((t) => t.toLowerCase().includes(safeQuery))
      )
    : all;

  return {
    ok: true,
    status: 200,
    data: filtered,
    source: 'static-db-server',
    latencyMs: Math.max(1, Math.round(performance.now() - start)),
  };
}

/**
 * Deterministic advisor responder mimicking POST /api/advisor/reply from the static DB.
 */
export async function askCourseAdvisor(
  courseId: string,
  rawPrompt: string
): Promise<ApiResponse<string>> {
  await delay(180);
  const safeId = sanitizeText(courseId, 80).toLowerCase();
  const record = STATIC_COURSE_DB[safeId];
  const prompt = sanitizeSearchQuery(rawPrompt).toLowerCase();

  if (!record) {
    return {
      ok: false,
      status: 404,
      data: null,
      error: 'Course context unavailable.',
      source: 'static-db-server',
      latencyMs: 180,
    };
  }

  let answer = record.advisor.careerTargetAnswers[rawPrompt];
  if (!answer) {
    if (prompt.includes('hire') || prompt.includes('job') || prompt.includes('career')) {
      answer = record.advisor.hireabilityAnswer;
    } else if (prompt.includes('else') || prompt.includes('other') || prompt.includes('alternative')) {
      answer = record.advisor.alternativesAnswer;
    } else if (prompt.includes('background') || prompt.includes('experience') || prompt.includes('beginner')) {
      answer = record.advisor.backgroundAnswer;
    } else if (prompt.includes('price') || prompt.includes('cost') || prompt.includes('free')) {
      answer = `"${record.course.title}" includes a 7-day free trial via ClassHarmony (CH+) Plus (${record.promoPriceYearly}) or standalone full access for $${record.course.price} USD.`;
    } else if (prompt.includes('tool') || prompt.includes('skill')) {
      answer = `You will practice hands-on tools including ${record.tools.slice(0, 4).join(', ')} alongside core skills like ${record.skills.slice(0, 3).join(', ')}.`;
    } else {
      answer = `"${record.course.title}" is a ${record.seriesCount}-part ${record.course.level.toLowerCase()} series taught by ${record.course.instructor} (${record.course.rating.toFixed(1)} ★ across ${record.reviewCount.toLocaleString()} reviews). You can inspect every module under the Courses tab or click Enroll for free to begin.`;
    }
  }

  return {
    ok: true,
    status: 200,
    data: answer,
    source: 'static-db-server',
    latencyMs: 180,
  };
}
