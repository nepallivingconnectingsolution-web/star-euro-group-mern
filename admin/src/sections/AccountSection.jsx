import { useEffect, useState } from 'react';
import { apiGet, apiSend, saveSession } from '../adminApi';
import { useToast } from '../toastContext';

export default function AccountSection() {
  const toast = useToast();
  const [currentEmail, setCurrentEmail] = useState('…');
  const [email, setEmail] = useState({ newEmail: '', currentPassword: '' });
  const [pass, setPass] = useState({ currentPassword: '', newPassword: '', confirm: '' });

  useEffect(() => {
    apiGet('/auth/me').then((me) => setCurrentEmail(me.email)).catch(() => {});
  }, []);

  async function saveEmail(event) {
    event.preventDefault();
    try {
      const data = await apiSend('/auth/change-email', 'POST', email);
      saveSession({ token: data.token, email: email.newEmail, role: 'admin' });
      toast('Email updated.');
      setTimeout(() => window.location.reload(), 800);
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    if (pass.newPassword !== pass.confirm) {
      toast('New passwords do not match.', 'error');
      return;
    }
    try {
      const data = await apiSend('/auth/change-password', 'POST', {
        currentPassword: pass.currentPassword,
        newPassword: pass.newPassword
      });
      if (data.token) saveSession({ token: data.token, email: currentEmail, role: 'admin' });
      setPass({ currentPassword: '', newPassword: '', confirm: '' });
      toast('Password updated.');
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <section className="admin-view">
      <div className="admin-topbar">
        <div className="page-heading">
          <h1>Account</h1>
          <p>Change your admin login email and password. Signed in as <strong>{currentEmail}</strong></p>
        </div>
      </div>

      <form className="panel-card panel-card-pad" style={{ marginBottom: 16 }} onSubmit={saveEmail}>
        <h3 style={{ marginBottom: 14 }}>Change Email</h3>
        <div className="form-row">
          <div>
            <label>New Email</label>
            <input type="email" className="admin-input" autoComplete="email" required value={email.newEmail}
              onChange={(e) => setEmail({ ...email, newEmail: e.target.value })} />
          </div>
          <div>
            <label>Current Password</label>
            <input type="password" className="admin-input" autoComplete="current-password" required value={email.currentPassword}
              onChange={(e) => setEmail({ ...email, currentPassword: e.target.value })} />
          </div>
        </div>
        <div style={{ marginTop: 14 }}><button className="btn btn-primary" type="submit">Update Email</button></div>
      </form>

      <form className="panel-card panel-card-pad" onSubmit={savePassword}>
        <h3 style={{ marginBottom: 14 }}>Change Password</h3>
        <div className="form-row">
          <div>
            <label>Current Password</label>
            <input type="password" className="admin-input" autoComplete="current-password" required value={pass.currentPassword}
              onChange={(e) => setPass({ ...pass, currentPassword: e.target.value })} />
          </div>
          <div>
            <label>New Password (min 8 characters)</label>
            <input type="password" className="admin-input" autoComplete="new-password" required minLength={8} value={pass.newPassword}
              onChange={(e) => setPass({ ...pass, newPassword: e.target.value })} />
          </div>
          <div>
            <label>Confirm New Password</label>
            <input type="password" className="admin-input" autoComplete="new-password" required value={pass.confirm}
              onChange={(e) => setPass({ ...pass, confirm: e.target.value })} />
          </div>
        </div>
        <div style={{ marginTop: 14 }}><button className="btn btn-primary" type="submit">Update Password</button></div>
      </form>
    </section>
  );
}
