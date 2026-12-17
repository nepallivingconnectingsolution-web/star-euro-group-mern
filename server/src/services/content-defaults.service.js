/*
|--------------------------------------------------------------------------
| STARTING CONTENT OF THE WEBSITE
|--------------------------------------------------------------------------
| The website pages contain no texts, phone numbers or pictures of their own;
| everything comes from the database and is edited in the admin panel.
|
| This file only FILLS GAPS, once per database:
|   - a page that was never saved gets its starting text
|   - a field that did not exist yet gets the text that used to be written
|     into the website's HTML / JavaScript
| It never overwrites something saved in the admin panel, and it does not run
| again (flag "content_defaults_v1"), so a field cleared later stays empty.
*/

const { SiteContent, SiteSetting, Meta } = require('../models');

const PHOTO = (id, width) => `https://images.unsplash.com/${id}?q=80&w=${width}&auto=format&fit=crop`;

const POINT_DETAILS = {
  'candidate screening': 'We review every application against your requirements, checking skills, experience, qualifications and availability, so only suitable candidates move forward.',
  'professional interviews': 'Our experienced consultants interview candidates personally and assess communication, technical ability and attitude before anyone is presented to you.',
  'experience verification': "We verify work history and relevant experience so that what is written on the CV matches the candidate's real background.",
  'shortlisted candidates': 'You receive a focused shortlist of pre-screened, interview-ready candidates, saving you the time of sorting through unsuitable profiles.',
  'documentation support': 'We guide candidates and employers through the paperwork involved, helping keep the process smooth and on schedule.'
};

const point = (text) => ({ text, url: '', type: 'image', details: POINT_DETAILS[text.toLowerCase()] || '' });

