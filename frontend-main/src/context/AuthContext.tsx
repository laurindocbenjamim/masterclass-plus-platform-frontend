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
  apiLearnerState,
  apiLogin,
  apiLogout,
  apiMe,
  apiRegister,
  apiToggleProgress,
  apiUpdatePreferences,
  type ApiUserProfile,
  type UserLanguage,
} from '../services/platformApi';

export type AuthProviderType =
  | 'email'
  | 'google'
  | 'microsoft'
  | 'linkedin'
  | 'github'
  | 'apple'
  | 'sso';

export const DEFAULT_CAREER_GOAL = 'Machine Learning Engineer';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: string;
  provider: AuthProviderType;
  mfaEnabled: boolean;
  avatarUrl?: string | null;
  language: UserLanguage;
  careerGoal: string;
  memberSince: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  /** True once the initial /api/v1/auth/me restore attempt has settled. */
  authReady: boolean;
  enrolledCourseIds: string[];
  paidCourseIds: string[];
  completedLessons: Record<string, number[]>;
  loginWithForm: (params: {
    name?: string;
    email: string;
    password?: string;
    provider?: AuthProviderType;
    isRegister?: boolean;
  }) => Promise<AuthUser>;
  enrollCourse: (courseId: string) => Promise<boolean>;
  hasPaidCourse: (courseId: string) => boolean;
  purchaseCourse: (courseId: string) => Promise<void>;
  toggleLessonComplete: (courseId: string, lessonIndex: number) => Promise<void>;
  refreshLearningState: () => Promise<void>;
  updatePreferences: (payload: {
    language?: UserLanguage;
    career_goal?: string;
  }) => Promise<AuthUser>;
  applySessionUser: (profile: ApiUserProfile) => AuthUser;
  logout: () => void;
}

function normalizeProvider(raw: string): AuthProviderType {
  if (raw === 'email' || raw === 'google' || raw === 'microsoft' || raw === 'linkedin' || raw === 'github' || raw === 'apple') {
    return raw;
  }
  if (raw === 'kemetiz-sso' || raw === 'sso') return 'sso';
  return 'email';
}

function normalizeLanguage(raw: unknown): UserLanguage {
  return raw === 'pt' || raw === 'es' || raw === 'en' ? raw : 'en';
}

