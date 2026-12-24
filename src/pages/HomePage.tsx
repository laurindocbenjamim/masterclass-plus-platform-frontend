import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Course, CourseCategory } from '../data/platformData';
import { FloatingChrome } from '../components/FloatingChrome';
import { HeroAndStorySections } from '../components/HeroAndStorySections';
import { CoursesSection } from '../components/CoursesSection';
import { TopCoursesSection } from '../components/TopCoursesSection';
import { TeamSection } from '../components/TeamSection';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { SearchModal } from '../components/SearchModal';
import { ContactModal } from '../components/ContactModal';
import { CoursePreviewModal } from '../components/CoursePreviewModal';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { usePageSeo } from '../utils/seo';

export function HomePage() {
  const navigate = useNavigate();
  const { loginDemoUser } = useAuth();

  const [selectedCategory, setSelectedCategory] = useState<CourseCategory>('All');
  const [isOverVideo, setIsOverVideo] = useState(true);
  const [isGetStartedVisible, setIsGetStartedVisible] = useState(true);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchInitialQuery, setSearchInitialQuery] = useState('');
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [contactInitialSubject, setContactInitialSubject] = useState('');
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);

  usePageSeo({
    title: 'ClassHarmony (CH+) — Learn From Industry Leaders',
    description:
      'A modern dark-mode educational platform offering practitioner-led masterclasses in business, technology, design, leadership, and data & AI.',
    path: '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      name: 'ClassHarmony (CH+)',
      alternateName: 'ClassHarmony (CH+) by kemetizlab',
      description:
        'Practitioner-led masterclasses across business, technology, design, leadership, and data & AI.',
      url: typeof window !== 'undefined' ? window.location.origin : 'https://classharmony.kemetizlab.com',
    },
  });

  // Global keyboard shortcuts: Cmd/Ctrl+K opens Search, Esc closes modals
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsContactOpen(false);
        setActiveCourse(null);
        setSearchInitialQuery('');
        setIsSearchOpen(true);
      } else if (event.key === 'Escape') {
        setIsSearchOpen(false);
        setIsContactOpen(false);
        setActiveCourse(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Lock body scroll while any modal is open
  useEffect(() => {
    const hasModal = isSearchOpen || isContactOpen || activeCourse !== null;
    document.body.style.overflow = hasModal ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isSearchOpen, isContactOpen, activeCourse]);

  const scrollToSection = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const openSearch = useCallback((initialQuery = '') => {
    setIsContactOpen(false);
    setActiveCourse(null);
    setSearchInitialQuery(initialQuery);
    setIsSearchOpen(true);
  }, []);

  const openContact = useCallback((subject = '') => {
    setIsSearchOpen(false);
    setActiveCourse(null);
    setContactInitialSubject(subject);
    setIsContactOpen(true);
  }, []);

  const handleStartCourse = useCallback(
    (course: Course) => {
      loginDemoUser(course.id);
      navigate(`/courses/${course.id}`);
    },
    [loginDemoUser, navigate]
  );

  const handleOpenCoursePage = useCallback(
    (course: Course) => {
      loginDemoUser();
      navigate(`/courses/${course.id}`);
    },
    [loginDemoUser, navigate]
  );

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      <FloatingChrome
        isOverVideo={isOverVideo}
        showLoginButton={!isGetStartedVisible}
        onOpenSearch={() => openSearch('')}
        onOpenContact={() => openContact('')}
        onScrollTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      <main>
        <HeroAndStorySections
          onGetStarted={() => navigate('/register')}
          onExploreCourses={() => scrollToSection('courses')}
          onVideoVisibilityChange={setIsOverVideo}
          onGetStartedVisibilityChange={setIsGetStartedVisible}
        />

        <CoursesSection
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onOpenCourse={handleOpenCoursePage}
          onStartCourse={handleStartCourse}
        />

        <TopCoursesSection onOpenCourse={handleOpenCoursePage} />

        <TeamSection
          onSelectInstructor={(instructorName) => openSearch(instructorName)}
        />

        <TestimonialsSection />
      </main>

      <Footer
        onOpenContact={() => openContact('')}
        onOpenSearch={() => openSearch('')}
      />

      <SearchModal
        isOpen={isSearchOpen}
        initialQuery={searchInitialQuery}
        onClose={() => setIsSearchOpen(false)}
        onSelectCourse={handleOpenCoursePage}
      />

      <ContactModal
        isOpen={isContactOpen}
        initialSubject={contactInitialSubject}
        onClose={() => setIsContactOpen(false)}
      />

      <CoursePreviewModal
        course={activeCourse}
        onClose={() => setActiveCourse(null)}
        onStartCourse={handleStartCourse}
        onRequestAccess={(courseTitle) =>
          openContact(`Enrollment inquiry: ${courseTitle}`)
        }
      />
    </div>
  );
}
