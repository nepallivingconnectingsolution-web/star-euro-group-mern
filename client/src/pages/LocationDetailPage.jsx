import { useEffect, useRef, useState } from 'react';
import { useSearchParams, useLocation, Link } from 'react-router-dom';
import { getLocation } from '../services/api/publicApi';
import { pagePath, countryFromPath } from '../utils/country';
import { safeUrl } from '../utils/url';
import { textLines } from '../utils/text';
import { flagFromCountry } from '../data/countries';
import { useI18n } from '../i18n/i18nContext';
import { usePageSeo } from '../hooks/usePageSeo';
import { useReveal } from '../hooks/useReveal';
import FlagImage from '../components/common/FlagImage';
import PageHero from '../components/common/PageHero';
import { LocSection, MediaItem, TextBlock, VideoBlock } from '../components/location/LocationParts';

const REFRESH_MS = 15000;

/* one location: the admin's texts (in the chosen language), photos and videos; it refreshes itself when the admin changes it */
export default function LocationDetailPage() {
  usePageSeo('location-detail');
  const [params] = useSearchParams();
  const location = useLocation();
  const country = countryFromPath(location.pathname);
  const id = params.get('id') || '';
  const { data: l, loading, missing } = useLiveLocation(id);
  const { pick, lang } = useI18n();
  /* the sections fade in on scroll; they only do so when this runs after the content loads */
  useReveal([loading, l?.id]);

  useEffect(() => {
    if (l) document.title = `${l.displayName || l.country} | STAR GROUP Recruitment`;
  }, [l]);

  if (loading) return <div className="container section"><p className="lead">Loading…</p></div>;
  if (missing || !l) {
    return (
      <div className="container section" style={{ paddingTop: 160 }}>
        <div className="center">
          <h2>Location not found</h2>
          <p className="lead mx-auto">This destination is not available right now.</p>
          <Link to={pagePath('locations', country)} className="btn btn-gold" style={{ marginTop: 24 }}>← BACK TO LOCATIONS</Link>
        </div>
      </div>
    );
  }

  const L = (field) => pick(l, field);
  const countryName = L('displayName') || l.country || 'Location';
  const flagEmoji = flagFromCountry(l.country, l.flagEmoji);
  const industries = textLines(L('industries'));
  const requirements = textLines(L('requirements'));
  const benefits = textLines(L('benefits'));
  const gallery = Array.isArray(l.gallery) ? l.gallery : [];
  const videos = Array.isArray(l.videos) ? l.videos : [];
  const extras = Array.isArray(l.extraSections) ? l.extraSections : [];
  /* the admin's translated topic sections (same position as the English ones) */
  const translatedExtras = l.translations && l.translations[lang] && Array.isArray(l.translations[lang].extraSections)
    ? l.translations[lang].extraSections
    : [];
  /* the main text: the Overview, else the card description the admin wrote, else the specialty */
  const aboutText = L('overview') || L('cardSummary') || L('specialty');
  const heroImage = l.bannerUrl || l.imageUrl;
  const website = L('website') || l.website;
  const websiteHref = website ? safeUrl(website) : '';

  return (
    <div className="location-detail-page">
      <PageHero
        slug="location-detail"
        className="page-hero loc-detail-hero"
        style={heroImage ? { backgroundImage: `linear-gradient(rgba(20,6,10,.72),rgba(20,6,10,.72)),url('${heroImage}')` } : undefined}
      >
        <div className="container">
          <div className="loc-detail-flag"><FlagImage country={l.country} flagEmoji={flagEmoji} size={80} /></div>
          <span className="eyebrow">Recruitment Destination</span>
          <h1>{countryName}</h1>
          {L('specialty') && <p className="loc-detail-sub">{L('specialty')}</p>}
          <div className="breadcrumb"><Link to="/">Home</Link> / <Link to={pagePath('locations', country)}>Locations</Link> / {countryName}</div>
        </div>
      </PageHero>

      <section className="section" style={{ paddingTop: 60 }}>
        <div className="container">
          <div className="job-detail-grid">
            <div className="job-detail-main">
              <LocSection title={`About ${countryName}`} show={Boolean(aboutText)}>
                <TextBlock text={aboutText} />
              </LocSection>
              <LocSection title="Industries We Recruit For" show={industries.length > 0}>
                <div className="loc-tags">{industries.map((item, i) => <span key={i}>{item}</span>)}</div>
              </LocSection>
              <LocSection title="Requirements" show={requirements.length > 0}>
                <ul className="loc-check">{requirements.map((item, i) => <li key={i}>{item}</li>)}</ul>
              </LocSection>
              <LocSection title="Benefits" show={benefits.length > 0}>
                <ul className="loc-check">{benefits.map((item, i) => <li key={i}>{item}</li>)}</ul>
              </LocSection>
              <LocSection title="Visa & Recruitment Process" show={Boolean(L('visaProcess'))}>
                <TextBlock text={L('visaProcess')} />
              </LocSection>
              {extras.map((section, index) => {
                const tr = translatedExtras[index] || {};
                const title = (tr.title || '').trim() || section.title || 'More Information';
                const body = (tr.body || '').trim() || section.body || '';
                const media = Array.isArray(section.media) ? section.media : [];
                return (
                  <LocSection key={index} title={title} show={Boolean(body) || media.length > 0}>
                    <TextBlock text={body} />
                    {media.length > 0 && (
                      <div className="loc-media-grid">
                        {media.map((url, i) => <MediaItem key={i} url={url} alt={title} />)}
                      </div>
                    )}
                  </LocSection>
                );
              })}
              <LocSection title="Videos" show={videos.length > 0}>
                <div className="loc-media-grid loc-video-grid">
                  {videos.map((url, i) => <VideoBlock key={i} url={url} />)}
                </div>
              </LocSection>
              <LocSection title="Photos" show={gallery.length > 0}>
                <div className="loc-gallery">
                  {gallery.map((url, i) => (
                    <a key={i} href={url} target="_blank" rel="noopener">
                      <img src={url} alt={countryName} loading="lazy" />
                    </a>
                  ))}
                </div>
              </LocSection>
              {!aboutText && !L('visaProcess') && !extras.length && !gallery.length && !videos.length && (
                <p className="lead">More details for this destination are coming soon.</p>
              )}
            </div>

            <aside className="sidebar-card">
              <h4>{`Contact — ${countryName}`}</h4>
              <ul className="loc-contact-list">
                {l.email && <li><b>Email</b><a href={`mailto:${l.email}`}>{l.email}</a></li>}
                {l.phone && <li><b>Phone</b><a href={`tel:${l.phone.replace(/\s+/g, '')}`}>{l.phone}</a></li>}
                {L('address') && <li><b>Address</b><span>{L('address')}</span></li>}
                {websiteHref && <li><b>Website</b><a href={websiteHref} target="_blank" rel="noopener">{website}</a></li>}
                {L('salaryInfo') && <li><b>Salary</b><span>{L('salaryInfo')}</span></li>}
              </ul>
              <Link
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', marginBottom: 12 }}
                to={`${pagePath('jobs', country)}?country=${encodeURIComponent(l.country || '')}`}
              >
                {`VIEW JOBS IN ${countryName.toUpperCase()} →`}
              </Link>
              <Link className="btn btn-outline-dark" style={{ width: '100%', justifyContent: 'center' }} to={pagePath('contact', country)}>CONTACT US</Link>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}

/* loads the location, then reloads it every few seconds and when the window gets focus; state changes only when the data does */
function useLiveLocation(id) {
  const [state, setState] = useState({ data: null, loading: true, missing: false });
  const lastJson = useRef('');

  useEffect(() => {
    let active = true;
    lastJson.current = '';
    const load = () => {
      if (document.hidden) return;
      getLocation(id)
        .then((fresh) => {
          if (!active) return;
          const json = JSON.stringify(fresh);
          if (json === lastJson.current) return;
          lastJson.current = json;
          setState({ data: fresh, loading: false, missing: false });
        })
        .catch(() => {
          if (active) setState((s) => (s.data ? s : { data: null, loading: false, missing: true }));
        });
    };
    load();
    const timer = setInterval(load, REFRESH_MS);
    window.addEventListener('focus', load);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('focus', load);
    };
  }, [id]);

  return state;
}
