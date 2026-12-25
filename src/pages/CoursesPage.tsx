import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlignLeft,
  ArrowUpDown,
  Award,
  BadgeDollarSign,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Globe,
  Layers,
  Monitor,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import catalogDataAiImg from '../assets/images/catalog_data_ai_1798163090930.jpg';
import catalogTechSystemsImg from '../assets/images/catalog_tech_systems_1798163091293.jpg';
import catalogBusinessImg from '../assets/images/catalog_business_strategy_1798163091438.jpg';
import catalogDesignImg from '../assets/images/catalog_design_systems_1798163091681.jpg';
import catalogLeadershipImg from '../assets/images/catalog_leadership_exec_1798163091393.jpg';
import catalogSpotlightImg from '../assets/images/catalog_spotlight_ai_1798163091142.jpg';
import {
  COURSE_CATEGORIES,
  Course,
  CourseCategory,
  COURSES,
} from '../data/platformData';
import { CoursePreviewModal } from '../components/CoursePreviewModal';
import { SearchModal } from '../components/SearchModal';
import { ContactModal } from '../components/ContactModal';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { sanitizeSearchQuery } from '../utils/security';
import { usePageSeo } from '../utils/seo';

type FilterGroupKey = 'school' | 'price' | 'type' | 'skill' | 'level' | 'duration';
type ProgramTypeLabel = 'Course' | 'Certificate Program' | 'Executive Track';
type PriceBand = 'Free' | 'Under $200' | '$200+';
type DurationBand = 'Under 5 hours' | '5–10 hours' | '10+ hours';
type SortKey = 'popular' | 'rating' | 'price-asc' | 'price-desc' | 'duration';

interface CatalogEnrichedCourse {
  course: Course;
  programType: ProgramTypeLabel;
  priceBand: PriceBand;
  durationHours: number;
  durationBand: DurationBand;
  skills: string[];
  thumbnail: string;
  badgeBg: string;
}

const CATEGORY_THUMBNAILS: Record<Exclude<CourseCategory, 'All'>, string> = {
  'Data & AI': catalogDataAiImg,
  Tech: catalogTechSystemsImg,
  Business: catalogBusinessImg,
  Design: catalogDesignImg,
  Leadership: catalogLeadershipImg,
};

const CATEGORY_BADGE_BG: Record<Exclude<CourseCategory, 'All'>, string> = {
  'Data & AI': 'bg-[#1D63FF]',
  Tech: 'bg-[#00A3E0]',
  Business: 'bg-[#1A56DB]',
  Design: 'bg-[#2563EB]',
  Leadership: 'bg-[#0F4C81]',
};

const SKILL_OPTIONS: string[] = [
  'AI & ML',
  'Data Pipelines',
  'Strategy & Finance',
  'Cloud & Systems',
  'Design Systems',
  'Executive Leadership',
];

const TYPE_OPTIONS: ProgramTypeLabel[] = [
  'Course',
  'Certificate Program',
  'Executive Track',
];

const PRICE_OPTIONS: PriceBand[] = ['Free', 'Under $200', '$200+'];

const LEVEL_OPTIONS: Course['level'][] = ['Foundation', 'Intermediate', 'Executive'];

const DURATION_OPTIONS: DurationBand[] = ['Under 5 hours', '5–10 hours', '10+ hours'];

function parseDurationHours(durationStr: string): number {
  const lower = durationStr.toLowerCase();
  if (lower.includes('month')) return 240;
  const hMatch = lower.match(/(\d+)\s*h/);
  const mMatch = lower.match(/(\d+)\s*m/);
  const hours = hMatch ? parseInt(hMatch[1], 10) : 4;
  const mins = mMatch ? parseInt(mMatch[1], 10) : 0;
  return Number((hours + mins / 60).toFixed(1));
}

function classifyProgramType(course: Course): ProgramTypeLabel {
  if (
    course.id.includes('certificate') ||
    course.id.includes('data-engineering') ||
    course.lessons >= 20
  ) {
    return 'Certificate Program';
  }
  if (course.level === 'Executive') {
    return 'Executive Track';
  }
  return 'Course';
}

