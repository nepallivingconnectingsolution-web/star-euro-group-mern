import { useEffect, useState } from 'react';
import { apiGet, apiSend, siteUrl } from '../adminApi';
import { useAdmin } from '../adminContext';
import { useToast } from '../toastContext';
import { ImageField } from '../MediaParts';

const slugOf = (name) => String(name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export default function OverviewSection() {
  const { go, locations } = useAdmin();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [logoCountry, setLogoCountry] = useState('');
  const [logoExtras, setLogoExtras] = useState(null);
  const [logoUrl, setLogoUrl] = useState('');
  const [savingLogo, setSavingLogo] = useState(false);

  function load() {
    Promise.all([apiGet('/jobs/admin/all'), apiGet('/applications'), apiGet('/contact')])
      .then(([jobs, applications, contacts]) => {
        const published = jobs.filter((j) => j.status === 'published');
        setData({
          jobs,
          published: published.length,
          drafts: jobs.filter((j) => j.status === 'draft').length,
          closed: jobs.filter((j) => j.status === 'closed').length,
          archived: jobs.filter((j) => j.status === 'archived').length,
          applications: applications.length,
          newApplications: applications.filter((a) => a.status === 'new').length,
          contacts: contacts.length,
          vacancies: published.reduce((t, j) => t + Number(j.vacancies || 0), 0)
        });
      })
      .catch(() => toast('Unable to load dashboard data.', 'error'));
  }

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let active = true;
    apiGet('/content/settings', { country: logoCountry })
      .then((res) => {
        if (!active) return;
        let extras = res?.settings?.pageExtras;
        if (typeof extras === 'string') {
          try { extras = JSON.parse(extras); } catch { extras = null; }
        }
        const base = extras && typeof extras === 'object' ? extras : {};
        const normalized = { ...base, global: base.global || {}, pages: base.pages || {} };
        setLogoExtras(normalized);
        setLogoUrl(normalized.global.logo || '');
      })
      .catch(() => {
        if (active) toast('Unable to load logo settings.', 'error');
      });
    return () => { active = false; };
  }, [logoCountry]); // eslint-disable-line react-hooks/exhaustive-deps

  async function saveLogo() {
    if (!logoExtras) return;
    setSavingLogo(true);
    try {
      const next = { ...logoExtras, global: { ...logoExtras.global, logo: logoUrl } };
      await apiSend('/content/settings', 'PUT', { settings: { pageExtras: JSON.stringify(next) } }, { country: logoCountry });
      setLogoExtras(next);
      toast('Logo saved. Changes are live on the website.');
    } catch (err) {
      toast(err.message || 'Could not save logo.', 'error');
    } finally {
      setSavingLogo(false);
    }
  }

  const activeLocations = (locations || []).filter((loc) => loc && loc.isActive);

  const stat = (label, icon, key, help) => (
    <div className="dashboard-stat">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon">{icon}</span>
      </div>
      <div className="stat-value">{data ? data[key] : '—'}</div>
      <div className="stat-help">{help}</div>
    </div>
  );

  const recent = data
    ? [...data.jobs].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 7)
    : null;

  return (
    <section className="admin-view">
      <div className="admin-topbar">
        <div className="page-heading">
          <h1>Dashboard</h1>
          <p>Manage STAR GROUP recruitment operations and website content.</p>
        </div>
        <div className="top-actions">
          <button className="refresh-button" type="button" onClick={load}>↻ Refresh</button>
          <a className="website-button" href={siteUrl('/')} target="_blank" rel="noreferrer">View Website ↗</a>
        </div>
      </div>

      <div className="dashboard-grid">
        {stat('Live Jobs', 'J', 'published', 'Currently visible on the website')}
        {stat('Draft Jobs', 'D', 'drafts', 'Not publicly visible')}
        {stat('Applications', 'A', 'applications', 'Total candidate applications')}
        {stat('New Applications', 'N', 'newApplications', 'Waiting for review')}
        {stat('Closed Jobs', 'C', 'closed', 'Closed recruitment positions')}
        {stat('Archived', 'R', 'archived', 'Archived job records')}
        {stat('Enquiries', 'E', 'contacts', 'Employer and contact enquiries')}
        {stat('Total Vacancies', 'V', 'vacancies', 'Across published jobs')}
      </div>

      <div className="panel-card panel-card-pad" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <div>
            <h3 style={{ margin: 0 }}>Website Logo</h3>
            <span style={{ fontSize: 12, color: '#6b6460' }}>
              Change the logo for the Master Website or any individual Country.
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <select
              value={logoCountry}
              onChange={(e) => setLogoCountry(e.target.value)}
              style={{ minWidth: 220, padding: '9px 12px', borderRadius: 10, border: '1px solid #d5cdc7' }}
            >
              <option value="">🌐 Master Website (Default)</option>
              {activeLocations.map((loc) => (
                <option key={loc._id || loc.id} value={slugOf(loc.country)}>
                  {loc.flagEmoji || ''} {loc.country}
                </option>
              ))}
            </select>
            <button type="button" className="btn btn-primary" onClick={saveLogo} disabled={savingLogo || !logoExtras}>
              {savingLogo ? 'Saving...' : 'Save Logo'}
            </button>
          </div>
        </div>
        <ImageField
          label={logoCountry ? 'Country Logo (leave empty to use the master website logo)' : 'Master Website Logo'}
          value={logoUrl}
          onChange={setLogoUrl}
          help="Shown in the header, footer, chat widget, and 404 page."
        />
      </div>

      <div className="quick-actions">
        <button className="quick-action" type="button" onClick={() => go('jobs')}>
          <strong>+ Add New Job</strong><span>Create a recruitment vacancy</span>
        </button>
        <button className="quick-action" type="button" onClick={() => go('jobs')}>
          <strong>Manage Jobs</strong><span>Edit, publish, draft or close jobs</span>
        </button>
        <button className="quick-action" type="button" onClick={() => go('applications')}>
          <strong>Review Applications</strong><span>Check candidate submissions</span>
        </button>
        <a className="quick-action" href={siteUrl('/')} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: 'inherit' }}>
          <strong>View Website ↗</strong><span>Open the public STAR GROUP website</span>
        </a>
      </div>

      <div className="dashboard-columns">
        <div className="panel-card">
          <div className="panel-header">
            <h3>Recent Jobs</h3>
            <button type="button" onClick={() => go('jobs')}>View All</button>
          </div>
          <div className="panel-body">
            {!recent && <div className="empty-state">Loading jobs...</div>}
            {recent && !recent.length && (
              <div className="empty-state">
                <div className="empty-icon">▣</div>
                <strong>No jobs yet</strong>
                <span>Create your first recruitment job.</span>
              </div>
            )}
            {recent && recent.map((job) => (
              <div className="recent-job" key={job.id}>
                <div className="recent-job-main">
                  <div className="recent-job-title">{job.title}</div>
                  <div className="recent-job-meta">{job.flagEmoji || ''} {job.country} · {Number(job.vacancies || 0)} vacancies</div>
                </div>
                <span className={`status-pill ${job.status || 'draft'}`}>{job.status || 'draft'}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel-card">
          <div className="panel-header"><h3>System Overview</h3></div>
          <div className="panel-body">
            <div className="activity-item"><div className="activity-dot" /><div className="activity-text"><strong>Admin dashboard online</strong><span>STAR GROUP management system</span></div></div>
            <div className="activity-item"><div className="activity-dot" /><div className="activity-text"><strong>Job management enabled</strong><span>Create, edit, publish and draft vacancies</span></div></div>
            <div className="activity-item"><div className="activity-dot" /><div className="activity-text"><strong>Candidate applications</strong><span>Review and update application statuses</span></div></div>
            <div className="activity-item"><div className="activity-dot" /><div className="activity-text"><strong>Public website connected</strong><span>Use View Website to inspect live pages</span></div></div>
          </div>
        </div>
      </div>
    </section>
  );
}
