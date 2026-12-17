import { useLocation, Link } from 'react-router-dom';
import { useLocations } from '../hooks/useLocations';
import { usePageCms } from '../hooks/usePageCms';
import { usePageSeo } from '../hooks/usePageSeo';
import { useActiveCountry } from '../hooks/useActiveCountry';
import FlagImage from '../components/common/FlagImage';
import { useReveal } from '../hooks/useReveal';
import { countryFromPath } from '../utils/country';
import { inChosenCountry } from '../utils/locations';
import PageHero from '../components/common/PageHero';
import CtaBanner from '../components/common/CtaBanner';
import LocationGrid from '../components/common/LocationGrid';
import { CustomHtml } from '../components/common/ContentBlocks';

/* every office, as picture cards; texts, banner and messages come from the admin panel (page "locations") */
export default function LocationsPage() {
  const location = useLocation();
  const country = countryFromPath(location.pathname);
  const offices = useLocations();
  const { cms, loaded, override } = usePageCms('locations', location.pathname);
  const active = useActiveCountry();
  const c = cms || {};
  const hero = c.hero || {};
  const sec = c.section || {};
  const messages = c.messages || {};
  usePageSeo('locations', c.seo);
  /* a chosen country gets its own heading and details, unless the admin wrote the hero for that country */
  const countryHero = active && !override;
  const heroEyebrow = countryHero ? 'Selected Destination' : hero.eyebrow;
  const heroTitle = countryHero
    ? `${active.country} — Recruitment Destination`
    : (hero.title !== undefined ? hero.title : 'Our Locations');
  const sectionTitle = active ? `${active.country} Office & Details` : sec.title;
  const sectionText = active && active.specialty ? active.specialty : sec.description;
  useReveal([offices.list, loaded]);

  const crumb = hero.breadcrumb !== undefined && hero.breadcrumb !== null ? String(hero.breadcrumb) : 'Locations';
  const list = inChosenCountry(offices.list || [], country);
  const emptyText = offices.failed
    ? 'Locations are temporarily unavailable. Please try again shortly.'
    : messages.empty;

  return (
    <div className="locations-page">
      {hero.show !== false && (
        <PageHero slug="locations" fallback={hero}>
          <div className="container">
            {heroEyebrow && <span className="eyebrow">{heroEyebrow}</span>}
            <h1>{heroTitle}</h1>
            {hero.description && (
              <p className="cms-pg-hero-desc" style={{ maxWidth: 720, marginTop: 14, color: 'rgba(255,255,255,.85)', fontSize: '1.05rem' }}>{hero.description}</p>
            )}
            {hero.showBreadcrumb !== false && crumb.trim() && (
              <div className="breadcrumb"><Link to="/">Home</Link> / {crumb}</div>
            )}
          </div>
        </PageHero>
      )}

      {sec.show !== false && (
        <section className="section gp-section" id="global-presence">
          <div className="container">
            {active && (
              <div className="sc-active-banner">
                <div className="sc-active-banner-info">
                  <span className="sc-flag"><FlagImage country={active.country} flagEmoji={active.flagEmoji} size={40} /></span>
                  <span>Showing details for <strong>{active.country}</strong></span>
                </div>
              </div>
            )}
            {sec.showHeading !== false && (sec.eyebrow || sectionTitle || sectionText) && (
              <div className="gp-head reveal">
                {sec.eyebrow && <span className="gp-eyebrow">{sec.eyebrow}</span>}
                {sectionTitle && <h2>{sectionTitle}</h2>}
                {sectionText && <p>{sectionText}</p>}
              </div>
            )}
            <div className="lg" aria-label="Our office locations">
              {offices.list === null && !offices.failed
                ? <p className="gp-empty">{messages.loading || 'Loading locations…'}</p>
                : <LocationGrid locations={list} country={country} emptyText={emptyText} />}
            </div>
          </div>
        </section>
      )}

      <CustomHtml html={c.customHtml} />
      <CtaBanner cta={c.cta} country={country} />
    </div>
  );
}
