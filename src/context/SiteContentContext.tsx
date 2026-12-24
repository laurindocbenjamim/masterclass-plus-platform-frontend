import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {
  HeroSlide,
  SiteContentPayload,
  TeamMember,
  Testimonial,
} from '../types/course';
import { fetchSiteContent } from '../services/courseApi';

const EMPTY_SITE_CONTENT: SiteContentPayload = {
  teamMembers: [],
  testimonials: [],
  heroSlides: [],
  heroVideoGifUrl: '',
};

interface SiteContentContextValue {
  siteContent: SiteContentPayload;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

function normalizeSiteContent(partial: SiteContentPayload | null): SiteContentPayload {
  const teamMembers = Array.isArray(partial?.teamMembers)
    ? (partial.teamMembers as TeamMember[])
    : [];
  const testimonials = Array.isArray(partial?.testimonials)
    ? (partial.testimonials as Testimonial[])
    : [];
  const heroSlides = Array.isArray(partial?.heroSlides)
    ? (partial.heroSlides as HeroSlide[])
    : [];
  return {
    teamMembers,
    testimonials,
    heroSlides,
    heroVideoGifUrl:
      typeof partial?.heroVideoGifUrl === 'string' ? partial.heroVideoGifUrl : '',
    courseCategories: partial?.courseCategories,
    searchQuickTags: partial?.searchQuickTags,
  };
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [siteContent, setSiteContent] = useState<SiteContentPayload>(EMPTY_SITE_CONTENT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await fetchSiteContent();
    if (res.ok && res.data) {
      setSiteContent(normalizeSiteContent(res.data));
    } else {
      setError(res.error ?? 'Unable to load site content.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const value = useMemo<SiteContentContextValue>(
    () => ({ siteContent, loading, error, reload }),
    [siteContent, loading, error, reload]
  );

  return (
    <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>
  );
}

export function useSiteContent(): SiteContentContextValue {
  const context = useContext(SiteContentContext);
  if (!context) {
    throw new Error('useSiteContent must be used within SiteContentProvider');
  }
  return context;
}