const DEFAULT_PAGES = {
  home: {
    hero: {
      eyebrow: 'Leading Recruitment Agency in Qatar',
      title: 'Connecting European Employers With Exceptional Talent',
      description: ''
    },
    highlights: {
      items: [
        { title: '100% Screened', text: 'Every candidate undergoes thorough interviews and document verification.' },
        { title: 'Europe & Global', text: 'Direct recruitment pipelines connecting skilled workers with trusted employers.' },
        { title: 'Fast Mobilization', text: 'End-to-end visa, trade testing, and deployment coordination.' },
        { title: 'Dedicated Support', text: 'Experienced consultants guiding both employers and candidates at every step.' }
      ]
    },
    media: {
      hero: { type: 'image', url: '' },
      storyImage: PHOTO('photo-1521737604893-d14cc237f11d', 1000),
      whyUsImage: PHOTO('photo-1600880292203-757bb62b4baf', 1000),
      servicesImage: '',
      servicesImages: [],
      cta: { type: 'image', url: '' },
      gallery: []
    },
    slideshow: { enabled: false, autoplay: true, interval: 5, eyebrow: 'Gallery', title: 'Life at STAR GROUP', items: [] },
    story: {
      eyebrow: 'Our Story',
      title: 'Built on People. Driven by Opportunities.',
      paragraph1: '',
      paragraph2: '',
      tagline: 'STAR GROUP — Connecting Talent. Creating Opportunities.'
    },
    stats: {
      items: [
        { number: '15', suffix: '+', label: 'Countries We Recruit For' },
        { number: '10', suffix: '+', label: 'Years of Recruitment Experience' },
        { number: '2000', suffix: '+', label: 'Successful Placements' },
        { number: '100', suffix: '+', label: 'Trusted Employers' },
        { number: '20', suffix: '+', label: 'Live Projects' }
      ]
    },
    whyUs: {
      eyebrow: 'Save Time & Effort',
      title: 'Save Time. Find the Right Candidates.',
      description: 'Our recruitment team helps employers reduce hiring time by presenting carefully screened and qualified candidates.',
      bullets: ['Candidate screening', 'Professional interviews', 'Experience verification', 'Shortlisted candidates', 'Documentation support'].map(point),
      slideshow: { enabled: false, autoplay: true, interval: 5, items: [] }
    },
    services: {
      eyebrow: 'What We Do',
      title: 'Where Exceptional Recruitment Meets the Right Talent',
      description: 'We understand the importance of finding the right people for every role. Our recruitment team provides carefully selected candidates based on your requirements.',
      items: [
        { title: 'Executive Search', subtitle: 'For senior and hard-to-find positions', description: 'Our Executive Search service is built for senior, specialist and technically demanding positions where the right appointment can make a measurable difference to your organisation.' },
        { title: 'Permanent Recruitment', subtitle: 'Qualified talent for long-term employment', description: 'We connect employers with qualified candidates for long-term roles, backed by thorough screening, interviews and verification of experience and documents.' },
        { title: 'Contract Recruitment', subtitle: 'Flexible talent for projects and changing workforce needs', description: 'We provide suitable candidates for temporary and project-based requirements, scaled to your project timelines and changing workforce needs.' },
        { title: 'Recruitment Campaigns', subtitle: 'Structured hiring for bulk and urgent manpower requirements', description: 'Focused recruitment campaigns for bulk and urgent manpower requirements, delivered quickly without compromising on candidate quality.' }
      ]
    },
    featuredJobs: { title: 'Featured Jobs' },
    presence: {
      eyebrow: 'Our Office',
      title: 'Our Global Presence',
      description: 'We operate in multiple countries to connect global talent with trusted employers.'
    },
    contactForm: {
      title: 'Contact us for recruiting services',
      note1: 'We provide salary benchmarks, reference checks, behavioral/cognitive assessments',
      note2: 'All information shared will remain confidential.'
    },
    cta: { title: 'Unlock Exceptional Opportunities with STAR GROUP', buttonText: 'GET IN TOUCH →', buttonLink: 'contact.html' },
    blocks: [],
    customHtml: ''
  },

  about: {
    hero: { eyebrow: 'About STAR GROUP', title: 'Built on People. Driven by Opportunities.' },
    story: {
      eyebrow: 'Our Story',
      title: 'Connecting Talent. Creating Opportunities.',
      paragraph1: 'STAR GROUP is a licensed recruitment and manpower agency headquartered in Doha, Qatar, part of a wider network of affiliated Star companies. We work on both sides of the hiring relationship — helping employers across Europe and the GCC secure qualified, thoroughly vetted talent, and helping candidates find genuine, well-matched opportunities abroad without the guesswork or risk that too often comes with overseas recruitment.',
      paragraph2: 'Our process is built around three commitments: transparency with every candidate and employer we work with, rigorous screening before anyone is shortlisted, and full compliance with labour law in both the country of origin and the country of employment. Every candidate we place goes through structured interviews, document verification, and — where required — medical and security clearance, so employers can hire with confidence and candidates can travel with peace of mind.',
      paragraph3: "We don't treat recruitment as a numbers game. Our consultants take the time to understand a role — the skills it actually requires, the environment the candidate will work in, and the standards our clients hold themselves to — before a single CV is shortlisted. That's how we've built a reputation for placements that last, not just placements that fill a seat.",
      image: PHOTO('photo-1519389950473-47ba0277781c', 1000)
    },
    values: {
      eyebrow: 'Our Values',
      title: 'Why Employers & Candidates Trust Us',
      items: [
        { icon: '✓', title: 'Transparency', description: 'A fair, honest recruitment process for every employer and candidate.', image: '' },
        { icon: '✓', title: 'Quality Screening', description: 'Rigorous interviews and verification before any candidate is shortlisted.', image: '' },
        { icon: '✓', title: 'Speed', description: 'Reduced hiring timelines through carefully pre-screened candidates.', image: '' },
        { icon: '✓', title: 'Global Reach', description: 'An active network spanning 15+ countries across Europe.', image: '' }
      ]
    },
    gallery: { eyebrow: 'Gallery', title: 'A Look Inside STAR GROUP', enabled: false, autoplay: true, items: [] },
    cta: { title: 'Ready to build your team with STAR GROUP?', buttonText: 'GET IN TOUCH →', buttonUrl: '/contact' },
    blocks: [],
    customHtml: ''
  },

  services: {
    hero: { eyebrow: 'What We Offer', title: 'Our Recruitment Services' },
    items: [
      { title: 'Executive Search', icon: '', short: 'For senior, specialized, and hard-to-find positions. We identify and approach top-tier candidates who match your leadership and technical requirements.', image: '' },
      { title: 'Permanent Recruitment', icon: '', short: 'Connecting employers with qualified candidates for long-term employment, backed by thorough screening and verification.', image: '' },
      { title: 'Contract Recruitment', icon: '', short: 'Providing suitable candidates for temporary and project-based requirements, scaled to your project timelines.', image: '' },
      { title: 'Recruitment Campaigns', icon: '', short: 'Focused recruitment for bulk and urgent manpower requirements, delivered quickly without compromising quality.', image: '' }
    ],
    industries: {
      eyebrow: 'Areas We Specialize In',
      title: 'Industries We Recruit For',
      items: [
        'Construction & Infrastructure', 'Manufacturing & Industrial', 'Welding & Fabrication', 'Hospitality & Tourism',
        'Healthcare', 'Logistics & Transportation', 'Cleaning & Facility Services', 'Automotive',
        'Agriculture & Food Processing', 'Technical & Skilled Trades'
      ].map((title) => ({ title, description: '', image: '' }))
    },
    cta: { title: "Need to hire? Let's talk about your requirements.", buttonText: 'GET IN TOUCH →', buttonUrl: '/contact' },
    customHtml: ''
  },

  jobs: {
    hero: { show: true, eyebrow: 'Careers', title: 'Latest Opportunities in Europe', description: '', showBreadcrumb: true, breadcrumb: 'Jobs' },
    section: { eyebrow: '', title: '', description: '', showList: true },
    filters: { show: true, showCountry: true, showSearch: true, searchPlaceholder: 'Search by job title...' },
    cta: { show: true, title: "Can't find the right role? Let's talk.", showButton: true, buttonText: 'GET IN TOUCH →', buttonUrl: '/contact' },
    customHtml: ''
  },

  locations: {
    hero: { show: true, eyebrow: 'Our Global Presence', title: 'Across Key European Destinations', description: '', showBreadcrumb: true, breadcrumb: 'Locations' },
    section: {
      show: true,
      showHeading: true,
      eyebrow: 'Our Offices',
      title: 'Locations',
      description: 'We operate in multiple countries to connect global talent with trusted employers.'
    },
    cta: { show: true, title: 'Looking to recruit in a country not listed here?', showButton: true, buttonText: 'GET IN TOUCH →', buttonUrl: '/contact' },
    customHtml: ''
  },

  contact: {
    hero: {
      breadcrumb: 'HOME - CONTACT US',
      eyebrow: 'Get In Touch',
      title: 'Contact Us',
      description: 'Speak with a STAR GROUP recruitment expert today and explore the right opportunities for your business and career.',
      backgroundImage: '',
      backgroundPosition: 'center center'
    },
    intro: {
      eyebrow: 'Contact Us',
      title: 'Get In Touch',
      description: 'Tell us about your journey so far. We would love to hear from you and help you find the right next step.'
    },
    timeline: {
      enabled: true,
      items: [
        { year: '20XX', text: 'FIRST MILESTONE — EDIT THIS TEXT' },
        { year: '20XX', text: 'SECOND MILESTONE — EDIT THIS TEXT' },
        { year: '20XX', text: 'THIRD MILESTONE — EDIT THIS TEXT' }
      ]
    },
    form: {
      title: 'Contact Now',
      buttonText: 'Submit',
      namePlaceholder: 'Name *',
      emailPlaceholder: 'Your Email *',
      phonePlaceholder: 'Your phone',
      messagePlaceholder: 'Message',
      successMessage: 'Thank you — your message has been received. Our team will be in touch shortly.'
    },
    info: {
      title: 'Contact Details',
      items: [
        { label: 'For Employers', value: 'Please share your proposal to info@stargrouprecruitment.com', icon: 'auto' },
        { label: 'For Candidates', value: 'Please share your CV to info@stargrouprecruitment.com', icon: 'auto' },
        { label: 'Phone', value: '+974 6631 0125', icon: 'auto' },
        { label: 'Office', value: 'Doha, Qatar', icon: 'auto' }
      ]
    },
    /* the Contact Page editor copies these two into Page Settings when it saves */
    global: {},
    social: {},
    customHtml: ''
  }
};

