/* Calls the public website makes. */
import { api, get, post, toApiError } from './http';
import { countryFromPath } from '../../utils/country';

const countryQuery = () => {
  const slug = countryFromPath(window.location.pathname);
  return slug ? `?country=${encodeURIComponent(slug)}` : '';
};

export const getJobs = (country) => get(`/jobs${country ? `?country=${encodeURIComponent(country)}` : ''}`, { noCache: true });
export const getJob = (id) => get(`/jobs/${encodeURIComponent(id)}`, { noCache: true });

export const getLocations = () => get('/locations', { noCache: true });
export const getLocation = (id) => get(`/locations/${encodeURIComponent(id)}`, { noCache: true });

export const getPublicSettings = (country) => {
  const query = country !== undefined
    ? (country ? `?country=${encodeURIComponent(country)}` : '')
    : countryQuery();
  return get(`/content/public-settings${query}`, { noCache: true });
};

/* the saved content of one page; for a country, that country's version when it exists */
export const getPageContent = (page) => get(`/content/public/${page}${countryQuery()}`, { noCache: true });

export const sendContact = (payload) => post('/contact', payload);

/* a job application with its files (multipart form, so the browser sets the content type) */
export async function sendApplication(formData) {
  try {
    // CVs and videos can be large (25 MB): no time limit, as the browser had before axios
    const res = await api.post('/applications', formData, { timeout: 0 });
    return res.data;
  } catch (err) {
    throw toApiError(err, 'Application failed');
  }
}

/* the languages the admin switched on (with the version of the list) */
export const getLanguages = () => get('/languages?_=' + Date.now(), { noCache: true });

/* the texts of one language (with the version of its texts) */
export const getTranslations = (code) => get(`/languages/${encodeURIComponent(code)}/translations`, { noCache: true });

/* machine translation of texts that have no translation yet */
export const translateTexts = (target, texts) => post('/languages/translate', { target, texts });
