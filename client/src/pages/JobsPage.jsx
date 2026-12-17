import { useMemo, useState } from 'react';
import { useLocation, useSearchParams, Link } from 'react-router-dom';
import { getJobs } from '../services/api/publicApi';
import { useLiveTick } from '../hooks/useLiveTick';
import { countryFromPath, toSlug } from '../utils/country';
import { useAsync } from '../hooks/useAsync';
import { useReveal } from '../hooks/useReveal';
import { usePageCms } from '../hooks/usePageCms';
import { usePageSeo } from '../hooks/usePageSeo';
import { useActiveCountry } from '../hooks/useActiveCountry';
import JobCard from '../components/common/JobCard';
import CtaBanner from '../components/common/CtaBanner';
import PageHero from '../components/common/PageHero';
import { CustomHtml } from '../components/common/ContentBlocks';

/* the jobs page: the list with a search by title; texts, filters and the banner come from the admin panel (page "jobs") */
export default function JobsPage() {
  const location = useLocation();
  const country = countryFromPath(location.pathname);
  const [params] = useSearchParams();
  const urlCountry = params.get('country') || '';
  const [keyword, setKeyword] = useState(params.get('keyword') || '');
  const liveTick = useLiveTick(['jobs']);
  const jobs = useAsync(() => getJobs(), [liveTick]);
  const { cms, loaded, override } = usePageCms('jobs', location.pathname);
  const active = useActiveCountry();
  const c = cms || {};
  const hero = c.hero || {};
  const filters = c.filters || {};
  const section = c.section || {};
  const messages = c.messages || {};
  usePageSeo('jobs', c.seo);
  /* a chosen country gets its own heading, unless the admin wrote it for that country */
  const countryHeading = active && !override;
  const heroEyebrow = countryHeading ? `Careers in ${active.country}` : hero.eyebrow;
  const heroTitle = countryHeading
    ? `Latest Opportunities in ${active.country}`
    : (hero.title !== undefined ? hero.title : 'Jobs');
  useReveal([jobs.loading, loaded]);

  const shown = useMemo(() => {
    const word = keyword.trim().toLowerCase();
    return (jobs.data || []).filter((job) => {
      /* the chosen country (the address) first, then a country given in the link */
      const inCountry = country
        ? toSlug(job.country) === country
        : urlCountry ? String(job.country || '').toLowerCase() === urlCountry.toLowerCase() : true;
      const inTitle = !word || String(job.title || '').toLowerCase().includes(word);
      return inCountry && inTitle;
    });
  }, [jobs.data, keyword, country, urlCountry]);

  const crumb = hero.breadcrumb !== undefined && hero.breadcrumb !== null ? String(hero.breadcrumb) : 'Jobs';
  const hasHead = Boolean(section.eyebrow || section.title || section.description);

  return (
    <div className="jobs-page">
      {hero.show !== false && (
        <PageHero slug="jobs" fallback={hero}>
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

      <section className="section">
          <div className="container">
            {hasHead && (
              <div style={{ textAlign: 'center', maxWidth: 760, margin: '0 auto 36px' }}>
                {section.eyebrow && <span className="eyebrow">{section.eyebrow}</span>}
                {section.title && <h2>{section.title}</h2>}
                {section.description && <p className="lead">{section.description}</p>}
              </div>
            )}
            {filters.show !== false && (
              <div className="jobs-toolbar reveal">
                {filters.showSearch !== false && (
                  <input
                    type="text"
                    id="filter-search"
                    placeholder={filters.searchPlaceholder ?? 'Search by job title...'}
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                  />
                )}
              </div>
            )}
            {section.showList !== false && (
              <div className="jobs-grid" id="jobs-list">
                {jobs.loading && <p className="lead">{messages.loading || 'Loading jobs…'}</p>}
                {!jobs.loading && !shown.length && (
                  <p className="lead">{messages.empty || 'No jobs match your search right now. Please check back soon.'}</p>
                )}
                {shown.map((job) => <JobCard key={job.id} job={job} />)}
              </div>
            )}
          </div>
      </section>

      <CustomHtml html={c.customHtml} />
      <CtaBanner cta={c.cta} country={country} />
    </div>
  );
}
