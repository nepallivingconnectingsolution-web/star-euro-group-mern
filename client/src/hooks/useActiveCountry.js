import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useSite } from '../context/siteContextValue';
import { countryFromPath, toSlug } from '../utils/country';

/* the office of the country in the address (null on the master website, or before the list has loaded) */
export function useActiveCountry() {
  const { pathname } = useLocation();
  const { locations } = useSite();
  const slug = countryFromPath(pathname);
  return useMemo(
    () => (slug ? (locations || []).find((loc) => toSlug(loc.country) === slug) || null : null),
    [slug, locations]
  );
}
