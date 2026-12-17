/*
 * Field layout of the Jobs Page and Locations Page editors (from the original pages-cms.js).
 * Each field: path (dot notation into the saved content), label, type
 * (toggle | text | textarea | code | number | image | media) and optional def / ph.
 */
const HERO_CARD = {
  title: 'Top Banner (Hero)',
  help: 'The large banner at the top of the page. Upload any photo or video as its background, or remove it to go back to the default look.',
  fields: [
    { path: 'hero.show', label: 'Show top banner', type: 'toggle', def: true },
    { path: 'hero.eyebrow', label: 'Small text above heading', type: 'text' },
    { path: 'hero.title', label: 'Heading', type: 'text' },
    { path: 'hero.description', label: 'Description under heading (optional)', type: 'textarea' },
    { path: 'hero.showBreadcrumb', label: 'Show breadcrumb (Home / …)', type: 'toggle', def: true },
    { path: 'hero.breadcrumb', label: 'Breadcrumb current-page label', type: 'text' },
    { path: 'hero.backgroundImage', label: 'Background image or video', type: 'media' },
    { path: 'hero.backgroundPosition', label: 'Background position', type: 'text', ph: 'center center' },
    { path: 'hero.overlay', label: 'Dark overlay strength (0 = none, 100 = black)', type: 'number', ph: '55' }
  ]
};

const CTA_CARD = {
  title: 'Call-to-Action Banner (bottom of page)',
  help: 'The banner with a button at the bottom of the page.',
  fields: [
    { path: 'cta.show', label: 'Show this banner', type: 'toggle', def: true },
    { path: 'cta.title', label: 'Heading', type: 'text' },
    { path: 'cta.showButton', label: 'Show button', type: 'toggle', def: true },
    { path: 'cta.buttonText', label: 'Button text', type: 'text' },
    { path: 'cta.buttonUrl', label: 'Button link', type: 'text', ph: 'contact.html' },
    { path: 'cta.backgroundImage', label: 'Banner background image (optional)', type: 'image' },
    { path: 'cta.overlay', label: 'Image overlay strength (0–100)', type: 'number', ph: '60' }
  ]
};

const SEO_CARD = {
  title: 'Search Engine (SEO)',
  help: 'Browser tab title and the description shown in Google results.',
  fields: [
    { path: 'seo.title', label: 'Page title', type: 'text' },
    { path: 'seo.description', label: 'Meta description', type: 'textarea' }
  ]
};

const HTML_CARD = {
  title: 'Extra Content (HTML)',
  help: 'Optional. Anything you add here appears just above the bottom banner. Clear it to remove it.',
  fields: [{ path: 'customHtml', label: '', type: 'code' }]
};

export const PAGE_SCHEMAS = {
  jobs: {
    label: 'Jobs Page',
    icon: '▣',
    url: '/jobs',
    desc: 'Control the public Jobs page: banner background, headings, search filters, messages and the bottom banner. The job listings themselves are added, edited and removed under Recruitment → Jobs.',
    manage: { view: 'jobs', text: 'Manage Jobs (add / edit / delete) →' },
    cards: [
      HERO_CARD,
      {
        title: 'Heading above the job list (optional)',
        help: 'Leave all three empty for no heading.',
        fields: [
          { path: 'section.eyebrow', label: 'Small text', type: 'text' },
          { path: 'section.title', label: 'Heading', type: 'text' },
          { path: 'section.description', label: 'Description', type: 'textarea' }
        ]
      },
      {
        title: 'Search & Filters',
        help: 'The country dropdown and the search box above the jobs.',
        fields: [
          { path: 'filters.show', label: 'Show the filter bar', type: 'toggle', def: true },
          { path: 'filters.showCountry', label: 'Show country dropdown', type: 'toggle', def: true },
          { path: 'filters.allLabel', label: 'Country dropdown first option', type: 'text', ph: 'All Countries' },
          { path: 'filters.showSearch', label: 'Show search box', type: 'toggle', def: true },
          { path: 'filters.searchPlaceholder', label: 'Search box placeholder', type: 'text', ph: 'Search by job title...' }
        ]
      },
      {
        title: 'Job List & Messages',
        fields: [
          { path: 'section.showList', label: 'Show the job list', type: 'toggle', def: true },
          { path: 'messages.loading', label: 'Text while jobs are loading', type: 'text', ph: 'Loading jobs…' },
          { path: 'messages.empty', label: 'Text when no jobs match', type: 'text', ph: 'No jobs match your search right now. Please check back soon.' }
        ]
      },
      CTA_CARD,
      SEO_CARD,
      HTML_CARD
    ]
  },
  locations: {
    label: 'Locations Page',
    icon: '⚑',
    url: '/locations',
    desc: 'Control the public Locations page: banner background, headings, messages and the bottom banner. The locations themselves (country, photo, email, address, phone…) are added, edited and removed under Recruitment → Locations.',
    manage: { view: 'locations', text: 'Manage Locations (add / edit / delete) →' },
    cards: [
      HERO_CARD,
      {
        title: 'Locations Section',
        help: 'The heading block above the locations slider.',
        fields: [
          { path: 'section.show', label: 'Show the locations section', type: 'toggle', def: true },
          { path: 'section.showHeading', label: 'Show the heading block', type: 'toggle', def: true },
          { path: 'section.eyebrow', label: 'Small text', type: 'text', ph: 'Our Offices' },
          { path: 'section.title', label: 'Heading', type: 'text', ph: 'Locations' },
          { path: 'section.description', label: 'Description', type: 'textarea' }
        ]
      },
      {
        title: 'Messages',
        fields: [
          { path: 'messages.loading', label: 'Text while locations are loading', type: 'text', ph: 'Loading locations…' },
          { path: 'messages.empty', label: 'Text when there are no locations', type: 'text', ph: 'No locations to show right now. Please check back soon.' }
        ]
      },
      CTA_CARD,
      SEO_CARD,
      HTML_CARD
    ]
  }
};
