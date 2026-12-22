import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { pagePath, toSlug } from '../../utils/country';
import { formatSalary } from '../../utils/salary';
import DOMPurify from 'dompurify';

const ICON_MONEY = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/></svg>';
const ICON_PIN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>';
const ICON_CLOCK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';

const SHOWN = 9;
const VISIBLE_BEHIND = 3;
const INTERVAL_MS = 4000;

/* the home page's job search (left) and the stacked, auto-sliding job cards (right) */
export default function Jobs({ job, country }) {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [place, setPlace] = useState('');
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const countries = useMemo(() => [...new Set(job?.map((j) => j?.country)?.filter(Boolean))], [job]);
  const list = useMemo(
    () => (country ? job?.filter((j) => toSlug(j.country) === country) : job)?.slice(0, SHOWN),
    [job, country]
  );
  const n = list?.length;
  const current = n ? active % n : 0;

  useEffect(() => {
    if (n < 2 || paused) return undefined;
    const timer = setInterval(() => {
      if (!document.hidden) setActive((a) => (a + 1) % n);
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, [n, paused, active]);

  const go = (i) => setActive(((i % n) + n) % n);

  const submit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    const word = keyword.trim();
    if (word) params.set('keyword', word);
    const typed = place.trim().toLowerCase();
    if (typed) {
      const match = countries.find((c) => c.toLowerCase() === typed) || countries.find((c) => c.toLowerCase().includes(typed));
      if (match) params.set('country', match);
    }
    const qs = params.toString();
    navigate(`${pagePath('jobs', country)}${qs ? `?${qs}` : ''}`);
  };

  return (
    <section className="section section-alt -jobs-section">
      <div className="container">
        <div className="fj-wrap">
          <div className="fj-left reveal">
            <h2> Jobs</h2>
            <form className="fj-form" id="fj-form" autoComplete="off" onSubmit={submit}>
              <label htmlFor="fj-keyword">Keyword</label>
              <div className="fj-field">
                <input id="fj-keyword" type="text" placeholder="E.g. Welder" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
              </div>
              <label htmlFor="fj-location">Location</label>
              <div className="fj-field">
                <input id="fj-location" type="text" list="fj-countries" placeholder="E.g. Greece" value={place} onChange={(e) => setPlace(e.target.value)} />
                <datalist id="fj-countries">
                  {countries.map((c) => <option key={c} value={c} />)}
                </datalist>
              </div>
              <button type="submit" className="btn btn-primary fj-search">SEARCH →</button>
            </form>
            <Link to={pagePath('jobs', country)} className="fj-viewall">
              View All <span className="fj-viewall-btn">&#10095;</span>
            </Link>
          </div>

          <div className="fj-right" id="jobs-slider" onPointerEnter={(e) => { if (e.pointerType === 'mouse') setPaused(true); }} onPointerLeave={(e) => { if (e.pointerType === 'mouse') setPaused(false); }}>
            <div className="fj-stage" id="-jobs">
              {n ? list.map((job, i) => {
                const d = (i - current + n) % n;
                const out = n > VISIBLE_BEHIND + 1 && d === n - 1;
                const classes = ['fj-card', d === 0 && 'is-front', out && 'is-out', d > VISIBLE_BEHIND && !out && 'is-hidden'].filter(Boolean).join(' ');
                return (
                  <JobSlide key={job.id || i} job={job} country={country} className={classes} depth={Math.min(d, VISIBLE_BEHIND)} front={d === 0} />
                );
              }) : (
                <article className="fj-card is-front">
                  <h3>{country ? `No Open Roles in ${toTitle(country)}` : 'No Open Roles Right Now'}</h3>
                  <p className="fj-desc">New vacancies are added regularly. Contact our team or switch country to explore other openings.</p>
                  <Link className="fj-link" to="/contact">Contact Us →</Link>
                </article>
              )}
            </div>
            {n > 1 && (
              <div className="fj-arrows">
                <button type="button" className="fj-arrow" id="jobs-prev" aria-label="Previous job" onClick={() => go(current - 1)}>&#10094;</button>
                <button type="button" className="fj-arrow" id="jobs-next" aria-label="Next job" onClick={() => go(current + 1)}>&#10095;</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* one job card of the stack */
function JobSlide({ job, country, className, depth, front }) {
  const vacancies = Number(job.vacancies) || 0;
  const third = job.hours || `${vacancies} ${vacancies === 1 ? 'Vacancy' : 'Vacancies'}`;
  const description = [job.experience, job.extras].filter(Boolean).join(' • ');
  return (
    <article className={className} style={{ '--d': depth }} aria-hidden={front ? 'false' : 'true'}>
      <h3>{job.title || 'Available Position'}</h3>
      <ul className="fj-meta">
        <li><Icon svg={ICON_MONEY} /><span>{formatSalary(job)}</span></li>
        <li><Icon svg={ICON_PIN} /><span>{job.country || ''}</span></li>
        <li><Icon svg={ICON_CLOCK} /><span>{third}</span></li>
      </ul>
      <p className="fj-desc">{description}</p>
      <Link className="fj-link" to={`${pagePath('job-detail', country)}?id=${encodeURIComponent(job.id)}`} tabIndex={front ? 0 : -1}>View Job →</Link>
    </article>
  );
}

/* a fixed icon; display: contents keeps the icon as a direct child of the list item */
function Icon({ svg }) {
  return <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(String(svg ?? ''), { USE_PROFILES: { svg: true, svgFilters: true } }) }} />;
}

function toTitle(slug) {
  return String(slug).replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
