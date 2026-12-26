import { useEffect, useState } from 'react';
import type { CourseContentPayload } from '../types/content';
import { fetchCourseContent } from '../services/courseApi';

interface CourseContentState {
  content: CourseContentPayload | null;
  loading: boolean;
  error: string | null;
}

/** Load slide decks and quiz banks for a course from the backend database. */
export function useCourseContent(courseId: string | undefined): CourseContentState {
  const [content, setContent] = useState<CourseContentPayload | null>(null);
  const [loading, setLoading] = useState(Boolean(courseId));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!courseId) {
      setContent(null);
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    setError(null);
    void fetchCourseContent(courseId).then((res) => {
      if (!active) return;
      if (res.ok && res.data) {
        setContent({
          ...res.data,
          videos: res.data.videos ?? {},
        });
      } else {
        setContent(null);
        setError(res.error ?? 'Unable to load lesson content.');
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [courseId]);

  return { content, loading, error };
}
