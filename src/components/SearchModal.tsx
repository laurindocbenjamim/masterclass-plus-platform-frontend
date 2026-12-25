import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, SlidersHorizontal, Search, Star, X } from 'lucide-react';
import { Course, CourseCategory } from '../data/platformData';
import {
  fetchCourseFacets,
  searchCourses,
  type CourseFacets,
} from '../services/courseApi';
import { useSiteContent } from '../context/SiteContentContext';
import {
  detectInjectionAttempt,
  sanitizeSearchQuery,
  sanitizeText,
} from '../utils/security';

interface SearchModalProps {
  isOpen: boolean;
  initialQuery?: string;
  onClose: () => void;
  onSelectCourse: (course: Course) => void;
}

type SortMode = 'rating' | 'views' | 'price' | 'title';

export function SearchModal({
  isOpen,
  initialQuery = '',
  onClose,
  onSelectCourse,
}: SearchModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [activeTag, setActiveTag] = useState<CourseCategory>('All');
  const [level, setLevel] = useState('');
  const [skill, setSkill] = useState('');
  const [minRating, setMinRating] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('rating');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [warning, setWarning] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Course[]>([]);
  const [total, setTotal] = useState(0);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [facets, setFacets] = useState<CourseFacets | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestIdRef = useRef(0);
  const { siteContent } = useSiteContent();
  const quickTags = siteContent.searchQuickTags ?? (['All'] as CourseCategory[]);
  const levelOptions = facets?.levels.map((item) => item.value) ?? [];
  const ratingOptions = (facets?.ratingOptions ?? []).map((value) => String(value));
  const priceOptions = facets?.priceOptions ?? [];

  useEffect(() => {
    if (!isOpen) return undefined;
    let active = true;
    void fetchCourseFacets().then((res) => {
      if (active && res.ok && res.data) setFacets(res.data);
    });
    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setQuery(sanitizeSearchQuery(initialQuery));
      setActiveTag('All');
      setLevel('');
      setSkill('');
      setMinRating('');
      setMaxPrice('');
      setSortMode('rating');
      setShowAdvanced(false);
      setWarning('');
      setError('');
      const id = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [isOpen, initialQuery]);

  // Query the backend whenever search filters change (debounced).
  useEffect(() => {
    if (!isOpen) return undefined;
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError('');
    const timer = window.setTimeout(async () => {
      const res = await searchCourses({
        q: sanitizeSearchQuery(query),
        category: activeTag === 'All' ? undefined : activeTag,
        level: level || undefined,
        skill: sanitizeText(skill, 60) || undefined,
        minRating: minRating ? Number(minRating) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        sort: sortMode,
        order: sortMode === 'price' || sortMode === 'title' ? 'asc' : 'desc',
        limit: 50,
      });
      if (requestId !== requestIdRef.current) return;
      if (res.ok && res.data) {
        setResults(res.data.map((record) => record.course));
        setTotal(res.total ?? res.data.length);
        setLatencyMs(res.latencyMs);
      } else {
        setResults([]);
        setTotal(0);
        setError(res.error ?? 'Unable to load courses from the backend.');
      }
      setLoading(false);
    }, 220);

    return () => window.clearTimeout(timer);
  }, [isOpen, query, activeTag, level, skill, minRating, maxPrice, sortMode, refreshKey]);

  const handleQueryChange = (rawValue: string) => {
    // Keep the raw value in the controlled input so multi-character payloads
    // remain detectable; every API request sanitizes the query before sending.
    const withoutControlChars = rawValue.replace(/[\u0000-\u001F\u007F]/g, '').slice(0, 100);
    if (detectInjectionAttempt(rawValue)) {
      setWarning('Unsafe markup or script characters were automatically filtered.');
    } else {
      setWarning('');
    }
    setQuery(withoutControlChars);
  };

  const handleSkillChange = (rawValue: string) => {
    const withoutControlChars = rawValue.replace(/[\u0000-\u001F\u007F]/g, '').slice(0, 60);
    if (detectInjectionAttempt(rawValue)) {
      setWarning('Unsafe markup or script characters were automatically filtered.');
    } else {
      setWarning('');
    }
    setSkill(withoutControlChars);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-16 backdrop-blur-md sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Search ClassHarmony (CH+)"
      data-testid="search-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-in w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[#111114] shadow-2xl shadow-black/60">
        {/* Search Input Row */}
        <div className="flex items-center gap-3 border-b border-white/[0.08] px-5 py-4">
          <Search className="h-5 w-5 shrink-0 text-zinc-400" />
          <input
            ref={inputRef}
            type="text"
            maxLength={100}
            value={query}
            data-testid="search-input"
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search courses, instructors, or topics..."
            className="w-full bg-transparent text-base text-white placeholder:text-zinc-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setWarning('');
              }}
              className="whitespace-nowrap text-xs text-zinc-400 hover:text-white"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {warning && (
          <div className="border-b border-rose-500/20 bg-rose-500/10 px-5 py-2 text-xs text-rose-300">
            {warning}
          </div>
        )}

        {/* Instant Filter Tags */}
        <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] px-5 py-3">
          {quickTags.map((tag) => {
            const isActive = activeTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag)}
                aria-pressed={isActive}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isActive
                    ? 'bg-amber-400 text-[#09090B]'
                    : 'bg-white/[0.06] text-zinc-300 hover:bg-white/[0.12] hover:text-white'
                }`}
              >
                {tag}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            aria-expanded={showAdvanced}
            data-testid="search-advanced-toggle"
            className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-amber-400/50 hover:text-amber-300"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </button>
        </div>

        {showAdvanced && (
          <div
            className="grid grid-cols-1 gap-3 border-b border-white/[0.08] bg-white/[0.02] px-5 py-4 sm:grid-cols-2"
            data-testid="search-advanced-panel"
          >
            <label className="flex flex-col gap-1 text-[11px] font-medium text-zinc-400">
              Level
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                data-testid="search-level-filter"
                className="rounded-lg border border-white/12 bg-[#0B0B0E] px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="">All levels</option>
                {levelOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-[11px] font-medium text-zinc-400">
              Sort by
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                data-testid="search-sort-filter"
                className="rounded-lg border border-white/12 bg-[#0B0B0E] px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="rating">Highest rated</option>
                <option value="views">Most viewed</option>
                <option value="price">Price: low to high</option>
                <option value="title">Title: A to Z</option>
              </select>
            </label>

            <label className="flex flex-col gap-1 text-[11px] font-medium text-zinc-400">
              Minimum rating
              <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                data-testid="search-rating-filter"
                className="rounded-lg border border-white/12 bg-[#0B0B0E] px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="">Any rating</option>
                {ratingOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}★ and up
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-[11px] font-medium text-zinc-400">
              Maximum price
              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                data-testid="search-price-filter"
                className="rounded-lg border border-white/12 bg-[#0B0B0E] px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="">Any price</option>
                {priceOptions.map((value) => (
                  <option key={value} value={String(value)}>
                    €{value} or less
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-[11px] font-medium text-zinc-400 sm:col-span-2">
              Skill tag
              <input
                type="text"
                maxLength={60}
                value={skill}
                data-testid="search-skill-filter"
                onChange={(e) => handleSkillChange(e.target.value)}
                placeholder="e.g. Python, SQL, Design Systems"
                className="rounded-lg border border-white/12 bg-[#0B0B0E] px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none"
              />
            </label>
          </div>
        )}

        {/* Live Results */}
        <div className="max-h-[55vh] overflow-y-auto p-3" data-testid="search-results">
          {loading ? (
            <div className="py-12 text-center text-sm text-zinc-400" data-testid="search-loading">
              Loading courses from the backend…
            </div>
          ) : error ? (
            <div className="py-10 text-center" data-testid="search-error">
              <p className="text-sm font-medium text-rose-300">{error}</p>
              <button
                type="button"
                onClick={() => setRefreshKey((prev) => prev + 1)}
                className="mt-4 rounded-full border border-white/15 px-4 py-1.5 text-xs text-zinc-200 hover:border-amber-400/50 hover:text-amber-300"
              >
                Retry
              </button>
            </div>
          ) : results.length === 0 ? (
            <div className="py-12 text-center" data-testid="search-empty">
              <p className="text-sm font-medium text-zinc-200">No matching courses found</p>
              <p className="mt-1 text-xs text-zinc-500">
                Try another keyword or reset the category filter.
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((course) => (
                <li key={course.id}>
                  <button
                    type="button"
                    data-testid={`search-result-${course.id}`}
                    onClick={() => {
                      onClose();
                      onSelectCourse(course);
                    }}
                    className="group flex w-full items-center justify-between gap-4 rounded-xl px-4 py-3 text-left transition-colors duration-150 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white group-hover:text-amber-300">
                        {course.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-zinc-400">
                        {course.category} · {course.instructor} · {course.duration} · ${course.price}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 text-xs tabular-nums">
                      <span className="hidden items-center gap-1 font-mono text-zinc-300 sm:inline-flex">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {course.rating.toFixed(1)}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-colors group-hover:text-white" />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.08] px-5 py-3 text-[11px] text-zinc-500">
          <span className="tabular-nums" data-testid="search-count">
            {loading ? 'Searching…' : `${total} ${total === 1 ? 'result' : 'results'}`}
            {latencyMs !== null && !loading ? ` · ${latencyMs}ms` : ''}
          </span>
          <span>Press Esc to close</span>
        </div>
      </div>
    </div>
  );
}
