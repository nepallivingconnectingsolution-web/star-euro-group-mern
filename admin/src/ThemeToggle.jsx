import { useState } from 'react';
import { getTheme, setTheme } from './themeUtils';

const SUN = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
);

const MOON = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);

/* switches the admin panel between bright (light) and night (dark) mode */
export default function ThemeToggle() {
  const [theme, setCurrent] = useState(getTheme);
  const isDark = theme === 'dark';
  const next = isDark ? 'bright' : 'night';

  return (
    <button
      type="button"
      className="admin-theme-toggle"
      onClick={() => setCurrent(setTheme(isDark ? 'light' : 'dark'))}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      aria-pressed={isDark}
    >
      {isDark ? SUN : MOON}
    </button>
  );
}
