/* LANGUAGES — HTTP layer */
const languages = require('../services/languages.service');

const noCache = (res) => res.setHeader('Cache-Control', 'no-store');

/* runs one handler; any unexpected error gets the handler's own message */
const guard = (label, message, action) => async (req, res) => {
  try {
    await action(req, res);
  } catch (error) {
    console.error(`${label} error:`, error);
    res.status(500).json({ error: message });
  }
};

const notFound = (res) => res.status(404).json({ error: 'Language not found.' });
const codeOf = (req) => String(req.params.code || '').toLowerCase();

/* ---------------------------------- PUBLIC ---------------------------------- */

exports.listActive = guard('GET /languages', 'Unable to load languages.', async (req, res) => {
  noCache(res);
  res.json(await languages.listActive());
});

exports.dictionary = guard('GET /languages/:code/translations', 'Unable to load translations.', async (req, res) => {
  noCache(res);
  const code = codeOf(req);
  if (!languages.CODE_RE.test(code)) return res.status(400).json({ error: 'Invalid language code.' });
  return res.json(await languages.dictionary(code));
});

exports.translate = guard('POST /languages/translate', 'Unable to translate texts.', async (req, res) => {
  noCache(res);
  const rawTexts = Array.isArray(req.body && req.body.texts) ? req.body.texts : [];
  res.json(await languages.translate((req.body && req.body.target) || '', rawTexts));
});

/* ---------------------------------- ADMIN ---------------------------------- */

exports.listAll = guard('GET /languages/admin/all', 'Unable to load languages.', async (req, res) => {
  noCache(res);
  res.json(await languages.listAll());
});

exports.strings = guard('GET /languages/admin/:code/strings', 'Unable to load translations.', async (req, res) => {
  noCache(res);
  const result = await languages.strings(codeOf(req));
  if (!result) return notFound(res);
  return res.json(result);
});

exports.saveStrings = guard('PUT /languages/admin/:code/strings', 'Unable to save translations.', async (req, res) => {
  const body = req.body && typeof req.body.strings === 'object' && req.body.strings ? req.body.strings : {};
  const result = await languages.saveStrings(codeOf(req), body);
  if (!result) return notFound(res);
  return res.json({ success: true, version: result.version });
});

exports.removeString = async (req, res) => {
  try {
    await languages.removeString(String(req.params.code || '').toLowerCase(), String(req.params.key || ''));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Unable to delete text.' });
  }
};

exports.add = guard('POST /languages', 'Unable to add language.', async (req, res) => {
  const result = await languages.add(req.body);
  if (result.error) return res.status(result.status).json({ error: result.error });
  return res.status(201).json(result.language);
});

exports.update = guard('PUT /languages/:code', 'Unable to update language.', async (req, res) => {
  const result = await languages.update(codeOf(req), req.body || {});
  if (!result) return notFound(res);
  if (result.error) return res.status(result.status).json({ error: result.error });
  return res.json(result.language);
});

exports.setDefault = guard('PATCH /languages/:code/default', 'Unable to set default language.', async (req, res) => {
  const ok = await languages.setDefault(codeOf(req));
  if (!ok) return notFound(res);
  return res.json({ success: true });
});

exports.remove = guard('DELETE /languages/:code', 'Unable to remove language.', async (req, res) => {
  const result = await languages.remove(codeOf(req));
  if (!result) return notFound(res);
  if (result.error) return res.status(result.status).json({ error: result.error });
  return res.json({ success: true });
});
