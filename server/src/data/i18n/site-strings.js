/*
| Extra website texts that are not in defaults.js (labels for screen readers,
| messages created by JavaScript, small captions). They are translated ahead of
| time by the background job in routes/languages.js, so they are ready the
| moment a visitor opens a country page. Add new texts here when you add them to a page.
*/
const SITE_STRINGS = [
  'Toggle menu', 'Back to top', 'Call us', 'Chat on WhatsApp', 'Admin', 'STAR GROUP logo', 'STAR GROUP team',
  'Key Recruitment Highlights', 'Recruitment consultants at work', 'Interview screening process',
  'STAR GROUP recruitment services', 'Office locations', 'Previous location', 'Next location',
  'Go to location {na}', '{na} of {nb}', 'STAR GROUP location on Google Maps',
  'LinkedIn', 'Facebook', 'Instagram', 'YouTube', 'TikTok', 'WhatsApp',
  'Hiring, or looking for your next role? Talk to our team today.',
  'Explore recruitment opportunities and trusted employers in this destination.',
  'No locations to show right now. Please check back soon.',
  'Please try again shortly.', 'Sending...', 'Submitting...',
  'Thank you. Your message has been sent successfully.',
  'There was an issue sending your message. Please try again.',
  'There was an issue submitting your application. Please try again.',
  'Your application has been submitted successfully.',
  'VIEW JOB →', 'View Job →', 'Selected Destination', 'Showing details for',
  'Food • Accommodation • Transportation', 'Food • Accommodation', 'Accommodation • Transportation',
  '{na} Vacancies', '{na} Vacancy', 'Open until filled', 'Our Office', 'Please share your CV to',
  'For Employers ({country})', 'For Candidates ({country})', 'Please share your proposal to',
  '{country} flag', '{country} Office & Details', '{country} Office', '{country} — Recruitment Destination',
  'Careers in {country}', 'Latest Opportunities in {country}', 'About STAR GROUP — {country}',
  'Recruitment Services in {country}',
  'Speak with a STAR GROUP recruitment expert for {country} today and explore the right opportunities for your business and career.',
  'About Us - STAR GROUP {country}', 'Recruitment Services - STAR GROUP {country}',
  'Jobs in {country} | Latest Vacancies - STAR GROUP', 'Job Details - Jobs in {country} | STAR GROUP',
  '{country} Office & Locations - STAR GROUP', '{country} | Location Details - STAR GROUP',
  'Contact STAR GROUP {country} | Recruitment Enquiries', 'Privacy Policy - STAR GROUP {country}',
  'STAR GROUP {country} | Recruitment & Jobs in {country}',
  'Select Country', 'Select Your Country', 'Other Countries', 'Search country...',
  'Select a country to view tailored job vacancies, office details, and local language options.'
];

module.exports = { SITE_STRINGS };
