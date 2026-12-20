import { useEffect } from 'react';
import { useSearchParams, Link, useLocation } from 'react-router-dom';
import { getJob } from '../services/api/publicApi';
import { useAsync } from '../hooks/useAsync';
import { useReveal } from '../hooks/useReveal';
import { usePageSeo } from '../hooks/usePageSeo';
import { useLiveTick } from '../hooks/useLiveTick';
import { pagePath, countryFromPath } from '../utils/country';
import { formatSalary } from '../utils/salary';
import JobApplyForm from '../components/job/JobApplyForm';
import PageHero from '../components/common/PageHero';

/* one job: its details, and the application form in the side panel */
export default function JobDetailPage() {
  usePageSeo('job-detail');
  const [params] = useSearchParams();
  const location = useLocation();
  const country = countryFromPath(location.pathname);
  const id = params.get('id') || '';
  const liveTick = useLiveTick(['jobs']);
  const job = useAsync(() => (id ? getJob(id) : Promise.resolve(null)), [id, liveTick]);
  const j = job.data;
  /* the details and side panel start hidden; this shows them once the job has loaded */
  useReveal([job.loading, j?.id]);

  useEffect(() => {
    if (j) document.title = `${j.title || 'Job'} — ${j.country || ''} | STAR GROUP`;
  }, [j]);

  return (
    <div className="job-detail-page">
      <PageHero slug="job-detail" style={{ padding: '150px 0 60px' }}>
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link> / <Link to={pagePath('jobs', country)}>Jobs</Link> / Job Detail</div>
        </div>
      </PageHero>

      <section className="section" style={{ paddingTop: 60 }}>
        <div className="container">
          {job.loading && <p className="lead">Loading job details…</p>}
          {!job.loading && !j && (
            <div className="job-detail-grid">
              <div className="job-detail-main">
                <h1>{id ? 'This job is no longer available' : 'No job selected'}</h1>
                <p className="lead">
                  The position may have been filled or closed. You can browse the other open positions.
                </p>
                <Link className="btn btn-gold mt-10" to={pagePath('jobs', country)}>View all jobs</Link>
              </div>
            </div>
          )}
          {j && (
            <div className="job-detail-grid">
              <div className="job-detail-main reveal-left">
                {j.imageUrl && (
                  <div className="job-detail-image">
                    <img src={j.imageUrl} alt={j.title || 'Job'} />
                  </div>
                )}
                <span className="eyebrow">{j.country || ''} {j.flagEmoji || ''}</span>
                <h1>{j.title || 'Available Position'}</h1>
                <ul className="detail-list mt-10">
                  <DetailRow label="Country" value={j.country} />
                  <DetailRow label="Position" value={j.title} />
                  <DetailRow label="Vacancies" value={j.vacancies} />
                  <DetailRow label="Salary" value={formatSalary(j)} />
                  <DetailRow label="Working Hours" value={j.hours} />
                  <DetailRow label="Benefits" value={j.extras} />
                  <DetailRow label="Experience Required" value={j.experience} />
                  <DetailRow label="Documents Required" value={j.documents} />
                  <DetailRow label="Application Deadline" value={j.deadline || 'Open until filled'} />
                </ul>
              </div>

              <div className="sidebar-card reveal-right">
                <h4 id="sidebar-title" style={{ marginBottom: 8 }}>{`${j.title || ''} — ${j.country || ''}`}</h4>
                <div className="job-price" id="sidebar-price">{formatSalary(j)}</div>
                <p className="lead" style={{ fontSize: '.9rem', marginBottom: 24 }}>
                  Complete the form below and our recruitment team will contact you if you are shortlisted.
                </p>
                <JobApplyForm jobId={j.id} />
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/* a line of the details list; an empty value shows a dash */
function DetailRow({ label, value }) {
  return (
    <li>
      <b>{label}</b>
      <span>{value || '—'}</span>
    </li>
  );
}
