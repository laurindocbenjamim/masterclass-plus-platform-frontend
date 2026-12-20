import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { Course, CourseCategory } from '../data/platformData';
import { CoursesSection } from '../components/CoursesSection';
import { CoursePreviewModal } from '../components/CoursePreviewModal';
import { SearchModal } from '../components/SearchModal';
import { ContactModal } from '../components/ContactModal';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { usePageSeo } from '../utils/seo';

export function CoursesPage() {
  const navigate = useNavigate();
  const { loginDemoUser } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<CourseCategory>('All');
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [contactSubject, setContactSubject] = useState('');

  usePageSeo({
    title: 'All Courses — +masterclass',
    description:
      'Browse the complete +masterclass catalog across Business, Tech, Design, Leadership, and Data & AI with transparent pricing and syllabi.',
    path: '/courses',
  });

  const handleStartCourse = (course: Course) => {
    loginDemoUser(course.id);
    navigate(`/dashboard/${course.id}`);
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.08] bg-[#09090B]/90 px-5 py-4 backdrop-blur-xl sm:px-8 lg:px-12">
        <div className="flex items-center gap-5">
          <Link
            to="/"
            className="inline-flex items-center font-display text-lg font-semibold tracking-tight text-white"
          >
            <span className="mr-0.5 text-amber-400">+</span>
            <span>masterclass</span>
          </Link>
          <span className="hidden h-4 w-px bg-white/15 sm:block" aria-hidden="true" />
          <Link
            to="/"
            className="hidden items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white sm:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search courses"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#121216] text-zinc-200 hover:border-white/30 hover:text-white"
          >
            <Search className="h-4 w-4" />
          </button>
          <Link
            to="/login"
            className="inline-flex h-9 items-center justify-center rounded-full bg-white px-4 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
          >
            Login
          </Link>
        </div>
      </header>

      <main>
        <CoursesSection
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onOpenCourse={setActiveCourse}
          onStartCourse={handleStartCourse}
        />
      </main>

      <Footer
        onOpenContact={() => {
          setContactSubject('');
          setIsContactOpen(true);
        }}
        onOpenSearch={() => setIsSearchOpen(true)}
      />

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectCourse={(course) => setActiveCourse(course)}
      />

      <ContactModal
        isOpen={isContactOpen}
        initialSubject={contactSubject}
        onClose={() => setIsContactOpen(false)}
      />

      <CoursePreviewModal
        course={activeCourse}
        onClose={() => setActiveCourse(null)}
        onStartCourse={handleStartCourse}
        onRequestAccess={(title) => {
          setActiveCourse(null);
          setContactSubject(`Enrollment inquiry: ${title}`);
          setIsContactOpen(true);
        }}
      />
    </div>
  );
}
