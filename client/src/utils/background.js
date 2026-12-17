import { isVideoUrl } from './media';

/*
 * The background of a banner: a picture behind a burgundy-tinted dark layer, or a video
 * behind the same gradient layer. Returns the style for the banner and video parts.
 */
export function backgroundParts(url, type, position = 'center center', overlay) {
  const src = String(url || '').trim();
  if (!src) return { style: {}, video: null };

  const raw = overlay === undefined || overlay === null || overlay === '' ? 82 : Number(overlay);
  const percent = Math.max(0, Math.min(100, Number.isFinite(raw) ? raw : 82));
  const leftAlpha = (percent / 100).toFixed(2);
  const rightAlpha = Math.max(0, (percent - 6) / 100).toFixed(2);
  const gradient = `linear-gradient(120deg, rgba(17, 17, 17, ${leftAlpha}), rgba(92, 24, 37, ${rightAlpha}))`;

  if (String(type || '').toLowerCase() === 'video' || isVideoUrl(src)) {
    return { style: { position: 'relative', overflow: 'hidden' }, video: { src, position, shade: gradient } };
  }
  return {
    style: {
      position: 'relative',
      overflow: 'hidden',
      backgroundImage: `${gradient}, url("${src.replace(/"/g, '%22')}")`,
      backgroundSize: 'cover',
      backgroundPosition: position,
      backgroundRepeat: 'no-repeat',
    },
    video: null,
  };
}
