/*
 * One place for every call to the API. In development the browser calls the
 * server directly (http://localhost:9000, or VITE_API_URL). In production the
 * server serves the website and the API on the same address, so it stays empty.
 */
import axios from 'axios';

export const API_ORIGIN = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:9000' : '');
const BASE = `${API_ORIGIN}/api`;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const api = axios.create({ baseURL: BASE, timeout: 30000 });

/* turns an axios failure into an ApiError carrying the server's message */
export function toApiError(err, fallback = 'Request failed') {
  if (err instanceof ApiError) return err;
  if (err.response) {
    const data = err.response.data || {};
    const status = err.response.status;
    return new ApiError(data.error || data.message || `${fallback} (${status})`, status);
  }
  return new ApiError(err.message || fallback, 0);
}

/*
 * The server returns picture and file paths such as /uploads/media/a.png. Without
 * the Vite proxy those must point at the API address, so they are rewritten here,
 * once, for every response. In production API_ORIGIN is empty and nothing changes.
 */
function withAssetOrigin(value) {
  if (!API_ORIGIN) return value;
  if (typeof value === 'string') return value.startsWith('/uploads/') ? `${API_ORIGIN}${value}` : value;
  if (Array.isArray(value)) return value.map(withAssetOrigin);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value)) out[key] = withAssetOrigin(value[key]);
    return out;
  }
  return value;
}

export async function request(path, { method = 'GET', body, token, noCache = false } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const run = () => api.request({
    url: path,
    method,
    data: body,
    headers,
    // a timestamp in the query keeps browsers and proxies from serving a stale copy
    params: noCache ? { t: Date.now() } : undefined,
  });

  try {
    const res = await run();
    return res.data && typeof res.data === 'object' ? withAssetOrigin(res.data) : {};
  } catch (err) {
    if (method === 'GET' && !err.response && err.code !== 'ECONNABORTED') {
      await new Promise((r) => setTimeout(r, 300));
      try {
        const res = await run();
        return res.data && typeof res.data === 'object' ? withAssetOrigin(res.data) : {};
      } catch (retryErr) {
        throw toApiError(retryErr);
      }
    }
    throw toApiError(err);
  }
}

export const get = (path, options) => request(path, { ...options, method: 'GET' });
export const post = (path, body, options) => request(path, { ...options, method: 'POST', body });
export const put = (path, body, options) => request(path, { ...options, method: 'PUT', body });
export const patch = (path, body, options) => request(path, { ...options, method: 'PATCH', body });
export const del = (path, options) => request(path, { ...options, method: 'DELETE' });

export { api };
