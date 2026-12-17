import { useLocation } from 'react-router-dom';
import { usePageContent } from '../hooks/usePageContent';
import { useReveal } from '../hooks/useReveal';
import { usePageSeo } from '../hooks/usePageSeo';
import { CustomHtml } from '../components/common/ContentBlocks';
import {
  ContactHeading, ContactInfoList, ContactPageForm, ContactSocial, ContactTimeline,
} from '../components/contact/ContactParts';
import { safeUrl } from '../utils/url';
import { useSite } from '../context/siteContextValue';
import { useActiveCountry } from '../hooks/useActiveCountry';
import { countryContactDescription, countryInfoItems } from '../utils/countryTexts';

const VIDEO_FILE = /\.(mp4|webm|mov|m4v)(\?|$)/i;

/* the Contact page: every text, the timeline, the form and the details come from the admin panel (page "contact") */
export default function ContactPage() {
  const location = useLocation();
  const { data, loaded, override } = usePageContent('contact', location.pathname);
  const d = data || {};
  usePageSeo('contact', d.seo);
  const active = useActiveCountry();
  const { global: site } = useSite();
  useReveal([loaded]);

  /* a chosen country gets its own description and contact details, unless the admin wrote them for that country */
  const useCountryTexts = Boolean(active) && !override;
  const hero = useCountryTexts
    ? { ...(d.hero || {}), description: countryContactDescription(active.country) }
    : (d.hero || {});
  const vis = d.visibility || {};
  const timeline = d.timeline || d.history || {};
  const timelineOn = timeline.enabled !== false;
  const intro = d.intro || {};
  const introTitle = intro.title ?? intro.heading ?? timeline.title ?? timeline.heading;
  const introText = intro.description ?? intro.text ?? timeline.description ?? timeline.intro;
  const timelineItems = Array.isArray(timeline.items) ? timeline.items
    : Array.isArray(timeline.milestones) ? timeline.milestones : [];
  const info = d.info || {};
  const infoItems = useCountryTexts
    ? countryInfoItems(active, site || {})
    : (Array.isArray(info.items) ? info.items : []);
  const form = d.form || d.contactForm || {};
  const brochureUrl = safeUrl(d.brochure?.url);

  const showHero = vis.hero !== false;
  const showIntro = timelineOn && vis.intro !== false;
  const showForm = vis.form !== false;
  const showInfo = vis.info !== false;
  const gridColumns = !showForm || !showInfo ? 'minmax(0,1fr)' : undefined;

  return (
    <div className="contact-page">
      {showHero && <ContactHero hero={hero} />}

      {showIntro && (
        <section className="section ct-intro">
          <div className="container">
            <div className="ct-head reveal">
              <span className="ct-kicker"><i></i> <b>{intro.eyebrow || ''}</b></span>
              <ContactHeading text={introTitle} />
              {introText && <p>{introText}</p>}
            </div>
            {timelineItems.length > 0 && <ContactTimeline items={timelineItems} />}
          </div>
        </section>
      )}

      <section className="section ct-main">
        <div className="container">
          <div className="ct-grid" style={{ gridTemplateColumns: gridColumns }}>
            {showForm && (
              <div className="reveal-left">
                {(form.title || form.heading) && <h2 className="ct-title">{form.title || form.heading}</h2>}
                <ContactPageForm form={form} showPhone={vis.phone !== false} country={active?.country || ''} />
              </div>
            )}
            {showInfo && (
              <div className="reveal-right">
                {info.title && <h2 className="ct-title">{info.title}</h2>}
                <div className="ct-details">
                  <ContactInfoList items={infoItems} />
                  <ContactSocial social={d.social} />
                </div>
                {brochureUrl && (
                  <a className="ct-brochure" href={brochureUrl} target="_blank" rel="noopener">
                    {d.brochure?.label || 'Download Our Brochure'}
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <CustomHtml html={d.customHtml} />
    </div>
  );
}

/* the banner at the top: a picture or a video behind a dark layer, with the breadcrumb and texts */
function ContactHero({ hero: own }) {
  const { pages } = useSite();
  /* a background set in Page Settings for the contact page wins over the page's own */
  const adminHero = pages?.contact?.hero;
  const hero = adminHero?.url
    ? { ...own, backgroundImage: adminHero.url, backgroundType: adminHero.type || own.backgroundType }
    : own;
  const raw =String(hero.backgroundImage || hero.background || hero.image || hero.video || '').trim();
  const mediaUrl = /^(https?:\/\/|\/|data:)/i.test(raw) ? raw : `/${raw}`;
  const isVideo = String(hero.backgroundType || '').toLowerCase() === 'video' || VIDEO_FILE.test(raw);
  const position = hero.backgroundPosition || hero.position || 'center center';
  const overlay = hero.overlay || 'rgba(14,5,8,.55)';

  const style = {
    position: 'relative',
    overflow: 'hidden',
    backgroundPosition: position,
    backgroundSize: hero.backgroundSize || 'cover',
    backgroundRepeat: 'no-repeat',
  };
  if (raw && isVideo) style.backgroundImage = 'none';
  if (raw && !isVideo) style.backgroundImage = `linear-gradient(${overlay},${overlay}), url("${mediaUrl.replace(/"/g, '%22')}")`;

  const [first, ...rest] = String(hero.breadcrumb || '').split(' - ');

  return (
    <section className="page-hero ct-hero" style={style}>
      {raw && isVideo && (
        <>
          <video
            className="cms-contact-hero-media"
            src={mediaUrl}
            autoPlay
            muted
            loop
            playsInline
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: position, zIndex: 0 }}
          />
          <div className="cms-contact-hero-overlay" style={{ position: 'absolute', inset: 0, background: overlay, zIndex: 1 }} />
        </>
      )}
      <div className="container" style={raw && isVideo ? { position: 'relative', zIndex: 2 } : undefined}>
        <div className="ct-crumb">
          {first && (
            <>
              <a href="/">{first}</a>
              {rest.map((part, i) => <span key={i}> - {part}</span>)}
            </>
          )}
        </div>
        {hero.eyebrow && <span className="ct-hero-eyebrow">{hero.eyebrow}</span>}
        {hero.title && <h1>{hero.title}</h1>}
        {hero.description && <p className="ct-hero-desc">{hero.description}</p>}
      </div>
    </section>
  );
}
