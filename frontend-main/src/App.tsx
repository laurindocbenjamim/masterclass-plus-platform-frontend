import { useEffect, type ReactElement } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CourseCatalogProvider } from './context/CourseCatalogContext';
import { SiteContentProvider } from './context/SiteContentContext';
import { LanguageProvider } from './context/LanguageContext';
import { LanguageModal } from './components/LanguageModal';
import { HomePage } from './pages/HomePage';
import { AuthPage } from './pages/AuthPage';
import { CoursesPage } from './pages/CoursesPage';
import { MentoringPage } from './pages/MentoringPage';
import { BootcampPage } from './pages/BootcampPage';
import { MentoringRequestPage } from './pages/MentoringRequestPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { IndividualCoursePage } from './pages/IndividualCoursePage';
import { DashboardPage } from './pages/DashboardPage';
import { LessonPlayerPage } from './pages/LessonPlayerPage';
import { LabWorkspacePage } from './pages/LabWorkspacePage';
import { MyLearningPage } from './pages/MyLearningPage';
import { SitemapPage } from './pages/SitemapPage';
import { TutorPage } from './pages/TutorPage';
import { AdaptivePage } from './pages/AdaptivePage';
import { PodsPage } from './pages/PodsPage';
import { ProfilePage } from './pages/ProfilePage';
import { KemetizPage } from './features/kemetiz';

function ScrollToTopOnRouteChange() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function RequireAuth({ children }: { children: ReactElement }) {
  const { user, authReady } = useAuth();
  const location = useLocation();
  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B] text-sm text-zinc-400">
        Checking your session…
      </div>
    );
  }
  if (!user) {
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  return children;
}

function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-5 text-center text-zinc-100">
      <p className="font-mono text-xs text-amber-400">404</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-white">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-zinc-400">
        The page you requested does not exist or has moved to another route.
      </p>
      <div className="mt-7 flex items-center gap-3">
        <Link
          to="/"
          className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-amber-400"
        >
          Back to Home
        </Link>
        <Link
          to="/sitemap"
          className="rounded-full border border-white/15 px-6 py-2.5 text-sm font-medium text-zinc-300 hover:border-white/35 hover:text-white"
        >
          View Sitemap
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <CourseCatalogProvider>
          <SiteContentProvider>
            <ScrollToTopOnRouteChange />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<AuthPage mode="login" />} />
              <Route path="/register" element={<AuthPage mode="register" />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/mentoring" element={<MentoringPage />} />
              <Route path="/bootcamp" element={<BootcampPage />} />
              <Route path="/mentoring/request" element={<MentoringRequestPage />} />
              <Route path="/courses/:courseId" element={<CourseDetailPage />} />
              <Route path="/courses/:courseId/module/:moduleId" element={<IndividualCoursePage />} />
              <Route path="/my-learning" element={<RequireAuth><MyLearningPage /></RequireAuth>} />
              <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
              <Route path="/dashboard/:courseId" element={<RequireAuth><DashboardPage /></RequireAuth>} />
              <Route path="/dashboard/:courseId/module/:moduleIdx/lesson/:lessonId" element={<RequireAuth><LessonPlayerPage /></RequireAuth>} />
              <Route path="/dashboard/:courseId/module/:moduleIdx/lesson/:lessonId/lab" element={<RequireAuth><LabWorkspacePage /></RequireAuth>} />
              <Route path="/sitemap" element={<SitemapPage />} />
              <Route path="/tutor" element={<RequireAuth><TutorPage /></RequireAuth>} />
              <Route path="/tutor/:courseId" element={<RequireAuth><TutorPage /></RequireAuth>} />
              <Route path="/adaptive" element={<RequireAuth><AdaptivePage /></RequireAuth>} />
              <Route path="/adaptive/:courseId" element={<RequireAuth><AdaptivePage /></RequireAuth>} />
              <Route path="/pods" element={<RequireAuth><PodsPage /></RequireAuth>} />
              <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
              <Route path="/eko" element={<KemetizPage />} />
              <Route path="/kemetiz" element={<KemetizPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            <LanguageModal />
          </SiteContentProvider>
        </CourseCatalogProvider>
      </LanguageProvider>
    </AuthProvider>

  );
}
