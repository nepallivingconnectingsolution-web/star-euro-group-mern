/*
 * The translation engine of the public site (a port of the original js/i18n.js).
 * It looks up the English text of the page in the dictionary of the chosen
 * language and works out the translation of text that is not in it exactly
 * (symbols around it, a changing country name, a number, a list of parts).
 * Texts that are still unknown are sent to the server for machine translation.
 */
import { flagFromCountry } from '../data/countries';
import { isoFromFlagEmoji } from '../utils/flags';
import { translateTexts } from '../services/api/publicApi';

/* v2: the old copies held word-by-word translations of headings, so browsers start afresh */
const LS_AUTO = 'star_i18n_auto2_';
const MAX_TRIES = 6;

let dict = null;               // null => the page is shown in English
let lang = 'en';
let knownLocations = [];       // the offices (their country names are known to the engine)
let lowerCache = null;
let tplCache = null;
let regionCache = null;
const pendingAuto = new Set();
const failedAuto = new Map();  // text -> { tries, nextAt }
let autoTimer = null;
let retryTimer = null;
let autoInFlight = false;
let onChange = () => {};        // called when auto-translated texts arrive

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

export const getLang = () => lang;
export const hasDictionary = () => dict !== null;

/* the dictionary of the chosen language (null for English) */
export function setDictionary(code, strings) {
  lang = code;
  pendingAuto.clear();
  failedAuto.clear();
  clearTimeout(autoTimer); autoTimer = null;
  clearTimeout(retryTimer); retryTimer = null;
  dict = code === 'en' ? null : { ...getCachedAuto(code), ...(strings || {}) };
}

export function setKnownLocations(list) { knownLocations = Array.isArray(list) ? list : []; }
export function onDictionaryChanged(handler) { onChange = handler; }

