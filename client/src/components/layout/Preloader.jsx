import { useEffect } from 'react';
import { useSite } from '../../context/siteContextValue';

/*
 * The logo shown while the page's settings arrive (the #preloader element in index.html).
 * It fades out once the settings have loaded, and never stays longer than 4 seconds.
 */
export default function Preloader() {
  const { loaded } = useSite();

  useEffect(() => {
    const pre = document.getElementById('preloader');
    if (!pre) return undefined;
    const timers = [];
    const hide = () => {
      if (!pre.isConnected || pre.classList.contains('hidden')) return;
      pre.classList.add('hidden');
      timers.push(setTimeout(() => pre.remove(), 900));
    };
    timers.push(setTimeout(hide, 4000));
    if (loaded) timers.push(setTimeout(hide, 300));
    return () => timers.forEach((id) => clearTimeout(id));
  }, [loaded]);

  return null;
}
