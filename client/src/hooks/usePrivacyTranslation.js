import { useEffect } from 'react';

/*
 * The privacy policy in the visitor's language. The English text stays in the page
 * (data-pp elements); a language's strings are loaded from public/js/privacy-i18n/<code>.js.
 * Text is written with DOM calls only, so a translation cannot inject markup.
 */
const SUPPORTED = new Set(['hi', 'ar', 'ne', 'zh', 'de', 'el', 'ro', 'ru', 'bs', 'mk', 'hy', 'sr', 'cnr']);
const SAFE_HREF = /^(mailto:[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+|\/[A-Za-z0-9\-_/]*)$/;
const TOKEN = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

export function usePrivacyTranslation(rootRef, lang, html) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !html) return undefined;

    const nodes = Array.from(root.querySelectorAll('[data-pp]'));
    const englishTitle = document.title;
    /* keep a copy of the English so it can be put back exactly */
    const originals = new Map(nodes.map((el) => [el, Array.from(el.childNodes).map((n) => n.cloneNode(true))]));
    const restoreEl = (el) => el.replaceChildren(...originals.get(el).map((n) => n.cloneNode(true)));
    let cancelled = false;

    if (!SUPPORTED.has(lang)) {
      nodes.forEach(restoreEl);
      document.title = englishTitle;
      return undefined;
    }

    loadStrings(lang).then((strings) => {
      if (cancelled) return;
      if (!strings) {
        nodes.forEach(restoreEl);
        document.title = englishTitle;
        return;
      }
      nodes.forEach((el) => {
        const key = el.getAttribute('data-pp');
        if (Object.prototype.hasOwnProperty.call(strings, key) && typeof strings[key] === 'string') {
          renderText(el, strings[key]);
        } else {
          restoreEl(el);
        }
      });
      if (typeof strings.title === 'string') document.title = `${strings.title} | STAR GROUP`;
    });

    return () => { cancelled = true; };
  }, [rootRef, lang, html]);
}

function loadStrings(code) {
  const store = (window.STAR_PP_I18N = window.STAR_PP_I18N || {});
  if (store[code]) return Promise.resolve(store[code]);
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = `/js/privacy-i18n/${code}.js`;
    script.async = true;
    script.onload = () => resolve(store[code] || null);
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
}

/* **bold** and [label](link) are understood; links only to mailto: addresses or same-site paths */
function renderText(el, text) {
  const str = String(text);
  const parts = [];
  let last = 0;
  let match;
  TOKEN.lastIndex = 0;
  while ((match = TOKEN.exec(str))) {
    if (match.index > last) parts.push(document.createTextNode(str.slice(last, match.index)));
    if (match[1] !== undefined) {
      const strong = document.createElement('strong');
      strong.textContent = match[1];
      parts.push(strong);
    } else if (SAFE_HREF.test(match[3])) {
      const a = document.createElement('a');
      a.textContent = match[2];
      a.setAttribute('href', match[3]);
      parts.push(a);
    } else {
      parts.push(document.createTextNode(match[2]));
    }
    last = TOKEN.lastIndex;
  }
  if (last < str.length) parts.push(document.createTextNode(str.slice(last)));
  el.replaceChildren(...parts);
}
