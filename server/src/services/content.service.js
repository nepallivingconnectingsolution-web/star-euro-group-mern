/*
|--------------------------------------------------------------------------
| WEBSITE CMS — business logic
|--------------------------------------------------------------------------
| Page texts and global settings. Each country can have its own version of
| a page or setting, stored under a key like "home__country__greece".
|
| Two kinds of page content are accepted:
|   1. Legacy content:    { "heroTitle": "...", "heroText": "..." }
|   2. Structured content: { "page": {}, "sections": [], "settings": {}, "legacyContent": {} }
*/
const { SiteContent, SiteSetting } = require('../models');
const { DEFAULT_PAGES } = require('./content-defaults.service');

const ALLOWED_PAGES = new Set([
  'home',
  'about',
  'services',
  'jobs',
  'locations',
  'contact',
  'job-detail',
  'privacy-policy',
  'footer'
]);

/* Contact details a country leaves empty are taken from the master website. */
const INHERITED_WHEN_EMPTY = new Set([
  'phone', 'whatsapp', 'email', 'address', 'employerEmail', 'candidateEmail', 'footerText',
  'mapTitle', 'mapHeight', 'mapEmbed', 'mapLink', 'ctaText', 'ctaImage'
]);

/* ---------------------------- helpers ---------------------------- */

const isValidPage = (page) => ALLOWED_PAGES.has(page);

function normalizeCountrySlug(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const scopedPageKey = (page, countrySlug) => (countrySlug ? `${page}__country__${countrySlug}` : page);
const scopedSettingKey = (key, countrySlug) => (countrySlug ? `${key}__country__${countrySlug}` : key);

function withoutEmpty(values) {
  return Object.fromEntries(
    Object.entries(values || {}).filter(([key, value]) => value !== '' || !INHERITED_WHEN_EMPTY.has(key))
  );
}

function parseJson(value, fallback = null) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'object') return value;
  if (typeof value !== 'string') return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

/* the global settings, with the country's own values placed over them */
function buildScopedSettings(rows, countrySlug, forPublic = false) {
  const settings = {};
  const countrySuffix = countrySlug ? `__country__${countrySlug}` : '';
  const countryOverrides = {};

  rows.forEach((row) => {
    const k = String(row.key || '');
    const parsed = parseJson(row.value, row.value);
    if (k.includes('__country__')) {
      if (countrySuffix && k.endsWith(countrySuffix)) {
        const baseKey = k.slice(0, -countrySuffix.length);
        countryOverrides[baseKey] = parsed;
      }
      return;
    }
    settings[k] = parsed;
  });

  if (countrySlug) {
    Object.keys(countryOverrides).forEach((baseKey) => {
      if (
        baseKey === 'pageExtras' &&
        settings[baseKey] && typeof settings[baseKey] === 'object' &&
        countryOverrides[baseKey] && typeof countryOverrides[baseKey] === 'object'
      ) {
        const master = settings[baseKey];
        const ovr = countryOverrides[baseKey];
        settings[baseKey] = {
          ...master,
          ...ovr,
          global: { ...(master.global || {}), ...(forPublic ? withoutEmpty(ovr.global) : ovr.global || {}) },
          pages: { ...(master.pages || {}), ...(ovr.pages || {}) }
        };
      } else {
        settings[baseKey] = countryOverrides[baseKey];
      }
    });
  }

  return settings;
}

const isStructured = (value) => Boolean(
  value && typeof value === 'object' && (value.page || value.sections || value.settings || value.legacyContent)
);

/* the structured form of a payload; accepts structured objects, or a JSON string */
function structure(source) {
  return {
    page: source.page || {},
    sections: Array.isArray(source.sections) ? source.sections : [],
    settings: source.settings && typeof source.settings === 'object' ? source.settings : {},
    legacyContent: source.legacyContent || null
  };
}

/*
 * Accepts either a structured payload, the old dashboard's { content: "JSON" }
 * or a plain object. Always returns the structured form.
 */
function normalizePayload(body) {
  if (isStructured(body)) return structure(body);

  if (body && typeof body.content === 'string') {
    const parsed = parseJson(body.content, null);
    if (isStructured(parsed)) return structure(parsed);
    return { page: {}, sections: [], settings: {}, legacyContent: parsed || {} };
  }

  return { page: {}, sections: [], settings: {}, legacyContent: {} };
}

/* ---------------------------- public ---------------------------- */

async function publicSettings(countryParam) {
  const rows = await SiteSetting.find().sort({ key: 1 }).lean();
  const countrySlug = normalizeCountrySlug(countryParam);
  const settings = buildScopedSettings(rows, countrySlug, true);
  const hasCountryOverrides = Boolean(
    countrySlug && rows.some((r) => String(r.key || '').endsWith(`__country__${countrySlug}`))
  );
  return { isCountryOverride: hasCountryOverrides, settings };
}

