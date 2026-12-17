/* jobs: vacancies shown on the website and in the admin panel */
const { defineModel, text, unique, stamps } = require('./base');

module.exports = defineModel('Job', 'jobs', {
  id: { type: String, required: true },
  title: { type: String, required: true },
  country: { type: String, required: true },
  flagEmoji: text,
  vacancies: { type: Number, default: 1 },
  salary: text,
  extras: text,
  hours: text,
  experience: text,
  documents: text,
  deadline: text,
  employerInfo: text,
  status: { type: String, default: 'draft' }, /* draft | published | closed | archived */
  slug: text,
  summary: text,
  description: text,
  imagePath: text,
  featured: { type: Number, default: 0 },
  displayOrder: { type: Number, default: 0 },
  publishedAt: text,
  seoTitle: text,
  seoDescription: text,
  deletedAt: text,
  ...stamps
}, [
  [{ id: 1 }, unique],
  [{ slug: 1 }, { unique: true, partialFilterExpression: { slug: { $type: 'string' } } }],
  [{ status: 1, country: 1 }]
]);
