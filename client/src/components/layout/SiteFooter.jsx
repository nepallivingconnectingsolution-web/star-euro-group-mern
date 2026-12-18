import { Link, useLocation } from 'react-router-dom';
import { useSite } from '../../context/siteContextValue';
import { pagePath, countryFromPath } from '../../utils/country';
import { mapSrc } from '../../utils/map';

import { SOCIAL_ICONS } from '../common/SocialIcons';

/* the admin app has its own dev server (port 5555) without the client proxy; production serves it at /admin/ */
const ADMIN_HREF = import.meta.env.VITE_ADMIN_URL ?? (import.meta.env.DEV ? 'http://localhost:5555/' : '/admin/');

/* social handles in the footer: each icon shows only when the country (or the master site) has the link */
const SOCIAL = [
  ['linkedin', 'LinkedIn'],
  ['facebook', 'Facebook'],
  ['instagram', 'Instagram'],
  ['youtube', 'YouTube'],
  ['tiktok', 'TikTok']
];

function SocialLinks({ g, className }) {
  const whatsapp = g.whatsapp ? `https://wa.me/${String(g.whatsapp).replace(/\D/g, '')}` : '';
  const links = SOCIAL.filter(([key]) => g[key]).map(([key, label]) => ({ key, label, href: g[key], icon: SOCIAL_ICONS[key] }));
  if (whatsapp) links.push({ key: 'whatsapp', label: 'WhatsApp', href: whatsapp, icon: SOCIAL_ICONS.whatsapp });
  if (!links.length) return null;
  return (
    <div className={className}>
      {links.map((item) => (
        <a key={item.key} href={item.href} aria-label={item.label} title={item.label} target="_blank" rel="noopener">
          {item.icon}
        </a>
      ))}
    </div>
  );
}

export default function SiteFooter() {
  const { global: g } = useSite();
  const logoSrc = g.logo || '/assets/logo.png';
  const location = useLocation();
  const country = countryFromPath(location.pathname);
  const email = g.email || '';
  const phone = g.phone || '';
  const year = new Date().getFullYear();

  return (
    <footer className="sg-footer sg-in">
      <div className="sg-topline"></div>
      <div className="sg-footer-deco"><div className="dots"></div></div>
      <span className="sg-glow g1"></span>
      <span className="sg-glow g2"></span>

      <div className="container">
        <div className="sg-footer-grid">
          <div className="sg-col" style={{ '--i': 0 }}>
            <div className="footer-brand">
              <img src={logoSrc} alt="STAR GROUP logo" />
              <span>STAR GROUP</span>
            </div>
            <p className="sg-about">{g.footerText || ''}</p>
            <SocialLinks g={g} className="sg-social" />
          </div>

          <div className="sg-col" style={{ '--i': 1 }}>
            <h4>Useful Links</h4>
            <ul className="sg-links">
              <li><Link to={pagePath('', country)}>Home</Link></li>
              <li><Link to={pagePath('about', country)}>About Us</Link></li>
              <li><Link to={pagePath('services', country)}>Services</Link></li>
              <li><Link to={pagePath('jobs', country)}>Browse Jobs</Link></li>
              <li><Link to={pagePath('locations', country)}>Locations</Link></li>
              <li><Link to={pagePath('contact', country)}>Contact Us</Link></li>
            </ul>
          </div>

          <div className="sg-col" style={{ '--i': 2 }}>
            <h4>Our Services</h4>
            <ul className="sg-links">
              <li><Link to={pagePath('services', country)}>Executive Search</Link></li>
              <li><Link to={pagePath('services', country)}>Permanent Recruitment</Link></li>
              <li><Link to={pagePath('services', country)}>Contract Recruitment</Link></li>
              <li><Link to={pagePath('services', country)}>Recruitment Campaigns</Link></li>
            </ul>
          </div>

          <div className="sg-col" style={{ '--i': 3 }}>
            <h4>Help Line</h4>
            <div className="sg-card">
              <div className="sg-ico"><MailIcon /></div>
              <div><strong>Employer Contact</strong><a href={`mailto:${g.employerEmail || email}`}>{g.employerEmail || email}</a></div>
            </div>
            <div className="sg-card">
              <div className="sg-ico"><MailIcon /></div>
              <div><strong>Candidate Contact</strong><a href={`mailto:${g.candidateEmail || email}`}>{g.candidateEmail || email}</a></div>
            </div>
          </div>
        </div>

        <div className="sg-strip">
          <a className="sg-strip-item" style={{ '--i': 0 }} href={`mailto:${email}`}>
            <span className="sg-strip-ico"><MailIcon /></span>
            <div>{email}<small>Drop Us a Line!</small></div>
          </a>
          <a className="sg-strip-item gold" style={{ '--i': 1 }} href={`tel:${phone.replace(/\s+/g, '')}`}>
            <span className="sg-strip-ico"><PhoneIcon /></span>
            <div>{phone}<small>Call Us Now!</small></div>
          </a>
          <div className="sg-strip-item" style={{ '--i': 2 }}>
            <span className="sg-strip-ico"><PinIcon /></span>
            <div>{g.address || ''}<small>Visit Our Office</small></div>
          </div>
        </div>

        <FooterMap g={g} />

        <div className="footer-bottom">
          <span>
            &copy; <span id="year">{year}</span> STAR GROUP. All rights reserved.
            {' '}
            <a className="admin-dot" href={ADMIN_HREF} aria-label="Admin sign-in" title="Admin sign-in" data-no-i18n />
          </span>
          <span><Link className="legal-link" to={pagePath('privacy-policy', country)}>Privacy Policy</Link> &nbsp;&bull;&nbsp; Terms of Service</span>
        </div>
      </div>
    </footer>
  );
}

/* the map the admin set in Global settings, above the footer's bottom line */
function FooterMap({ g }) {
  const src = g.mapEnabled === false ? '' : mapSrc(g.mapEmbed);
  if (!src) return null;
  return (
    <div className="footer-map" style={{ position: 'relative', zIndex: 2 }}>
      <h4 style={{ color: '#fff', marginBottom: 16 }}>{g.mapTitle || ''}</h4>
      <div className="footer-map-frame" style={{ height: Number(g.mapHeight) || 280 }}>
        <iframe
          src={src}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="STAR GROUP location on Google Maps"
        />
      </div>
      {g.mapLink && (
        <a className="footer-map-link" href={g.mapLink} target="_blank" rel="noopener">Open in Google Maps &rarr;</a>
      )}
    </div>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
  );
}
