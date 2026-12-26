/**
 * Browser API client for the FastAPI platform endpoints (auth, enrollment,
 * payments, AI tutor/grading, adaptive paths, study pods, certificates).
 *
 * Mutating requests attach the double-submit CSRF token from the non-HttpOnly
 * `mc_csrf_token` cookie.
 */

const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '').replace(
  /\/+$/,
  ''
);

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const prefix = `${name}=`;
  for (const part of document.cookie.split(';')) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return null;
}

interface Envelope<T> {
  ok?: boolean;
  data?: T;
  detail?: unknown;
  error?: string;
}

function errorMessage(body: Envelope<unknown> | null, status: number): string {
  if (body?.error) return body.error;
  if (typeof body?.detail === 'string') return body.detail;
  if (Array.isArray(body?.detail)) {
    const first = body.detail[0] as { msg?: unknown } | undefined;
    if (first && typeof first.msg === 'string') return first.msg;
  }
  return `Request failed with status ${status}.`;
}

async function request<T>(
  path: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const csrf = readCookie('mc_csrf_token');
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  const body = (await response.json().catch(() => null)) as Envelope<T> | null;
  if (!response.ok) {
    throw new ApiError(response.status, errorMessage(body, response.status));
  }
  return (body?.data !== undefined ? body.data : body) as T;
}

export type UserLanguage = 'en' | 'pt' | 'es';

export interface UserPreferencesApi {
  language: UserLanguage;
  career_goal: string;
}

export interface ApiUserProfile {
  id: string;
  auth_subject: string;
  name: string;
  email: string;
  initials: string;
  role: string;
  provider: string;
  mfa_enabled?: boolean;
  avatarUrl?: string | null;
  preferences?: UserPreferencesApi;
  memberSince: string;
}

export interface AuthSessionPayload {
  ok: boolean;
  user: ApiUserProfile;
  csrf_token?: string | null;
}

export async function apiRegister(payload: {
  name: string;
  email: string;
  password?: string;
  provider?: string;
}): Promise<AuthSessionPayload> {
  return request<AuthSessionPayload>('/api/v1/auth/register', {
    method: 'POST',
    body: {
      name: payload.name,
      email: payload.email,
      provider: payload.provider ?? 'email',
      ...(payload.password ? { password: payload.password } : {}),
    },
  });
}

export async function apiLogin(payload: {
  email: string;
  password?: string;
  name?: string;
  provider?: string;
}): Promise<AuthSessionPayload> {
  return request<AuthSessionPayload>('/api/v1/auth/login', {
    method: 'POST',
    body: {
      email: payload.email,
      name: payload.name,
      provider: payload.provider ?? 'email',
      ...(payload.password ? { password: payload.password } : {}),
    },
  });
}

export async function apiMe(): Promise<AuthSessionPayload> {
  return request<AuthSessionPayload>('/api/v1/auth/me');
}

export async function apiUpdateProfile(payload: {
  name?: string;
  mfa_enabled?: boolean;
}): Promise<AuthSessionPayload> {
  return request<AuthSessionPayload>('/api/v1/auth/me', {
    method: 'PATCH',
    body: payload,
  });
}

export async function apiGetPreferences(): Promise<UserPreferencesApi> {
  return request<UserPreferencesApi>('/api/v1/auth/preferences');
}

export async function apiUpdatePreferences(payload: {
  language?: UserLanguage;
  career_goal?: string;
}): Promise<UserPreferencesApi> {
  return request<UserPreferencesApi>('/api/v1/auth/preferences', {
    method: 'PATCH',
    body: payload,
  });
}

export async function apiVerifyMfaOtp(code: string): Promise<AuthSessionPayload> {
  return request<AuthSessionPayload>('/api/v1/auth/mfa/verify-otp', {
    method: 'POST',
    body: { code },
  });
}

export async function apiResendMfaOtp(): Promise<{ ok: boolean; masked_email: string }> {
  return request<{ ok: boolean; masked_email: string }>('/api/v1/auth/mfa/resend-otp', {
    method: 'POST',
    body: {},
  });
}

export async function apiLogout(): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>('/api/v1/auth/logout', { method: 'POST', body: {} });
}

export interface LearnerStatePayload {
  enrollments: Array<{
    id: string;
    user_id: string;
    course_id: string;
    status: string;
  }>;
  paid_course_ids: string[];
  completed_lessons: Record<string, number[]>;
}

export async function apiLearnerState(): Promise<LearnerStatePayload> {
  return request<LearnerStatePayload>('/api/v1/enrollments');
}

export async function apiEnroll(courseId: string): Promise<unknown> {
  return request('/api/v1/enrollments', { method: 'POST', body: { course_id: courseId } });
}

