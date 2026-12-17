import { useCallback, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePageContent } from '../hooks/usePageContent';
import { useReveal } from '../hooks/useReveal';
import { usePageSeo } from '../hooks/usePageSeo';
import { useAsync } from '../hooks/useAsync';
import { getJobs } from '../services/api/publicApi';
import { useLiveTick } from '../hooks/useLiveTick';
import { useLocations } from '../hooks/useLocations';
import { inChosenCountry } from '../utils/locations';
import { pagePath, countryFromPath } from '../utils/country';
import ContactForm from '../components/common/ContactForm';
import PresenceSlider from '../components/common/PresenceSlider';
import MediaSlider from '../components/common/MediaSlider';
import { StatsGrid } from '../components/common/StatsGrid';
import { WhyUsShowcase, WhyUsModal } from '../components/common/WhyUsShowcase';
import { ContentBlocks, CustomHtml } from '../components/common/ContentBlocks';
import FeaturedJobs from '../components/home/FeaturedJobs';
import SplitWords from '../components/common/SplitWords';
import BannerMedia from '../components/common/BannerMedia';
import { useI18n } from '../i18n/i18nContext';
import { translateText } from '../i18n/engine';
import { HeroCountryBar } from '../components/country/CountryPicker';
import { useHomeEffects } from '../hooks/useHomeEffects';
import { isVideoUrl, mediaUrl } from '../utils/media';
import { useActiveCountry } from '../hooks/useActiveCountry';
import { countryHeroTexts } from '../utils/countryTexts';

/* the home page: every text and picture comes from the admin panel (page "home") */
export default function HomePage() {
  const location = useLocation();
  const country = countryFromPath(location.pathname);
  const { data: cms, loaded, override } = usePageContent('home', location.pathname);
  const data = cms || {};
  usePageSeo('home', data.seo);
  const liveJobs = useLiveTick(['jobs']);
  const jobs = useAsync(() => getJobs(), [liveJobs]);
  const offices = useLocations();
  const active = useActiveCountry();
  useReveal([loaded]);
  useHomeEffects();

  /* until the page's texts arrive, show a loader instead of an empty hero */
  if (!loaded) {
    return (
      <div className="page-loading" role="status" aria-label="Loading">
        <span className="spinner" />
      </div>
    );
  }

  return (
    <div className="home-page">
      <Hero data={data} country={country} locations={offices.list || []} active={active} override={override} />
      <Slideshow data={data} />
      <Story data={data} />
      <WhyUs data={data} country={country} />
      <WhatWeDo data={data} />
      <FeaturedJobs jobs={jobs.data || []} country={country} />
      <Presence data={data} offices={offices.list} country={country} />
      <section className="section gt-section" id="home-contact-form">
        <div className="container">
          <ContactForm
            title={data.contactForm?.title}
            note1={data.contactForm?.note1}
            note2={data.contactForm?.note2}
            country={active?.country || ''}
          />
        </div>
      </section>
      <div className="container">
        <ContentBlocks blocks={data.blocks} />
      </div>
      <CustomHtml html={data.customHtml} />
    </div>
  );
}

/*
 * Shows a text only when it is filled in (an empty field hides its element).
 * Headings and the hero text are split into hoverable words; the hero title rises in on load.
 */
const Text = ({ value, as: Tag = 'span', split = false, intro = false, ...rest }) => {
  const { lang } = useI18n(); // re-renders the heading when the language or its texts change
  if (!value) return null;
  if (!split && Tag !== 'h2') return <Tag {...rest}>{value}</Tag>;
  /*
   * The whole heading is translated first, then split into words. Translating
   * each word on its own gives wrong words, so the page translator leaves
   * this element alone (data-no-i18n).
   */
  const shown = lang === 'en' ? value : translateText(value);
  return (
    <Tag {...rest} aria-label={shown} data-no-i18n="">
      <SplitWords text={shown} intro={intro} />
    </Tag>
  );
};

/* the hero picture or video the admin chose for the home page */
const HERO_SHADE = 'linear-gradient(90deg, rgba(14,5,8,.72) 0%, rgba(14,5,8,.42) 55%, rgba(14,5,8,.18) 100%)';

