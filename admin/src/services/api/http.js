/*
 * One place for every call to the API. The browser always uses the same
 * address (/api): Vite passes it on to the server in development, and the
 * server serves both in production.
 */
import axios from 'axios';

const BASE = '/api';

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

const api = axios.create({ baseURL: BASE, timeout: 30000 });

/* turns an axios failure into an ApiError carrying the server's message */
export function toApiError(err, fallback = 'Request failed') {
  if (err instanceof ApiError) return err;
  if (err.response) {
    const data = err.response.data || {};
    const status = err.response.status;
    return new ApiError(data.error || data.message || `${fallback} (${status})`, status, data);
  }
  return new ApiError(err.message || fallback, 0);
}

export async function request(path, { method = 'GET', body, token, noCache = false } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const res = await api.request({
      url: path,
      method,
      data: body,
      headers,
      // a timestamp in the query keeps browsers and proxies from serving a stale copy
      params: noCache ? { t: Date.now() } : undefined,
    });
    return res.data && typeof res.data === 'object' ? res.data : {};
  } catch (err) {
    throw toApiError(err);
  }
}

export const get = (path, options) => request(path, { ...options, method: 'GET' });
export const post = (path, body, options) => request(path, { ...options, method: 'POST', body });
export const put = (path, body, options) => request(path, { ...options, method: 'PUT', body });
export const patch = (path, body, options) => request(path, { ...options, method: 'PATCH', body });
export const del = (path, options) => request(path, { ...options, method: 'DELETE' });

export { api };
