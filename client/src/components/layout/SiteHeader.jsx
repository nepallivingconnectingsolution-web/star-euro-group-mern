import { useEffect, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { pagePath, countryFromPath } from '../../utils/country';
import LanguageSwitch from './LanguageSwitch';
import ThemeToggle from './ThemeToggle';
import { NavCountryPicker } from '../country/CountryPicker';
import { useSite } from '../../context/siteContextValue';

const LINKS = [
  { page: '', label: 'Home' },
  { page: 'about', label: 'About Us' },
  { page: 'services', label: 'Services' },
  { page: 'jobs', label: 'Jobs' },
  { page: 'locations', label: 'Locations' },
  { page: 'contact', label: 'Contact' }
];

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const country = countryFromPath(location.pathname);
  const { global: g, locations, loaded } = useSite();
  const logoSrc = g.logo || '/assets/logo.png';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* closing: after a link, on Escape, or when the window becomes wide */
  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const onResize = () => { if (window.innerWidth > 900) setOpen(false); };
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('menu-open', open);
  }, [open]);

  /* a tap outside the open menu closes it */
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => {
      if (!e.target.closest('.nav-links') && !e.target.closest('.burger')) setOpen(false);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [open]);

  return (
    <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
      <div className="container nav-inner">
        <Link to={pagePath('', country)} className="brand">
          {loaded
            ? <img src={logoSrc} alt="STAR GROUP logo" />
            : <span className="spinner brand-spinner" role="status" aria-label="Loading" />}
          <span className="brand-text">STAR GROUP</span>
        </Link>

        <ul className={`nav-links${open ? ' open' : ''}`}>
          {LINKS.map((item) => (
            <li key={item.label}>
              <NavLink to={pagePath(item.page, country)} end={item.page === ''}>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="nav-cta">
          {!country && locations.length > 0 && <NavCountryPicker locations={locations} />}
          <ThemeToggle />
          <LanguageSwitch />
          <Link to={pagePath('jobs', country)} className="btn btn-gold">FIND A JOB</Link>
          <div
            className={`burger${open ? ' open' : ''}`}
            role="button"
            tabIndex={0}
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setOpen((value) => !value);
              }
            }}
          >
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>
    </nav>
  );
}