function heroBackground(media) {
  if (!media || !media.url) return { style: undefined, video: null };
  const src = mediaUrl(media.url);
  if (media.type === 'video' || isVideoUrl(src)) {
    return { style: { position: 'relative', overflow: 'hidden' }, video: { src, position: 'center', shade: HERO_SHADE } };
  }
  return {
    style: {
      backgroundImage: `${HERO_SHADE}, url('${src.replace(/'/g, '%27')}')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
    },
    video: null,
  };
}

function Hero({ data, country, locations, active, override }) {
  const background = heroBackground(data.media?.hero);
  const showCountryBar = !country && locations.length > 0;
  /* a chosen country gets its own texts, unless the admin wrote them for that country */
  const texts = active && !override ? countryHeroTexts(active) : null;
  const eyebrow = texts ? texts.eyebrow : data.hero?.eyebrow;
  const title = texts ? texts.title : data.hero?.title;
  const description = texts ? texts.description : data.hero?.description;
  const countryLabel = active ? active.country : (country ? country.charAt(0).toUpperCase() + country.slice(1) : '');
  return (
    <section className={`hero${showCountryBar ? ' has-country-bar' : ''}`} style={background.style}>
      <BannerMedia video={background.video} />
      <div className="container hero-content" style={background.video ? { position: 'relative', zIndex: 2 } : undefined}>
        <div className="hero-main">
          <Text className="eyebrow" value={eyebrow} />
          <Text as="h1" value={title} split intro />
          <Text as="p" value={description} split />
          <div className="hero-btns">
            <Link to={pagePath('jobs', country)} className="btn btn-gold">BROWSE JOBS</Link>
            <Link to={pagePath('contact', country)} className="btn btn-outline">TALK TO US</Link>
          </div>
        </div>
        <div className="hero-highlights" aria-label="Key Recruitment Highlights">
          {(data.highlights?.items || []).filter((item) => item && (item.title || item.text)).map((item, index) => (
            <div className="hero-highlight-card" key={index}>
              <strong id={index === 1 && country ? 'hero-highlight-country' : undefined}>
                {index === 1 && country ? countryLabel : item.title}
              </strong>
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="hero-shape"></div>
      {showCountryBar && <HeroCountryBar locations={locations} />}
    </section>
  );
}

/* photo and video slideshow under the hero (shown only when the admin enables it) */
function Slideshow({ data }) {
  const show = data.slideshow || {};
  const items = (show.items || []).filter((item) => item && item.url);
  if (!show.enabled || !items.length) return null;
  return (
    <section className="section">
      <div className="container">
        <div className="section-head center reveal">
          <Text className="eyebrow" value={show.eyebrow} />
          <Text as="h2" value={show.title} />
        </div>
        <MediaSlider className="reveal" items={items} autoplay={show.autoplay !== false} interval={show.interval} />
      </div>
    </section>
  );
}

function Story({ data }) {
  const image = data.media?.storyImage;
  return (
    <section className="section">
      <div className="container">
        <div className="split">
          <div className="reveal-left">
            <Text className="eyebrow" value={data.story?.eyebrow} />
            <Text as="h2" value={data.story?.title} />
            <Text as="p" className="lead" value={data.story?.paragraph1} style={{ marginTop: 20 }} />
            <Text as="p" className="lead" value={data.story?.paragraph2} style={{ marginTop: 16 }} />
            <Text as="p" value={data.story?.tagline} style={{ marginTop: 20, fontWeight: 700, color: 'var(--burgundy)' }} />
            <Link to="/about" className="btn btn-outline-dark" style={{ marginTop: 30 }}>LEARN MORE ABOUT US →</Link>
          </div>
          <div className="img-frame reveal-right">
            {image && <img src={image} alt="Recruitment consultants at work" loading="lazy" decoding="async" />}
          </div>
        </div>
        <StatsGrid items={data.stats?.items} />
      </div>
    </section>
  );
}

function WhyUs({ data, country }) {
  const [more, setMore] = useState(null);
  const closeMore = useCallback(() => setMore(null), []);
  const bullets = useMemo(() => (data.whyUs?.bullets || [])
    .map((b) => (typeof b === 'string' ? { text: b } : b))
    .filter((b) => b && (b.text || b.url)), [data.whyUs?.bullets]);
  const showcaseOn = bullets.some((b) => b.url);
  const show = data.whyUs?.slideshow || {};
  const slides = (show.items || []).filter((item) => item && item.url);
  const image = data.media?.whyUsImage;

  return (
    <section className="section section-alt">
      <div className="container">
        <div className={`split${showcaseOn ? ' whyus-horizontal' : ''}`}>
          {!showcaseOn && (
            <div className="img-frame reveal-left" id="home-whyus-frame">
              {show.enabled && slides.length ? (
                <MediaSlider items={slides} autoplay={show.autoplay !== false} interval={show.interval} />
              ) : (
                image && <img src={image} alt="Interview screening process" loading="lazy" decoding="async" />
              )}
            </div>
          )}
          <div className="reveal-right">
            <Text className="eyebrow" value={data.whyUs?.eyebrow} />
            <Text as="h2" value={data.whyUs?.title} />
            <Text as="p" className="lead" value={data.whyUs?.description} style={{ marginTop: 20 }} />
            {!showcaseOn && (
              <ul className="whyus-list stagger">
                {bullets.map((b, index) => (
                  <li key={index} style={{ display: 'flex', gap: 10, alignItems: 'center', fontWeight: 600 }}>✓ {b.text}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {showcaseOn && <WhyUsShowcase points={bullets} onMore={setMore} />}
      </div>
      {more && (
        <WhyUsModal
          point={more}
          fallbackText={data.whyUs?.description}
          contactTo={pagePath('contact', country)}
          onClose={closeMore}
        />
      )}
    </section>
  );
}

function WhatWeDo({ data }) {
  const items = data.services?.items || [];
  const [open, setOpen] = useState(-1);
  /* several "What We Do" pictures rotate as a slideshow; one picture is shown as it is */
  const gallery = (Array.isArray(data.media?.servicesImages) ? data.media.servicesImages : []).filter((item) => item && item.url);
  const image = data.media?.servicesImage || gallery[0]?.url;
  return (
    <section className="section">
      <div className="container">
        <div className="section-head center reveal">
          <Text className="eyebrow" value={data.services?.eyebrow} />
          <Text as="h2" value={data.services?.title} />
          <Text as="p" className="lead mx-auto" value={data.services?.description} style={{ marginTop: 18 }} />
        </div>
        <div className="services-layout">
          <div className="services-accordion reveal-left">
            {items.map((item, index) => {
              const isOpen = open === index;
              return (
                <div className={`svc-row${isOpen ? ' open' : ''}`} key={index}>
                  <button type="button" className="svc-head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : index)}>
                    <span className="svc-num">{String(index + 1).padStart(2, '0')}</span>
                    <span className="svc-text">
                      <span className="svc-title">{item.title}</span>
                      <span className="svc-sub">{item.subtitle}</span>
                    </span>
                    <span className="svc-plus" aria-hidden="true">+</span>
                  </button>
                  {isOpen && <p className="svc-body">{item.description}</p>}
                </div>
              );
            })}
          </div>
          <div className={`services-visual reveal-right${gallery.length || image ? '' : ' services-visual--empty'}`} aria-label="STAR GROUP recruitment services">
            {gallery.length > 1
              ? <MediaSlider items={gallery.map((item) => ({ url: item.url }))} autoplay />
              : image && <img src={image} alt="" loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
          </div>
        </div>
      </div>
    </section>
  );
}

function Presence({ data, offices, country }) {
  return (
    <section className="section gp-section" id="global-presence">
      <div className="container">
        <div className="gp-head reveal">
          <Text className="gp-eyebrow" value={data.presence?.eyebrow} />
          <Text as="h2" value={data.presence?.title} />
          <Text as="p" value={data.presence?.description} />
        </div>
        <div className="gp" aria-roledescription="carousel" aria-label="Our office locations">
          {offices === null
            ? <p className="gp-empty">Loading locations…</p>
            : <PresenceSlider locations={inChosenCountry(offices, country)} country={country} />}
        </div>
      </div>
    </section>
  );
}