export async function apiToggleProgress(
  courseId: string,
  lessonIndex: number
): Promise<{ completed_lessons: number[] }> {
  return request('/api/v1/progress/lessons/toggle', {
    method: 'POST',
    body: { course_id: courseId, lesson_index: lessonIndex },
  });
}

export interface CheckoutApiResponse {
  order_id: string;
  course_id: string;
  gross_amount: string;
  currency: string;
  enrolled: boolean;
  status: string;
  checkout_url?: string | null;
  splits: { platform: string; ai_tools: string; tutor: string };
}

export async function apiCheckout(
  courseId: string,
  options: { couponCode?: string; linkToken?: string } = {}
): Promise<CheckoutApiResponse> {
  return request<CheckoutApiResponse>('/api/v1/payments/checkout', {
    method: 'POST',
    body: {
      course_id: courseId,
      currency: 'USD',
      coupon_code: options.couponCode,
      link_token: options.linkToken,
    },
  });
}

export interface CriterionScore {
  criterion: string;
  score: number;
  weight: number;
  evidence: string;
}

export interface EvaluateApiResponse {
  evaluation_id: string;
  score: number;
  passed: boolean;
  criterion_scores: CriterionScore[];
  strengths: string[];
  areas_for_improvement: string[];
  actionable_next_steps: string[];
}

export async function apiEvaluateSubmission(payload: {
  submission_id: string;
  assignment_id: string;
  content: string;
  passing_criteria?: number;
  criteria: { name: string; weight: number; keywords: string[] }[];
}): Promise<EvaluateApiResponse> {
  return request<EvaluateApiResponse>('/api/assignments/evaluate', {
    method: 'POST',
    body: {
      passing_criteria: 70,
      ...payload,
    },
  });
}

export interface TutorStreamResult {
  answer: string;
  sources: string[];
  conversationId: string | null;
}

