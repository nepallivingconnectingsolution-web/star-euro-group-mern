/* light ("bright") or dark ("night") theme for the admin panel. The choice is kept in localStorage,
   and the attribute on <html> is set before the first paint by an inline script in index.html. */
export const THEME_KEY = 'star-theme';

export function getTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function setTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    /* storage can be blocked (private mode); the theme still applies for this visit */
  }
  return next;
}
