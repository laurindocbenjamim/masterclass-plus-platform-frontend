import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { sanitizeText } from '../utils/security';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: string;
  provider: 'email' | 'google' | 'linkedin' | 'github' | 'apple' | 'demo';
  memberSince: string;
}

interface AuthContextValue {
  user: DemoUser | null;
  enrolledCourseIds: string[];
  paidCourseIds: string[];
  completedLessons: Record<string, number[]>;
  loginDemoUser: (preferredCourseId?: string) => DemoUser;
  loginWithForm: (params: {
    name?: string;
    email: string;
    provider?: DemoUser['provider'];
  }) => DemoUser;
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

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Keep session state strictly in React memory (no tokens persisted in localStorage)
  const [user, setUser] = useState<DemoUser | null>(null);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([
    'enterprise-ai-architecture',
    'strategic-capital-allocation',
  ]);
  // Track purchased courses in React memory (non-free courses start in Module 1 trial mode until paid)
  const [paidCourseIds, setPaidCourseIds] = useState<string[]>([]);
  const [completedLessons, setCompletedLessons] = useState<Record<string, number[]>>({
    'enterprise-ai-architecture': [0, 1],
    'strategic-capital-allocation': [0],
  });

  const enrollCourse = useCallback((courseId: string) => {
    const safeId = sanitizeText(courseId, 80);
    if (!safeId) return;
    setEnrolledCourseIds((prev) => (prev.includes(safeId) ? prev : [safeId, ...prev]));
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
      enrollCourse(safeId);
    },
    [enrollCourse]
  );

  const loginDemoUser = useCallback(
    (preferredCourseId?: string) => {
      setUser(DEFAULT_DEMO_USER);
      if (preferredCourseId) {
        enrollCourse(preferredCourseId);
      }
      return DEFAULT_DEMO_USER;
    },
    [enrollCourse]
  );

  const loginWithForm = useCallback(
    ({
      name,
      email,
      provider = 'email',
    }: {
      name?: string;
      email: string;
      provider?: DemoUser['provider'];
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
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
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
