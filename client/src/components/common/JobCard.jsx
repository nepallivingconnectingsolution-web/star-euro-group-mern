import { Link, useLocation } from 'react-router-dom';
import { pagePath, countryFromPath } from '../../utils/country';
import { formatSalary } from '../../utils/salary';

/* one job as a card (the same markup as the original jobs page) */
export default function JobCard({ job }) {
  const location = useLocation();
  const country = countryFromPath(location.pathname);
  const salary = formatSalary(job);
  const vacancies = job.vacancies || 0;

  return (
    <div className="job-card reveal">
      {job.imageUrl && (
        <div className="job-card-image">
          <img src={job.imageUrl} alt={job.title || 'Job'} />
        </div>
      )}
      <div className="job-flag"><span>{salary}</span></div>
      <div className="job-body">
        <h3>{job.title || 'Available Position'}</h3>
        <div className="job-meta">
          <span className="job-tag">{vacancies} {Number(job.vacancies) === 1 ? 'Vacancy' : 'Vacancies'}</span>
        </div>
        <div className="job-price">{salary}</div>
        <div className="job-extras">{job.extras || ''}</div>
        <div className="job-location">📍 {job.country || ''}</div>
        <Link to={`${pagePath('job-detail', country)}?id=${encodeURIComponent(job.id)}`} className="btn btn-outline-dark">
          VIEW JOB →
        </Link>
      </div>
    </div>
  );
}