/* Page Settings > Global: footer, floating buttons, chatbot, map, banner */
const DEFAULT_GLOBAL = {
  siteName: 'STAR GROUP',
  phone: '+974 6631 0125',
  whatsapp: '33756867',
  email: 'info@stargrouprecruitment.com',
  address: 'Doha, Qatar',
  employerEmail: '',
  candidateEmail: '',
  footerText: 'Connecting Talent. Creating Opportunities. STAR GROUP is a trusted recruitment partner based in Qatar, placing qualified candidates with employers across Europe.',
  linkedin: 'https://www.linkedin.com/in/mustak-alam-b962b639a?utm_source=share_via&utm_content=profile&utm_medium=member_ios',
  facebook: '',
  instagram: '',
  youtube: '',
  tiktok: 'https://www.tiktok.com/@starmanagmentconsultancy',
  mapEnabled: true,
  mapTitle: 'Find Us',
  mapHeight: 280,
  mapEmbed: '7GCF+XX9 Al Muntazah Trading Centre, Hiteen St, Doha, Qatar',
  mapLink: 'https://maps.app.goo.gl/JDwxPcvgGmn11kC99',
  ctaText: 'Hiring, or looking for your next role? Talk to our team today.',
  ctaImage: PHOTO('photo-1521737604893-d14cc237f11d', 800)
};

