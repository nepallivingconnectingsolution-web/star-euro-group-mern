import { isoFromFlagEmoji } from '../../utils/flags';

/* the country flag as a picture (the emoji when the country has no flag code) */
export default function FlagImage({ country, flagEmoji, size = 80 }) {
  const iso = isoFromFlagEmoji(flagEmoji);
  if (!iso) return <span>{flagEmoji || '🌍'}</span>;
  return (
    <img
      src={`https://flagcdn.com/h${size}/${iso}.png`}
      srcSet={`https://flagcdn.com/h${size * 2}/${iso}.png 2x`}
      alt={`${country} flag`}
      loading="lazy"
    />
  );
}
