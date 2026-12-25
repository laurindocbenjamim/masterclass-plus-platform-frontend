import type { Course, DetailedCourseRecord, SiteContentPayload } from '../types/course';
import type { CourseContentPayload, LessonContentPayload } from '../types/content';
import { sanitizeSearchQuery, sanitizeText } from '../utils/security';

export interface ApiResponse<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
  source: 'masterclass-backend';
  latencyMs: number;
  total?: number;
}

export interface CourseSearchFilters {
  q?: string;
  category?: string;
  level?: string;
  instructor?: string;
  skill?: string;
  tool?: string;
  language?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  minViews?: number;
  featured?: boolean;
  trending?: boolean;
  sort?: 'rating' | 'views' | 'price' | 'title' | 'reviews' | 'newest';
  order?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export interface CourseFacets {
  total: number;
  categories: { value: string; count: number }[];
  levels: { value: string; count: number }[];
  instructors: { value: string; count: number }[];
  skills: string[];
  tools: string[];
  languagesList: string[];
  priceRange: { min: number; max: number };
  ratingRange: { min: number; max: number };
  priceOptions: number[];
  ratingOptions: number[];
}

interface BackendEnvelope<T> {
  ok?: boolean;
  status?: number;
  data?: T | null;
  error?: string | null;
  detail?: unknown;
  total?: number | null;
  latencyMs?: number;
}

const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '').replace(
  /\/+$/,
  ''
);

const ALLOWED_SORTS = new Set([
  'rating',
  'views',
  'price',
  'title',
  'reviews',
  'newest',
]);

function finiteNumber(value: unknown, min: number, max: number): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined;
  if (value < min || value > max) return undefined;
  return value;
}

function sanitizeId(raw: string): string {
  return sanitizeText(raw, 80)
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '');
}

function buildSearchParams(filters: CourseSearchFilters): URLSearchParams {
  const params = new URLSearchParams();
  const q = sanitizeSearchQuery(filters.q ?? '');
  if (q) params.set('q', q);

  const textFilters: Array<[string, string | undefined, number]> = [
    ['category', filters.category, 80],
    ['level', filters.level, 32],
    ['instructor', filters.instructor, 120],
    ['skill', filters.skill, 80],
    ['tool', filters.tool, 80],
    ['language', filters.language, 60],
  ];
  for (const [key, value, maxLen] of textFilters) {
    const cleaned = sanitizeText(value ?? '', maxLen);
    if (cleaned) params.set(key, cleaned);
  }

  const minPrice = finiteNumber(filters.minPrice, 0, 100000);
  const maxPrice = finiteNumber(filters.maxPrice, 0, 100000);
  const minRating = finiteNumber(filters.minRating, 0, 5);
  const minViews = finiteNumber(filters.minViews, 0, 1_000_000_000);
  if (minPrice !== undefined) params.set('min_price', String(minPrice));
  if (maxPrice !== undefined) params.set('max_price', String(maxPrice));
  if (minRating !== undefined) params.set('min_rating', String(minRating));
  if (minViews !== undefined) params.set('min_views', String(Math.round(minViews)));

  if (filters.featured === true) params.set('featured', 'true');
  if (filters.trending === true) params.set('trending', 'true');

  if (filters.sort && ALLOWED_SORTS.has(filters.sort)) params.set('sort', filters.sort);
  if (filters.order === 'asc' || filters.order === 'desc') params.set('order', filters.order);

  const limit = finiteNumber(filters.limit, 1, 100);
  const offset = finiteNumber(filters.offset, 0, 100000);
  if (limit !== undefined) params.set('limit', String(Math.round(limit)));
  if (offset !== undefined) params.set('offset', String(Math.round(offset)));
  return params;
}

function extractError(body: BackendEnvelope<unknown> | null, status: number): string {
  if (body?.error) return body.error;
  if (typeof body?.detail === 'string') return body.detail;
  if (Array.isArray(body?.detail)) {
    const first = body.detail[0] as { msg?: unknown } | undefined;
    if (first && typeof first.msg === 'string') return first.msg;
  }
  return `Request failed with status ${status}.`;
}