/* null for an unknown page; otherwise the page as the website shows it */
async function publicPage(rawPage, countryParam) {
  const page = String(rawPage || '').trim().toLowerCase();
  if (!isValidPage(page)) return null;

  const countrySlug = normalizeCountrySlug(countryParam);
  const countryRow = countrySlug
    ? await SiteContent.findOne({ page: scopedPageKey(page, countrySlug) }).lean()
    : null;
  const row = countryRow || await SiteContent.findOne({ page }).lean();

  /* no content yet: the starting text */
  if (!row) {
    return {
      updatedAt: null,
      body: {
        success: true,
        isCountryOverride: false,
        page: { slug: page },
        sections: [],
        settings: {},
        legacyContent: DEFAULT_PAGES[page] || {},
        updatedAt: null
      }
    };
  }

  const parsed = parseJson(row.content, {});

  /* new structured CMS content: the global settings are merged in */
  if (isStructured(parsed)) {
    const settingsRows = await SiteSetting.find().sort({ key: 1 }).lean();
    const globalSettings = {};
    settingsRows.forEach((setting) => {
      globalSettings[setting.key] = parseJson(setting.value, setting.value);
    });

    const pageData = { slug: page, ...(parsed.page || {}) };
    /* contact page: the admin controls hero, timeline, details, form labels and blocks */
    if (page === 'contact') pageData.cmsControlled = true;

    return {
      updatedAt: row.updatedAt,
      body: {
        success: true,
        isCountryOverride: Boolean(countrySlug && countryRow),
        page: pageData,
        sections: Array.isArray(parsed.sections) ? parsed.sections : [],
        settings: { ...globalSettings, ...(parsed.settings || {}) },
        legacyContent: parsed.legacyContent || {},
        updatedAt: row.updatedAt
      }
    };
  }

  /* legacy content */
  return {
    updatedAt: row.updatedAt,
    body: {
      success: true,
      page: { slug: page },
      sections: [],
      settings: {},
      legacyContent: parsed || {},
      updatedAt: row.updatedAt
    }
  };
}

/* ---------------------------- admin ---------------------------- */

async function allPages() {
  const rows = await SiteContent.find().sort({ page: 1 }).lean();
  return rows.map((row) => ({
    page: row.page,
    content: JSON.stringify(row.content || {}),
    data: parseJson(row.content, {}),
    updatedAt: row.updatedAt
  }));
}

async function adminSettings(countryParam) {
  const rows = await SiteSetting.find().sort({ key: 1 }).lean();
  const countrySlug = normalizeCountrySlug(countryParam);
  return { settings: buildScopedSettings(rows, countrySlug), rows };
}

/* saves each setting; JSON text is stored as a real object */
async function saveSettings(incoming, countryParam) {
  const countrySlug = normalizeCountrySlug(countryParam);
  const now = new Date().toISOString();

  const changes = Object.entries(incoming)
    .filter(([key]) => key.trim())
    .map(([key, value]) => ({
      updateOne: {
        filter: { key: scopedSettingKey(key.trim(), countrySlug) },
        update: { $set: { value: parseJson(value, value), updatedAt: now } },
        upsert: true
      }
    }));

  if (changes.length) await SiteSetting.bulkWrite(changes);
  return { updatedAt: now };
}

async function deleteSetting(key) {
  await SiteSetting.deleteOne({ key });
}

/* the admin's view of one page; null for an unknown page */
async function adminPage(rawPage, countryParam) {
  const page = String(rawPage || '').trim().toLowerCase();
  if (!isValidPage(page)) return null;

  const countrySlug = normalizeCountrySlug(countryParam);
  const countryRow = countrySlug
    ? await SiteContent.findOne({ page: scopedPageKey(page, countrySlug) }).lean()
    : null;
  const row = countryRow || await SiteContent.findOne({ page }).lean();

  if (!row) {
    return {
      success: true,
      page: { slug: page },
      sections: [],
      settings: {},
      legacyContent: DEFAULT_PAGES[page] || {},
      content: '',
      updatedAt: null
    };
  }

  const parsed = parseJson(row.content, {});
  return {
    success: true,
    page: { slug: page, ...(parsed.page || {}) },
    sections: Array.isArray(parsed.sections) ? parsed.sections : [],
    settings: parsed.settings || {},
    legacyContent: parsed.legacyContent || (!parsed.page && !parsed.sections ? parsed : {}),
    content: JSON.stringify(row.content || {}),
    updatedAt: row.updatedAt
  };
}

/* null for an unknown page; otherwise saves it and returns what was stored */
async function savePage(rawPage, body, countryParam) {
  const page = String(rawPage || '').trim().toLowerCase();
  if (!isValidPage(page)) return null;

  const payload = normalizePayload(body || {});
  /* always force the actual route page */
  payload.page = { ...(payload.page || {}), slug: page };

  const countrySlug = normalizeCountrySlug(countryParam);
  const now = new Date().toISOString();

  await SiteContent.updateOne(
    { page: scopedPageKey(page, countrySlug) },
    { $set: { content: payload, updatedAt: now } },
    { upsert: true }
  );

  return { page, data: payload, updatedAt: now };
}

/* null for an unknown page; removes editable CMS data only, never the HTML pages */
async function deletePage(rawPage, countryParam) {
  const page = String(rawPage || '').trim().toLowerCase();
  if (!isValidPage(page)) return null;

  /* in a country's view, remove only that country's version */
  await SiteContent.deleteOne({ page: scopedPageKey(page, normalizeCountrySlug(countryParam)) });
  return {};
}

module.exports = {
  isValidPage, normalizeCountrySlug, publicSettings, publicPage, allPages, adminSettings,
  saveSettings, deleteSetting, adminPage, savePage, deletePage, defaults: () => DEFAULT_PAGES
};
