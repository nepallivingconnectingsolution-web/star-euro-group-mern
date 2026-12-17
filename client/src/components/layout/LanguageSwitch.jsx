import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n/i18nContext';

const GLOBE = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.6 2.7 4 5.7 4 9s-1.4 6.3-4 9c-2.6-2.7-4-5.7-4-9s1.4-6.3 4-9z" />
  </svg>
);

/* the language menu in the header; the country's flag replaces the globe when a country is chosen */
export default function LanguageSwitch() {
  const { languages, lang, countryIso, setLanguage } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => { if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  if (languages.length < 2) return null;
  const current = languages.find((l) => l.code === lang);
  const flag = /^[a-z]{2}$/.test(countryIso.toLowerCase()) ? countryIso.toLowerCase() : '';

  return (
    <div ref={rootRef} className={`lang-switch notranslate${open ? ' open' : ''}`} data-no-i18n="">
      <button
        type="button"
        className="lang-btn"
        aria-haspopup="listbox"
        aria-label="Language"
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
      >
        {flag ? (
          <img className="lang-flag" src={`https://flagcdn.com/w40/${flag}.png`} srcSet={`https://flagcdn.com/w80/${flag}.png 2x`} alt="" width="20" height="14" aria-hidden="true" />
        ) : GLOBE}
        <span className="lang-label">{current ? current.nativeName : lang}</span>
        <svg className="lang-caret" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="2.4" />
        </svg>
      </button>
      <ul className="lang-menu" role="listbox">
        {languages.map((l) => (
          <li key={l.code}>
            <button
              type="button"
              role="option"
              className={l.code === lang ? 'active' : ''}
              onClick={() => { setOpen(false); setLanguage(l.code); }}
            >
              <span>{l.nativeName}</span>
              <small>{l.code}</small>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
