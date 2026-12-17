import { useEffect, useState } from 'react';
import NotFoundPage from '../pages/NotFoundPage';
import { getLocations } from '../services/api/publicApi';
import { toSlug, setKnownCountries } from '../utils/country';

/* shows the page only when the country is one of the active locations */
export default function CountryGate({ country, children }) {
  const [state, setState] = useState({ known: null });

  useEffect(() => {
    let active = true;
    getLocations()
      .then((rows) => {
        setKnownCountries(rows);
        const slugs = new Set(rows.map((row) => toSlug(row.country)));
        if (active) setState({ known: slugs.has(toSlug(country)) });
      })
      .catch(() => { if (active) setState({ known: false }); });
    return () => { active = false; };
  }, [country]);

  if (state.known === null) return null;
  if (!state.known) return <NotFoundPage />;
  return children;
}
