import { useEffect, useRef, useState } from 'react';
import { getLocations } from '../services/api/publicApi';
import { useLiveTick } from './useLiveTick';

const REFRESH_MS = 15000;

/*
 * Every active office. It loads again at once when the server reports a
 * location change (live topic "locations"), every 15 seconds as a fallback, and
 * when the window or tab comes back. The state changes only when the list does,
 * and the last good list is kept when a reload fails.
 */
export function useLocations() {
  const [state, setState] = useState({ list: null, failed: false });
  const liveTick = useLiveTick(['locations']);
  const lastJson = useRef('');

  useEffect(() => {
    let active = true;
    const load = () => {
      if (document.hidden) return;
      getLocations()
        .then((list) => {
          if (!active || !Array.isArray(list)) return;
          const json = JSON.stringify(list);
          if (json === lastJson.current) return;
          lastJson.current = json;
          setState({ list, failed: false });
        })
        .catch((error) => {
          console.error('Locations load error:', error);
          if (active) setState((s) => ({ ...s, failed: !s.list }));
        });
    };
    const onVisible = () => { if (!document.hidden) load(); };
    load();
    const timer = setInterval(load, REFRESH_MS);
    window.addEventListener('focus', load);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('focus', load);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [liveTick]);

  return state;
}
