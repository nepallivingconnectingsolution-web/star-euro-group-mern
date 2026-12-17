import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../../i18n/i18nContext';
import { pagePath, toSlug } from '../../utils/country';
import FlagImage from '../common/FlagImage';
import '../../styles/countryPicker.css';

/*
 * Choosing a country. Countries are addresses here (/greece), so a choice opens that
 * country's pages. Two pieces, shown only while no country is chosen:
 *  - NavCountryPicker: a dropdown in the navbar
 *  - HeroCountryBar: the "Select Your Country" bar at the bottom of the home hero (every country)
 */

const GLOBE = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.6 2.7 4 5.7 4 9s-1.4 6.3-4 9c-2.6-2.7-4-5.7-4-9s1.4-6.3 4-9z" />
  </svg>
);

const CARET = (
  <svg className="sc-caret" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="2.4" />
  </svg>
);

const countryPath = (name) => pagePath('', toSlug(name));

export function NavCountryPicker({ locations }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('click', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div ref={ref} className={`sc-nav-select notranslate${open ? ' open' : ''}`} data-no-i18n>
      <button
        type="button"
        className="sc-nav-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('Select Country')}
        onClick={() => setOpen((value) => !value)}
      >
        {GLOBE}
        <span className="sc-nav-label">{t('Select Country')}</span>
        {CARET}
      </button>
      <ul className="sc-nav-menu" role="listbox">
        {locations.map((loc) => (
          <li key={loc.country}>
            <button
              type="button"
              role="option"
              onClick={() => { setOpen(false); navigate(countryPath(loc.country)); }}
            >
              <span className="sc-flag"><FlagImage country={loc.country} flagEmoji={loc.flagEmoji} size={40} /></span>
              <span>{loc.country}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HeroCountryBar({ locations }) {
  const { t } = useI18n();
  const navigate = useNavigate();

  return (
    <>
      <div className="sc-hero-bar-wrap notranslate" id="sc-hero-bar" data-no-i18n>
        <div className="sc-hero-bar">
          <div className="sc-hero-bar-head">
            <div className="sc-hero-bar-title">
              {GLOBE}
              <span>{t('Our Global Presence')}</span>
            </div>
            <div className="sc-hero-bar-sub">{t('Select Your Country')}</div>
          </div>
          <div className="sc-hero-bar-grid">
            {locations.map((loc) => (
              <button key={loc.country} type="button" className="sc-hero-card" onClick={() => navigate(countryPath(loc.country))}>
                <span className="sc-flag"><FlagImage country={loc.country} flagEmoji={loc.flagEmoji} size={80} /></span>
                <span className="sc-hero-card-label">{loc.country} &#8250;</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
