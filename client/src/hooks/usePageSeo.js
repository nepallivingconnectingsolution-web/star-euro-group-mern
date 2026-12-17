import { useLocation } from 'react-router-dom';
import { useSeo } from './useSeo';
import { useSite } from '../context/siteContextValue';
import { countryFromPath, toSlug } from '../utils/country';
import { PAGE_SEO, countryTitle } from '../constants/seo';

/*
 * The page's title and description for the address it shows: the admin's SEO
 * values first, then the country title (when a country is in the address), then the default.
 */
export function usePageSeo(page, cmsSeo) {
  const { pathname } = useLocation();
  const { locations } = useSite();
  const slug = countryFromPath(pathname);
  const countryName = slug ? (locations || []).find((loc) => toSlug(loc.country) === slug)?.country || '' : '';
  const base = PAGE_SEO[page] || PAGE_SEO.home;
  const fallback = countryName
    ? { title: countryTitle(page, countryName), description: base.description }
    : base;
  useSeo(cmsSeo, fallback);
}
