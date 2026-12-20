import { useCallback, useEffect, useState } from 'react';
import { Course, CourseCategory } from './data/platformData';
import { FloatingChrome } from './components/FloatingChrome';
import { HeroAndStorySections } from './components/HeroAndStorySections';
import { CoursesSection } from './components/CoursesSection';
import { TopCoursesSection } from './components/TopCoursesSection';
import { TeamSection } from './components/TeamSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { SearchModal } from './components/SearchModal';
import { ContactModal } from './components/ContactModal';
import { CoursePreviewModal } from './components/CoursePreviewModal';
import { Footer } from './components/Footer';

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<CourseCategory>('All');
  const [isOverVideo, setIsOverVideo] = useState(true);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchInitialQuery, setSearchInitialQuery] = useState('');
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [contactInitialSubject, setContactInitialSubject] = useState('');
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);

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

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      <FloatingChrome
        isOverVideo={isOverVideo}
        onOpenSearch={() => openSearch('')}
        onOpenContact={() => openContact('')}
        onScrollTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      <main>
        <HeroAndStorySections
          onGetStarted={() => scrollToSection('courses')}
          onExploreCourses={() => scrollToSection('courses')}
          onVideoVisibilityChange={setIsOverVideo}
        />

        <CoursesSection
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onOpenCourse={setActiveCourse}
        />

        <TopCoursesSection onOpenCourse={setActiveCourse} />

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
        onSelectCourse={(course) => setActiveCourse(course)}
      />

      <ContactModal
        isOpen={isContactOpen}
        initialSubject={contactInitialSubject}
        onClose={() => setIsContactOpen(false)}
      />

      <CoursePreviewModal
        course={activeCourse}
        onClose={() => setActiveCourse(null)}
        onRequestAccess={(courseTitle) =>
          openContact(`Enrollment inquiry: ${courseTitle}`)
        }
      />
    </div>
  );
}
