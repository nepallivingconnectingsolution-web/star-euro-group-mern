import { useEffect, useState } from 'react';
import { apiGet, apiSend } from '../adminApi';
import { useAdmin } from '../adminContext';
import { useToast } from '../toastContext';

/*
 * Loads a website page for editing: the saved content, or the built-in defaults when nothing is saved.
 * withDefaults=false loads only what is saved (the Jobs Page and Locations Page editors work that way).
 */
export function useCmsPage(page, { withDefaults = true } = {}) {
  const toast = useToast();
  const { country } = useAdmin();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const defaultsRequest = withDefaults ? apiGet('/content/defaults') : Promise.resolve({ pages: {} });
    Promise.all([apiGet(`/content/${page}`, { country }), defaultsRequest])
      .then(([saved, defaults]) => {
        if (!active) return;
        const legacy = (saved && saved.legacyContent) || {};
        setData(Object.keys(legacy).length ? legacy : ((defaults.pages || {})[page] || {}));
      })
      .catch((err) => toast(err.message || `Unable to load ${page} content.`, 'error'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page, country, withDefaults]); // eslint-disable-line react-hooks/exhaustive-deps

  /* saves the given payload, or the page as it is now */
  async function save(payload = data) {
    try {
      await apiSend(`/content/${page}`, 'PUT', { content: JSON.stringify(payload) }, { country });
      toast(`${page[0].toUpperCase()}${page.slice(1)} page saved. Refresh the public page to see changes.`);
    } catch (err) {
      toast(err.message || 'Could not save content.', 'error');
    }
  }

  return { data, setData, loading, save };
}