function inferSkills(course: Course): string[] {
  const text = `${course.title} ${course.category} ${course.description}`.toLowerCase();
  const tags: string[] = [];
  if (course.category === 'Data & AI' || text.includes('ai') || text.includes('analytics')) {
    tags.push('AI & ML');
  }
  if (text.includes('pipeline') || text.includes('data engineering') || text.includes('lakehouse')) {
    tags.push('Data Pipelines');
  }
  if (
    course.category === 'Business' ||
    text.includes('finance') ||
    text.includes('capital') ||
    text.includes('business plan')
  ) {
    tags.push('Strategy & Finance');
  }
  if (course.category === 'Tech' || text.includes('distributed') || text.includes('architecture')) {
    tags.push('Cloud & Systems');
  }
  if (course.category === 'Design' || text.includes('design') || text.includes('brand')) {
    tags.push('Design Systems');
  }
  if (course.category === 'Leadership' || text.includes('leadership') || text.includes('executive')) {
    tags.push('Executive Leadership');
  }
  return tags.length > 0 ? tags : ['Strategy & Finance'];
}

function formatDurationLabel(durationStr: string, durationHours: number): string {
  if (durationStr.toLowerCase().includes('month')) return durationStr;
  return durationHours >= 1 ? `${Math.round(durationHours)} hours` : durationStr;
}

function LevelBars({ level }: { level: Course['level'] }) {
  const filled = level === 'Foundation' ? 1 : level === 'Intermediate' ? 2 : 3;
  return (
    <span className="inline-flex items-end gap-[2px]" aria-hidden="true">
      {[1, 2, 3].map((bar) => (
        <span
          key={bar}
          className={`w-[3px] rounded-sm ${bar === 1 ? 'h-[6px]' : bar === 2 ? 'h-[9px]' : 'h-[12px]'} ${
            bar <= filled ? 'bg-slate-600' : 'bg-slate-300'
          }`}
        />
      ))}
    </span>
  );
}

const ENRICHED_COURSES: CatalogEnrichedCourse[] = COURSES.map((course) => {
  const durationHours = parseDurationHours(course.duration);
  const priceBand: PriceBand =
    course.price === 0 ? 'Free' : course.price < 200 ? 'Under $200' : '$200+';
  const durationBand: DurationBand =
    durationHours < 5 ? 'Under 5 hours' : durationHours <= 10 ? '5–10 hours' : '10+ hours';

  return {
    course,
    programType: classifyProgramType(course),
    priceBand,
    durationHours,
    durationBand,
    skills: inferSkills(course),
    thumbnail: CATEGORY_THUMBNAILS[course.category],
    badgeBg: CATEGORY_BADGE_BG[course.category],
  };
});

const SPOTLIGHT_SLIDES = [
  {
    id: 'ai-engineering',
    eyebrow: 'ClassHarmony (CH+)',
    title: 'Master Enterprise AI & Production Systems',
    cta: 'Enroll Now',
    courseId: 'enterprise-ai-architecture',
    bgImage: catalogSpotlightImg,
  },
  {
    id: 'data-eng',
    eyebrow: 'Professional Certificate',
    title: 'Build Cloud Data Engineering Pipelines',
    cta: 'View Track',
    courseId: 'masterclass-data-engineering',
    bgImage: catalogTechSystemsImg,
  },
  {
    id: 'business-plan',
    eyebrow: 'Applied Strategy Lab',
    title: 'Develop an Investor-Ready Business Plan',
    cta: 'Start Lab',
    courseId: 'business-plan-development-v1',
    bgImage: catalogBusinessImg,
  },
];

