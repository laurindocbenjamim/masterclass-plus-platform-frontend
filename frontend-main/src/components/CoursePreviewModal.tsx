import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Eye, Star, X } from 'lucide-react';
import { Course } from '../data/platformData';
import { EditorialArtwork } from './EditorialArtwork';

interface CoursePreviewModalProps {
  course: Course | null;
  onClose: () => void;
  onStartCourse: (course: Course) => void;
  onRequestAccess: (courseTitle: string) => void;
}

export function CoursePreviewModal({
  course,
  onClose,
  onStartCourse,
  onRequestAccess,
}: CoursePreviewModalProps) {
  if (!course) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={course.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-in w-full max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-[#111114] shadow-2xl shadow-black/60">
        <div className="relative">
          <EditorialArtwork
            motif={course.motif}
            accentHex={course.accentHex}
            className="h-44 w-full"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close course preview"
            className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#09090B]/70 text-zinc-200 backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400">
              <span className="font-medium text-amber-400">{course.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{course.duration}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{course.lessons} lessons</span>
              <span aria-hidden="true">·</span>
              <span>{course.level}</span>
            </div>
            <span className="font-mono text-lg font-medium text-white tabular-nums">
              ${course.price}
            </span>
          </div>

          <h2 className="mt-2.5 font-display text-2xl font-semibold tracking-tight text-white">
            {course.title}
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            {course.instructor} — {course.instructorRole}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-zinc-300">{course.description}</p>

          <div className="mt-5 flex items-center justify-between border-y border-white/[0.08] py-3.5 text-xs tabular-nums">
            <div className="flex items-center gap-5">
              <span className="inline-flex items-center gap-1.5 font-mono font-medium text-white">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {course.rating.toFixed(1)} rating
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-zinc-300">
                <Eye className="h-3.5 w-3.5 text-zinc-500" />
                {course.viewsLabel}
              </span>
            </div>
            <Link
              to={`/courses/${course.id}`}
              onClick={onClose}
              className="inline-flex items-center gap-1 text-zinc-400 transition-colors hover:text-white"
            >
              <span>Full page</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>

          <div className="mt-5">
            <p className="text-xs font-medium text-zinc-400">Syllabus overview</p>
            <ol className="mt-3 space-y-2.5">
              {course.syllabus.map((item, idx) => (
                <li key={item} className="flex items-start gap-3 text-sm text-zinc-300">
                  <span className="mt-0.5 font-mono text-xs text-amber-400 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => onRequestAccess(course.title)}
              className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-white/35 hover:text-white"
            >
              Team Inquiry
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartCourse(course);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <span>Start Now</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
