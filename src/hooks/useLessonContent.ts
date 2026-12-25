import { useEffect, useState } from 'react';
import type { LessonContentPayload } from '../types/content';
import { fetchLessonContent } from '../services/courseApi';

interface LessonContentState {
  content: LessonContentPayload | null;
  loading: boolean;
  error: string | null;
}

/** Load backend-resolved content (transcript, reading, files, quiz, lab) for one lesson. */
export function useLessonContent(
  courseId: string | undefined,
  lessonId: string | undefined
): LessonContentState {
  const [content, setContent] = useState<LessonContentPayload | null>(null);
  const [loading, setLoading] = useState(Boolean(courseId && lessonId));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!courseId || !lessonId) {
      setContent(null);
      setLoading(false);
      return () => {
        active = false;
      };
    }
    setLoading(true);
    setError(null);
    setContent(null);
    void fetchLessonContent(courseId, lessonId).then((res) => {
      if (!active) return;
      if (res.ok && res.data) {
        setContent(res.data);
      } else {
        setContent(null);
        setError(res.error ?? 'Unable to load lesson content.');
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [courseId, lessonId]);

  return { content, loading, error };
}
