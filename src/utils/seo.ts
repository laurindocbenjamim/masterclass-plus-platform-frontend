import { useEffect } from 'react';

export interface SeoConfig {
  title: string;
  description: string;
  path?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
  jsonLd?: Record<string, unknown>;
}

const SITE_NAME = 'ClassHarmony (CH+)';
const DEFAULT_JSON_LD_ID = 'masterclass-route-jsonld';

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
 * Twitter Card metadata, robots directives, and route-level JSON-LD.
 */
export function usePageSeo({
  title,
  description,
  path,
  type = 'website',
  noIndex = false,
  jsonLd,
}: SeoConfig) {
  useEffect(() => {
    const fullTitle = title.includes(SITE_NAME) ? title : `${title} — ${SITE_NAME}`;
    const canonicalUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${path ?? window.location.pathname}`
        : path ?? '/';

    document.title = fullTitle;

    upsertMetaTag('name', 'description', description);
    upsertMetaTag('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    upsertMetaTag('property', 'og:type', type);
    upsertMetaTag('property', 'og:site_name', SITE_NAME);
    upsertMetaTag('property', 'og:title', fullTitle);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);

    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', fullTitle);
    upsertMetaTag('name', 'twitter:description', description);

    upsertLinkTag('canonical', canonicalUrl);

    const existingScript = document.getElementById(DEFAULT_JSON_LD_ID);
    if (jsonLd) {
      const scriptEl =
        existingScript instanceof HTMLScriptElement
          ? existingScript
          : document.createElement('script');
      scriptEl.id = DEFAULT_JSON_LD_ID;
      scriptEl.type = 'application/ld+json';
      scriptEl.textContent = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
      if (!existingScript) {
        document.head.appendChild(scriptEl);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, path, type, noIndex, jsonLd]);
}
