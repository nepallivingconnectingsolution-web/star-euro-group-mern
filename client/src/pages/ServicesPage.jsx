import { useLocation } from 'react-router-dom';
import { usePageContent } from '../hooks/usePageContent';
import { useReveal } from '../hooks/useReveal';
import { usePageSeo } from '../hooks/usePageSeo';
import { useActiveCountry } from '../hooks/useActiveCountry';
import { countryFromPath } from '../utils/country';
import CtaBanner from '../components/common/CtaBanner';
import PageHero from '../components/common/PageHero';
import { CustomHtml } from '../components/common/ContentBlocks';

/* the Services page: cards, industries and banner come from the admin panel (page "services") */
export default function ServicesPage() {
  const location = useLocation();
  const country = countryFromPath(location.pathname);
  const { data, loaded, override } = usePageContent('services', location.pathname);
  const active = useActiveCountry();
  const d = data || {};
  usePageSeo('services', d.seo);
  const heroEyebrow = active && !override ? `Recruitment Services in ${active.country}` : d.hero?.eyebrow;
  useReveal([loaded]);

  const items = Array.isArray(d.items) ? d.items : [];
  const industries = Array.isArray(d.industries?.items) ? d.industries.items : [];

  return (
    <div className="services-page">
      <PageHero slug="services" fallback={d.hero}>
        <div className="container">
          {heroEyebrow && <span className="eyebrow">{heroEyebrow}</span>}
          {d.hero?.title && <h1>{d.hero.title}</h1>}
          <div className="breadcrumb"><a href="/">Home</a> / Services</div>
        </div>
      </PageHero>

      <section className="section">
        <div className="container">
          <div className="services-grid stagger">
            {items.filter(Boolean).map((item, index) => <ServiceCard key={index} item={item} index={index} />)}
          </div>
          <CustomHtml html={d.customHtml} />
        </div>
      </section>

      {industries.length > 0 && (
        <section className="section section-alt">
          <div className="container">
            <div className="section-head center reveal">
              {d.industries.eyebrow && <span className="eyebrow">{d.industries.eyebrow}</span>}
              {d.industries.title && <h2>{d.industries.title}</h2>}
            </div>
            <div className="chip-grid stagger">
              {industries.filter(Boolean).map((item, index) => <IndustryChip key={index} item={item} />)}
            </div>
          </div>
        </section>
      )}

      <CtaBanner cta={d.cta} country={country} />
    </div>
  );
}

function ServiceCard({ item, index }) {
  const icon = item.icon || String(index + 1).padStart(2, '0');
  const text = item.description || item.short || '';
  return (
    <div className="service-card reveal">
      {item.image ? (
        <div className="service-card-image" style={{ marginBottom: 14, borderRadius: 10, overflow: 'hidden' }}>
          <img src={item.image} alt={item.title || ''} loading="lazy" style={{ width: '100%', height: 190, objectFit: 'cover', display: 'block' }} />
        </div>
      ) : (
        <div className="service-icon">{icon}</div>
      )}
      <h3>{item.title}</h3>
      <p>{text}</p>
    </div>
  );
}

function IndustryChip({ item }) {
  const text = item.description || item.short || '';
  if (!item.image && !text) return <div className="chip reveal">{item.title}</div>;
  return (
    <div className="chip chip-rich reveal">
      {item.image && <img className="chip-image" src={item.image} alt={item.title || ''} />}
      <div className="chip-body">
        <h4>{item.title}</h4>
        {text && <p>{text}</p>}
      </div>
    </div>
  );
}
