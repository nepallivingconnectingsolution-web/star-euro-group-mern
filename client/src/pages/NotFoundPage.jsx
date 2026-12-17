import { Link } from 'react-router-dom';
import { useSite } from '../context/siteContextValue';
import { useActiveCountry } from '../hooks/useActiveCountry';
import { pagePath, toSlug } from '../utils/country';

export default function NotFoundPage() {
  const { global: g } = useSite();
  const active = useActiveCountry();
  const country = active ? toSlug(active.country) : '';
  const logoSrc = g.logo || '/assets/logo.png';
  const homeTo = pagePath('', country);

  return (
    <section className="not-found-page">
      <div className="nf-shell">
        <div className="nf-brand">
          <img src={logoSrc} alt="STAR GROUP logo" className="nf-logo" />
          <h1>STAR GROUP</h1>
        </div>

        <div className="nf-card">
          <h2>404 — Page Not Found</h2>
          <p className="nf-lead">The page you requested does not exist.</p>
          <Link to={homeTo} className="btn nf-btn">Go to Home</Link>
        </div>
      </div>
    </section>
  );
}