DEFAULT_PAGES.contact.global = {
  phone: DEFAULT_GLOBAL.phone,
  whatsapp: DEFAULT_GLOBAL.whatsapp,
  email: DEFAULT_GLOBAL.email,
  address: DEFAULT_GLOBAL.address,
  footerText: DEFAULT_GLOBAL.footerText
};
DEFAULT_PAGES.contact.social = { linkedin: DEFAULT_GLOBAL.linkedin, facebook: '', youtube: '', instagram: '', tiktok: DEFAULT_GLOBAL.tiktok };

/*
 * Until now an EMPTY value in these fields made the website show the text
 * written in its HTML. That text is gone from the HTML, so it is saved here
 * once and each page keeps looking exactly the same.
 */
const FILL_WHEN_EMPTY = {
  home: ['hero.eyebrow', 'hero.title', 'media.storyImage', 'media.whyUsImage', 'slideshow.eyebrow', 'slideshow.title',
    'story.eyebrow', 'story.title', 'story.tagline', 'stats.items', 'whyUs.eyebrow', 'whyUs.title', 'whyUs.description',
    'whyUs.bullets', 'services.eyebrow', 'services.title', 'services.description', 'services.items'],
  about: ['hero.eyebrow', 'hero.title', 'story.eyebrow', 'story.title', 'story.paragraph1', 'story.paragraph2',
    'story.paragraph3', 'story.image', 'values.eyebrow', 'values.title', 'values.items', 'gallery.eyebrow', 'gallery.title'],
  services: ['hero.eyebrow', 'hero.title', 'items', 'industries.eyebrow', 'industries.title', 'industries.items'],
  jobs: ['hero.title', 'filters.searchPlaceholder', 'cta.title', 'cta.buttonText', 'cta.buttonUrl'],
  locations: ['hero.title', 'section.title', 'cta.title', 'cta.buttonText', 'cta.buttonUrl'],
  contact: ['hero.eyebrow', 'hero.title', 'hero.description', 'timeline.items', 'form.title', 'form.buttonText',
    'form.successMessage', 'info.title']
};

