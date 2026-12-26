import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { Course, DetailedCourseRecord } from '../types/course';
import { searchCourses } from '../services/courseApi';

interface CourseCatalogContextValue {
  records: DetailedCourseRecord[];
  courses: Course[];
  loading: boolean;
  error: string | null;
  lastLatencyMs: number | null;
  reload: () => Promise<void>;
  getRecord: (courseId?: string) => DetailedCourseRecord | undefined;
  getCourse: (courseId?: string) => Course | undefined;
}

const CourseCatalogContext = createContext<CourseCatalogContextValue | null>(null);

export function CourseCatalogProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<DetailedCourseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await searchCourses({ limit: 100 });
    if (res.ok && res.data) {
      setRecords(res.data);
      setLastLatencyMs(res.latencyMs);
    } else {
      setError(res.error ?? 'Unable to load the course catalog.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const recordMap = useMemo(
    () => new Map(records.map((record) => [record.id, record])),
    [records]
  );

  const courses = useMemo(() => records.map((record) => record.course), [records]);

  const getRecord = useCallback(
    (courseId?: string) => (courseId ? recordMap.get(courseId) : undefined),
    [recordMap]
  );

  const getCourse = useCallback(
    (courseId?: string) => {
      const record = courseId ? recordMap.get(courseId) : undefined;
      return record?.course;
    },
    [recordMap]
  );

  const value = useMemo<CourseCatalogContextValue>(
    () => ({
      records,
      courses,
      loading,
      error,
      lastLatencyMs,
      reload,
      getRecord,
      getCourse,
    }),
    [records, courses, loading, error, lastLatencyMs, reload, getRecord, getCourse]
  );

  return (
    <CourseCatalogContext.Provider value={value}>{children}</CourseCatalogContext.Provider>
  );
}

export function useCourseCatalog(): CourseCatalogContextValue {
  const context = useContext(CourseCatalogContext);
  if (!context) {
    throw new Error('useCourseCatalog must be used within CourseCatalogProvider');
  }
  return context;
}
