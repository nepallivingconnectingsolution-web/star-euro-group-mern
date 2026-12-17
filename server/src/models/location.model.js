/* locations: the countries and offices shown on the website */
const { defineModel, text, unique, stamps, Mixed } = require('./base');

module.exports = defineModel('Location', 'locations', {
  id: { type: String, required: true },
  country: { type: String, required: true },
  displayName: text,
  flagEmoji: text,
  email: text,
  phone: text,
  specialty: text,
  imageUrl: text,
  bannerUrl: text,
  cardSummary: text,
  overview: text,
  industries: text,
  requirements: text,
  benefits: text,
  visaProcess: text,
  salaryInfo: text,
  address: text,
  website: text,
  gallery: { type: [String], default: [] },
  videos: { type: [String], default: [] },
  extraSections: { type: [Mixed], default: [] },  /* [{ title, body, media: [] }] */
  translations: { type: Mixed, default: () => ({}) }, /* { el: { overview: "..." } } */
  displayOrder: { type: Number, default: 0 },
  isActive: { type: Number, default: 1 },
  ...stamps
}, [[{ id: 1 }, unique], [{ isActive: 1, displayOrder: 1 }]]);
