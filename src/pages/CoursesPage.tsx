import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Globe, Search } from 'lucide-react';
import { Course, CourseCategory } from '../data/platformData';
import { CoursesSection } from '../components/CoursesSection';
import { CoursePreviewModal } from '../components/CoursePreviewModal';
import { SearchModal } from '../components/SearchModal';
import { ContactModal } from '../components/ContactModal';
import { Footer } from '../components/Footer';
import { EkoLogo } from '../components/EkoLogo';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { ProfileMenu } from '../components/ProfileMenu';
import { useSiteContent } from '../context/SiteContentContext';
import { sanitizeSearchQuery } from '../utils/security';
import { usePageSeo } from '../utils/seo';

export function CoursesPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t, shortCode, openLanguageModal } = useLanguage();
  const { user } = useAuth();

  const { siteContent } = useSiteContent();
  const categories = siteContent.courseCategories ?? (['All'] as CourseCategory[]);
  const initialCategoryParam = searchParams.get('category');
  const validatedCategory: CourseCategory = categories.includes(
    initialCategoryParam as CourseCategory
  )
    ? (initialCategoryParam as CourseCategory)
    : 'All';
  const initialQueryParam = sanitizeSearchQuery(searchParams.get('q') ?? '');

  const [selectedCategory, setSelectedCategory] = useState<CourseCategory>(validatedCategory);
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(Boolean(initialQueryParam));
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [contactSubject, setContactSubject] = useState('');

  useEffect(() => {
    setSelectedCategory(validatedCategory);
  }, [validatedCategory]);

  usePageSeo({
    title: 'All Courses — EKO',
    description:
      'Browse the complete EKO catalog across Business, Tech, Design, Leadership, and Data & AI with transparent pricing and syllabi.',
    path: '/courses',
  });

  const handleOpenCoursePage = (course: Course) => {
    navigate(`/courses/${course.id}`);
  };

  const handleStartCourse = (course: Course) => {
    navigate(`/courses/${course.id}`);
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.08] bg-[#09090B]/90 px-5 py-4 backdrop-blur-xl sm:px-8 lg:px-12">
        <div className="flex items-center gap-5">
          <Link
            to="/"
            className="inline-flex items-center whitespace-nowrap transition-opacity hover:opacity-90"
            aria-label="EKO home"
          >
            <EkoLogo surface="dark" imgClassName="h-7 w-auto" />
          </Link>
          <span className="hidden h-4 w-px bg-white/15 sm:block" aria-hidden="true" />
          <Link
            to="/"
            className="hidden items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white sm:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t('home')}</span>
          </Link>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openLanguageModal}
            aria-label={t('changeLanguage')}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-[#121216] px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-amber-400/50 hover:text-amber-400"
          >
            <Globe className="h-3.5 w-3.5" />
            <span className="font-mono">{shortCode}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search courses"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#121216] text-zinc-200 hover:border-white/30 hover:text-white"
          >
            <Search className="h-4 w-4" />
          </button>
          {user ? (
            <ProfileMenu
              initials={user.initials}
              userName={user.name}
              avatarUrl={user.avatarUrl}
            />
          ) : (
            <Link
              to="/login"
              className="inline-flex h-9 items-center justify-center rounded-full bg-white px-4 text-xs font-semibold text-[#09090B] hover:bg-amber-400"
            >
              {t('login')}
            </Link>
          )}
        </div>
      </header>

      <main>
        <CoursesSection
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onOpenCourse={handleOpenCoursePage}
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
        initialQuery={initialQueryParam}
        onClose={() => setIsSearchOpen(false)}
        onSelectCourse={handleOpenCoursePage}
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
