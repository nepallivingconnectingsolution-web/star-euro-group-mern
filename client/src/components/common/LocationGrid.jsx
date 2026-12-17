import { Link } from 'react-router-dom';
import { locationName, locationAddress, locationDetailPath } from '../../utils/locations';
import { mediaUrl } from '../../utils/media';
import { MailIcon, PinIcon } from './LocationIcons';
import { useI18n } from '../../i18n/i18nContext';

/* the offices as picture cards (locations page) */
export default function LocationGrid({ locations, country, emptyText }) {
  const { pick } = useI18n();
  if (!locations.length) return <p className="gp-empty">{emptyText || 'No locations to show right now. Please check back soon.'}</p>;
  return (
    <div className="lg-grid">
      {locations.map((loc, i) => {
        const name = locationName(loc, pick);
        const address = locationAddress(loc, pick);
        const image = mediaUrl(loc.imageUrl);
        const detail = locationDetailPath(loc, country);
        return (
          <article className="lg-card" key={loc.id || i}>
            {image ? <img className="lg-img" src={image} alt={name} loading="lazy" /> : <div className="lg-img lg-noimg" aria-hidden="true" />}
            <div className="lg-shade" />
            <div className="lg-info">
              <h3><Link className="lg-link" to={detail}>{name}</Link></h3>
              {loc.email && <a className="lg-row lg-mail" href={`mailto:${loc.email}`}><MailIcon /><span>{loc.email}</span></a>}
              {address && <div className="lg-row"><PinIcon /><span>{address}</span></div>}
              <Link className="gp-more lg-more" to={detail}>Read More →</Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
