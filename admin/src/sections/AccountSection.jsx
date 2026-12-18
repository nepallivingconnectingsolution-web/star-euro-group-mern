import { useEffect, useState } from 'react';
import { apiGet, apiSend, saveSession } from '../adminApi';
import { useToast } from '../toastContext';

function EyeIcon({ visible }) {
  if (visible) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function PasswordInput({ value, onChange, autoComplete, required = false, minLength }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="pw-field">
      <input
        type={shown ? 'text' : 'password'}
        className="admin-input"
        autoComplete={autoComplete}
        required={required}
        minLength={minLength}
        value={value}
        onChange={onChange}
      />
      <button
        type="button"
        className="pw-eye-btn"
        onClick={() => setShown((v) => !v)}
        aria-label={shown ? 'Hide password' : 'Show password'}
        title={shown ? 'Hide password' : 'Show password'}
      >
        <EyeIcon visible={shown} />
      </button>
    </div>
  );
}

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
            <PasswordInput
              autoComplete="current-password"
              required
              value={email.currentPassword}
              onChange={(e) => setEmail({ ...email, currentPassword: e.target.value })}
            />
          </div>
        </div>
        <div style={{ marginTop: 14 }}><button className="btn btn-primary" type="submit">Update Email</button></div>
      </form>

      <form className="panel-card panel-card-pad" onSubmit={savePassword}>
        <h3 style={{ marginBottom: 14 }}>Change Password</h3>
        <div className="form-row">
          <div>
            <label>Current Password</label>
            <PasswordInput
              autoComplete="current-password"
              required
              value={pass.currentPassword}
              onChange={(e) => setPass({ ...pass, currentPassword: e.target.value })}
            />
          </div>
          <div>
            <label>New Password (min 8 characters)</label>
            <PasswordInput
              autoComplete="new-password"
              required
              minLength={8}
              value={pass.newPassword}
              onChange={(e) => setPass({ ...pass, newPassword: e.target.value })}
            />
          </div>
          <div>
            <label>Confirm New Password</label>
            <PasswordInput
              autoComplete="new-password"
              required
              value={pass.confirm}
              onChange={(e) => setPass({ ...pass, confirm: e.target.value })}
            />
          </div>
        </div>
        <div style={{ marginTop: 14 }}><button className="btn btn-primary" type="submit">Update Password</button></div>
      </form>
    </section>
  );
}
