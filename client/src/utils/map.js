/*
 * The address of a Google Maps embed. The admin may paste the whole iframe code,
 * an embed link, or just a place name.
 */
export function mapSrc(value) {
  const text = String(value || '').trim();
  if (!text) return '';

  const fromFrame = text.match(/src=["']([^"']+)["']/i);
  if (fromFrame) return fromFrame[1];

  if (/google\.[^/]+\/maps\/embed/i.test(text) || /output=embed/i.test(text)) return text;

  return `https://www.google.com/maps?q=${encodeURIComponent(text)}&output=embed`;
}
