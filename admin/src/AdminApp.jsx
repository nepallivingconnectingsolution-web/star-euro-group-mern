/*
 * The admin panel. Same layout and sections as the original dashboard.
 * The view is kept in the URL hash (#jobs, #home ...) so a reload stays on the same page.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import mainLogo from './assets/logo.png';
import { onLiveTopic } from './liveEvents';
import AdminLogin from './AdminLogin';
import { AdminContext } from './adminContext';
import { ConfirmProvider, ToastProvider } from './ui';
import ThemeToggle from './ThemeToggle';
import { apiGet, clearSession, currentAdmin, getToken, onUnauthorized, siteUrl } from './adminApi';
import OverviewSection from './sections/OverviewSection';
import AccountSection from './sections/AccountSection';
import JobsSection from './sections/JobsSection';
import ApplicationsSection from './sections/ApplicationsSection';
import ContactsSection from './sections/ContactsSection';
import LocationsSection from './sections/LocationsSection';
import LanguagesSection from './sections/LanguagesSection';
import HomeSection from './sections/HomeSection';
import AboutSection from './sections/AboutSection';
import ServicesSection from './sections/ServicesSection';
import ContactPageSection from './sections/ContactPageSection';
import PageSettingsSection from './sections/PageSettingsSection';
import SchemaPageSection from './sections/SchemaPageSection';
import PrivacyPolicySection from './sections/PrivacyPolicySection';
import ContentSection from './sections/ContentSection';
import MediaSection from './sections/MediaSection';

/* sidebar groups, in the same order as the original dashboard */
const NAV = [
  { title: 'Overview', items: [
    { view: 'overview', label: 'Dashboard', icon: '⌂' },
    { view: 'account', label: 'Account (Email & Password)', icon: '⚙' }
  ] },
  { title: 'Recruitment', items: [
    { view: 'jobs', label: 'Jobs', icon: '▣', count: 'jobs' },
    { view: 'applications', label: 'Applications', icon: '♙', count: 'applications' },
    { view: 'contacts', label: 'Contact Enquiries', icon: '✉', count: 'contacts' },
    { view: 'locations', label: 'Countries', icon: '⚑', count: 'locations' },
    { view: 'languages', label: 'Languages', icon: '🌐' }
  ] },
  { title: 'Website Pages', items: [
    { view: 'home', label: 'Home Page', icon: '⌂', website: true },
    { view: 'about', label: 'About Us', icon: '👤', website: true },
    { view: 'services', label: 'Services', icon: '★', website: true },
    { view: 'jobs-page', label: 'Jobs Page', icon: '▣', website: true },
    { view: 'locations-page', label: 'Locations Page', icon: '⚑', website: true },
    { view: 'contactpage', label: 'Contact Page', icon: '✉', website: true },
    { view: 'privacy-policy', label: 'Privacy Policy', icon: '🔒', website: true },
    { view: 'pagesettings', label: 'Page Settings', icon: '⚙', website: true },
    { view: 'content', label: 'Website Content', icon: '✎', website: true },
    { view: 'media', label: 'Media Library', icon: '▣' }
  ] }
];

const JobsPageView = () => <SchemaPageSection slug="jobs" />;
const LocationsPageView = () => <SchemaPageSection slug="locations" />;

const SECTIONS = {
  overview: OverviewSection,
  account: AccountSection,
  jobs: JobsSection,
  applications: ApplicationsSection,
  contacts: ContactsSection,
  locations: LocationsSection,
  languages: LanguagesSection,
  home: HomeSection,
  about: AboutSection,
  services: ServicesSection,
  'jobs-page': JobsPageView,
  'locations-page': LocationsPageView,
  contactpage: ContactPageSection,
  'privacy-policy': PrivacyPolicySection,
  pagesettings: PageSettingsSection,
  content: ContentSection,
  media: MediaSection
};

/* which open page shows which kind of record: it reloads when that record changes */
const TOPIC_VIEWS = {
  jobs: ['jobs', 'overview'],
  applications: ['applications', 'overview'],
  contact: ['contacts', 'overview'],
  locations: ['locations', 'overview']
};

