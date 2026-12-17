/*
|--------------------------------------------------------------------------
| LOCATIONS (countries and offices) — business logic
|--------------------------------------------------------------------------
*/
const { Location, now } = require('../models');
const { slugify, escapeRegex } = require('../utils/text');
const { COUNTRY_FLAGS } = require('../constants');

/* the same country, whatever the letter case */
const sameCountry = (name) => new RegExp(`^${escapeRegex(name)}$`, 'i');

function parseJSONArray(value) {
  if (Array.isArray(value)) return value;

  try {
    const parsed = JSON.parse(value || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

const cleanList = (value, max) => parseJSONArray(value)
  .map((url) => String(url || '').trim())
  .filter(Boolean)
  .slice(0, max);

function serialize(location) {
  if (!location) return null;

  return {
    ...location,
    isActive: Boolean(location.isActive),
    gallery: parseJSONArray(location.gallery),
    videos: parseJSONArray(location.videos),
    extraSections: parseJSONArray(location.extraSections),
    translations: location.translations || {}
  };
}

function normalizeFlag(country, storedFlag = '') {
  const value = String(storedFlag || '').trim();

  if ([...value].length >= 2 && /\p{Regional_Indicator}/u.test(value)) {
    return value;
  }

  const code = value.replace(/[^a-z]/gi, '').toUpperCase();

  if (code.length === 2) {
    return String.fromCodePoint(...[...code].map((char) => 127397 + char.charCodeAt(0)));
  }

  return COUNTRY_FLAGS[country] || '';
}

function normalize(body = {}) {
  const country = String(body.country || '').trim();

  return {
    country,
    displayName: String(body.displayName || '').trim(),
    flagEmoji: normalizeFlag(country, body.flagEmoji),
    email: String(body.email || '').trim(),
    phone: String(body.phone || '').trim(),
    specialty: String(body.specialty || '').trim(),
    imageUrl: String(body.imageUrl || '').trim(),
    bannerUrl: String(body.bannerUrl || '').trim(),
    cardSummary: String(body.cardSummary || '').trim(),
    overview: String(body.overview || '').trim(),
    industries: String(body.industries || '').trim(),
    requirements: String(body.requirements || '').trim(),
    benefits: String(body.benefits || '').trim(),
    visaProcess: String(body.visaProcess || '').trim(),
    salaryInfo: String(body.salaryInfo || '').trim(),
    address: String(body.address || '').trim(),
    website: String(body.website || '').trim(),
    gallery: cleanList(body.gallery, 24),
    videos: cleanList(body.videos, 24),
    extraSections: parseJSONArray(body.extraSections)
      .map((section) => ({
        title: String((section && section.title) || '').trim(),
        body: String((section && section.body) || '').trim(),
        media: cleanList(section && section.media, 24)
      }))
      .filter((section) => section.title || section.body || section.media.length)
      .slice(0, 20),
    translations:
      body.translations && typeof body.translations === 'object' && !Array.isArray(body.translations)
        ? Object.fromEntries(
          Object.entries(body.translations).filter(([code]) => /^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test(code))
        )
        : {},
    displayOrder: Number.isFinite(Number(body.displayOrder)) ? Number(body.displayOrder) : 0,
    isActive: body.isActive === false || body.isActive === 0 || body.isActive === '0' ? 0 : 1
  };
}

async function listActive() {
  const rows = await Location.find({ isActive: 1 }).sort({ displayOrder: 1, country: 1 }).lean();
  return rows.map(serialize);
}

async function listAll() {
  const rows = await Location.find().sort({ displayOrder: 1, country: 1 }).lean();
  return rows.map(serialize);
}

async function findActive(id) {
  const row = await Location.findOne({ id, isActive: 1 }).lean();
  return row ? serialize(row) : null;
}

async function findById(id) {
  return Location.findOne({ id }).lean();
}

/* a new location; { error, status } when the country is missing or already listed */
async function create(body) {
  const location = normalize(body);
  if (!location.country) return { error: 'Country is required.', status: 400 };

  if (await Location.exists({ country: sameCountry(location.country) })) {
    return { error: `"${location.country}" already exists as a location.`, status: 409 };
  }

  const baseId = slugify(`location-${location.country}`) || `location-${Date.now()}`;
  let id = baseId;
  let counter = 2;
  while (await Location.exists({ id })) {
    id = `${baseId}-${counter++}`;
  }

  await Location.create({ id, ...location, updatedAt: now() });
  return { location: serialize(await Location.findOne({ id }).lean()) };
}

async function update(id, body) {
  const existing = await findById(id);
  if (!existing) return { notFound: true };

  const location = normalize(body);
  if (!location.country) return { error: 'Country is required.', status: 400 };

  if (await Location.exists({ country: sameCountry(location.country), id: { $ne: id } })) {
    return { error: `"${location.country}" already exists as a location.`, status: 409 };
  }

  await Location.updateOne({ id }, { $set: { ...location, updatedAt: now() } });
  return { location: serialize(await Location.findOne({ id }).lean()) };
}

async function setActive(id, isActive) {
  const existing = await findById(id);
  if (!existing) return { notFound: true };

  await Location.updateOne({ id }, { $set: { isActive: isActive ? 1 : 0, updatedAt: now() } });
  return { location: serialize(await Location.findOne({ id }).lean()) };
}

async function remove(id) {
  const existing = await findById(id);
  if (!existing) return { notFound: true };

  await Location.deleteOne({ id });
  return {};
}

module.exports = {
  listActive, listAll, findActive, create, update, setActive, remove, normalize, serialize, sameCountry
};
