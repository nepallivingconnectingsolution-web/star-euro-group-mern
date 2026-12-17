import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { I18nContext } from './i18nContext';
import { getLanguages, getLocations, getTranslations } from '../services/api/publicApi';
import { countryFromPath, toSlug } from '../utils/country';
import { isoFromFlagEmoji } from '../utils/flags';
import { flagFromCountry } from '../data/countries';
import { COUNTRY_LANGUAGE } from './countryLanguages';
import { FALLBACK_STRINGS } from './fallbackStrings';
import { setDictionary, setKnownLocations, onDictionaryChanged, pick, t } from './engine';
import { translatePage, watchPage } from './domTranslate';
import './i18nBase.css';

const POLL_MS = 15000;
const LS_LANG = 'star_lang';          // the visitor's choice (this tab)
const LS_DICT = 'star_i18n_';         // the texts of a language (kept in the browser)
const ENGLISH = { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', isDefault: true };

/* the fonts of the scripts that need them (same as the original site) */
const FONT_CSS = {
  hi: 'Noto+Sans+Devanagari:wght@400;500;600;700', ne: 'Noto+Sans+Devanagari:wght@400;500;600;700', mr: 'Noto+Sans+Devanagari:wght@400;500;600;700',
  ar: 'Noto+Sans+Arabic:wght@400;500;600;700', fa: 'Noto+Sans+Arabic:wght@400;500;600;700', ur: 'Noto+Sans+Arabic:wght@400;500;600;700',
  zh: 'Noto+Sans+SC:wght@400;500;700', ja: 'Noto+Sans+JP:wght@400;500;700', ko: 'Noto+Sans+KR:wght@400;500;700',
  th: 'Noto+Sans+Thai:wght@400;500;700', bn: 'Noto+Sans+Bengali:wght@400;500;700', ta: 'Noto+Sans+Tamil:wght@400;500;700',
  hy: 'Noto+Sans+Armenian:wght@400;500;600;700', mk: 'Noto+Sans:wght@400;500;600;700', ru: 'Inter+Tight:wght@400;500;700',
};
const FONT_FAMILY = {
  hi: "'Noto Sans Devanagari'", ne: "'Noto Sans Devanagari'", mr: "'Noto Sans Devanagari'",
  ar: "'Noto Sans Arabic'", fa: "'Noto Sans Arabic'", ur: "'Noto Sans Arabic'",
  zh: "'Noto Sans SC'", ja: "'Noto Sans JP'", ko: "'Noto Sans KR'",
  th: "'Noto Sans Thai'", bn: "'Noto Sans Bengali'", ta: "'Noto Sans Tamil'",
  hy: "'Noto Sans Armenian'", mk: "'Noto Sans'",
};

/* the languages offered: English, plus the language of the chosen country */
function computeLanguages(serverList, countryLang) {
  const source = Array.isArray(serverList) && serverList.length ? serverList : [ENGLISH];
  const english = source.find((l) => l.code === 'en') || ENGLISH;
  if (!countryLang || !countryLang.code || countryLang.code === 'en') return [english];
  const local = source.find((l) => l.code === countryLang.code)
    || { code: countryLang.code, name: countryLang.name, nativeName: countryLang.nativeName, dir: countryLang.dir || 'ltr', isDefault: false };
  return [english, local];
}

/* the office of a country (its name, and its flag) */
function officeOf(slug, offices) {
  if (!slug) return null;
  return (offices || []).find((loc) => toSlug(loc.country) === slug) || null;
}

/* the language of a country; its name is matched exactly, then without regard to capitals */
function countryLanguage(slug, offices) {
  const office = officeOf(slug, offices);
  if (!office) return null;
  if (COUNTRY_LANGUAGE[office.country]) return COUNTRY_LANGUAGE[office.country];
  const key = Object.keys(COUNTRY_LANGUAGE).find((k) => k.toLowerCase() === String(office.country).toLowerCase());
  return key ? COUNTRY_LANGUAGE[key] : null;
}

function countryIsoOf(slug, offices) {
  const office = officeOf(slug, offices);
  if (!office) return '';
  return isoFromFlagEmoji(flagFromCountry(office.country, office.flagEmoji));
}

const readSession = (key) => { try { return sessionStorage.getItem(key) || ''; } catch { return ''; } };
const writeSession = (key, value) => { try { sessionStorage.setItem(key, value); } catch { /* private mode */ } };
const removeSession = (key) => { try { sessionStorage.removeItem(key); } catch { /* ignore */ } };

function readCachedDictionary(code) {
  try { return JSON.parse(localStorage.getItem(LS_DICT + code) || 'null'); } catch { return null; }
}

function saveCachedDictionary(code, data) {
  try {
    localStorage.setItem(LS_DICT + code, JSON.stringify({ version: data.version, dir: data.dir, strings: data.strings }));
  } catch { /* quota exceeded */ }
}

function setDocumentLanguage(code, dir) {
  document.documentElement.setAttribute('lang', code);
  document.documentElement.setAttribute('dir', dir === 'rtl' ? 'rtl' : 'ltr');
  const base = String(code).split('-')[0];
  if (FONT_CSS[base] && !document.getElementById(`star-font-${base}`)) {
    const link = document.createElement('link');
    link.id = `star-font-${base}`;
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${FONT_CSS[base]}&display=swap`;
    document.head.appendChild(link);
  }
}

/* the script fonts, applied to the page when a language of that script is chosen */
function injectFontRules() {
  if (document.getElementById('star-i18n-fonts')) return;
  const rules = Object.keys(FONT_FAMILY).map((code) => {
    const sel = ['body', 'button', 'input', 'textarea', 'select', 'h1', 'h2', 'h3', 'h4']
      .map((tag) => `html[lang^='${code}'] ${tag}`).join(',');
    return `${sel}{font-family:${FONT_FAMILY[code]},'Inter Tight','Segoe UI',Arial,sans-serif;}`;
  }).join('');
  const style = document.createElement('style');
  style.id = 'star-i18n-fonts';
  style.textContent = rules;
  document.head.appendChild(style);
}

const dirOf = (code, list) => (list.find((l) => l.code === code) || {}).dir || 'ltr';

export default function LanguageProvider({ children }) {
  const location = useLocation();
  const slug = countryFromPath(location.pathname);
  const [serverList, setServerList] = useState(null);
  const [offices, setOffices] = useState(null);
  const [view, setView] = useState({ lang: 'en', dir: 'ltr', version: 0 });
  const mountedRef = useRef(false);
  const wantedRef = useRef('en');
  const langRef = useRef('en');
  const versionRef = useRef('');
  const latest = useRef({ slug, serverList, offices });
  const appliedSlug = useRef(slug);

  const languages = useMemo(
    () => computeLanguages(serverList, countryLanguage(slug, offices || [])),
    [serverList, offices, slug]
  );
  const countryIso = useMemo(() => countryIsoOf(slug, offices || []), [slug, offices]);

  useEffect(() => { latest.current = { slug, serverList, offices }; }, [slug, serverList, offices]);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  /* the page text is translated after each change of language or of its texts */
  useEffect(() => { translatePage(); }, [view.lang, view.version]);

  /* switches the page to a language: its dictionary, the direction, the fonts */
  const applyLanguage = useCallback((code, dir, strings) => {
    langRef.current = code;
    setDictionary(code, strings);
    setDocumentLanguage(code, dir);
    if (mountedRef.current) setView((v) => ({ lang: code, dir, version: v.version + 1 }));
  }, []);

  /* shows a language at once (from the browser's copy) and then with the newest texts from the server */
  const loadLanguage = useCallback((code, dirGuess) => {
    wantedRef.current = code;
    if (code === 'en') {
      applyLanguage('en', dirGuess, null);
      return Promise.resolve();
    }
    const fallback = FALLBACK_STRINGS[code] || {};
    const cached = readCachedDictionary(code);
    if (cached && cached.strings) applyLanguage(code, cached.dir || dirGuess, { ...fallback, ...cached.strings });
    else applyLanguage(code, dirGuess, { ...fallback });

    return getTranslations(code)
      .then((data) => {
        if (wantedRef.current !== code) return;
        saveCachedDictionary(code, data);
        if (langRef.current !== code || !cached || cached.version !== data.version) {
          applyLanguage(code, data.dir || dirGuess, { ...fallback, ...(data.strings || {}) });
        }
      })
      .catch((error) => {
        console.warn('Language load error:', error);
        if (wantedRef.current === code && langRef.current !== code) applyLanguage(code, dirGuess, { ...fallback });
      });
  }, [applyLanguage]);

  /* the list of languages and the offices come from the server; the language is then chosen */
  const loadLists = useCallback((first) => {
    const places = getLocations()
      .then((list) => {
        if (!mountedRef.current || !Array.isArray(list)) return [];
        setKnownLocations(list);
        setOffices(list);
        return list;
      })
      .catch(() => []);

    const offered = getLanguages()
      .then(async (data) => {
        if (!mountedRef.current) return undefined;
        const list = Array.isArray(data.languages) && data.languages.length ? data.languages : [ENGLISH];
        setServerList(list);
        const changed = data.version !== versionRef.current;
        versionRef.current = data.version;
        /* the first choice needs the offices (for the country's language): wait for them */
        const offices = first ? await places : (latest.current.offices || []);
        const countryLang = countryLanguage(latest.current.slug, offices);
        const current = computeLanguages(list, countryLang);

        if (first) {
          const fromUrl = new URLSearchParams(window.location.search).get('lang');
          const wanted = (fromUrl || readSession(LS_LANG) || '').toLowerCase();
          let code = 'en';
          if (wanted && current.some((l) => l.code === wanted)) code = wanted;
          else if (countryLang && current.some((l) => l.code === countryLang.code)) code = countryLang.code;
          return loadLanguage(code, dirOf(code, current));
        }
        if (!current.some((l) => l.code === langRef.current)) {
          /* the language was switched off by the admin: use the country's language or English */
          removeSession(LS_LANG);
          const code = countryLang && current.some((l) => l.code === countryLang.code) ? countryLang.code : 'en';
          return loadLanguage(code, dirOf(code, current));
        }
        if (changed && langRef.current !== 'en') return loadLanguage(langRef.current, dirOf(langRef.current, current));
        return undefined;
      })
      .catch((error) => {
        console.warn('Languages unavailable:', error);
        if (first) loadLanguage('en', 'ltr');
      });

    return Promise.all([offered, places]);
  }, [loadLanguage]);

  /* once: the first language, the periodic check for admin changes, and the DOM watch */
  useEffect(() => {
    injectFontRules();
    /* new machine translations: the page text, and the components that build text from the dictionary */
    onDictionaryChanged(() => {
      translatePage();
      if (mountedRef.current) setView((v) => ({ ...v, version: v.version + 1 }));
    });
    watchPage();
    loadLists(true);

    const poll = () => { if (!document.hidden) loadLists(false); };
    const timer = setInterval(poll, POLL_MS);
    const onVisible = () => { if (!document.hidden) loadLists(false); };
    window.addEventListener('focus', poll);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', poll);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [loadLists]);

  /* another country: the visitor's own choice stays; otherwise the country's language, else English */
  useEffect(() => {
    if (appliedSlug.current === slug) return;
    appliedSlug.current = slug;
    const countryLang = countryLanguage(slug, latest.current.offices || []);
    const list = computeLanguages(latest.current.serverList, countryLang);
    const saved = readSession(LS_LANG).toLowerCase();
    if (saved && list.some((l) => l.code === saved)) {
      if (saved !== langRef.current) loadLanguage(saved, dirOf(saved, list));
    } else if (countryLang && list.some((l) => l.code === countryLang.code)) {
      if (countryLang.code !== langRef.current) loadLanguage(countryLang.code, dirOf(countryLang.code, list));
    } else if (!list.some((l) => l.code === langRef.current)) {
      removeSession(LS_LANG);
      loadLanguage('en', 'ltr');
    }
  }, [slug, loadLanguage]);

  /* the visitor picks a language from the switcher */
  const setLanguage = useCallback((code) => {
    const chosen = String(code || '').toLowerCase();
    const target = languages.some((l) => l.code === chosen) ? chosen : 'en';
    writeSession(LS_LANG, target);
    loadLanguage(target, dirOf(target, languages));
  }, [languages, loadLanguage]);

  const value = useMemo(() => ({
    lang: view.lang,
    dir: view.dir,
    languages,
    countryIso,
    setLanguage,
    pick,
    t,
  }), [view, languages, countryIso, setLanguage]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
