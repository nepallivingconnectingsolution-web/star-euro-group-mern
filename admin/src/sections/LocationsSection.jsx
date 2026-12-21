import { useEffect, useState } from 'react';
import { apiGet, apiSend } from '../adminApi';
import { flagFromCountry } from '../data/countries';
import { useAdmin } from '../adminContext';
import { useToast } from '../toastContext';
import { useConfirm } from '../confirmContext';
import LocationForm from './LocationForm';

const flagImage = (flag) => {
  const chars = [...String(flag || '').trim()];
  if (chars.length !== 2) return '';
  const letters = chars.map((ch) => {
    const p = ch.codePointAt(0) - 127397;
    return p >= 65 && p <= 90 ? String.fromCharCode(p) : '';
  }).join('');
  return letters.length === 2 ? `https://flagcdn.com/h40/${letters.toLowerCase()}.png` : '';
};

export default function LocationsSection() {
  const toast = useToast();
  const askConfirm = useConfirm();
  const { reload } = useAdmin();
  const [locations, setLocations] = useState([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, location = edit

  function load() {
    apiGet('/locations/admin/all')
      .then(setLocations)
      .catch(() => toast('Unable to load locations.', 'error'));
  }

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = locations
    .slice()
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0) || String(a.country).localeCompare(String(b.country)))
    .filter((l) => !search.trim() || `${l.country} ${l.email || ''} ${l.specialty || ''}`.toLowerCase().includes(search.trim().toLowerCase()));

  async function setActive(location, makeActive) {
    try {
      await apiSend(`/locations/${encodeURIComponent(location.id)}/status`, 'PATCH', { isActive: makeActive });
      toast('Location status updated.');
      load();
      reload();
    } catch (err) {
      toast(err.message || 'Could not update location status.', 'error');
    }
  }

  async function remove(location) {
    if (!(await askConfirm({ title: `Delete "${location.country}"?`, message: 'This permanently removes the location from the database.', confirmLabel: 'Delete', danger: true }))) return;
    try {
      await apiSend(`/locations/${encodeURIComponent(location.id)}`, 'DELETE');
      toast('Location deleted.');
      load();
      reload();
    } catch (err) {
      toast(err.message || 'Could not delete location.', 'error');
    }
  }

  return (
    <section className="admin-view">
      <div className="admin-topbar">
        <div className="page-heading">
          <h1>Countries</h1>
          <p>Countries you recruit for. Each one has its own page on the website.</p>
        </div>
        <div className="top-actions">
          <button className="refresh-button" type="button" onClick={load}>↻ Refresh</button>
          <button className="btn btn-primary" type="button" onClick={() => setEditing({})}>+ New Location</button>
        </div>
      </div>

      <div className="job-summary">
        <div className="summary-chip"><strong>{locations.length}</strong> Total</div>
        <div className="summary-chip"><strong>{locations.filter((l) => l.isActive).length}</strong> Active</div>
        <div className="summary-chip"><strong>{locations.filter((l) => !l.isActive).length}</strong> Inactive</div>
      </div>

      <div className="jobs-filters">
        <input type="search" placeholder="Search by country, email or specialty..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="refresh-button" type="button" onClick={() => setSearch('')}>Clear</button>
      </div>

      <div className="panel-card">
        <div className="job-table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Image</th><th>Country</th><th>Flag</th><th>Email</th><th>Phone</th><th>Specialty</th><th>Status</th><th>Order</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {!shown.length && (
                <tr>
                  <td colSpan={9}>
                    <div className="empty-state">
                      <div className="empty-icon">⚑</div>
                      <strong>No locations found</strong>
                      <span>Try another search or add a new location.</span>
                    </div>
                  </td>
                </tr>
              )}
              {shown.map((l) => {
                const flag = flagFromCountry(l.country, l.flagEmoji);
                const img = flagImage(flag);
                return (
                  <tr key={l.id}>
                    <td>{l.imageUrl ? <div className="job-thumb" style={{ backgroundImage: `url('${l.imageUrl}')` }} /> : <div className="job-thumb-empty">—</div>}</td>
                    <td><strong>{l.country}</strong></td>
                    <td>{img ? <img className="location-flag-only" src={img} alt={`${l.country} flag`} title={l.country} /> : <span className="location-flag-only" title={l.country}>{flag}</span>}</td>
                    <td>{l.email || '—'}</td>
                    <td>{l.phone || '—'}</td>
                    <td>{l.specialty || '—'}</td>
                    <td><span className={`status-pill ${l.isActive ? 'published' : 'draft'}`}>{l.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td>{Number(l.displayOrder || 0)}</td>
                    <td>
                      <div className="action-group">
                        <button className="btn btn-ghost btn-small" type="button" onClick={() => setEditing(l)}>Edit</button>
                        <button className="btn btn-ghost btn-small" type="button" onClick={() => setActive(l, !l.isActive)}>{l.isActive ? 'Deactivate' : 'Activate'}</button>
                        <button className="btn btn-danger btn-small" type="button" onClick={() => remove(l)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {editing !== null && (
        <LocationForm
          location={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); reload(); }}
          onDelete={() => { const l = editing; setEditing(null); remove(l); }}
        />
      )}
    </section>
  );
}
