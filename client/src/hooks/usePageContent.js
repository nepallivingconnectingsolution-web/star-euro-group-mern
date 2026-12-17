import { useEffect, useState } from 'react';
import { getPageContent } from '../services/api/publicApi';
import { useLiveTick } from './useLiveTick';

/*
 * The saved texts of one page. `data` is the page's own content when it has
 * been filled in (or the starting texts when it has not), exactly as the
 * admin panel saved it. `loaded` becomes true once the request has finished.
 * `override` is true when the admin wrote texts for the chosen country itself.
 */
export function usePageContent(page, locationKey) {
  const [state, setState] = useState({ data: null, loaded: false, override: false });
  const liveTick = useLiveTick(['content']);

  useEffect(() => {
    let active = true;
    getPageContent(page)
      .then((result) => {
        if (!active) return;
        const legacy = result.legacyContent || {};
        const data = Object.keys(legacy).length ? legacy : result;
        setState({ data, loaded: true, override: Boolean(result.isCountryOverride) });
      })
      .catch((error) => {
        console.error(`CMS content error (${page}):`, error);
        if (active) setState({ data: null, loaded: true, override: false });
      });
    return () => { active = false; };
  }, [page, locationKey, liveTick]);

  return state;
}
