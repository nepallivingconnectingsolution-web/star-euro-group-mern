import { useState } from 'react';
import { Link } from 'react-router-dom';
import { locationName, locationAddress, locationDetailPath } from '../../utils/locations';
import { mediaUrl } from '../../utils/media';
import { MailIcon, PinIcon } from './LocationIcons';
import { useI18n } from '../../i18n/i18nContext';

/* the offices as a slider (home page): side list, arrows, dots, counter, swipe and arrow keys */
export default function PresenceSlider({ locations, country }) {
  const { pick } = useI18n();
  const [index, setIndex] = useState(0);
  const [touchX, setTouchX] = useState(null);
  const n = locations.length;

  if (!n) return <p className="gp-empty">No locations to show right now. Please check back soon.</p>;

  const current = index % n;
  const go = (i) => setIndex(((i % n) + n) % n);

  return (
    <div
      className="gp-layout"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(current - 1);
        if (e.key === 'ArrowRight') go(current + 1);
      }}
      onTouchStart={(e) => { if (e.touches.length) setTouchX(e.touches[0].clientX); }}
      onTouchEnd={(e) => {
        if (touchX === null || !e.changedTouches.length) return;
        const delta = e.changedTouches[0].clientX - touchX;
        setTouchX(null);
        if (Math.abs(delta) > 50) go(current + (delta < 0 ? 1 : -1));
      }}
    >
      <aside className="gp-side" aria-label="Office locations">
        <ul>
          {locations.map((loc, i) => (
            <li key={loc.id || i}>
              <button type="button" className={`gp-side-btn${i === current ? ' active' : ''}`} onClick={() => go(i)}>
                <b>{locationName(loc, pick)}</b>
                {loc.email && <small>{loc.email}</small>}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <div className="gp-stage">
        <div className="gp-viewport">
          <div className="gp-track" style={{ transform: `translateX(${-100 * current}%)` }}>
            {locations.map((loc, i) => (
              <Slide key={loc.id || i} loc={loc} country={country} index={i} total={n} active={i === current} />
            ))}
          </div>
        </div>

        <div className="gp-nav">
          <button type="button" className="gp-btn gp-prev" aria-label="Previous location" onClick={() => go(current - 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <div className="gp-meta">
            <span className="gp-count">{current + 1} / {n}</span>
            <div className="gp-dots">
              {locations.map((_, i) => (
                <button key={i} type="button" className={`gp-dot${i === current ? ' active' : ''}`} aria-label={`Go to location ${i + 1}`} onClick={() => go(i)} />
              ))}
            </div>
          </div>
          <button type="button" className="gp-btn gp-next" aria-label="Next location" onClick={() => go(current + 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}

/* one office of the slider; the slides that are not showing are inert (not reachable by keyboard) */
function Slide({ loc, country, index, total, active }) {
  const { pick } = useI18n();
  const name = locationName(loc, pick);
  const address = locationAddress(loc, pick);
  const image = mediaUrl(loc.imageUrl);
  return (
    <article className="gp-slide" role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${total}`} {...(active ? {} : { inert: true })}>
      {image ? <img className="gp-img" src={image} alt={name} loading={index === 0 ? undefined : 'lazy'} /> : <div className="gp-img gp-noimg" aria-hidden="true" />}
      <div className="gp-shade" />
      <div className="gp-info">
        <h3>{name}</h3>
        {loc.email && <a className="gp-row" href={`mailto:${loc.email}`}><MailIcon /><span>{loc.email}</span></a>}
        {address && <div className="gp-row"><PinIcon /><span>{address}</span></div>}
        <Link className="gp-more" to={locationDetailPath(loc, country)}>Read More →</Link>
      </div>
    </article>
  );
}