/* A country page must not receive the master website's contact details. */
const MASTER_ONLY = { contact: ['global', 'social'] };

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const isEmpty = (value) => value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length);
const copy = (value) => JSON.parse(JSON.stringify(value));
const read = (object, dotted) => dotted.split('.').reduce((value, key) => (value == null ? undefined : value[key]), object);

/* add keys that do not exist yet; existing values (also empty ones) stay */
function addMissing(target, defaults) {
  Object.entries(defaults).forEach(([key, value]) => {
    if (target[key] === undefined) target[key] = copy(value);
    else if (isObject(target[key]) && isObject(value)) addMissing(target[key], value);
  });
}

function fillPage(page, content, isCountry) {
  const defaults = copy(DEFAULT_PAGES[page]);
  if (isCountry) (MASTER_ONLY[page] || []).forEach((key) => delete defaults[key]);

  addMissing(content, defaults);

  (FILL_WHEN_EMPTY[page] || []).forEach((dotted) => {
    if (!isEmpty(read(content, dotted))) return;
    const keys = dotted.split('.');
    const last = keys.pop();
    const parent = keys.length ? read(content, keys.join('.')) : content;
    if (isObject(parent)) parent[last] = copy(read(defaults, dotted));
  });

  if (page === 'home' && content.whyUs && Array.isArray(content.whyUs.bullets)) {
    content.whyUs.bullets = content.whyUs.bullets.map((entry) => {
      const item = typeof entry === 'string' ? { text: entry, url: '', type: 'image' } : entry;
      if (item.details === undefined) item.details = POINT_DETAILS[String(item.text || '').trim().toLowerCase()] || '';
      return item;
    });
  }
}

/* a page document as it is stored */
const asDocument = (slug) => ({ page: { slug }, sections: [], settings: {}, legacyContent: copy(DEFAULT_PAGES[slug]) });

async function applyOnce() {
  const FLAG = 'content_defaults_v1';
  if (await Meta.exists({ key: FLAG })) return;

  const updatedAt = new Date().toISOString();

  /* 1. pages that were already saved (master and countries) */
  for (const row of await SiteContent.find().lean()) {
    const [page, country] = row.page.split('__country__');
    const saved = row.content;
    if (!DEFAULT_PAGES[page] || !isObject(saved)) continue;

    const structured = ['page', 'sections', 'settings', 'legacyContent'].some((key) => saved[key]);
    if (structured && !isObject(saved.legacyContent)) saved.legacyContent = {};
    fillPage(page, structured ? saved.legacyContent : saved, Boolean(country));
    await SiteContent.updateOne({ page: row.page }, { $set: { content: saved } });
  }

  /* 2. pages that were never saved */
  for (const slug of Object.keys(DEFAULT_PAGES)) {
    await SiteContent.updateOne({ page: slug }, { $setOnInsert: { content: asDocument(slug), updatedAt } }, { upsert: true });
  }

  /* 3. contact details of the master website */
  const row = await SiteSetting.findOne({ key: 'pageExtras' }).lean();
  const extras = row && isObject(row.value) ? row.value : {};
  if (!isObject(extras.global)) extras.global = {};

  const SOCIAL = ['linkedin', 'facebook', 'instagram', 'youtube', 'tiktok']; /* empty = hidden on purpose */
  Object.entries(DEFAULT_GLOBAL).forEach(([key, value]) => {
    const current = extras.global[key];
    if (current === undefined || (current === '' && !SOCIAL.includes(key))) extras.global[key] = value;
  });
  await SiteSetting.updateOne({ key: 'pageExtras' }, { $set: { value: extras, updatedAt } }, { upsert: true });

  await Meta.updateOne({ key: FLAG }, { $set: { value: 'true', updatedAt } }, { upsert: true });
  console.log('[DB] Website texts are now complete in the database.');
}

module.exports = { DEFAULT_PAGES, applyOnce };