function mapApiProfile(profile: ApiUserProfile): AuthUser {
  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    initials: profile.initials,
    role: profile.role,
    provider: normalizeProvider(profile.provider),
    mfaEnabled: Boolean(profile.mfa_enabled),
    avatarUrl: profile.avatarUrl ?? null,
    language: normalizeLanguage(profile.preferences?.language),
    careerGoal: profile.preferences?.career_goal || DEFAULT_CAREER_GOAL,
    memberSince: profile.memberSince,
  };
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Session state is kept in React memory; backend cookies (HttpOnly) hold the real session.
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([]);
  const [paidCourseIds, setPaidCourseIds] = useState<string[]>([]);
  const [completedLessons, setCompletedLessons] = useState<Record<string, number[]>>({});

  const clearLearningState = useCallback(() => {
    setEnrolledCourseIds([]);
    setPaidCourseIds([]);
    setCompletedLessons({});
  }, []);

  const refreshLearningState = useCallback(async () => {
    try {
      const state = await apiLearnerState();
      setEnrolledCourseIds(
        Array.from(new Set(state.enrollments.map((item) => item.course_id.toLowerCase())))
      );
      setPaidCourseIds(Array.from(new Set(state.paid_course_ids.map((id) => id.toLowerCase()))));
      setCompletedLessons(state.completed_lessons ?? {});
    } catch {
      clearLearningState();
    }
  }, [clearLearningState]);

  // Restore the real backend cookie session on mount and load learner state.
  useEffect(() => {
    let active = true;
    void apiMe()
      .then(async (res) => {
        if (!active) return;
        if (res.user) {
          setUser(mapApiProfile(res.user));
          const state = await apiLearnerState().catch(() => null);
          if (!active) return;
          if (state) {
            setEnrolledCourseIds(
              Array.from(new Set(state.enrollments.map((item) => item.course_id.toLowerCase())))
            );
            setPaidCourseIds(
              Array.from(new Set(state.paid_course_ids.map((id) => id.toLowerCase())))
            );
            setCompletedLessons(state.completed_lessons ?? {});
          }
        }
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const enrollCourse = useCallback(
    async (courseId: string): Promise<boolean> => {
      const safeId = sanitizeText(courseId, 80).toLowerCase();
      if (!safeId || !user) return false;
      try {
        await apiEnroll(safeId);
        setEnrolledCourseIds((prev) => (prev.includes(safeId) ? prev : [safeId, ...prev]));
        return true;
      } catch {
        return false;
      }
    },
    [user]
  );

  const hasPaidCourse = useCallback(
    (courseId: string) => paidCourseIds.includes(sanitizeText(courseId, 80).toLowerCase()),
    [paidCourseIds]
  );

  const purchaseCourse = useCallback(
    async (courseId: string): Promise<void> => {
      const safeId = sanitizeText(courseId, 80).toLowerCase();
      if (!safeId) return;
      try {
        const result = await apiCheckout(safeId);
        if (result.checkout_url) {
          window.location.assign(result.checkout_url);
          return;
        }
        if (result.enrolled || result.status === 'paid') {
          setPaidCourseIds((prev) => (prev.includes(safeId) ? prev : [...prev, safeId]));
          setEnrolledCourseIds((prev) => (prev.includes(safeId) ? prev : [safeId, ...prev]));
        }
        await refreshLearningState();
      } catch {
        // Payment/checkout errors leave state unchanged; callers surface their own messaging.
      }
    },
    [refreshLearningState]
  );

  const loginWithForm = useCallback(
    async ({
      name,
      email,
      password,
      provider = 'email',
      isRegister = false,
    }: {
      name?: string;
      email: string;
      password?: string;
      provider?: AuthProviderType;
      isRegister?: boolean;
    }): Promise<AuthUser> => {
      const safeEmail = sanitizeText(email, 160).toLowerCase();
      const derivedName =
        name && sanitizeText(name, 80).length >= 2
          ? sanitizeText(name, 80)
          : safeEmail
              .split('@')[0]
              .replace(/[._-]+/g, ' ')
              .replace(/\b\w/g, (ch) => ch.toUpperCase()) || 'Member';

      const session = isRegister
        ? await apiRegister({
            name: derivedName,
            email: safeEmail,
            password,
            provider: provider === 'sso' ? 'email' : provider,
          })
        : await apiLogin({
            name: derivedName,
            email: safeEmail,
            password,
            provider: provider === 'sso' ? 'email' : provider,
          });
      if (!session?.user) {
        throw new Error('The backend did not return an authenticated user.');
      }
      const nextUser = mapApiProfile(session.user);
      setUser(nextUser);
      await refreshLearningState();
      return nextUser;
    },
    [refreshLearningState]
  );

  const toggleLessonComplete = useCallback(async (courseId: string, lessonIndex: number) => {
    const safeId = sanitizeText(courseId, 80).toLowerCase();
    if (!safeId || !Number.isInteger(lessonIndex) || lessonIndex < 0) return;
    setCompletedLessons((prev) => {
      const current = prev[safeId] ?? [];
      const exists = current.includes(lessonIndex);
      const next = exists
        ? current.filter((i) => i !== lessonIndex)
        : [...current, lessonIndex].sort((a, b) => a - b);
      return { ...prev, [safeId]: next };
    });
    try {
      const result = await apiToggleProgress(safeId, lessonIndex);
      setCompletedLessons((prev) => ({
        ...prev,
        [safeId]: result.completed_lessons ?? prev[safeId] ?? [],
      }));
    } catch {
      // Backend unavailable: keep the optimistic local state.
    }
  }, []);

  const applySessionUser = useCallback(
    (profile: ApiUserProfile): AuthUser => {
      const nextUser = mapApiProfile(profile);
      setUser(nextUser);
      void refreshLearningState();
      return nextUser;
    },
    [refreshLearningState]
  );

  const updatePreferences = useCallback(
    async (payload: { language?: UserLanguage; career_goal?: string }): Promise<AuthUser> => {
      if (!user) {
        throw new Error('Authentication is required to save preferences.');
      }
      const preferences = await apiUpdatePreferences(payload);
      const nextUser: AuthUser = {
        ...user,
        language: normalizeLanguage(preferences.language),
        careerGoal: preferences.career_goal || DEFAULT_CAREER_GOAL,
      };
      setUser(nextUser);
      return nextUser;
    },
    [user]
  );

  const logout = useCallback(() => {
    setUser(null);
    clearLearningState();
    void apiLogout().catch(() => {});
  }, [clearLearningState]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      authReady,
      enrolledCourseIds,
      paidCourseIds,
      completedLessons,
      loginWithForm,
      enrollCourse,
      hasPaidCourse,
      purchaseCourse,
      toggleLessonComplete,
      refreshLearningState,
      updatePreferences,
      applySessionUser,
      logout,
    }),
    [
      user,
      authReady,
      enrolledCourseIds,
      paidCourseIds,
      completedLessons,
      loginWithForm,
      enrollCourse,
      hasPaidCourse,
      purchaseCourse,
      toggleLessonComplete,
      refreshLearningState,
      updatePreferences,
      applySessionUser,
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
