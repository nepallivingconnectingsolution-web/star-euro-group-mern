import { useEffect, useRef, useState } from 'react';
import { usePageSeo } from '../hooks/usePageSeo';
import { usePrivacyTranslation } from '../hooks/usePrivacyTranslation';
import { useI18n } from '../i18n/i18nContext';

/*
 * Privacy policy: the full text is kept as static HTML in the website's own file.
 * Its translations are the privacy-specific ones (not the general machine translation),
 * so this block is left out of the general translator.
 */
export default function PrivacyPolicyPage() {
  usePageSeo('privacy-policy');
  const { lang } = useI18n();
  const [html, setHtml] = useState('');
  const rootRef = useRef(null);
  usePrivacyTranslation(rootRef, lang, html);

  useEffect(() => {
    fetch('/privacy-policy.html')
      .then((res) => res.text())
      .then((text) => {
        const doc = new DOMParser().parseFromString(text, 'text/html');
        setHtml(doc.querySelector('main')?.innerHTML || doc.body.innerHTML);
      })
      .catch(() => setHtml(''));
  }, []);

  return (
    <div
      ref={rootRef}
      className="legal-page container"
      data-no-i18n
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
