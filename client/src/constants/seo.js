/* the title and description of each page (the original site's HTML heads) */
export const PAGE_SEO = {
  home: {
    title: 'STAR GROUP | Recruitment Agency in Qatar for European Employers',
    description: 'STAR GROUP is a recruitment agency in Qatar connecting European employers with qualified, carefully screened candidates through interviews and verification.',
  },
  about: {
    title: 'About STAR GROUP | Recruitment Agency in Qatar',
    description: 'Learn about STAR GROUP, a Qatar-based recruitment agency with experienced consultants, transparent screening and a commitment to quality for European employers.',
  },
  services: {
    title: 'Recruitment Services | STAR GROUP',
    description: 'Executive search, permanent recruitment, contract recruitment and recruitment campaigns from STAR GROUP, covering construction, healthcare, logistics and more.',
  },
  contact: {
    title: 'Contact STAR GROUP | Recruitment Enquiries in Doha, Qatar',
    description: 'Contact STAR GROUP in Doha, Qatar. Employers can share hiring requirements and candidates can send their CV to our recruitment team.',
  },
  jobs: {
    title: 'Jobs in Europe | Latest Vacancies | STAR GROUP',
    description: 'Browse the latest European job vacancies from STAR GROUP. Filter by country or job title to find the right opportunity and apply online.',
  },
  'job-detail': {
    title: 'Job Details | STAR GROUP',
    description: 'View the details of this vacancy and apply online with STAR GROUP recruitment.',
  },
  locations: {
    title: 'Our Locations | Recruitment Destinations in Europe | STAR GROUP',
    description: "Explore the European countries where STAR GROUP recruits, plus our office in Doha, Qatar, connecting employers with qualified talent.",
  },
  'location-detail': {
    title: 'Location | STAR GROUP',
    description: "Details of STAR GROUP's recruitment destinations across Europe.",
  },
  'privacy-policy': {
    title: 'Privacy Policy | STAR GROUP',
    description: 'How STAR GROUP collects, uses, shares and protects personal information from candidates and employers, and the rights you have over your data.',
  },
};

/* the title used when a country is chosen in the address (the original site's country titles) */
export function countryTitle(page, country) {
  if (!country) return '';
  switch (page) {
    case 'about': return `About Us - STAR GROUP ${country}`;
    case 'services': return `Recruitment Services - STAR GROUP ${country}`;
    case 'jobs': return `Jobs in ${country} | Latest Vacancies - STAR GROUP`;
    case 'job-detail': return `Job Details - Jobs in ${country} | STAR GROUP`;
    case 'locations': return `${country} Office & Locations - STAR GROUP`;
    case 'location-detail': return `${country} | Location Details - STAR GROUP`;
    case 'contact': return `Contact STAR GROUP ${country} | Recruitment Enquiries`;
    case 'privacy-policy': return `Privacy Policy - STAR GROUP ${country}`;
    default: return `STAR GROUP ${country} | Recruitment & Jobs in ${country}`;
  }
}
