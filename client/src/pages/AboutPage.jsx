import { useLocation } from 'react-router-dom';
import { usePageContent } from '../hooks/usePageContent';
import { useReveal } from '../hooks/useReveal';
import { usePageSeo } from '../hooks/usePageSeo';
import { useActiveCountry } from '../hooks/useActiveCountry';
import { countryFromPath } from '../utils/country';
import MediaSlider from '../components/common/MediaSlider';
import CtaBanner from '../components/common/CtaBanner';
import PageHero from '../components/common/PageHero';
import { StatsGrid } from '../components/common/StatsGrid';
import { ContentBlocks, CustomHtml } from '../components/common/ContentBlocks';

const VALUE_ICONS = [
  [/transparen/i, '💎'],
  [/quality|screen/i, '🛡️'],
  [/speed|fast|quick/i, '⚡'],
  [/global|reach|world/i, '🌍'],
  [/complian|legal/i, '⚖️'],
  [/support|care/i, '🤝'],
];

function valueIcon(item) {
  const custom = String(item?.icon || '').trim();
  if (custom && custom !== '✓' && custom !== '✔') return custom;
  const title = String(item?.title || '');
  const match = VALUE_ICONS.find(([pattern]) => pattern.test(title));
  return match ? match[1] : (custom || '✓');
}

/* the About page: texts, gallery and extra blocks come from the admin panel (page "about") */
export default function AboutPage() {
  const location = useLocation();
  const country = countryFromPath(location.pathname);
  const { data, loaded, override } = usePageContent('about', location.pathname);
  const active = useActiveCountry();
  /* the statistics row is the one from the home page, as on the original site */
  const home = usePageContent('home', location.pathname);
  const d = data || {};
  usePageSeo('about', d.seo);
  const heroEyebrow = active && !override ? `About STAR GROUP — ${active.country}` : d.hero?.eyebrow;
  useReveal([loaded, home.loaded]);

  const gallery = (d.gallery?.items || []).filter((item) => item && item.url);
  const values = d.values?.items || [];

  return (
    <div className="about-page">
      <PageHero slug="about" fallback={d.hero}>
        <div className="container">
          {heroEyebrow && <span className="eyebrow">{heroEyebrow}</span>}
          {d.hero?.title && <h1>{d.hero.title}</h1>}
          <div className="breadcrumb"><a href="/">Home</a> / About Us</div>
        </div>
      </PageHero>

      <section className="section">
        <div className="container">
          <div className="split">
            <div className="reveal-left">
              {d.story?.eyebrow && <span className="eyebrow">{d.story.eyebrow}</span>}
              {d.story?.title && <h2>{d.story.title}</h2>}
              {d.story?.paragraph1 && <p className="lead" style={{ marginTop: 20 }}>{d.story.paragraph1}</p>}
              {d.story?.paragraph2 && <p className="lead" style={{ marginTop: 16 }}>{d.story.paragraph2}</p>}
              {d.story?.paragraph3 && <p className="lead" style={{ marginTop: 16 }}>{d.story.paragraph3}</p>}
            </div>
            {d.story?.image && (
              <div className="img-frame reveal-right">
                <img src={d.story.image} alt="STAR GROUP team" loading="lazy" decoding="async" />
              </div>
            )}
          </div>
          <CustomHtml html={d.customHtml} />
          <ContentBlocks blocks={d.blocks} />
          <StatsGrid items={home.data?.stats?.items} />
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-head center reveal">
            {d.values?.eyebrow && <span className="eyebrow">{d.values.eyebrow}</span>}
            {d.values?.title && <h2>{d.values.title}</h2>}
          </div>
          <div className="services-grid stagger">
            {values.filter(Boolean).map((item, index) => (
              <div className="service-card reveal" key={index}>
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.title || ''}
                    loading="lazy"
                    style={{ width: '100%', borderRadius: 'var(--radius)', marginBottom: 16, objectFit: 'cover', aspectRatio: '16/10' }}
                  />
                )}
                {item.image ? (
                  <div className="value-card-head">
                    <div className="service-icon">{valueIcon(item)}</div>
                    <h3>{item.title}</h3>
                  </div>
                ) : (
                  <>
                    <div className="service-icon">{valueIcon(item)}</div>
                    <h3>{item.title}</h3>
                  </>
                )}
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {d.gallery?.enabled && gallery.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head center reveal">
              {d.gallery.eyebrow && <span className="eyebrow">{d.gallery.eyebrow}</span>}
              {d.gallery.title && <h2>{d.gallery.title}</h2>}
            </div>
            <MediaSlider className="reveal" items={gallery} autoplay={d.gallery.autoplay !== false} interval={d.gallery.interval} />
          </div>
        </section>
      )}

      <CtaBanner cta={d.cta} country={country} />
    </div>
  );
}
