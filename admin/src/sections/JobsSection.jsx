import { useEffect, useMemo, useState } from 'react';
import { apiGet, apiSend } from '../adminApi';
import { useAdmin } from '../adminContext';
import { useToast } from '../toastContext';
import { useConfirm } from '../confirmContext';
import JobForm from './JobForm';

const STATUS_LABEL = { published: 'Published', draft: 'Draft', closed: 'Closed', archived: 'Archived' };

export default function JobsSection() {
  const toast = useToast();
  const askConfirm = useConfirm();
  const { reload } = useAdmin();
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new job, job = edit
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0); // bumping this reloads the list

  useEffect(() => {
    let active = true;
    apiGet('/jobs/admin/all')
      .then((rows) => { if (active) setJobs(rows); })
      .catch(() => toast('Unable to load jobs.', 'error'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [version]); // eslint-disable-line react-hooks/exhaustive-deps

  const load = () => setVersion((v) => v + 1);

  const countries = useMemo(
    () => [...new Set(jobs.map((j) => String(j.country || '').trim()).filter(Boolean))].sort(),
    [jobs]
  );

  const filtered = jobs.filter((job) => {
    const text = `${job.title || ''} ${job.country || ''}`.toLowerCase();
    return (!search.trim() || text.includes(search.trim().toLowerCase()))
      && (!status || job.status === status)
      && (!countryFilter || job.country === countryFilter);
  });

  const count = (s) => jobs.filter((j) => j.status === s).length;

  async function changeStatus(job, next) {
    const verb = { published: 'publish', draft: 'move to draft', closed: 'close', archived: 'archive' }[next] || 'update';
    if (!(await askConfirm({ title: `${verb[0].toUpperCase()}${verb.slice(1)} job?`, message: `Are you sure you want to ${verb} "${job.title}"?` }))) return;
    try {
      await apiSend(`/jobs/${encodeURIComponent(job.id)}`, 'PUT', { ...job, status: next });
      toast(`Job ${verb}ed successfully.`);
      load();
      reload();
    } catch (err) {
      toast(err.message || 'Could not change job status.', 'error');
    }
  }

  async function duplicate(job) {
    try {
      await apiSend('/jobs', 'POST', {
        title: `${job.title} - Copy`,
        country: job.country,
        flagEmoji: job.flagEmoji,
        vacancies: job.vacancies,
        salary: job.salary,
        extras: job.extras,
        hours: job.hours,
        experience: job.experience,
        documents: job.documents,
        deadline: job.deadline,
        employerInfo: job.employerInfo,
        status: 'draft'
      });
      toast('Job duplicated as a draft.');
      load();
      reload();
    } catch (err) {
      toast(err.message || 'Could not duplicate job.', 'error');
    }
  }

  async function remove(job) {
    if (!(await askConfirm({ title: `Delete "${job.title}"?`, message: 'This permanently removes the job from the database.', confirmLabel: 'Delete', danger: true }))) return;
    try {
      await apiSend(`/jobs/${encodeURIComponent(job.id)}`, 'DELETE');
      toast('Job deleted.');
      load();
      reload();
    } catch (err) {
      toast(err.message || 'Could not delete job.', 'error');
    }
  }

  return (
    <section className="admin-view">
      <div className="admin-topbar">
        <div className="page-heading">
          <h1>Jobs</h1>
          <p>Add, edit, publish, draft, close or archive recruitment jobs.</p>
        </div>
        <div className="top-actions">
          <button className="refresh-button" type="button" onClick={load}>↻ Refresh</button>
          <button className="btn btn-primary" type="button" onClick={() => setEditing({})}>+ New Job</button>
        </div>
      </div>

      <div className="job-summary">
        <div className="summary-chip"><strong>{jobs.length}</strong> Total</div>
        <div className="summary-chip"><strong>{count('published')}</strong> Published</div>
        <div className="summary-chip"><strong>{count('draft')}</strong> Draft</div>
        <div className="summary-chip"><strong>{count('closed')}</strong> Closed</div>
        <div className="summary-chip"><strong>{count('archived')}</strong> Archived</div>
      </div>

      <div className="jobs-filters">
        <input type="search" placeholder="Search jobs by title or country..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)}>
          <option value="">All Countries</option>
          {countries.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button className="refresh-button" type="button" onClick={() => { setSearch(''); setStatus(''); setCountryFilter(''); }}>Clear</button>
      </div>

      <div className="panel-card">
        <div className="job-table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Photo</th><th>Job</th><th>Country</th><th>Vacancies</th><th>Salary</th><th>Status</th><th>Deadline</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={8}>Loading...</td></tr>}
              {!loading && !filtered.length && (
                <tr>
                  <td colSpan={8}>
                    <div className="empty-state">
                      <div className="empty-icon">▣</div>
                      <strong>No jobs found</strong>
                      <span>Try another search or create a new job.</span>
                    </div>
                  </td>
                </tr>
              )}
              {filtered.map((job) => (
                <tr key={job.id}>
                  <td>
                    {job.imageUrl
                      ? <div className="job-thumb" style={{ backgroundImage: `url('${job.imageUrl}')` }} />
                      : <div className="job-thumb-empty">—</div>}
                  </td>
                  <td>
                    <div className="job-title-cell">
                      <strong>{job.title}</strong>
                      <small>ID: {job.id}</small>
                    </div>
                  </td>
                  <td>{job.flagEmoji || ''} {job.country}</td>
                  <td>{Number(job.vacancies || 0)}</td>
                  <td>{job.salary || '—'}</td>
                  <td><span className={`status-pill ${job.status || 'draft'}`}>{job.status || 'draft'}</span></td>
                  <td>{job.deadline || 'Open until filled'}</td>
                  <td>
                    <div className="action-group">
                      <button className="btn btn-ghost btn-small" type="button" onClick={() => setEditing(job)}>Edit</button>
                      <button className="btn btn-ghost btn-small" type="button" onClick={() => duplicate(job)}>Duplicate</button>
                      {job.status === 'published'
                        ? <button className="btn btn-ghost btn-small" type="button" onClick={() => changeStatus(job, 'draft')}>Draft</button>
                        : <button className="btn btn-ghost btn-small" type="button" onClick={() => changeStatus(job, 'published')}>Publish</button>}
                      {job.status !== 'closed' && (
                        <button className="btn btn-ghost btn-small" type="button" onClick={() => changeStatus(job, 'closed')}>Close</button>
                      )}
                      <button className="btn btn-danger btn-small" type="button" onClick={() => remove(job)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing !== null && (
        <JobForm
          job={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onDelete={() => { setEditing(null); remove(editing); }}
          onSaved={() => { setEditing(null); load(); reload(); }}
        />
      )}
    </section>
  );
}
