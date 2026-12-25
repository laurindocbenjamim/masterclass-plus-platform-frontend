import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { sanitizeText } from '../utils/security';
import {
  apiCheckout,
  apiEnroll,
  apiLogin,
  apiLogout,
  apiMe,
  apiRegister,
  apiToggleProgress,
  type ApiUserProfile,
} from '../services/platformApi';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: string;
  provider: 'email' | 'google' | 'linkedin' | 'github' | 'apple' | 'demo';
  memberSince: string;
}

type ProviderType = DemoUser['provider'];

interface AuthContextValue {
  user: DemoUser | null;
  /** True once the initial /api/v1/auth/me restore attempt has settled. */
  authReady: boolean;
  enrolledCourseIds: string[];
  paidCourseIds: string[];
  completedLessons: Record<string, number[]>;
  loginDemoUser: (preferredCourseId?: string) => DemoUser;
  loginWithForm: (params: {
    name?: string;
    email: string;
    provider?: DemoUser['provider'];
    isRegister?: boolean;
  }) => Promise<DemoUser>;
  enrollCourse: (courseId: string) => void;
  hasPaidCourse: (courseId: string) => boolean;
  purchaseCourse: (courseId: string) => void;
  toggleLessonComplete: (courseId: string, lessonIndex: number) => void;
  logout: () => void;
}

const DEFAULT_DEMO_USER: DemoUser = {
  id: 'usr_demo_01',
  name: 'Alex Morgan',
  email: 'alex.morgan@classharmony-demo.com',
  initials: 'AM',
  role: 'Engineering Manager',
  provider: 'demo',
  memberSince: 'March 2026',
};

function makeInitials(name: string): string {
  const parts = sanitizeText(name, 60)
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'MC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function normalizeProvider(raw: string): ProviderType {
  const allowed: ProviderType[] = ['email', 'google', 'linkedin', 'github', 'apple', 'demo'];
  return allowed.includes(raw as ProviderType) ? (raw as ProviderType) : 'email';
}

function mapApiProfile(profile: ApiUserProfile): DemoUser {
  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    initials: profile.initials,
    role: profile.role,
    provider: normalizeProvider(profile.provider),
    memberSince: profile.memberSince,
  };
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Session state is kept in React memory; backend cookies (HttpOnly) hold the real session.
  const [user, setUser] = useState<DemoUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([
    'enterprise-ai-architecture',
    'strategic-capital-allocation',
  ]);
  const [paidCourseIds, setPaidCourseIds] = useState<string[]>([]);
  const [completedLessons, setCompletedLessons] = useState<Record<string, number[]>>({
    'enterprise-ai-architecture': [0, 1],
    'strategic-capital-allocation': [0],
  });

  // Restore an existing backend cookie session on mount (best-effort).
  useEffect(() => {
    let active = true;
    void apiMe()
      .then((res) => {
        if (active && res.user) setUser(mapApiProfile(res.user));
      })
      .catch(() => {
        // No active backend session — demo/local flows remain available.
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const enrollCourse = useCallback((courseId: string) => {
    const safeId = sanitizeText(courseId, 80);
    if (!safeId) return;
    setEnrolledCourseIds((prev) => (prev.includes(safeId) ? prev : [safeId, ...prev]));
    void apiEnroll(safeId).catch(() => {
      // Paid courses require checkout in the backend; the UI keeps demo state.
    });
  }, []);

  const hasPaidCourse = useCallback(
    (courseId: string) => paidCourseIds.includes(sanitizeText(courseId, 80)),
    [paidCourseIds]
  );

  const purchaseCourse = useCallback(
    (courseId: string) => {
      const safeId = sanitizeText(courseId, 80);
      if (!safeId) return;
      setPaidCourseIds((prev) => (prev.includes(safeId) ? prev : [...prev, safeId]));
      setEnrolledCourseIds((prev) => (prev.includes(safeId) ? prev : [safeId, ...prev]));
      void apiCheckout(safeId)
        .then((result) => {
          if (result.checkout_url) {
            window.location.assign(result.checkout_url);
          }
        })
        .catch(() => {
          // Fallback: keep local demo purchase state when backend is unavailable.
        });
    },
    []
  );

  const loginDemoUser = useCallback(
    (preferredCourseId?: string) => {
      setUser(DEFAULT_DEMO_USER);
      if (preferredCourseId) {
        enrollCourse(preferredCourseId);
      }
      void apiLogin({
        email: DEFAULT_DEMO_USER.email,
        name: DEFAULT_DEMO_USER.name,
        provider: 'demo',
      }).catch(() => {
        // Backend unavailable; local demo session still works.
      });
      return DEFAULT_DEMO_USER;
    },
    [enrollCourse]
  );

  const loginWithForm = useCallback(
    async ({
      name,
      email,
      provider = 'email',
      isRegister = false,
    }: {
      name?: string;
      email: string;
      provider?: DemoUser['provider'];
      isRegister?: boolean;
    }) => {
      const safeEmail = sanitizeText(email, 160).toLowerCase();
      const derivedName =
        name && sanitizeText(name, 80).length >= 2
          ? sanitizeText(name, 80)
          : safeEmail
              .split('@')[0]
              .replace(/[._-]+/g, ' ')
              .replace(/\b\w/g, (ch) => ch.toUpperCase()) || 'Member';

      const nextUser: DemoUser = {
        id: `usr_${Date.now().toString(36)}`,
        name: derivedName,
        email: safeEmail,
        initials: makeInitials(derivedName),
        role: provider === 'email' ? 'Pro Learner' : 'Member Account',
        provider,
        memberSince: 'December 2026',
      };
      setUser(nextUser);
      try {
        const session = isRegister
          ? await apiRegister({ name: derivedName, email: safeEmail, provider })
          : await apiLogin({ name: derivedName, email: safeEmail, provider });
        if (session?.user) {
          setUser(mapApiProfile(session.user));
        }
      } catch {
        // Backend unavailable: retain the local demo session.
      }
      return nextUser;
    },
    []
  );

  const toggleLessonComplete = useCallback((courseId: string, lessonIndex: number) => {
    const safeId = sanitizeText(courseId, 80);
    if (!safeId || !Number.isInteger(lessonIndex) || lessonIndex < 0) return;
    setCompletedLessons((prev) => {
      const current = prev[safeId] ?? [];
      const exists = current.includes(lessonIndex);
      const next = exists
        ? current.filter((i) => i !== lessonIndex)
        : [...current, lessonIndex].sort((a, b) => a - b);
      return { ...prev, [safeId]: next };
    });
    void apiToggleProgress(safeId, lessonIndex).catch(() => {
      // Progress is still tracked locally when the backend session is absent.
    });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    void apiLogout().catch(() => {});
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      authReady,
      enrolledCourseIds,
      paidCourseIds,
      completedLessons,
      loginDemoUser,
      loginWithForm,
      enrollCourse,
      hasPaidCourse,
      purchaseCourse,
      toggleLessonComplete,
      logout,
    }),
    [
      user,
      authReady,
      enrolledCourseIds,
      paidCourseIds,
      completedLessons,
      loginDemoUser,
      loginWithForm,
      enrollCourse,
      hasPaidCourse,
      purchaseCourse,
      toggleLessonComplete,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
