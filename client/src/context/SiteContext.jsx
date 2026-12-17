/*
 * Website-wide settings (logo, phone, email, social links, footer text, footer map ...),
 * the admin's per-page extras (top banner, blocks, map) and the list of countries,
 * loaded per country (or master site) and refreshed on live content updates.
 */
import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getPublicSettings } from '../services/api/publicApi';
import { useLocations } from '../hooks/useLocations';
import { useLiveTick } from '../hooks/useLiveTick';
import { countryFromPath } from '../utils/country';
import { SiteContext } from './siteContextValue';

export function SiteProvider({ children }) {
  const { pathname } = useLocation();
  const country = countryFromPath(pathname);
  const [state, setState] = useState({ global: {}, pages: {}, loaded: false });
  const offices = useLocations();
  const liveTick = useLiveTick(['content']);

  useEffect(() => {
    let active = true;
    getPublicSettings(country)
      .then((data) => {
        if (!active) return;
        const extras = (data.settings && data.settings.pageExtras) || {};
        setState({ global: extras.global || {}, pages: extras.pages || {}, loaded: true });
      })
      .catch(() => {
        if (active) setState({ global: {}, pages: {}, loaded: true });
      });
    return () => { active = false; };
  }, [country, liveTick]);

  const value = useMemo(
    () => ({ ...state, locations: offices.list || [] }),
    [state, offices.list]
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}
