import { useEffect, useState } from 'react';
import { login, loginStatus, saveSession } from './adminApi';
import mainLogo from './assets/logo.png';

function formatCountdown(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

/* sign-in screen of the admin panel: same look as the original admin login */
export default function AdminLogin({ onSignedIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [lockSeconds, setLockSeconds] = useState(0);

  const isLocked = lockSeconds > 0;

  useEffect(() => {
    let active = true;
    loginStatus()
      .then((res) => {
        if (active && res && res.locked && res.retryAfterSeconds > 0) {
          setLockSeconds(res.retryAfterSeconds);
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!isLocked) return undefined;
    const timer = setInterval(() => {
      setLockSeconds((s) => (s > 1 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isLocked]);

  async function submit(event) {
    event.preventDefault();
    if (isLocked) return;
    setError('');
    setBusy(true);
    try {
      const data = await login(email.trim(), password);
      if (!data.token) throw new Error('No authentication token was returned.');
      saveSession({ token: data.token, email: data.email || email, role: data.role });
      onSignedIn();
    } catch (err) {
      if (err.status === 429 && err.data && err.data.retryAfterSeconds > 0) {
        setLockSeconds(err.data.retryAfterSeconds);
        setError('');
      } else {
        setError(err.message || 'Unable to sign in.');
      }
    } finally {
      setBusy(false);
    }
  }

  const bannerMessage = isLocked
    ? `Too many incorrect login attempts. Login is disabled for ${formatCountdown(lockSeconds)}.`
    : error;

  return (
    <div className="login-page">
      <div className="login-shell">
        <section className="login-card">
          {bannerMessage && <div className="login-message" role="alert">{bannerMessage}</div>}

          <header className="login-card-head">
            <div className="login-card-logo">
              <img src={mainLogo} alt="STAR GROUP logo" />
            </div>
            <span className="login-eyebrow">Administration Portal</span>
            <h2>Welcome back!</h2>
            <p>Sign in to manage your STAR GROUP account</p>
          </header>

          <form onSubmit={submit}>
            <div className="login-field">
              <label htmlFor="admin-email">Admin Email</label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                placeholder="Enter admin email"
                disabled={busy || isLocked}
                required
              />
            </div>

            <div className="login-field">
              <label htmlFor="admin-password">Password</label>
              <div className="login-password">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Enter password"
                  disabled={busy || isLocked}
                  required
                />
                <button
                  type="button"
                  className="login-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  disabled={busy || isLocked}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button type="submit" className="login-submit" disabled={busy || isLocked}>
              {isLocked ? `Locked (${formatCountdown(lockSeconds)})` : (busy ? 'Signing In...' : 'Sign In')}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