/** Stream the course-scoped AI Tutor over SSE and invoke onToken as tokens arrive. */
export async function streamTutorAnswer(
  courseId: string,
  question: string,
  conversationId: string | undefined,
  onToken: (token: string) => void,
  signal?: AbortSignal
): Promise<TutorStreamResult> {
  const response = await fetch(`${API_BASE}/api/v1/ai/tutor/stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
      ...(readCookie('mc_csrf_token')
        ? { 'X-CSRF-Token': readCookie('mc_csrf_token') as string }
        : {}),
    },
    credentials: 'include',
    body: JSON.stringify({
      course_id: courseId,
      question,
      conversation_id: conversationId,
    }),
    signal,
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as Envelope<unknown> | null;
    throw new ApiError(response.status, errorMessage(body, response.status));
  }
  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let answer = '';
  const sources: string[] = [];
  let returnedConversationId = conversationId ?? null;
  if (!reader) {
    return { answer, sources, conversationId: returnedConversationId };
  }
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n\n');
    buffer = lines.pop() ?? '';
    for (const block of lines) {
      const dataLine = block
        .split('\n')
        .find((line) => line.startsWith('data:'));
      if (!dataLine) continue;
      try {
        const event = JSON.parse(dataLine.slice(5).trim()) as {
          token?: string;
          conversation_id?: string;
          done?: boolean;
          sources?: string[];
        };
        if (event.conversation_id) returnedConversationId = event.conversation_id;
        if (event.token) {
          answer += event.token;
          onToken(event.token);
        }
        if (event.done && Array.isArray(event.sources)) sources.push(...event.sources);
      } catch {
        // Ignore malformed SSE lines.
      }
    }
  }
  return { answer, sources, conversationId: returnedConversationId };
}

export interface AdaptiveNodeApi {
  id: string;
  course_id: string;
  lesson_id: string;
  title: string;
  lesson_type: string;
  difficulty_level: string;
  estimated_minutes: number;
  prerequisites: string[];
  concept_tags: string[];
  position: number;
}

export interface DiagnosticQuestionApi {
  id: string;
  tag: string;
  prompt: string;
  options: { value: string; label: string }[];
}

export interface SyllabusItemApi {
  lesson_id: string;
  title: string;
  badge: 'Skipped (Mastered)' | 'Core' | 'Recommended Boost';
  position: number;
}

export interface DiagnosticSubmitApi {
  results: { tag: string; score_percent: number; question_count: number }[];
  path: SyllabusItemApi[];
}

export async function apiAdaptiveNodes(courseId: string): Promise<AdaptiveNodeApi[]> {
  return request<AdaptiveNodeApi[]>(`/api/v1/adaptive/nodes/${encodeURIComponent(courseId)}`);
}

export async function apiAdaptiveDiagnostic(courseId: string): Promise<DiagnosticQuestionApi[]> {
  return request<DiagnosticQuestionApi[]>(
    `/api/v1/adaptive/diagnostic/${encodeURIComponent(courseId)}`
  );
}

export async function apiAdaptiveSubmit(
  courseId: string,
  answers: Record<string, string>
): Promise<DiagnosticSubmitApi> {
  return request<DiagnosticSubmitApi>(
    `/api/v1/adaptive/diagnostic/${encodeURIComponent(courseId)}/submit`,
    { method: 'POST', body: { answers } }
  );
}

export async function apiAdaptiveSyllabus(courseId: string): Promise<SyllabusItemApi[]> {
  return request<SyllabusItemApi[]>(`/api/v1/adaptive/syllabus/${encodeURIComponent(courseId)}`);
}

export async function apiAdaptiveOverride(
  courseId: string,
  lessonId: string
): Promise<SyllabusItemApi> {
  return request<SyllabusItemApi>(
    `/api/v1/adaptive/syllabus/${encodeURIComponent(courseId)}/override`,
    { method: 'POST', body: { lesson_id: lessonId } }
  );
}

export async function apiAdaptiveProgress(courseId: string): Promise<{
  course_id: string;
  total_items: number;
  core_items: number;
  boosted_items: number;
  skipped_items: number;
  effective_required: number;
  completion_percent: number;
}> {
  return request(`/api/v1/adaptive/progress/${encodeURIComponent(courseId)}`);
}

export interface PodSummaryApi {
  pod_id: string;
  course_id: string;
  timezone: string;
  primary_goal: string;
  member_count: number;
  membership_status: string;
  created_at: string;
}

export interface PodMessageApi {
  id: string;
  sender_id: string;
  is_bot?: boolean;
  content: string;
  created_at?: string;
}

export interface PodProgressApi {
  pod_id: string;
  course_id: string;
  members: {
    user_id: string;
    name: string;
    membership_status: string;
    completed_lessons: number;
    total_lessons: number;
    percent: number;
    last_active_at: string;
  }[];
}

export async function apiPodPreferences(payload: {
  course_id: string;
  timezone: string;
  weekly_study_hours: number;
  primary_goal: string;
  opt_in: boolean;
}): Promise<{ id: string; timezone: string; opt_in: boolean; matched: boolean }> {
  return request('/api/v1/pods/preferences', { method: 'POST', body: payload });
}

export async function apiMyPods(): Promise<PodSummaryApi[]> {
  return request<PodSummaryApi[]>('/api/v1/pods/my');
}

export async function apiPodMessages(
  podId: string,
  after?: string
): Promise<PodMessageApi[]> {
  const query = after ? `?after=${encodeURIComponent(after)}` : '';
  return request<PodMessageApi[]>(`/api/v1/pods/${encodeURIComponent(podId)}/messages${query}`);
}

export async function apiPodSendMessage(
  podId: string,
  content: string
): Promise<PodMessageApi> {
  return request<PodMessageApi>(`/api/v1/pods/${encodeURIComponent(podId)}/messages`, {
    method: 'POST',
    body: { content },
  });
}

export async function apiPodProgress(podId: string): Promise<PodProgressApi> {
  return request<PodProgressApi>(`/api/v1/pods/${encodeURIComponent(podId)}/progress`);
}

export async function apiPodLeave(podId: string): Promise<{ ok: boolean }> {
  return request(`/api/v1/pods/${encodeURIComponent(podId)}/leave`, {
    method: 'POST',
    body: {},
  });
}

export async function apiPodReport(
  podId: string,
  reportedUserId: string,
  reason: string
): Promise<{ report_id: string; status: string }> {
  return request(`/api/v1/pods/${encodeURIComponent(podId)}/report`, {
    method: 'POST',
    body: { reported_user_id: reportedUserId, reason },
  });
}

export interface CertificateApiResponse {
  id: string;
  public_code: string;
  course_id: string;
  learner_name: string;
  key_id: string;
  signature: string;
  verify_url: string;
  qr_code_svg: string;
  qr_code_data_uri: string;
  status: string;
}

export async function apiIssueCertificate(courseId: string): Promise<CertificateApiResponse> {
  return request<CertificateApiResponse>('/api/v1/certificates/issue', {
    method: 'POST',
    body: { course_id: courseId },
  });
}

/** Retry once after a short delay when a just-created backend session cookie isn't visible yet. */
export async function withBackendSession<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      await new Promise((resolve) => window.setTimeout(resolve, 450));
      return fn();
    }
    throw error;
  }
}
