import { useEffect, useState } from 'react';
import { apiGet, apiSend } from '../adminApi';
import { useAdmin } from '../adminContext';
import { Modal } from '../ui';
import { useToast } from '../toastContext';
import { useConfirm } from '../confirmContext';

export default function ContactsSection() {
  const toast = useToast();
  const askConfirm = useConfirm();
  const { reload } = useAdmin();
  const [contacts, setContacts] = useState([]);
  const [viewing, setViewing] = useState(null);
  const [replying, setReplying] = useState(null);
  const [reply, setReply] = useState({ subject: '', message: '' });
  const [sending, setSending] = useState(false);

  function load() {
    apiGet('/contact')
      .then(setContacts)
      .catch(() => toast('Unable to load enquiries.', 'error'));
  }

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  function openReply(contact) {
    setReplying(contact);
    setReply({ subject: 'Re: Your enquiry to STAR GROUP', message: '' });
  }

  async function markRead(contact) {
    try {
      await apiSend(`/contact/${contact.id}/status`, 'PATCH', { status: 'read' });
      toast('Enquiry marked as read.');
      load();
      reload();
    } catch (err) {
      toast(err.message || 'Unable to update enquiry.', 'error');
    }
  }

  async function remove(contact) {
    if (!(await askConfirm({ title: 'Delete enquiry?', message: 'This cannot be undone.', confirmLabel: 'Delete', danger: true }))) return;
    try {
      await apiSend(`/contact/${contact.id}`, 'DELETE');
      toast('Enquiry deleted.');
      load();
      reload();
    } catch (err) {
      toast(err.message || 'Unable to delete enquiry.', 'error');
    }
  }

  async function sendReply(event) {
    event.preventDefault();
    setSending(true);
    try {
      await apiSend(`/contact/${replying.id}/reply`, 'POST', { subject: reply.subject.trim(), message: reply.message.trim() });
      setReplying(null);
      toast('Reply sent successfully.');
      load();
      reload();
    } catch (err) {
      toast(err.message || 'Unable to send reply.', 'error');
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="admin-view">
      <div className="admin-topbar">
        <div className="page-heading">
          <h1>Contact Enquiries</h1>
          <p>Messages sent from the website contact form.</p>
        </div>
        <div className="top-actions">
          <button className="refresh-button" type="button" onClick={load}>↻ Refresh</button>
        </div>
      </div>

      <div className="panel-card">
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr><th>Name</th><th>Email</th><th>Company</th><th>Role</th><th>Message</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {!contacts.length && (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <div className="empty-icon">✉</div>
                      <strong>No enquiries yet</strong>
                      <span>Website enquiries will appear here.</span>
                    </div>
                  </td>
                </tr>
              )}
              {contacts.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.fullName}</strong></td>
                  <td>{c.email}</td>
                  <td>{c.company || '—'}</td>
                  <td>{c.role || '—'}</td>
                  <td style={{ whiteSpace: 'normal', minWidth: 220, maxWidth: 340, overflowWrap: 'anywhere' }}>
                    <div style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{c.message || '—'}</div>
                  </td>
                  <td><span className={`status-pill ${c.status || 'new'}`}>{c.status || 'new'}</span></td>
                  <td>
                    <div className="action-group">
                      <button className="btn btn-ghost btn-small" type="button" onClick={() => setViewing(c)}>View</button>
                      <button className="btn btn-ghost btn-small" type="button" onClick={() => openReply(c)}>Reply</button>
                      <button className="btn btn-ghost btn-small" type="button" onClick={() => markRead(c)}>Mark Read</button>
                      <button className="btn btn-danger btn-small" type="button" onClick={() => remove(c)}>Delete</button>
                    </div>
                    <small>{c.createdAt ? new Date(c.createdAt).toLocaleString() : '—'}</small>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(viewing)}
        title={viewing?.fullName || 'Enquiry Details'}
        onClose={() => setViewing(null)}
        footer={<>
          <button type="button" className="btn btn-ghost" onClick={() => setViewing(null)}>Close</button>
          <button type="button" className="btn btn-primary" onClick={() => { const c = viewing; setViewing(null); openReply(c); }}>Reply</button>
        </>}
      >
        {viewing && (
          <div className="form-section" style={{ display: 'grid', gap: 12 }}>
            <p>{viewing.createdAt ? `Submitted on ${new Date(viewing.createdAt).toLocaleString()}` : ''}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 10, fontSize: 13 }}>
              <div><strong>Email:</strong><div style={{ overflowWrap: 'anywhere' }}>{viewing.email || '—'}</div></div>
              <div><strong>Company:</strong><div>{viewing.company || '—'}</div></div>
              <div><strong>Role:</strong><div>{viewing.role || '—'}</div></div>
              <div><strong>Status:</strong><div>{(viewing.status || 'new').toUpperCase()}</div></div>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6 }}>Message</label>
              <div style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', background: '#faf8f5', border: '1px solid #e6e0d6', borderRadius: 10, padding: 14, maxHeight: 320, overflowY: 'auto', lineHeight: 1.6 }}>
                {viewing.message || '—'}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(replying)} title="Reply to Enquiry" onClose={() => setReplying(null)}>
        {replying && (
          <form onSubmit={sendReply}>
            <div className="form-section">
              <p>{`Replying to ${replying.fullName || 'visitor'} · ${replying.email}`}</p>
              <label>Subject</label>
              <input type="text" required value={reply.subject} onChange={(e) => setReply({ ...reply, subject: e.target.value })} placeholder="Regarding your enquiry to STAR GROUP" />
              <label style={{ marginTop: 14, display: 'block' }}>Message</label>
              <textarea rows={9} required value={reply.message} onChange={(e) => setReply({ ...reply, message: e.target.value })} placeholder="Write your reply..." />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setReplying(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={sending}>{sending ? 'Sending...' : 'Send Reply'}</button>
            </div>
          </form>
        )}
      </Modal>
    </section>
  );
}
