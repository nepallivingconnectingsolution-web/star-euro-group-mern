/* the ISO country code of a flag emoji (🇬🇷 -> "gr"), or "" when it is not a flag */
export function isoFromFlagEmoji(flag = '') {
  const chars = [...String(flag || '').trim()];
  if (chars.length !== 2) return '';
  const letters = chars
    .map((ch) => {
      const point = ch.codePointAt(0) - 127397;
      return point >= 65 && point <= 90 ? String.fromCharCode(point) : '';
    })
    .join('');
  return letters.length === 2 ? letters.toLowerCase() : '';
}
