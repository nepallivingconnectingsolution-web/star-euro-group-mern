/* LOCATIONS (countries and offices) — HTTP layer */
const locations = require('../services/locations.service');

/* runs one handler with a shared error answer */
const guard = (label, message, action) => async (req, res) => {
  try {
    await action(req, res);
  } catch (error) {
    console.error(`${label} error:`, error);
    res.status(500).json({ error: message });
  }
};

/* the service's { error, status } / { notFound } answers */
function reply(res, result, status = 200) {
  if (result.notFound) return res.status(404).json({ error: 'Location not found.' });
  if (result.error) return res.status(result.status || 400).json({ error: result.error });
  return res.status(status).json(result.location);
}

exports.listActive = guard('GET /locations', 'Unable to load locations.', async (req, res) => {
  res.json(await locations.listActive());
});

exports.listAll = guard('GET /locations/admin/all', 'Unable to load locations.', async (req, res) => {
  res.json(await locations.listAll());
});

exports.getActive = guard('GET /locations/:id', 'Unable to load location.', async (req, res) => {
  const location = await locations.findActive(req.params.id);
  if (!location) return res.status(404).json({ error: 'Location not found.' });
  return res.json(location);
});

exports.create = guard('POST /locations', 'Unable to create location.', async (req, res) => {
  reply(res, await locations.create(req.body), 201);
});

exports.update = guard('PUT /locations/:id', 'Unable to update location.', async (req, res) => {
  reply(res, await locations.update(req.params.id, req.body));
});

exports.setStatus = guard('PATCH /locations/:id/status', 'Unable to update location status.', async (req, res) => {
  reply(res, await locations.setActive(req.params.id, Boolean(req.body.isActive)));
});

exports.remove = guard('DELETE /locations/:id', 'Unable to delete location.', async (req, res) => {
  const result = await locations.remove(req.params.id);
  if (result.notFound) return res.status(404).json({ error: 'Location not found.' });
  return res.json({ success: true, message: 'Location deleted successfully.' });
});
