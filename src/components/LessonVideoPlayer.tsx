import { CheckCircle2 } from 'lucide-react';
import type { LessonVideoInfo } from '../types/content';

interface LessonVideoPlayerProps {
  video: LessonVideoInfo;
  lessonTitle: string;
  isCompleted: boolean;
  onComplete: () => void;
}

/**
 * External video embed player for lessons that have a registered video.
 * The iframe is loaded directly from the URL stored in the backend.
 */
export function LessonVideoPlayer({
  video,
  lessonTitle,
  isCompleted,
  onComplete,
}: LessonVideoPlayerProps) {
  const src = video.iframe_url || video.play_url;
  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0D0D12] shadow-2xl shadow-black/60">
      <div className="relative aspect-video w-full bg-black">
        <iframe
          src={src}
          title={`${lessonTitle} — video lesson`}
          data-testid="lesson-video-player"
          data-video-id={video.video_id}
          data-provider={video.provider}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          loading="eager"
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/[0.08] px-4 py-3">
        <button
          type="button"
          onClick={onComplete}
          disabled={isCompleted}
          data-testid="lesson-video-complete"
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-semibold transition-colors ${
            isCompleted
              ? 'bg-emerald-500/15 text-emerald-300'
              : 'bg-white text-[#09090B] hover:bg-amber-400'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          {isCompleted ? 'Completed' : 'Mark lesson complete'}
        </button>
      </div>
    </div>
  );
}
