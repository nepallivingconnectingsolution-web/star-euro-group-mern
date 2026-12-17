/* CONTACT ENQUIRIES — HTTP layer */
const contacts = require('../services/contact.service');
const mailer = require('../services/mailer.service');
const { toId } = require('../utils/ids');

/* POST / — public contact form */
exports.create = async (req, res) => {
  const result = await contacts.create(req.body).catch((error) => {
    console.error('CONTACT FORM ERROR:', error);
    return null;
  });
  if (!result) {
    return res.status(500).json({ error: 'Unable to send your message right now. Please try again later.' });
  }
  if (result.error) return res.status(400).json({ error: result.error });

  return res.status(201).json({
    success: true,
    id: result.id,
    message: 'Your message has been sent successfully.'
  });
};

exports.list = async (req, res) => {
  try {
    res.json(await contacts.list());
  } catch (error) {
    console.error('CONTACT FETCH ERROR:', error);
    res.status(500).json({ error: 'Unable to load contact messages.' });
  }
};

exports.getOne = async (req, res) => {
  try {
    const contact = await contacts.findOne(toId(req.params.id));
    if (!contact) return res.status(404).json({ error: 'Enquiry not found.' });
    return res.json(contact);
  } catch (error) {
    console.error('CONTACT DETAIL ERROR:', error);
    return res.status(500).json({ error: 'Unable to load enquiry.' });
  }
};

exports.setStatus = async (req, res) => {
  try {
    const status = String(req.body.status || '').trim();
    const result = await contacts.setStatus(toId(req.params.id), status);

    if (result.error) return res.status(400).json({ error: result.error });
    if (!result.found) return res.status(404).json({ error: 'Enquiry not found.' });
    return res.json({ success: true, message: 'Enquiry status updated.' });
  } catch (error) {
    console.error('CONTACT STATUS ERROR:', error);
    return res.status(500).json({ error: 'Unable to update enquiry status.' });
  }
};

exports.reply = async (req, res) => {
  const subject = String(req.body.subject || '').trim();
  const message = String(req.body.message || '').trim();

  if (!subject || !message) {
    return res.status(400).json({ error: 'Subject and reply message are required.' });
  }

  try {
    const result = await contacts.reply(toId(req.params.id), subject, message);

    if (result.notFound) return res.status(404).json({ error: 'Enquiry not found.' });
    if (result.mailError) return res.status(502).json({ error: mailer.explainMailError(result.mailError) });
    return res.json({ success: true, message: 'Reply sent successfully.' });
  } catch (error) {
    console.error('CONTACT REPLY ERROR:', error);
    return res.status(500).json({ error: 'Unable to send the reply.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const removed = await contacts.remove(toId(req.params.id));
    if (!removed) return res.status(404).json({ error: 'Enquiry not found.' });
    return res.json({ success: true, message: 'Enquiry deleted successfully.' });
  } catch (error) {
    console.error('CONTACT DELETE ERROR:', error);
    return res.status(500).json({ error: 'Unable to delete enquiry.' });
  }
};
