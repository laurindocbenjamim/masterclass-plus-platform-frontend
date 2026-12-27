import { useEffect } from 'react';

export interface SeoConfig {
  title: string;
  description: string;
  path?: string;
  type?: 'website' | 'article';
  siteName?: string;
  keywords?: string | string[];
  author?: string;
  image?: string;
  imageAlt?: string;
  locale?: string;
  themeColor?: string;
  noIndex?: boolean;
  robots?: string;
  jsonLd?: Record<string, unknown>;
}

const DEFAULT_SITE_NAME = '.eko+';
const DEFAULT_JSON_LD_ID = 'route-structured-data';
const DEFAULT_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

function upsertMetaTag(
  attribute: 'name' | 'property',
  key: string,
  content: string
) {
  let tag = document.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`
  );
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function removeMetaTag(attribute: 'name' | 'property', key: string) {
  const tag = document.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`
  );
  if (tag) tag.remove();
}

function upsertLinkTag(rel: string, href: string) {
  let tag = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!tag) {
    tag = document.createElement('link');
    tag.setAttribute('rel', rel);
    document.head.appendChild(tag);
  }
  tag.setAttribute('href', href);
}

/**
 * Dynamically updates document title, canonical link, OpenGraph tags,
 * Twitter Card metadata, keywords, author, advanced robots directives,
 * and route-level Schema.org JSON-LD.
 */
export function usePageSeo({
  title,
  description,
  path,
  type = 'website',
  siteName = DEFAULT_SITE_NAME,
  keywords,
  author,
  image,
  imageAlt,
  locale = 'en_US',
  themeColor = '#5B52F0',
  noIndex = false,
  robots,
  jsonLd,
}: SeoConfig) {
  const serializedKeywords = Array.isArray(keywords)
    ? keywords.join(', ')
    : keywords;
  const serializedJsonLd = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const normalizedTitle = title.trim();
    const lowerTitle = normalizedTitle.toLowerCase();
    const hasSiteName =
      lowerTitle.includes(siteName.toLowerCase()) ||
      (siteName === DEFAULT_SITE_NAME && lowerTitle.includes('eko'));
    const fullTitle = hasSiteName
      ? normalizedTitle
      : `${normalizedTitle} — ${siteName}`;

    const origin =
      typeof window !== 'undefined' ? window.location.origin : '';
    const resolvedPath =
      path ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
    const canonicalUrl = origin ? `${origin}${resolvedPath}` : resolvedPath;

    const resolvedImage =
      image && origin && !/^https?:\/\//i.test(image)
        ? `${origin}${image.startsWith('/') ? '' : '/'}${image}`
        : image;

    const robotsDirective = noIndex
      ? 'noindex, nofollow'
      : (robots ?? DEFAULT_ROBOTS);

    document.title = fullTitle;

    upsertMetaTag('name', 'description', description);
    upsertMetaTag('name', 'robots', robotsDirective);
    upsertMetaTag('name', 'googlebot', robotsDirective);
    upsertMetaTag('name', 'theme-color', themeColor);

    if (serializedKeywords) {
      upsertMetaTag('name', 'keywords', serializedKeywords);
    } else {
      removeMetaTag('name', 'keywords');
    }

    if (author) {
      upsertMetaTag('name', 'author', author);
    } else {
      upsertMetaTag('name', 'author', siteName);
    }

    upsertMetaTag('property', 'og:type', type);
    upsertMetaTag('property', 'og:locale', locale);
    upsertMetaTag('property', 'og:site_name', siteName);
    upsertMetaTag('property', 'og:title', fullTitle);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);

    if (resolvedImage) {
      upsertMetaTag('property', 'og:image', resolvedImage);
      upsertMetaTag('property', 'og:image:alt', imageAlt ?? fullTitle);
    } else {
      removeMetaTag('property', 'og:image');
      removeMetaTag('property', 'og:image:alt');
    }

    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', fullTitle);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:url', canonicalUrl);

    if (resolvedImage) {
      upsertMetaTag('name', 'twitter:image', resolvedImage);
      upsertMetaTag('name', 'twitter:image:alt', imageAlt ?? fullTitle);
    } else {
      removeMetaTag('name', 'twitter:image');
      removeMetaTag('name', 'twitter:image:alt');
    }

    upsertLinkTag('canonical', canonicalUrl);

    const existingScript = document.getElementById(DEFAULT_JSON_LD_ID);
    if (serializedJsonLd) {
      const scriptEl =
        existingScript instanceof HTMLScriptElement
          ? existingScript
          : document.createElement('script');
      scriptEl.id = DEFAULT_JSON_LD_ID;
      scriptEl.type = 'application/ld+json';
      scriptEl.textContent = serializedJsonLd.replace(/</g, '\\u003c');
      if (!existingScript) {
        document.head.appendChild(scriptEl);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [
    title,
    description,
    path,
    type,
    siteName,
    serializedKeywords,
    author,
    image,
    imageAlt,
    locale,
    themeColor,
    noIndex,
    robots,
    serializedJsonLd,
  ]);
}
