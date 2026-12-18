import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePageSeo } from '../hooks/usePageSeo';
import { usePageContent } from '../hooks/usePageContent';
import { usePrivacyTranslation } from '../hooks/usePrivacyTranslation';
import { useI18n } from '../i18n/i18nContext';
import { countryFromPath, pagePath } from '../utils/country';
import { backgroundParts } from '../utils/background';

function renderSectionBody(body) {
  const lines = String(body || '').split(/\r?\n/);
  const blocks = [];
  let bullets = [];

  const flushBullets = (keyPrefix) => {
    if (!bullets.length) return;
    blocks.push(
      <ul key={`${keyPrefix}-ul`}>
        {bullets.map((item, idx) => <li key={idx}>{item}</li>)}
      </ul>
    );
    bullets = [];
  };

  lines.forEach((raw, idx) => {
    const line = raw.trim();
    if (!line) {
      flushBullets(`b-${idx}`);
      return;
    }
    if (line.startsWith('- ') || line.startsWith('• ')) {
      bullets.push(line.slice(2).trim());
      return;
    }
    flushBullets(`p-${idx}`);
    blocks.push(<p key={`p-${idx}`}>{line}</p>);
  });
  flushBullets('end');
  return blocks;
}

/*
 * Privacy policy: uses CMS content (per-country or master) when saved by the admin,
 * and falls back to the static privacy-policy.html file otherwise.
 */
export default function PrivacyPolicyPage() {
  const location = useLocation();
  const country = countryFromPath(location.pathname);
  const { data: cms, loaded } = usePageContent('privacy-policy', location.pathname);
  usePageSeo('privacy-policy', cms?.seo);
  const { lang } = useI18n();
  const [staticHtml, setStaticHtml] = useState('');
  const rootRef = useRef(null);

  const hasCms = Boolean(cms && Array.isArray(cms.sections) && cms.sections.length > 0);
  usePrivacyTranslation(rootRef, lang, hasCms ? '' : staticHtml);

  useEffect(() => {
    if (!loaded || hasCms) return;
    fetch('/privacy-policy.html')
      .then((res) => res.text())
      .then((text) => {
        const doc = new DOMParser().parseFromString(text, 'text/html');
        const header = doc.querySelector('header.legal-hero')?.outerHTML || '';
        const main = doc.querySelector('main')?.outerHTML || '';
        setStaticHtml(header || main ? `${header}${main}` : doc.body.innerHTML);
      })
      .catch(() => setStaticHtml(''));
  }, [loaded, hasCms]);

  if (!loaded) return null;

  if (hasCms) {
    const bg = backgroundParts(cms.heroImage);
    const sections = cms.sections.filter((s) => s && (s.heading || s.body));
    const updatedLabel = cms.updated || (cms.updatedAt
      ? `Last updated: ${new Date(cms.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`
      : '');
    return (
      <div className="legal-cms-page">
        <header className="page-hero legal-hero" style={bg.style}>
          <div className="container">
            <div className="legal-crumb">
              <Link to={pagePath('', country)}>HOME</Link> - <span>{cms.eyebrow || 'PRIVACY POLICY'}</span>
            </div>
            <h1>{cms.title || 'Privacy Policy'}</h1>
            {updatedLabel && <p className="legal-updated">{updatedLabel}</p>}
          </div>
        </header>

        <main className="legal-body">
          <div className="container">
            <div className="legal-layout">
              <aside className="legal-toc" aria-label="Table of Contents">
                <h2>Contents</h2>
                <ol>
                  {sections.map((sec, idx) => (
                    <li key={idx}>
                      <a href={`#policy-sec-${idx + 1}`}>{sec.heading || `Section ${idx + 1}`}</a>
                    </li>
                  ))}
                </ol>
              </aside>

              <article className="legal-content">
                {cms.note && <div className="legal-note">{cms.note}</div>}
                {sections.map((sec, idx) => (
                  <section key={idx} id={`policy-sec-${idx + 1}`}>
                    {sec.heading && <h2>{sec.heading}</h2>}
                    {renderSectionBody(sec.body)}
                  </section>
                ))}
              </article>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className="legal-page"
      data-no-i18n
      dangerouslySetInnerHTML={{ __html: staticHtml }}
    />
  );
}