/* ---------- saved auto translations (kept in the browser) ---------- */
function getCachedAuto(code) {
  try {
    const parsed = JSON.parse(localStorage.getItem(LS_AUTO + code) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch { return {}; }
}

function saveCachedAuto(code, additions) {
  if (!additions || !Object.keys(additions).length) return;
  try {
    localStorage.setItem(LS_AUTO + code, JSON.stringify({ ...getCachedAuto(code), ...additions }));
  } catch { /* quota exceeded */ }
}

/* ---------- lookup ---------- */
function lookup(text) {
  if (!dict) return null;
  const key = norm(text);
  if (!key) return null;
  return lookupKey(key, 0);
}

const LEAD_SYMBOLS = /^([/\-–—•|:✓✔☑★☆►▶›»→←·\s]+)(.+)$/;
const TRAIL_SYMBOLS = /^(.+?)(\s*[→←›»:·•|]+)$/;
const TAIL_CONTACT = /^(.*?\S)\s+([\w.+-]+@[\w-]+(?:\.[\w-]+)+|https?:\/\/\S+|\+?\d[\d\s().-]{5,}\d)$/;

function lookupKey(key, depth) {
  if (hasOwn(dict, key)) return dict[key];
  if (depth > 3) return null;
  let m;
  let out;

  /* "/ About Us", "✓ Candidate screening" — keep the leading symbols */
  m = key.match(LEAD_SYMBOLS);
  if (m) {
    out = lookupKey(m[2], depth + 1);
    if (out != null) return `${m[1].trim()} ${out}`;
  }
  /* "Contact Us →", "Phone:" — keep the trailing symbols */
  m = key.match(TRAIL_SYMBOLS);
  if (m) {
    out = lookupKey(m[1], depth + 1);
    if (out != null) return out + m[2];
  }

  /* same text with / without the final full stop */
  out = periodVariant(key);
  if (out != null) return out;

  /* same text in other letter case ("CAREERS" -> "Careers") */
  out = caseVariant(key);
  if (out != null) return out;

  /* "Please share your CV to info@example.com" — e-mail / link / phone at the end */
  m = key.match(TAIL_CONTACT);
  if (m) {
    out = lookupKey(m[1], depth + 1);
    if (out != null) return `${out} ${m[2]}`;
  }

  /* "STAR GROUP ROMANIA is a licensed ..." — translate the text and put the country back */
  out = brandCountry(key, depth);
  if (out != null) return out;

  /* a changing country name: "Connecting Greece Employers" matches "Connecting {country} Employers" */
  const templates = getTemplates();
  for (let i = 0; i < templates.length; i += 1) {
    const tm = templates[i].re.exec(key);
    if (!tm) continue;
    /* short templates ("Careers in {country}") only when it really is a country */
    if (templates[i].short && !isCountry(tm[1])) continue;
    return templates[i].val.split('{country}').join(countryName(tm[1]));
  }

  /* a country name on its own ("Greece", "📍 Poland") */
  return countryOnly(key);
}

function periodVariant(key) {
  if (/\.$/.test(key)) {
    const base = key.slice(0, -1).trim();
    if (base && hasOwn(dict, base)) return addStop(dict[base]);
    return null;
  }
  if (hasOwn(dict, `${key}.`)) return String(dict[`${key}.`]).replace(/[.։。]$/, '');
  return null;
}

function addStop(v) {
  if (/[.!?։。؟]$/.test(v)) return v;
  return v + (lang === 'hy' ? '։' : '.');
}

const isAllUpper = (s) => /[A-Z]/.test(s) && s === s.toUpperCase();

function upperIn(v) {
  try { return String(v).toLocaleUpperCase(lang); } catch { return String(v).toUpperCase(); }
}

function lowerIndex() {
  const size = Object.keys(dict).length;
  if (lowerCache && lowerCache.dict === dict && lowerCache.size === size) return lowerCache.map;
  const map = {};
  Object.keys(dict).forEach((k) => {
    const lk = k.toLowerCase();
    if (!hasOwn(map, lk)) map[lk] = k;
  });
  lowerCache = { dict, size, map };
  return map;
}

function caseVariant(key) {
  const idx = lowerIndex();
  const lk = key.toLowerCase();
  if (!hasOwn(idx, lk)) return null;
  const val = dict[idx[lk]];
  return isAllUpper(key) && !isAllUpper(idx[lk]) ? upperIn(val) : val;
}

/* country names the site knows (offices and a few short forms) */
const COUNTRY_ALIASES = { uae: 'AE', 'u.a.e.': 'AE', 'dubai / uae': 'AE', bosnia: 'BA', macedonia: 'MK' };

function knownCountryNames() {
  const list = [];
  knownLocations.forEach((loc) => {
    if (loc && loc.country) list.push(String(loc.country));
    if (loc && loc.displayName) list.push(String(loc.displayName));
  });
  Object.keys(COUNTRY_ALIASES).forEach((a) => list.push(a));
  return list
    .filter((n, i, arr) => n && arr.indexOf(n) === i)
    .sort((a, b) => b.length - a.length);
}

function isCountry(name) {
  const clean = norm(name);
  if (!clean) return false;
  if (hasOwn(COUNTRY_ALIASES, clean.toLowerCase())) return true;
  return Boolean(countryIso(clean));
}

function brandCountry(key, depth) {
  const lowerKey = key.toLowerCase();
  const brand = 'star group ';
  const at = lowerKey.indexOf(brand);
  if (at < 0) return null;
  const names = knownCountryNames();
  for (let i = 0; i < names.length; i += 1) {
    const name = names[i];
    const start = at + brand.length;
    if (lowerKey.substr(start, name.length) !== name.toLowerCase()) continue;
    const after = key.charAt(start + name.length);
    if (after && /[A-Za-z]/.test(after)) continue;
    const original = key.substr(start, name.length);
    const rest = `${key.slice(0, at)}STAR GROUP${key.slice(start + name.length)}`;
    const out = lookupKey(rest, depth + 1);
    if (out != null && out.indexOf('STAR GROUP') >= 0) {
      return out.replace('STAR GROUP', `STAR GROUP ${countryName(original)}`);
    }
    return null;
  }
  return null;
}

/* ---------- country names in the visitor's language ---------- */
const DISPLAY_LOCALE = { cnr: 'sr-Latn-ME', sr: 'sr-Cyrl-RS' };

function getRegionNames() {
  if (regionCache && regionCache.lang === lang) return regionCache.names;
  let names = null;
  try {
    if (window.Intl && Intl.DisplayNames) names = new Intl.DisplayNames([DISPLAY_LOCALE[lang] || lang], { type: 'region', fallback: 'none' });
  } catch { names = null; }
  regionCache = { lang, names };
  return names;
}

/* the two-letter code of a country (from its flag) */
export function countryIso(name) {
  const alias = COUNTRY_ALIASES[String(name || '').trim().toLowerCase()];
  if (alias) return alias;
  const flag = flagFromCountry(name, '');
  return isoFromFlagEmoji(flag).toUpperCase();
}

/* "Greece" -> "Ελλάδα", "GREECE" -> "ΕΛΛΑΔΑ"; unknown names stay as they are */
export function countryName(name) {
  const clean = norm(name);
  if (!dict || lang === 'en' || !clean) return clean || name;
  const upper = isAllUpper(clean);
  let out = hasOwn(dict, clean) ? dict[clean] : null;
  if (out == null) {
    const idx = lowerIndex();
    const lk = clean.toLowerCase();
    if (hasOwn(idx, lk)) out = dict[idx[lk]];
  }
  if (out == null) {
    const iso = countryIso(clean);
    const rn = iso && getRegionNames();
    if (rn) {
      try {
        const viaIntl = rn.of(iso);
        if (viaIntl && viaIntl !== iso) out = viaIntl;
      } catch { /* fall through */ }
    }
  }
  if (out == null) return clean;
  return upper ? upperIn(out) : out;
}

/* a country name on its own, with symbols around it: "📍 Poland", "Greece:" */
function countryOnly(key) {
  const m = key.match(/^([^A-Za-z0-9]*)([A-Za-z][A-Za-z .&'\-/]{1,40}?)([^A-Za-z0-9]*)$/);
  if (!m) return null;
  const iso = countryIso(m[2]);
  if (!iso) return null;
  const out = countryName(m[2]);
  if (out === m[2]) return null;
  return m[1] + out + m[3];
}

/* "3 Vacancies" -> key "{na} Vacancies" so one translation serves every number */
const SLOTS = 'abcd';
function numTemplate(key) {
  if (!/\d/.test(key) || !/[A-Za-z]{2,}/.test(key)) return null;
  const nums = [];
  const tpl = key.replace(/\d+/g, (d) => {
    if (nums.length > 3) return d;
    nums.push(d);
    return `{n${SLOTS.charAt(nums.length - 1)}}`;
  });
  if (!nums.length || nums.length > 4) return null;
  return { key: tpl, nums };
}

function fillNums(str, nums) {
  let out = str;
  nums.forEach((n, i) => { out = out.split(`{n${SLOTS.charAt(i)}}`).join(n); });
  return out;
}

function getTemplates() {
  const size = Object.keys(dict).length;
  if (tplCache && tplCache.dict === dict && tplCache.size === size) return tplCache.list;
  const list = [];
  Object.keys(dict).forEach((k) => {
    if (k.indexOf('{country}') < 0) return;
    /* short templates are used only when the changing part is a real country */
    const short = k.split('{country}').join('').length < 20;
    const parts = k.split('{country}').map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    try { list.push({ re: new RegExp(`^${parts.join('(.+?)')}$`), val: dict[k], short }); } catch { /* skip */ }
  });
  /* longer (more specific) templates first */
  list.sort((a, b) => b.re.source.length - a.re.source.length);
  tplCache = { dict, size, list };
  return list;
}

/* ---------- auto translation of unknown texts ---------- */
function shouldAutoTranslate(key) {
  if (!key || key.length < 2 || key.length > 1800) return false;
  if (!/[a-zA-Z]/.test(key)) return false;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(key)) return false;
  if (/^https?:\/\//i.test(key)) return false;
  if (/^[+\d\s().\-–—/:|%]+$/.test(key)) return false;
  return true;
}

function queueAuto(key) {
  if (!dict || lang === 'en' || !key) return;
  if (hasOwn(dict, key)) return;
  if (pendingAuto.has(key)) return;
  const f = failedAuto.get(key);
  if (f && (f.tries >= MAX_TRIES || f.nextAt > Date.now())) return;
  if (!shouldAutoTranslate(key)) return;
  pendingAuto.add(key);
  if (!autoTimer && !autoInFlight) autoTimer = setTimeout(flushAuto, 80);
}

/* texts that could not be translated wait a while, then are tried again */
function markFailed(items) {
  let soonest = 0;
  items.forEach((k) => {
    const f = failedAuto.get(k) || { tries: 0, nextAt: 0 };
    f.tries += 1;
    f.nextAt = Date.now() + Math.min(60000, 2500 * (2 ** (f.tries - 1)));
    failedAuto.set(k, f);
    if (f.tries < MAX_TRIES && (!soonest || f.nextAt < soonest)) soonest = f.nextAt;
  });
  if (soonest && !retryTimer) {
    retryTimer = setTimeout(() => {
      retryTimer = null;
      requeueFailed();
    }, Math.max(500, soonest - Date.now()));
  }
}

function requeueFailed() {
  let again = false;
  failedAuto.forEach((f, k) => {
    if (f.tries < MAX_TRIES && f.nextAt <= Date.now() && !pendingAuto.has(k) && !(dict && hasOwn(dict, k))) {
      pendingAuto.add(k);
      again = true;
    }
  });
  if (again && !autoTimer && !autoInFlight) autoTimer = setTimeout(flushAuto, 50);
}

function flushAuto() {
  autoTimer = null;
  if (autoInFlight || !dict || lang === 'en' || !pendingAuto.size) return;
  const targetLang = lang;
  const batch = [...pendingAuto].slice(0, 40);
  batch.forEach((item) => pendingAuto.delete(item));
  if (!batch.length) return;
  autoInFlight = true;

  translateTexts(targetLang, batch)
    .then((data) => {
      if (lang !== targetLang || !dict) return;
      const map = (data && data.translations) || {};
      let count = 0;
      Object.keys(map).forEach((k) => {
        if (map[k]) {
          dict[k] = map[k];
          failedAuto.delete(k);
          count += 1;
        }
      });
      const failed = batch.filter((k) => !map[k]);
      if (failed.length) markFailed(failed);
      if (count > 0) {
        saveCachedAuto(targetLang, map);
        onChange();
      }
    })
    .catch(() => {
      if (lang === targetLang) markFailed(batch);
    })
    .finally(() => {
      autoInFlight = false;
      if (pendingAuto.size && lang === targetLang && dict) autoTimer = setTimeout(flushAuto, 120);
    });
}

/* ---------- translating a text ---------- */
/* the dictionary text, also for texts with numbers */
function resolveText(key) {
  const hit = lookup(key);
  if (hit != null) return hit;
  const nt = numTemplate(key);
  if (nt) {
    const nh = lookup(nt.key);
    if (nh != null) return fillNums(nh, nt.nums);
  }
  return null;
}

/* parts that need no translation: acronyms (CV), numbers, e-mails, links */
const keepAsIs = (part) => /^[A-Z0-9]{2,5}$/.test(part) || !shouldAutoTranslate(part);

/*
 * Lists: "2+ years welding • Food • Accommodation" and "Passport, CV, Experience Certificate".
 * " • " and " | " lists are always split; comma lists only when every part is known.
 */
const SEGMENT_SEPS = [' • ', ' | ', ', '];

function translateSegments(key) {
  for (let s = 0; s < SEGMENT_SEPS.length; s += 1) {
    const sep = SEGMENT_SEPS[s];
    if (key.indexOf(sep) <= 0) continue;
    const parts = key.split(sep);
    const missing = [];
    const outParts = parts.map((p) => {
      const clean = norm(p);
      if (!clean) return p;
      let t = resolveText(clean);
      if (t == null && keepAsIs(clean)) t = clean;
      if (t == null) {
        const hit = countryOnly(clean);
        if (hit) t = hit;
      }
      if (t == null) missing.push(clean);
      return t == null ? clean : t;
    });
    if (!missing.length) {
      const outSep = sep === ', ' && lang === 'ar' ? '، ' : sep;
      return { text: outParts.join(outSep) };
    }
    if (sep === ' • ') {
      missing.forEach((p) => {
        const nt = numTemplate(p);
        queueAuto(nt ? nt.key : p);
      });
      return { pending: true };
    }
  }
  return null;
}

/* the translation of one text (the text itself when it is unknown) */
export function translateText(text) {
  const key = norm(text);
  let hit = resolveText(key);
  if (hit == null && dict && lang !== 'en') {
    const seg = translateSegments(key);
    if (seg && seg.text != null) hit = seg.text;
    else if (seg && seg.pending) return text;
  }
  if (hit == null) {
    if (dict && lang !== 'en') {
      const nt = numTemplate(key);
      queueAuto(nt ? nt.key : key);
    }
    return text;
  }
  const lead = String(text).match(/^\s*/)[0];
  const trail = String(text).match(/\s*$/)[0];
  return lead + hit + trail;
}

/* t("About {country}", { country: "Greece" }) */
export function t(key, vars) {
  let out = dict && hasOwn(dict, key) ? dict[key] : key;
  if (vars) {
    Object.keys(vars).forEach((name) => {
      out = out.split(`{${name}}`).join(vars[name]);
    });
  }
  return out;
}

/* a field of an office in the chosen language (the admin's translation, else the main text) */
export function pick(obj, field) {
  if (!obj) return '';
  const tr = obj.translations && obj.translations[lang];
  if (lang !== 'en' && tr && tr[field] != null && String(tr[field]).trim() !== '') return tr[field];
  return obj[field] == null ? '' : obj[field];
}

