import { Link } from 'react-router-dom';
import { pagePath } from '../../utils/country';
import { backgroundParts } from '../../utils/background';
import { mediaUrl } from '../../utils/media';
import { useSite } from '../../context/siteContextValue';

const EXTERNAL = /^(https?:|mailto:|tel:)/i;

/*
 * The banner at the bottom of a page; hidden until the admin fills in its text (or switches it off).
 * The line under the heading and the picture on the left come from the website's global settings.
 */
export default function CtaBanner({ cta, country = '' }) {
  const { global: g } = useSite();
  if (!cta || cta.show === false || !(cta.title || cta.buttonText)) return null;
  const href = cta.buttonUrl || pagePath('contact', country);
  const bg = backgroundParts(cta.backgroundImage, 'image', 'center center', cta.backgroundImage ? (cta.overlay ?? 60) : undefined);
  const showButton = cta.showButton !== false && cta.buttonText;
  const picture = mediaUrl(g.ctaImage);

  return (
    <section className="section">
      <div className="container cta-banner cta-with-img reveal" style={bg.style}>
        <div className="cta-deco"><span className="c1"></span><span className="c2"></span><span className="c3"></span></div>
        {picture && (
          <div className="cta-img"><img src={picture} alt="" /></div>
        )}
        <div className="cta-text">
          <h2>{cta.title}</h2>
          <p className="cta-sub">{g.ctaText || ''}</p>
        </div>
        {showButton && (EXTERNAL.test(href)
          ? <a href={href} className="btn btn-gold">{cta.buttonText}</a>
          : <Link to={href} className="btn btn-gold">{cta.buttonText}</Link>)}
      </div>
    </section>
  );
}
