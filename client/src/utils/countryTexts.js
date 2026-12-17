/*
 * The texts the website shows when a country is chosen (the original site's country details).
 * They replace the page's own texts only when the admin has not written texts for that country.
 */

export const countryHeroTexts = (office) => ({
  eyebrow: `Leading Recruitment Agency — ${office.country}`,
  title: `Connecting ${office.country} Employers With Exceptional Talent`,
  description: `STAR GROUP connects qualified, carefully screened candidates with trusted employers in ${office.country}${office.specialty ? ` (${office.specialty}).` : '.'} Our experienced consultants conduct proper interviews and verification for every role.`,
});

export const countryContactDescription = (name) => `Speak with a STAR GROUP recruitment expert for ${name} today and explore the right opportunities for your business and career.`;

/* the contact details list for a country: its own email, phone and office, else the website's */
export function countryInfoItems(office, site) {
  const name = office.country;
  const email = office.email || site.email || '';
  const phone = office.phone || site.phone || '';
  const address = office.address || `${name} Office`;
  return [
    { label: `For Employers (${name})`, value: email, href: email ? `mailto:${email}` : '' },
    { label: `For Candidates (${name})`, value: email, href: email ? `mailto:${email}` : '' },
    phone ? { label: 'Phone', value: phone, href: `tel:${phone.replace(/\s+/g, '')}` } : null,
    { label: 'Office', value: address },
  ].filter(Boolean);
}