export function CoursesPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loginDemoUser } = useAuth();
  const { t, shortCode, openLanguageModal, translateCategory } = useLanguage();

  const initialCategoryParam = searchParams.get('category');
  const initialQueryParam = sanitizeSearchQuery(searchParams.get('q') ?? '');

  const [headerQuery, setHeaderQuery] = useState(initialQueryParam);
  const [activeQuery, setActiveQuery] = useState(initialQueryParam);
  const [sortBy, setSortBy] = useState<SortKey>('popular');
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Accordion open states (Price & Type open by default to mirror screenshot)
  const [openGroups, setOpenGroups] = useState<Record<FilterGroupKey, boolean>>({
    school: false,
    price: true,
    type: true,
    skill: false,
    level: false,
    duration: false,
  });
  const [focusedGroup, setFocusedGroup] = useState<FilterGroupKey>('type');

  // Selected filter values
  const [selectedCategories, setSelectedCategories] = useState<Array<Exclude<CourseCategory, 'All'>>>(
    () =>
      initialCategoryParam &&
      initialCategoryParam !== 'All' &&
      COURSE_CATEGORIES.includes(initialCategoryParam as CourseCategory)
        ? [initialCategoryParam as Exclude<CourseCategory, 'All'>]
        : []
  );
  const [selectedPrices, setSelectedPrices] = useState<PriceBand[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<ProgramTypeLabel[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedLevels, setSelectedLevels] = useState<Course['level'][]>([]);
  const [selectedDurations, setSelectedDurations] = useState<DurationBand[]>([]);

  // Modals
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [contactSubject, setContactSubject] = useState('');

  useEffect(() => {
    setHeaderQuery(initialQueryParam);
    setActiveQuery(initialQueryParam);
  }, [initialQueryParam]);

  useEffect(() => {
    if (
      initialCategoryParam &&
      initialCategoryParam !== 'All' &&
      COURSE_CATEGORIES.includes(initialCategoryParam as CourseCategory)
    ) {
      setSelectedCategories([initialCategoryParam as Exclude<CourseCategory, 'All'>]);
    }
  }, [initialCategoryParam]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSpotlightIdx((prev) => (prev + 1) % SPOTLIGHT_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  usePageSeo({
    title: 'All Courses — ClassHarmony (CH+)',
    description:
      'Browse the complete ClassHarmony (CH+) catalog across Business, Tech, Design, Leadership, and Data & AI with advanced sidebar filtering.',
    path: '/courses',
  });

  const toggleGroup = (key: FilterGroupKey) => {
    setFocusedGroup(key);
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleValue = <T extends string>(
    value: T,
    setter: React.Dispatch<React.SetStateAction<T[]>>,
    group: FilterGroupKey
  ) => {
    setFocusedGroup(group);
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedPrices([]);
    setSelectedTypes([]);
    setSelectedSkills([]);
    setSelectedLevels([]);
    setSelectedDurations([]);
    setHeaderQuery('');
    setActiveQuery('');
  };

  const activeFilterCount =
    selectedCategories.length +
    selectedPrices.length +
    selectedTypes.length +
    selectedSkills.length +
    selectedLevels.length +
    selectedDurations.length +
    (activeQuery.trim() ? 1 : 0);

  const filteredItems = useMemo(() => {
    const q = activeQuery.trim().toLowerCase();
    const list = ENRICHED_COURSES.filter((item) => {
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(item.course.category)
      ) {
        return false;
      }
      if (selectedPrices.length > 0 && !selectedPrices.includes(item.priceBand)) {
        return false;
      }
      if (selectedTypes.length > 0 && !selectedTypes.includes(item.programType)) {
        return false;
      }
      if (
        selectedSkills.length > 0 &&
        !item.skills.some((skill) => selectedSkills.includes(skill))
      ) {
        return false;
      }
      if (selectedLevels.length > 0 && !selectedLevels.includes(item.course.level)) {
        return false;
      }
      if (
        selectedDurations.length > 0 &&
        !selectedDurations.includes(item.durationBand)
      ) {
        return false;
      }
      if (q) {
        const haystack =
          `${item.course.title} ${item.course.description} ${item.course.category} ${item.course.instructor} ${item.skills.join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'rating':
        sorted.sort((a, b) => b.course.rating - a.course.rating);
        break;
      case 'price-asc':
        sorted.sort((a, b) => a.course.price - b.course.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.course.price - a.course.price);
        break;
      case 'duration':
        sorted.sort((a, b) => a.durationHours - b.durationHours);
        break;
      case 'popular':
      default:
        sorted.sort((a, b) => b.course.views - a.course.views);
        break;
    }
    return sorted;
  }, [
    activeQuery,
    selectedCategories,
    selectedDurations,
    selectedLevels,
    selectedPrices,
    selectedSkills,
    selectedTypes,
    sortBy,
  ]);

  const handleHeaderSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setActiveQuery(sanitizeSearchQuery(headerQuery));
  };

  const handleOpenCoursePage = (course: Course) => {
    loginDemoUser();
    navigate(`/courses/${course.id}`);
  };

  const handleStartCourse = (course: Course) => {
    loginDemoUser(course.id);
    navigate(`/courses/${course.id}`);
  };

  const activeSpotlight = SPOTLIGHT_SLIDES[spotlightIdx];

  const renderFilterAccordion = () => (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white divide-y divide-slate-200">
      {/* 1. School / Category */}
      <div className={focusedGroup === 'school' ? 'ring-2 ring-inset ring-[#0B66FF]' : ''}>
        <button
          type="button"
          onClick={() => toggleGroup('school')}
          aria-expanded={openGroups.school}
          className={`flex w-full items-center justify-between px-4 py-3.5 text-left text-[14px] font-medium transition-colors ${
            openGroups.school ? 'text-[#0056D2]' : 'text-slate-800 hover:bg-slate-50'
          }`}
        >
          <span className="inline-flex items-center gap-2.5">
            <Building2 className="h-4 w-4 shrink-0 opacity-80" />
            <span>School</span>
          </span>
          {openGroups.school ? (
            <ChevronUp className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
          )}
        </button>
        {openGroups.school && (
          <div className="divide-y divide-slate-100 border-t border-slate-200">
            {COURSE_CATEGORIES.filter((c): c is Exclude<CourseCategory, 'All'> => c !== 'All').map(
              (cat) => {
                const checked = selectedCategories.includes(cat);
                return (
                  <label
                    key={cat}
                    className="flex cursor-pointer items-center gap-3 px-4 py-3 text-[13.5px] text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleValue(cat, setSelectedCategories, 'school')}
                      className="h-4 w-4 rounded border-slate-300 text-[#0B66FF] accent-[#0B66FF]"
                    />
                    <span className="flex-1">{translateCategory(cat)}</span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {ENRICHED_COURSES.filter((c) => c.course.category === cat).length}
                    </span>
                  </label>
                );
              }
            )}
          </div>
        )}
      </div>

      {/* 2. Price */}
      <div className={focusedGroup === 'price' ? 'ring-2 ring-inset ring-[#0B66FF]' : ''}>
        <button
          type="button"
          onClick={() => toggleGroup('price')}
          aria-expanded={openGroups.price}
          className={`flex w-full items-center justify-between px-4 py-3.5 text-left text-[14px] font-medium transition-colors ${
            openGroups.price ? 'text-[#0056D2]' : 'text-slate-800 hover:bg-slate-50'
          }`}
        >
          <span className="inline-flex items-center gap-2.5">
            <BadgeDollarSign className="h-4 w-4 shrink-0 opacity-80" />
            <span>Price</span>
          </span>
          {openGroups.price ? (
            <ChevronUp className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
          )}
        </button>
        {openGroups.price && (
          <div className="divide-y divide-slate-100 border-t border-slate-200">
            {PRICE_OPTIONS.map((price) => {
              const checked = selectedPrices.includes(price);
              return (
                <label
                  key={price}
                  className="flex cursor-pointer items-center gap-3 px-4 py-3 text-[13.5px] text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleValue(price, setSelectedPrices, 'price')}
                    className="h-4 w-4 rounded border-slate-300 text-[#0B66FF] accent-[#0B66FF]"
                  />
                  <span className="flex-1">{price}</span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {ENRICHED_COURSES.filter((c) => c.priceBand === price).length}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Type */}
      <div className={focusedGroup === 'type' ? 'ring-2 ring-inset ring-[#0B66FF]' : ''}>
        <button
          type="button"
          onClick={() => toggleGroup('type')}
          aria-expanded={openGroups.type}
          className={`flex w-full items-center justify-between px-4 py-3.5 text-left text-[14px] font-medium transition-colors ${
            openGroups.type ? 'text-[#0056D2]' : 'text-slate-800 hover:bg-slate-50'
          }`}
        >
          <span className="inline-flex items-center gap-2.5">
            <Monitor className="h-4 w-4 shrink-0 opacity-80" />
            <span>Type</span>
          </span>
          {openGroups.type ? (
            <ChevronUp className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
          )}
        </button>
        {openGroups.type && (
          <div className="divide-y divide-slate-100 border-t border-slate-200">
            {TYPE_OPTIONS.map((typeLabel) => {
              const checked = selectedTypes.includes(typeLabel);
              return (
                <label
                  key={typeLabel}
                  className="flex cursor-pointer items-center gap-3 px-4 py-3 text-[13.5px] text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleValue(typeLabel, setSelectedTypes, 'type')}
                    className="h-4 w-4 rounded border-slate-300 text-[#0B66FF] accent-[#0B66FF]"
                  />
                  <span className="inline-flex flex-1 items-center gap-2">
                    {typeLabel === 'Certificate Program' ? (
                      <Layers className="h-3.5 w-3.5 text-[#0056D2]" />
                    ) : typeLabel === 'Executive Track' ? (
                      <Award className="h-3.5 w-3.5 text-amber-600" />
                    ) : (
                      <span className="h-3 w-3 rounded-full bg-[#38BDF8]" aria-hidden="true" />
                    )}
                    <span>{typeLabel}</span>
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Skill */}
      <div className={focusedGroup === 'skill' ? 'ring-2 ring-inset ring-[#0B66FF]' : ''}>
        <button
          type="button"
          onClick={() => toggleGroup('skill')}
          aria-expanded={openGroups.skill}
          className={`flex w-full items-center justify-between px-4 py-3.5 text-left text-[14px] font-medium transition-colors ${
            openGroups.skill ? 'text-[#0056D2]' : 'text-slate-800 hover:bg-slate-50'
          }`}
        >
          <span className="inline-flex items-center gap-2.5">
            <Settings className="h-4 w-4 shrink-0 opacity-80" />
            <span>Skill</span>
          </span>
          {openGroups.skill ? (
            <ChevronUp className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
          )}
        </button>
        {openGroups.skill && (
          <div className="divide-y divide-slate-100 border-t border-slate-200">
            {SKILL_OPTIONS.map((skill) => {
              const checked = selectedSkills.includes(skill);
              return (
                <label
                  key={skill}
                  className="flex cursor-pointer items-center gap-3 px-4 py-3 text-[13.5px] text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleValue(skill, setSelectedSkills, 'skill')}
                    className="h-4 w-4 rounded border-slate-300 text-[#0B66FF] accent-[#0B66FF]"
                  />
                  <span className="flex-1">{skill}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. Level */}
      <div className={focusedGroup === 'level' ? 'ring-2 ring-inset ring-[#0B66FF]' : ''}>
        <button
          type="button"
          onClick={() => toggleGroup('level')}
          aria-expanded={openGroups.level}
          className={`flex w-full items-center justify-between px-4 py-3.5 text-left text-[14px] font-medium transition-colors ${
            openGroups.level ? 'text-[#0056D2]' : 'text-slate-800 hover:bg-slate-50'
          }`}
        >
          <span className="inline-flex items-center gap-2.5">
            <AlignLeft className="h-4 w-4 shrink-0 opacity-80" />
            <span>Level</span>
          </span>
          {openGroups.level ? (
            <ChevronUp className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
          )}
        </button>
        {openGroups.level && (
          <div className="divide-y divide-slate-100 border-t border-slate-200">
            {LEVEL_OPTIONS.map((level) => {
              const checked = selectedLevels.includes(level);
              return (
                <label
                  key={level}
                  className="flex cursor-pointer items-center gap-3 px-4 py-3 text-[13.5px] text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleValue(level, setSelectedLevels, 'level')}
                    className="h-4 w-4 rounded border-slate-300 text-[#0B66FF] accent-[#0B66FF]"
                  />
                  <span className="flex-1">{level}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* 6. Duration */}
      <div className={focusedGroup === 'duration' ? 'ring-2 ring-inset ring-[#0B66FF]' : ''}>
        <button
          type="button"
          onClick={() => toggleGroup('duration')}
          aria-expanded={openGroups.duration}
          className={`flex w-full items-center justify-between px-4 py-3.5 text-left text-[14px] font-medium transition-colors ${
            openGroups.duration ? 'text-[#0056D2]' : 'text-slate-800 hover:bg-slate-50'
          }`}
        >
          <span className="inline-flex items-center gap-2.5">
            <Clock className="h-4 w-4 shrink-0 opacity-80" />
            <span>Duration</span>
          </span>
          {openGroups.duration ? (
            <ChevronUp className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
          )}
        </button>
        {openGroups.duration && (
          <div className="divide-y divide-slate-100 border-t border-slate-200">
            {DURATION_OPTIONS.map((dur) => {
              const checked = selectedDurations.includes(dur);
              return (
                <label
                  key={dur}
                  className="flex cursor-pointer items-center gap-3 px-4 py-3 text-[13.5px] text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleValue(dur, setSelectedDurations, 'duration')}
                    className="h-4 w-4 rounded border-slate-300 text-[#0B66FF] accent-[#0B66FF]"
                  />
                  <span className="flex-1">{dur}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-slate-900">
      {/* ============================================================ */}
      {/* 1. TOP NAVIGATION BAR (seamless dark navy over blue banner)  */}
      {/* ============================================================ */}
      <header className="sticky top-0 z-40 border-b border-white/[0.1] bg-[#060913]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[66px] max-w-[1380px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-6 shrink-0">
            <Link
              to="/"
              className="inline-flex items-center whitespace-nowrap font-display text-lg font-semibold tracking-tight text-white"
            >
              <span>ClassHarmony</span>
              <span className="ml-1 text-amber-400">(CH+)</span>
            </Link>

            <nav className="hidden items-center gap-1 text-[13.5px] font-medium text-slate-300 lg:flex">
              <Link
                to="/"
                className="rounded-md px-3 py-2 whitespace-nowrap transition-colors hover:text-white"
              >
                Discover
              </Link>
              <Link
                to="/courses"
                className="rounded-md border border-[#1D63FF]/80 bg-[#0D1E4D]/70 px-3 py-1.5 whitespace-nowrap font-semibold text-white"
              >
                Catalog
              </Link>
              <Link
                to="/my-learning"
                className="rounded-md px-3 py-2 whitespace-nowrap transition-colors hover:text-white"
              >
                My Learning
              </Link>
              <button
                type="button"
                onClick={() => {
                  setContactSubject('Enterprise Team Training');
                  setIsContactOpen(true);
                }}
                className="rounded-md px-3 py-2 whitespace-nowrap transition-colors hover:text-white"
              >
                Business
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <form onSubmit={handleHeaderSearchSubmit} className="hidden md:block">
              <div className="flex h-9 w-[230px] items-center gap-2 rounded-md border border-white/20 bg-white/[0.06] px-3 focus-within:border-[#3B82F6] lg:w-[270px]">
                <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <input
                  type="text"
                  value={headerQuery}
                  onChange={(e) => {
                    setHeaderQuery(e.target.value);
                    if (!e.target.value.trim()) setActiveQuery('');
                  }}
                  placeholder="What do you want to learn?"
                  aria-label="Search catalog courses"
                  className="w-full min-w-0 bg-transparent text-[13px] text-white placeholder:text-slate-400 focus:outline-none"
                />
                {headerQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setHeaderQuery('');
                      setActiveQuery('');
                    }}
                    aria-label="Clear search"
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </form>

            <button
              type="button"
              onClick={openLanguageModal}
              aria-label={t('changeLanguage')}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.06] px-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/35 hover:text-white"
            >
              <Globe className="h-3.5 w-3.5" />
              <span className="font-mono">{shortCode}</span>
            </button>

            <Link
              to="/login"
              className="hidden h-9 items-center justify-center rounded-md border border-white/40 px-4 text-[13px] font-semibold text-white transition-colors hover:bg-white/10 sm:inline-flex"
            >
              Log In
            </Link>
            <Link
              to="/register"
              className="inline-flex h-9 items-center justify-center rounded-md bg-[#1D63FF] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#1550D6]"
            >
              Join for Free
            </Link>
          </div>
        </div>
      </header>

      {/* ============================================================ */}
      {/* 2. ROYAL-BLUE CATALOG HERO BANNER + SPOTLIGHT CAROUSEL       */}
      {/* ============================================================ */}
      <section className="relative overflow-hidden bg-[linear-gradient(125deg,#01124B_0%,#0A30A6_55%,#041C6E_100%)] text-white">
        {/* Subtle diagonal geometric light streaks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'repeating-linear-gradient(115deg, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0.12) 2px, transparent 2px, transparent 140px)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-[#38BDF8]/20 blur-[90px]"
        />

        <div className="relative z-10 mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-8 px-5 py-12 sm:px-8 lg:flex-row lg:items-center lg:px-10 lg:py-14">
          <div className="max-w-md">
            <h1 className="font-display text-[clamp(2.35rem,4.4vw,3.5rem)] font-bold leading-[1.06] tracking-[-0.025em] text-white">
              Courses that
              <br />
              build careers
            </h1>
          </div>

          {/* Right featured rotating spotlight card */}
          <div className="flex w-full max-w-[600px] items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setSpotlightIdx(
                  (prev) => (prev - 1 + SPOTLIGHT_SLIDES.length) % SPOTLIGHT_SLIDES.length
                )
              }
              aria-label="Previous featured course"
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="relative flex-1 overflow-hidden rounded-xl border border-amber-400/35 bg-[#090B12] shadow-2xl">
              <img
                src={activeSpotlight.bgImage}
                alt={activeSpotlight.title}
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090B12]/95 via-[#090B12]/72 to-[#090B12]/30"
              />
              <div className="relative z-10 flex flex-col items-start justify-between gap-4 px-6 py-5 sm:flex-row sm:items-center">
                <div className="max-w-xs">
                  <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-amber-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{activeSpotlight.eyebrow}</span>
                  </p>
                  <h2 className="mt-1.5 font-display text-[19px] font-semibold leading-snug text-white">
                    {activeSpotlight.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    loginDemoUser(activeSpotlight.courseId);
                    navigate(`/courses/${activeSpotlight.courseId}`);
                  }}
                  className="shrink-0 rounded-md bg-[#1D63FF] px-5 py-2.5 text-[13px] font-semibold text-white shadow-md transition-colors hover:bg-[#1550D6]"
                >
                  {activeSpotlight.cta}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSpotlightIdx((prev) => (prev + 1) % SPOTLIGHT_SLIDES.length)}
              aria-label="Next featured course"
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 3. WHITE-DOMINANT CATALOG BODY: SIDEBAR + 3-COLUMN GRID      */}
      {/* ============================================================ */}
      <main className="bg-[#FFFFFF] px-5 py-10 sm:px-8 lg:px-10 lg:py-12">
        <div className="mx-auto max-w-[1320px]">
          {/* Mobile search + filters toggle */}
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <form onSubmit={handleHeaderSearchSubmit} className="flex-1">
              <div className="flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 focus-within:border-[#0B66FF]">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={headerQuery}
                  onChange={(e) => {
                    setHeaderQuery(e.target.value);
                    if (!e.target.value.trim()) setActiveQuery('');
                  }}
                  placeholder="Search courses..."
                  className="w-full min-w-0 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </form>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </button>
          </div>

          <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
            {/* Left Collapsible Filter Sidebar */}
            <aside
              className={`w-full shrink-0 lg:sticky lg:top-24 lg:block lg:w-[270px] ${
                mobileFiltersOpen ? 'block' : 'hidden'
              }`}
              aria-label="Course filters"
            >
              {renderFilterAccordion()}
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-3 w-full rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-[#0056D2] transition-colors hover:bg-slate-50"
                >
                  Clear all filters ({activeFilterCount})
                </button>
              )}
            </aside>

            {/* Right Programs Toolbar + Card Grid */}
            <div className="min-w-0 flex-1">
              {/* Top Sort & Title Toolbar */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="flex items-baseline gap-3">
                  <h2 className="text-[17px] font-semibold text-slate-900">All Programs</h2>
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {filteredItems.length} {filteredItems.length === 1 ? 'program' : 'programs'}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 text-[13px] text-slate-600">
                  <ArrowUpDown className="h-3.5 w-3.5 text-slate-500" />
                  <label htmlFor="catalog-sort" className="whitespace-nowrap">
                    Sort by:
                  </label>
                  <select
                    id="catalog-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortKey)}
                    className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-[13px] font-medium text-slate-800 focus:border-[#0B66FF] focus:outline-none"
                  >
                    <option value="popular">Most Popular</option>
                    <option value="rating">Highest Rated</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="duration">Shortest Duration</option>
                  </select>
                </div>
              </div>

              {/* Active Filter Chips */}
              {activeFilterCount > 0 && (
                <div className="mb-5 flex flex-wrap items-center gap-2">
                  {activeQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setHeaderQuery('');
                        setActiveQuery('');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#0B66FF]/30 bg-[#EEF4FF] px-3 py-1 text-xs font-medium text-[#0056D2]"
                    >
                      <span>Search: &ldquo;{activeQuery}&rdquo;</span>
                      <X className="h-3 w-3" />
                    </button>
                  )}
                  {selectedCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleValue(cat, setSelectedCategories, 'school')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#0B66FF]/30 bg-[#EEF4FF] px-3 py-1 text-xs font-medium text-[#0056D2]"
                    >
                      <span>{translateCategory(cat)}</span>
                      <X className="h-3 w-3" />
                    </button>
                  ))}
                  {selectedPrices.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => toggleValue(p, setSelectedPrices, 'price')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#0B66FF]/30 bg-[#EEF4FF] px-3 py-1 text-xs font-medium text-[#0056D2]"
                    >
                      <span>{p}</span>
                      <X className="h-3 w-3" />
                    </button>
                  ))}
                  {selectedTypes.map((ty) => (
                    <button
                      key={ty}
                      type="button"
                      onClick={() => toggleValue(ty, setSelectedTypes, 'type')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#0B66FF]/30 bg-[#EEF4FF] px-3 py-1 text-xs font-medium text-[#0056D2]"
                    >
                      <span>{ty}</span>
                      <X className="h-3 w-3" />
                    </button>
                  ))}
                  {selectedSkills.map((sk) => (
                    <button
                      key={sk}
                      type="button"
                      onClick={() => toggleValue(sk, setSelectedSkills, 'skill')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#0B66FF]/30 bg-[#EEF4FF] px-3 py-1 text-xs font-medium text-[#0056D2]"
                    >
                      <span>{sk}</span>
                      <X className="h-3 w-3" />
                    </button>
                  ))}
                  {selectedLevels.map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => toggleValue(lv, setSelectedLevels, 'level')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#0B66FF]/30 bg-[#EEF4FF] px-3 py-1 text-xs font-medium text-[#0056D2]"
                    >
                      <span>{lv}</span>
                      <X className="h-3 w-3" />
                    </button>
                  ))}
                  {selectedDurations.map((du) => (
                    <button
                      key={du}
                      type="button"
                      onClick={() => toggleValue(du, setSelectedDurations, 'duration')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#0B66FF]/30 bg-[#EEF4FF] px-3 py-1 text-xs font-medium text-[#0056D2]"
                    >
                      <span>{du}</span>
                      <X className="h-3 w-3" />
                    </button>
                  ))}
                </div>
              )}

              {/* 3-Column White Course Cards Grid */}
              {filteredItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
                  <p className="text-base font-semibold text-slate-800">
                    No programs match your current filters
                  </p>
                  <p className="mt-1.5 text-sm text-slate-500">
                    Try adjusting your price, type, skill, or search query to explore more courses.
                  </p>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="mt-5 rounded-md bg-[#1D63FF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1550D6]"
                  >
                    Reset all filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredItems.map(({ course, programType, durationHours, thumbnail, badgeBg }) => (
                    <article
                      key={course.id}
                      onClick={() => handleOpenCoursePage(course)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleOpenCoursePage(course);
                        }
                      }}
                      className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_14px_30px_rgba(15,23,42,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B66FF]"
                    >
                      {/* Top Rounded Cover Image + Bottom-Left Square Icon Badge */}
                      <div className="p-3 pb-0">
                        <div className="relative h-[142px] w-full overflow-hidden rounded-lg bg-[#09122B]">
                          <img
                            src={thumbnail}
                            alt={course.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060E24]/70 via-transparent to-transparent"
                          />
                          <span
                            className={`absolute bottom-3 left-3 inline-flex h-10 w-10 items-center justify-center rounded-md text-white shadow-md ${badgeBg}`}
                          >
                            {programType === 'Certificate Program' ? (
                              <Layers className="h-5 w-5" />
                            ) : programType === 'Executive Track' ? (
                              <Award className="h-5 w-5" />
                            ) : (
                              <Sparkles className="h-5 w-5" />
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="flex flex-1 flex-col px-4 pb-4 pt-4">
                        <h3 className="text-[16px] font-semibold leading-snug text-[#0056D2] transition-colors group-hover:text-[#003E99]">
                          {course.title}
                        </h3>

                        <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-slate-600">
                          {course.description}
                        </p>

                        {/* Program Type + Orange Star Rating */}
                        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                          <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#0056D2]">
                            {programType === 'Certificate Program' ? (
                              <Layers className="h-3.5 w-3.5 text-[#00A3E0]" />
                            ) : programType === 'Executive Track' ? (
                              <Award className="h-3.5 w-3.5 text-amber-500" />
                            ) : (
                              <span className="h-2.5 w-2.5 rounded-full bg-[#38BDF8]" />
                            )}
                            <span>{programType}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-slate-800 tabular-nums">
                            <Star className="h-3.5 w-3.5 fill-[#F57C00] text-[#F57C00]" />
                            <span>{course.rating.toFixed(1)}</span>
                          </span>
                        </div>
                      </div>

                      {/* Bottom Soft Gray Meta Bar (Level + Duration) */}
                      <div className="flex items-center justify-between border-t border-slate-100 bg-[#F4F5F8] px-4 py-3 text-[12px] font-medium text-slate-600">
                        <span className="inline-flex items-center gap-2">
                          <LevelBars level={course.level} />
                          <span>{course.level}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Clock className="h-3.5 w-3.5 text-slate-500" />
                          <span>{formatDurationLabel(course.duration, durationHours)}</span>
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <div className="ch-light-theme border-t border-slate-200">
        <Footer
          onOpenContact={() => {
            setContactSubject('');
            setIsContactOpen(true);
          }}
          onOpenSearch={() => setIsSearchOpen(true)}
        />
      </div>

      <SearchModal
        isOpen={isSearchOpen}
        initialQuery={activeQuery}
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
