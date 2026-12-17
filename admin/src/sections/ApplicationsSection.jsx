import { useEffect, useState } from 'react';
import { apiSend, apiGet, apiBlob } from '../adminApi';
import { useAdmin } from '../adminContext';
import { Modal } from '../ui';
import { useToast } from '../toastContext';

const STATUSES = ['new', 'reviewed', 'shortlisted', 'rejected', 'hired', 'archived'];

/* the files each applicant uploaded, with the label the original dashboard used */
const FILES = [
  { key: 'cvPath', type: 'cv', view: 'View CV', download: 'Download CV', suffix: 'CV' },
  { key: 'experienceCertificatePath', type: 'experienceCertificate', view: 'View Certificate', download: 'Download Certificate', suffix: 'Certificate' },
  { key: 'photoPath', type: 'photo', view: 'View Photo', download: 'Download Photo', suffix: 'Photo' },
  { key: 'workingVideoPath', type: 'workingVideo', view: 'View Video', download: 'Download Video', suffix: 'Video' }
];

/* fetch a protected file with the admin token; the server sends it inline (view) or as an attachment (download) */
function fetchFile(id, type, mode) {
  const route = mode === 'download' ? 'download' : 'file';
  return apiBlob(`/applications/${Number(id)}/${route}/${encodeURIComponent(type)}`);
}

export default function ApplicationsSection() {
  const toast = useToast();
  const { reload } = useAdmin();
  const [apps, setApps] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [viewer, setViewer] = useState(null); // { url, mime, name }

  function load() {
    apiGet('/applications')
      .then(setApps)
      .catch(() => toast('Unable to load applications.', 'error'));
  }

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => { if (viewer?.url) URL.revokeObjectURL(viewer.url); }, [viewer]);

  const filtered = apps.filter((a) => {
    const text = `${a.fullName || ''} ${a.email || ''} ${a.jobTitle || ''} ${a.position || ''}`.toLowerCase();
    return (!search.trim() || text.includes(search.trim().toLowerCase())) && (!status || a.status === status);
  });

  async function changeStatus(id, next) {
    try {
      await apiSend(`/applications/${id}/status`, 'PUT', { status: next });
      toast('Application status updated.');
      load();
      reload();
    } catch (err) {
      toast(err.message || 'Could not update application.', 'error');
    }
  }

  async function view(id, type, name) {
    try {
      const { blob } = await fetchFile(id, type, 'view');
      setViewer({ url: URL.createObjectURL(blob), mime: String(blob.type || '').toLowerCase(), name });
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function download(id, type, name) {
    try {
      const { blob, serverName } = await fetchFile(id, type, 'download');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = serverName || name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <section className="admin-view">
      <div className="admin-topbar">
        <div className="page-heading">
          <h1>Applications</h1>
          <p>Review candidate applications and uploaded documents.</p>
        </div>
        <div className="top-actions">
          <button className="refresh-button" type="button" onClick={load}>↻ Refresh</button>
        </div>
      </div>

      <div className="application-filters">
        <input type="search" placeholder="Search candidate, email or job..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      <div className="panel-card">
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Candidate</th><th>Position</th><th>Phone</th><th>Email</th><th>Passport</th><th>Documents</th><th>Status</th><th>Date</th>
              </tr>
            </thead>
            <tbody>
              {!filtered.length && (
                <tr>
                  <td colSpan={8}>
                    <div className="empty-state">
                      <div className="empty-icon">♙</div>
                      <strong>No applications found</strong>
                      <span>Candidate applications will appear here.</span>
                    </div>
                  </td>
                </tr>
              )}
              {filtered.map((a) => (
                <tr key={a.id}>
                  <td><strong>{a.fullName}</strong></td>
                  <td>
                    {a.jobTitle || a.position || '—'}
                    {a.jobCountry && <small> {a.jobCountry}</small>}
                  </td>
                  <td>{a.phone || '—'}</td>
                  <td>{a.email || '—'}</td>
                  <td>{a.passport || '—'}</td>
                  <td>
                    {FILES.filter((f) => a[f.key]).map((f) => (
                      <div key={f.type} style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                        <button type="button" className="link" onClick={() => view(a.id, f.type, `${a.fullName || 'Applicant'} - ${f.suffix}`)}>{f.view}</button>
                        <button type="button" className="link" onClick={() => download(a.id, f.type, `${a.fullName || 'Applicant'} - ${f.suffix}`)}>⬇ {f.download}</button>
                      </div>
                    ))}
                  </td>
                  <td>
                    <select value={a.status || 'new'} onChange={(e) => changeStatus(a.id, e.target.value)}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>{a.createdAt ? new Date(a.createdAt).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={Boolean(viewer)} title={viewer?.name || 'File'} onClose={() => setViewer(null)}>
        {viewer && (
          <div style={{ padding: 16 }}>
            {viewer.mime.startsWith('image/') && <img src={viewer.url} alt={viewer.name} style={{ maxWidth: '100%' }} />}
            {viewer.mime.startsWith('video/') && <video src={viewer.url} controls style={{ maxWidth: '100%' }} />}
            {viewer.mime === 'application/pdf' && <iframe src={viewer.url} title={viewer.name} style={{ width: '100%', height: '70vh', border: 0 }} />}
            {!viewer.mime.startsWith('image/') && !viewer.mime.startsWith('video/') && viewer.mime !== 'application/pdf' && (
              <p>This file type cannot be previewed here. Use Download instead.</p>
            )}
          </div>
        )}
      </Modal>
    </section>
  );
}
