import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Search, Star, X } from 'lucide-react';
import {
  Course,
  CourseCategory,
  COURSES,
  SEARCH_QUICK_TAGS,
} from '../data/platformData';
import {
  detectInjectionAttempt,
  sanitizeSearchQuery,
} from '../utils/security';

interface SearchModalProps {
  isOpen: boolean;
  initialQuery?: string;
  onClose: () => void;
  onSelectCourse: (course: Course) => void;
}

export function SearchModal({
  isOpen,
  initialQuery = '',
  onClose,
  onSelectCourse,
}: SearchModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [activeTag, setActiveTag] = useState<CourseCategory>('All');
  const [warning, setWarning] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery(sanitizeSearchQuery(initialQuery));
      setActiveTag('All');
      setWarning('');
      const id = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
  }, [isOpen, initialQuery]);

  const handleQueryChange = (rawValue: string) => {
    if (detectInjectionAttempt(rawValue)) {
      setWarning('Unsafe markup or script characters were automatically filtered.');
    } else {
      setWarning('');
    }
    setQuery(sanitizeSearchQuery(rawValue));
  };

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return COURSES.filter((course) => {
      const matchesTag = activeTag === 'All' || course.category === activeTag;
      if (!matchesTag) return false;
      if (!normalized) return true;
      return (
        course.title.toLowerCase().includes(normalized) ||
        course.instructor.toLowerCase().includes(normalized) ||
        course.category.toLowerCase().includes(normalized) ||
        course.description.toLowerCase().includes(normalized)
      );
    });
  }, [query, activeTag]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-16 backdrop-blur-md sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Search ClassHarmony (CH+)"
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
          {SEARCH_QUICK_TAGS.map((tag) => {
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
        </div>

        {/* Live Results */}
        <div className="max-h-[55vh] overflow-y-auto p-3">
          {results.length === 0 ? (
            <div className="py-12 text-center">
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
          <span className="tabular-nums">
            {results.length} {results.length === 1 ? 'result' : 'results'}
          </span>
          <span>Press Esc to close</span>
        </div>
      </div>
    </div>
  );
}
