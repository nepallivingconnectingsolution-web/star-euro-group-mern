/* a link typed without its scheme is treated as a web address; relative paths stay on this site */
export function safeUrl(url) {
  const value = String(url || '').trim();
  if (!value) return '';
  if (/^(https?:\/\/|mailto:|tel:)/i.test(value)) return value;
  if (value.startsWith('/')) return value;
  if (/^uploads\//i.test(value)) return `/${value}`;
  return `https://${value}`;
}