const WEBSITE_VIEWS = new Set(NAV.flatMap((g) => g.items).filter((i) => i.website).map((i) => i.view));

const slugOf = (name) => String(name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function getAdminBase() {
  const parts = window.location.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  return parts.length ? `/${parts[0]}` : '/admin';
}

function viewFromPath(adminBase) {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/' || path === adminBase) return 'overview';
  if (path === `${adminBase}/login`) return 'login';
  if (path.startsWith(`${adminBase}/`)) {
    const rest = path.slice(adminBase.length + 1).split('/').filter(Boolean);
    if (rest.length === 1 && SECTIONS[rest[0]] && rest[0] !== 'overview') return rest[0];
  }
  return null;
}

function pathForView(adminBase, nextView) {
  return !nextView || nextView === 'overview' ? adminBase : `${adminBase}/${nextView}`;
}

function AdminNotFound({ onBack }) {
  return (
    <div className="login-page">
      <div className="login-shell">
        <div className="login-brand">
          <img
            src={mainLogo}
            alt="STAR GROUP logo"
            style={{ height: 58, width: 'auto', maxWidth: 190, objectFit: 'contain', margin: '0 auto 12px', display: 'block' }}
          />
          <h1>STAR GROUP</h1>
          <p>Administration Portal</p>
        </div>
        <section className="login-card" style={{ textAlign: 'center' }}>
          <div className="login-heading">
            <h2>404 — Page Not Found</h2>
            <p>The admin page you requested does not exist.</p>
          </div>
          <button type="button" className="login-submit" onClick={onBack}>
            Back to Admin
          </button>
        </section>
      </div>
    </div>
  );
}

export default function AdminApp() {
  const [adminBase] = useState(getAdminBase);
  const [status, setStatus] = useState(getToken() ? 'checking' : 'signed-out');
  const [view, setView] = useState(() => viewFromPath(adminBase));
  const [counts, setCounts] = useState({});
  const [locations, setLocations] = useState([]);
  const [country, setCountry] = useState('');
  const [countryName, setCountryName] = useState('');
  const [tick, setTick] = useState(0);
  const [countsTick, setCountsTick] = useState(0);
  const viewRef = useRef(view);

  useEffect(() => onUnauthorized(() => setStatus('signed-out')), []);

  const activeView = status === 'signed-in' && view === 'login' ? 'overview' : view;

  useEffect(() => {
    if (activeView === null) return;
    const loginPath = `${adminBase}/login`;
    const current = window.location.pathname.replace(/\/+$/, '') || '/';
    if (status === 'signed-out' && current !== loginPath) {
      window.history.replaceState(null, '', loginPath);
    } else if (status === 'signed-in') {
      const target = pathForView(adminBase, activeView);
      if (current !== target || window.location.hash) {
        window.history.replaceState(null, '', target);
      }
    }
  }, [status, adminBase, activeView]);

  useEffect(() => {
    const onPopState = () => setView(viewFromPath(adminBase));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [adminBase]);

  /* after a successful sign-in, check the token and load the sidebar counts */
  useEffect(() => {
    if (status !== 'checking') return undefined;
    let active = true;
    currentAdmin()
      .then(() => { if (active) setStatus('signed-in'); })
      .catch(() => { clearSession(); if (active) setStatus('signed-out'); });
    return () => { active = false; };
  }, [status]);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => { viewRef.current = view; }, [view]);

  /* live: a new enquiry, application, job or location refreshes the sidebar counts;
     the open list reloads only when it shows that kind of record (CMS editors keep their text) */
  useEffect(() => onLiveTopic((topic) => {
    if (!TOPIC_VIEWS[topic]) return;
    setCountsTick((c) => c + 1);
    if (TOPIC_VIEWS[topic].includes(viewRef.current)) setTick((t) => t + 1);
  }), []);

  useEffect(() => {
    if (status !== 'signed-in') return undefined;
    let active = true;
    Promise.all([
      apiGet('/jobs/admin/all'),
      apiGet('/applications'),
      apiGet('/contact'),
      apiGet('/locations/admin/all')
    ])
      .then(([jobs, applications, contacts, locs]) => {
        if (!active) return;
        setCounts({
          jobs: jobs.length,
          applications: applications.length,
          contacts: contacts.length,
          locations: locs.length
        });
        setLocations(locs);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [status, tick, countsTick]);

  const go = useCallback((next) => {
    const validView = SECTIONS[next] ? next : 'overview';
    const target = pathForView(adminBase, validView);
    if (window.location.pathname.replace(/\/+$/, '') !== target || window.location.hash) {
      window.history.pushState(null, '', target);
    }
    setView(validView);
  }, [adminBase]);

  const contextValue = useMemo(() => ({
    counts,
    locations,
    country,
    countryName,
    reload,
    go
  }), [counts, locations, country, countryName, reload, go]);

  if (view === null) {
    return (
      <AdminNotFound
        onBack={() => {
          const target = status === 'signed-in' ? adminBase : `${adminBase}/login`;
          window.history.pushState(null, '', target);
          setView(status === 'signed-in' ? 'overview' : 'login');
        }}
      />
    );
  }
  if (status === 'checking') return <p className="admin-empty">Checking session...</p>;
  if (status === 'signed-out') return <AdminLogin onSignedIn={() => { setView('overview'); setStatus('checking'); }} />;

  const Section = SECTIONS[activeView] || OverviewSection;
  const activeHref = (v) => pathForView(adminBase, v);

  function pickCountry(event) {
    const option = event.target.selectedOptions[0];
    setCountry(event.target.value);
    setCountryName(option ? option.dataset.name || '' : '');
  }

  const activeLocations = locations.filter((loc) => loc && loc.isActive);

  return (
    <ToastProvider>
      <ConfirmProvider>
      <AdminContext.Provider value={contextValue}>
        <div className="app">
          <aside className="sidebar">
            <div className="brand">
              <span>STAR GROUP</span>
              <small>Administration</small>
              <ThemeToggle />
            </div>
            {NAV.map((group) => (
              <div key={group.title}>
                <div className="sidebar-section">{group.title}</div>
                <nav>
                  {group.items.map((item) => (
                    <a
                      key={item.view}
                      href={activeHref(item.view)}
                      className={item.view === activeView ? 'active' : ''}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        go(item.view);
                      }}
                    >
                      <span>{item.icon}</span>
                      {item.label}
                      {item.count && <span className="nav-count">{counts[item.count] ?? 0}</span>}
                    </a>
                  ))}
                </nav>
              </div>
            ))}
            <div className="sidebar-footer">
              <a className="view-site-sidebar" href={siteUrl(country ? `/${slugOf(countryName)}` : '/')} target="_blank" rel="noreferrer">
                View Website ↗
              </a>
              <div className="logout" onClick={() => { clearSession(); setStatus('signed-out'); }}>
                Log Out
              </div>
            </div>
          </aside>

          <main className="main">
            {WEBSITE_VIEWS.has(activeView) && (
              <div id="wp-country-bar" style={{ marginBottom: 20, padding: '14px 18px', borderRadius: 14, background: '#fff', border: '1px solid #e7e1dc', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 18 }}>🌐</span>
                  <div>
                    <strong style={{ display: 'block', fontSize: 14 }}>Editing Website Pages For:</strong>
                    <span style={{ fontSize: 12, color: '#6b6460' }}>Select Master Website or any Country to view &amp; edit its page details.</span>
                  </div>
                </div>
                <select id="wp-country-select" value={country} onChange={pickCountry} style={{ minWidth: 240, padding: '9px 12px', borderRadius: 10, border: '1px solid #d5cdc7' }}>
                  <option value="">🌐 Master Website (Default)</option>
                  {activeLocations.map((loc) => (
                    <option key={loc._id || loc.id} value={slugOf(loc.country)} data-name={loc.country}>
                      {loc.flagEmoji || ''} {loc.country}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <Section key={`${activeView}-${country}-${tick}`} />
          </main>
        </div>
      </AdminContext.Provider>
      </ConfirmProvider>
    </ToastProvider>
  );
}
