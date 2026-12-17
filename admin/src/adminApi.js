/*
 * Admin session and API calls. The JWT from POST /api/auth/login is kept in
 * localStorage under sg_admin_token, the key the original dashboard used.
 * A 401 from the API ends the session.
 */
import { request, api, toApiError, ApiError } from './services/api/http';

const TOKEN_KEY = 'sg_admin_token';
const SITE_ORIGIN = (import.meta.env.VITE_CLIENT_URL ?? (import.meta.env.DEV ? 'http://localhost:4444' : '')).replace(/\/+$/, '');
export const siteUrl = (path = '/') => `${SITE_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;
let unauthorizedHandler = () => {};

export const getToken = () => localStorage.getItem(TOKEN_KEY) || '';

export function saveSession({ token, email, role }) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem('sg_admin_email', email || '');
  localStorage.setItem('sg_admin_role', role || 'admin');
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem('sg_admin_email');
  localStorage.removeItem('sg_admin_role');
}

export function onUnauthorized(handler) {
  unauthorizedHandler = handler;
}

/* the country chosen in the "Editing Website Pages For" bar; '' is the master site */
export function withCountry(path, country) {
  if (!country || !path.startsWith('/content/') || /[?&]country=/.test(path)) return path;
  return `${path}${path.includes('?') ? '&' : '?'}country=${encodeURIComponent(country)}`;
}

/* turns a failure into an ApiError; a 401 ends the session */
function failure(err, fallback) {
  const error = err instanceof ApiError ? err : toApiError(err, fallback);
  if (error.status === 401) {
    clearSession();
    unauthorizedHandler();
  }
  return error;
}

async function call(path, options) {
  try {
    return await request(path, { token: getToken(), ...options });
  } catch (err) {
    throw failure(err);
  }
}

export const loginStatus = () => request('/auth/login-status', { noCache: true });
export const login = (email, password) => request('/auth/login', { method: 'POST', body: { email, password } });
export const currentAdmin = () => call('/auth/me', { noCache: true });
export const apiGet = (path, { country = '' } = {}) => call(withCountry(path, country), { noCache: true });
export const apiSend = (path, method, body, { country = '' } = {}) =>
  call(withCountry(path, country), { method, body });

/* multipart upload (images, videos, job photos); axios sets the boundary */
export async function apiUpload(path, formData, method = 'POST') {
  try {
    const res = await api.request({
      url: path,
      method,
      data: formData,
      headers: { Authorization: `Bearer ${getToken()}` },
      timeout: 0, // large files (videos up to 100 MB) can take longer than the default limit
    });
    return res.data && typeof res.data === 'object' ? res.data : {};
  } catch (err) {
    throw failure(err, 'Upload failed');
  }
}

/*
 * A protected file, read as a blob with the admin token. The server sends it
 * inline (view) or as an attachment (download); serverName is the file name it
 * chose, when it sent one.
 */
export async function apiBlob(path) {
  try {
    const res = await api.get(path, {
      responseType: 'blob',
      headers: { Authorization: `Bearer ${getToken()}` },
      timeout: 0, // files can be large
    });
    const disposition = res.headers['content-disposition'] || '';
    const match = /filename="?([^";]+)"?/i.exec(disposition);
    return { blob: res.data, serverName: match ? match[1] : '' };
  } catch (err) {
    // the error body arrives as a blob too; read it as JSON for the message
    const res = err.response;
    if (res && res.data instanceof Blob) {
      try {
        res.data = JSON.parse(await res.data.text());
      } catch {
        res.data = {};
      }
    }
    const data = (res && res.data) || {};
    if (res && res.status === 401) throw failure(err);
    const message = `${data.error || 'Unable to open file.'}${data.detail ? ` (${data.detail})` : ''}`;
    throw new ApiError(message, res ? res.status : 0);
  }
}
