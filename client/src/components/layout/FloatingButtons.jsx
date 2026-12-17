import { useEffect, useState } from 'react';
import { useSite } from '../../context/siteContextValue';
import ChatWidget from '../chat/ChatWidget';
import { SOCIAL_ICONS as ICONS } from '../common/SocialIcons';

/* contact shortcuts (only the ones with a value) and the back-to-top button */
export default function FloatingButtons() {
  const { global: g } = useSite();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const phoneLink = (g.phone || '').replace(/\s+/g, '');
  const whatsapp = g.whatsapp ? `https://wa.me/${String(g.whatsapp).replace(/\D/g, '')}` : '';

  return (
    <>
      <div className="sg-float">
        {g.linkedin && (
          <a className="sg-li" style={{ '--pc': 'rgba(10,102,194,.55)' }} href={g.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn" title="LinkedIn">{ICONS.linkedin}</a>
        )}
        {g.tiktok && (
          <a className="sg-tt" style={{ '--pc': 'rgba(0,0,0,.55)' }} href={g.tiktok} target="_blank" rel="noopener" aria-label="TikTok" title="TikTok">{ICONS.tiktok}</a>
        )}
        {whatsapp && (
          <a className="sg-wa" style={{ '--pc': 'rgba(37,211,102,.55)' }} href={whatsapp} target="_blank" rel="noopener" aria-label="Chat on WhatsApp" title="WhatsApp">{ICONS.whatsapp}</a>
        )}
        {phoneLink && (
          <a className="sg-call" style={{ '--pc': 'rgba(122,38,52,.55)' }} href={`tel:${phoneLink}`} aria-label="Call us" title="Call us">{ICONS.call}</a>
        )}
        <ChatWidget />
      </div>
      <button
        type="button"
        className={`sg-top${showTop ? ' show' : ''}`}
        aria-label="Back to top"
        onClick={() => (window.sgScrollTo ? window.sgScrollTo(0) : window.scrollTo({ top: 0, behavior: 'smooth' }))}
      >
        &#8593;
      </button>
    </>
  );
}
