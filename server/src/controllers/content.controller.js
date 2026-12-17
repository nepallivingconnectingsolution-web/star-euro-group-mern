/* WEBSITE CMS — HTTP layer: page texts and global settings */
const content = require('../services/content.service');

/* the website must always receive the newest saved version */
const NO_CACHE = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
  Pragma: 'no-cache',
  Expires: '0'
};

const invalidPage = (res) => res.status(400).json({ success: false, message: 'Invalid website page.' });

/* sends the answer of a handler; `label` names the action in the log */
const guard = (label, message, action) => async (req, res) => {
  try {
    await action(req, res);
  } catch (error) {
    console.error(`[CONTENT] ${label}:`, error);
    res.status(500).json({ success: false, message });
  }
};

/* ---------------------------- public ---------------------------- */

exports.publicSettings = guard('Public settings failed', 'Failed to load website settings.', async (req, res) => {
  res.set(NO_CACHE);
  res.json({ success: true, ...(await content.publicSettings(req.query.country)) });
});

exports.publicPage = guard('Public get failed', 'Failed to load website content.', async (req, res) => {
  res.set(NO_CACHE);
  const result = await content.publicPage(req.params.page, req.query.country);
  if (!result) return invalidPage(res);
  if (result.updatedAt) res.set('X-CMS-Updated-At', result.updatedAt);
  return res.json(result.body);
});

/* ---------------------------- admin ---------------------------- */

exports.list = guard('Get all failed', 'Failed to load website content.', async (req, res) => {
  res.json({ success: true, pages: await content.allPages() });
});

exports.settings = guard('Admin settings failed', 'Failed to load website settings.', async (req, res) => {
  const { settings, rows } = await content.adminSettings(req.query.country);
  res.json({ success: true, settings, rows });
});

exports.saveSettings = guard('Settings save failed', 'Failed to save website settings.', async (req, res) => {
  const incoming = req.body && req.body.settings;
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
    return res.status(400).json({ success: false, message: 'Settings object is required.' });
  }

  const country = req.query.country || (req.body && req.body.country);
  const { updatedAt } = await content.saveSettings(incoming, country);
  return res.json({ success: true, message: 'Website settings saved successfully.', updatedAt });
});

exports.deleteSetting = guard('Setting delete failed', 'Failed to remove website setting.', async (req, res) => {
  const key = String(req.params.key || '').trim();
  if (!key) return res.status(400).json({ success: false, message: 'Setting key is required.' });

  await content.deleteSetting(key);
  return res.json({ success: true, message: 'Website setting removed.' });
});

exports.defaults = (req, res) => {
  res.json({ success: true, pages: content.defaults() });
};

exports.getPage = guard('Get page failed', 'Failed to load website content.', async (req, res) => {
  const result = await content.adminPage(req.params.page, req.query.country);
  if (!result) return invalidPage(res);
  return res.json(result);
});

exports.savePage = guard('Save failed', 'Failed to save website content.', async (req, res) => {
  const result = await content.savePage(req.params.page, req.body, req.query.country || (req.body && req.body.country));
  if (!result) return invalidPage(res);

  return res.json({
    success: true,
    message: 'Website content saved successfully.',
    page: result.page,
    data: result.data,
    updatedAt: result.updatedAt
  });
});

exports.deletePage = guard('Delete failed', 'Failed to remove page content.', async (req, res) => {
  const result = await content.deletePage(req.params.page, req.query.country);
  if (!result) return invalidPage(res);
  return res.json({ success: true, message: 'Editable page content removed.' });
});
