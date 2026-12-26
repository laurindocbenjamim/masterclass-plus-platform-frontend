/**
 * Client-side datatype validation, input sanitization, and script-injection protection.
 * All rendered content relies on React's safe JSX text bindings (never dangerouslySetInnerHTML).
 */

const CONTROL_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const SCRIPT_BLOCK_REGEX = /<\s*(script|style|iframe|object|embed|svg|math)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;

const HTML_TAG_REGEX = /<\/?[^>]+(>|$)/g;

const INLINE_HANDLER_REGEX = /\bon[a-z]+\s*=/i;

const INJECTION_PATTERNS: RegExp[] = [
  /<\s*\/?\s*(script|iframe|object|embed|svg|img|link|meta|style|form|input|body|math)\b/i,
  /javascript\s*:/i,
  /vbscript\s*:/i,
  /data\s*:\s*text\/html/i,
  INLINE_HANDLER_REGEX,
  /\b(document\.cookie|document\.write|window\.location|eval\s*\(|new\s+Function|innerHTML|outerHTML)\b/i,
  /(\bunion\s+all?\s+select\b|\bdrop\s+table\b|\bdelete\s+from\b|;\s*--\s*$)/i,
];

export interface ValidationResult {
  valid: boolean;
  value: string;
  error?: string;
  blockedInjection?: boolean;
}

/**
 * Returns true if the raw input contains markup, script execution vectors,
 * dangerous URL schemes, or common injection signatures.
 */
export function detectInjectionAttempt(raw: unknown): boolean {
  if (typeof raw !== 'string') return false;
  return INJECTION_PATTERNS.some((pattern) => pattern.test(raw));
}

/**
 * Removes control characters, script/style/iframe blocks, HTML tags,
 * dangerous protocol tokens, and enforces a safe maximum string length.
 */
export function sanitizeText(raw: unknown, maxLength = 500): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(CONTROL_CHARS_REGEX, '')
    .replace(SCRIPT_BLOCK_REGEX, '')
    .replace(HTML_TAG_REGEX, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/vbscript\s*:/gi, '')
    .replace(/data\s*:\s*text\/html/gi, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Sanitizes search bar input while allowing natural punctuation like +, &, and spaces.
 */
export function sanitizeSearchQuery(raw: unknown): string {
  return sanitizeText(raw, 100);
}

/**
 * Strict URL validator for dynamic links and asset URLs.
 * Only permits relative paths starting with "/" or explicit http/https URLs.
 */
export function sanitizeSafeUrl(raw: unknown, fallback = '/'): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function validateName(raw: unknown, label = 'Name'): ValidationResult {
  if (typeof raw !== 'string') {
    return { valid: false, value: '', error: `${label} must be valid text.` };
  }
  if (detectInjectionAttempt(raw)) {
    return {
      valid: false,
      value: '',
      blockedInjection: true,
      error: `Unsafe markup or script content detected in ${label.toLowerCase()}.`,
    };
  }
  const value = sanitizeText(raw, 80);
  if (value.length < 2) {
    return {
      valid: false,
      value,
      error: `${label} must be at least 2 characters.`,
    };
  }
  if (!/^[a-zA-ZÀ-ÿ\s'.-]+$/.test(value)) {
    return {
      valid: false,
      value,
      error: `${label} may only contain letters, spaces, hyphens, or apostrophes.`,
    };
  }
  return { valid: true, value };
}

export function validateEmail(raw: unknown): ValidationResult {
  if (typeof raw !== 'string') {
    return { valid: false, value: '', error: 'Email must be valid text.' };
  }
  if (detectInjectionAttempt(raw)) {
    return {
      valid: false,
      value: '',
      blockedInjection: true,
      error: 'Unsafe markup or script content detected in email.',
    };
  }
  const value = sanitizeText(raw, 160).toLowerCase();
  const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
  if (!emailRegex.test(value)) {
    return {
      valid: false,
      value,
      error: 'Please enter a valid email address (e.g. name@company.com).',
    };
  }
  return { valid: true, value };
}

export function validatePassword(raw: unknown, requireStrong = true): ValidationResult {
  if (typeof raw !== 'string') {
    return { valid: false, value: '', error: 'Password must be valid text.' };
  }
  if (detectInjectionAttempt(raw)) {
    return {
      valid: false,
      value: '',
      blockedInjection: true,
      error: 'Password contains disallowed script or markup sequences.',
    };
  }
  const value = raw.replace(CONTROL_CHARS_REGEX, '');
  if (value.length < 8) {
    return {
      valid: false,
      value: '',
      error: 'Password must be at least 8 characters long.',
    };
  }
  if (value.length > 128) {
    return {
      valid: false,
      value: '',
      error: 'Password must be 128 characters or fewer.',
    };
  }
  if (requireStrong && (!/[A-Za-z]/.test(value) || !/\d/.test(value))) {
    return {
      valid: false,
      value: '',
      error: 'Password must include at least one letter and one number.',
    };
  }
  return { valid: true, value };
}

export function validateSubject(raw: unknown): ValidationResult {
  if (typeof raw !== 'string') {
    return { valid: false, value: '', error: 'Subject must be valid text.' };
  }
  if (detectInjectionAttempt(raw)) {
    return {
      valid: false,
      value: '',
      blockedInjection: true,
      error: 'Unsafe markup or script content detected in subject.',
    };
  }
  const value = sanitizeText(raw, 120);
  if (value.length < 3) {
    return {
      valid: false,
      value,
      error: 'Subject must be at least 3 characters.',
    };
  }
  return { valid: true, value };
}

export function validateMessage(raw: unknown): ValidationResult {
  if (typeof raw !== 'string') {
    return { valid: false, value: '', error: 'Message must be valid text.' };
  }
  if (detectInjectionAttempt(raw)) {
    return {
      valid: false,
      value: '',
      blockedInjection: true,
      error: 'Unsafe markup or script content was blocked in your message.',
    };
  }
  const value = sanitizeText(raw, 2000);
  if (value.length < 10) {
    return {
      valid: false,
      value,
      error: 'Message must be at least 10 characters.',
    };
  }
  return { valid: true, value };
}

export function validateNumberRange(
  raw: unknown,
  min: number,
  max: number
): boolean {
  return typeof raw === 'number' && Number.isFinite(raw) && raw >= min && raw <= max;
}