async function request<T>(path: string, init?: RequestInit): Promise<ApiResponse<T>> {
  const start = performance.now();
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init?.headers ?? {}),
      },
      credentials: 'include',
      signal: AbortSignal.timeout(12000),
    });
    const body = (await response.json().catch(() => null)) as BackendEnvelope<T> | null;
    const latencyMs = Math.max(1, Math.round(performance.now() - start));

    if (!response.ok || body?.ok === false) {
      return {
        ok: false,
        status: response.status,
        data: null,
        error: extractError(body, response.status),
        source: 'masterclass-backend',
        latencyMs,
      };
    }

    return {
      ok: true,
      status: response.status,
      data: (body?.data ?? null) as T | null,
      source: 'masterclass-backend',
      latencyMs,
      total: typeof body?.total === 'number' ? body.total : undefined,
    };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      data: null,
      error:
        error instanceof Error
          ? `Unable to reach the ClassHarmony (CH+) backend: ${error.message}`
          : 'Unable to reach the ClassHarmony (CH+) backend.',
      source: 'masterclass-backend',
      latencyMs: Math.max(1, Math.round(performance.now() - start)),
    };
  }
}

/** Fetch the full dynamic course catalog with advanced filter queries. */
export async function searchCourses(
  filters: CourseSearchFilters = {}
): Promise<ApiResponse<DetailedCourseRecord[]>> {
  const params = buildSearchParams(filters);
  const query = params.toString();
  return request<DetailedCourseRecord[]>(`/api/courses${query ? `?${query}` : ''}`);
}

/** Backwards-compatible helper used by search UIs. */
export async function searchCoursesFromDb(
  rawQuery: string
): Promise<ApiResponse<DetailedCourseRecord[]>> {
  return searchCourses({ q: rawQuery });
}

export async function fetchCourseFacets(): Promise<ApiResponse<CourseFacets>> {
  return request<CourseFacets>('/api/courses/facets');
}

/** Fetch a single detailed course record from the backend database. */
export async function fetchCourseDetailById(
  rawCourseId: string
): Promise<ApiResponse<DetailedCourseRecord>> {
  const safeId = sanitizeId(rawCourseId);
  if (!safeId) {
    return {
      ok: false,
      status: 400,
      data: null,
      error: 'A valid course id is required.',
      source: 'masterclass-backend',
      latencyMs: 1,
    };
  }
  return request<DetailedCourseRecord>(`/api/courses/${encodeURIComponent(safeId)}`);
}

export async function fetchCourseContent(
  rawCourseId: string
): Promise<ApiResponse<CourseContentPayload>> {
  const safeId = sanitizeId(rawCourseId);
  if (!safeId) {
    return {
      ok: false,
      status: 400,
      data: null,
      error: 'A valid course id is required.',
      source: 'masterclass-backend',
      latencyMs: 1,
    };
  }
  return request<CourseContentPayload>(`/api/courses/${encodeURIComponent(safeId)}/content`);
}

export async function fetchLessonContent(
  rawCourseId: string,
  rawLessonId: string
): Promise<ApiResponse<LessonContentPayload>> {
  const safeId = sanitizeId(rawCourseId);
  const safeLessonId = sanitizeText(rawLessonId, 120).replace(/[^a-zA-Z0-9._-]/g, '');
  if (!safeId || !safeLessonId) {
    return {
      ok: false,
      status: 400,
      data: null,
      error: 'A valid course and lesson id are required.',
      source: 'masterclass-backend',
      latencyMs: 1,
    };
  }
  return request<LessonContentPayload>(
    `/api/courses/${encodeURIComponent(safeId)}/lessons/${encodeURIComponent(safeLessonId)}/content`
  );
}

export async function fetchSiteContent(): Promise<ApiResponse<SiteContentPayload>> {
  return request<SiteContentPayload>('/api/site-content');
}

/** Ask the course-scoped advisor backed by the backend database. */
export async function askCourseAdvisor(
  rawCourseId: string,
  rawPrompt: string
): Promise<ApiResponse<string>> {
  const safeId = sanitizeId(rawCourseId);
  const prompt = sanitizeText(rawPrompt, 1000);
  if (!safeId || !prompt) {
    return {
      ok: false,
      status: 400,
      data: null,
      error: 'Course context and a question are required.',
      source: 'masterclass-backend',
      latencyMs: 1,
    };
  }
  return request<string>('/api/advisor/reply', {
    method: 'POST',
    body: JSON.stringify({ courseId: safeId, prompt }),
  });
}

export type { Course };
