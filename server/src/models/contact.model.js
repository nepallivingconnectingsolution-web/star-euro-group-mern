/* contacts: enquiries sent through the contact form */
const { defineModel, text, unique, stamps } = require('./base');

module.exports = defineModel('Contact', 'contacts', {
  id: { type: Number, required: true },
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  company: text,
  role: text,
  message: text,
  country: text,
  status: { type: String, default: 'new' }, /* new | read | replied | archived */
  notes: text,
  deletedAt: text,
  ...stamps
}, [[{ id: 1 }, unique], [{ createdAt: -1 }]]);
