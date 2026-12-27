import { sanitizeSafeUrl } from './security';

const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '').replace(
  /\/+$/,
  ''
);

export type SocialAuthProvider = 'google' | 'microsoft';

/**
 * Build the real Kemetiz social-login URL. This is shared by the dedicated
 * /login page and the mentoring request gate so both flows behave identically.
 */
export function getSocialLoginUrl(
  provider: SocialAuthProvider,
  nextPath: string
): string {
  const sanitized = sanitizeSafeUrl(nextPath, '/');
  const next = sanitized.startsWith('/') && !sanitized.startsWith('//') ? sanitized : '/';
  return `${API_BASE}/api/v1/auth/social/${provider}/login?next=${encodeURIComponent(next)}`;
}
