import { useEffect } from 'react';

/*
 * Sets the page title and description. Values the admin saved (SEO section) win;
 * otherwise the fallback (the page's default, or its country title) is used.
 */
export function useSeo(seo, fallback = {}) {
  const title = (seo?.title && String(seo.title).trim()) || fallback.title || '';
  const description = (seo?.description && String(seo.description).trim()) || fallback.description || '';

  useEffect(() => {
    if (title) document.title = title;
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
  }, [title, description]);
}
