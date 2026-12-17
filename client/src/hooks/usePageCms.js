import { useEffect, useState } from 'react';
import { getPageContent } from '../services/api/publicApi';
import { useLiveTick } from './useLiveTick';

/*
 * The admin's settings of a page that is not text-by-field (jobs and locations):
 * hero, filters, section text, banner, SEO and custom HTML. Same rule as the
 * original site: the page's own saved content, otherwise the stored page.
 * `override` is true when the admin wrote texts for the chosen country itself.
 */
export function usePageCms(page, locationKey) {
  const [state, setState] = useState({ cms: null, loaded: false, override: false });
  const liveTick = useLiveTick(['content']);

  useEffect(() => {
    let active = true;
    getPageContent(page)
      .then((result) => {
        if (!active) return;
        const legacy = result?.legacyContent || {};
        const cms = Object.keys(legacy).length ? legacy : (result?.page || {});
        setState({ cms, loaded: true, override: Boolean(result?.isCountryOverride) });
      })
      .catch((error) => {
        console.error(`CMS content error (${page}):`, error);
        if (active) setState({ cms: {}, loaded: true, override: false });
      });
    return () => { active = false; };
  }, [page, locationKey, liveTick]);

  return state;
}
