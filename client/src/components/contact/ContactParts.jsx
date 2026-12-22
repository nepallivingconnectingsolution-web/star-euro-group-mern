import { useState } from 'react';
import DOMPurify from 'dompurify';
import { sendContact } from '../../services/api/publicApi';
import { useNotice } from '../../context/noticeContext';
import { CT_INFO_ICONS, CT_SOCIAL, CT_TIMELINE_ICONS } from './contactIcons';
import { safeUrl } from '../../utils/url';

/* the icon tables are looked up only by their own keys, so a word like "constructor" matches nothing */
/* icons and text from the admin panel are cleaned before they are drawn */
const svgOnly = (svg) => DOMPurify.sanitize(String(svg ?? ''), { USE_PROFILES: { svg: true, svgFilters: true } });

const iconOf = (table, key) => (Object.prototype.hasOwnProperty.call(table, key) ? table[key] : '');

const escapeText = (value) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* the last word of a heading is shown gold and italic ("Get In <em>Touch</em>"); HTML typed by the admin is kept */
function headingHTML(text) {
  const value = String(text || '').trim();
  if (/<[^>]+>/.test(value)) return value;
  const parts = value.split(/\s+/);
  if (parts.length < 2) return escapeText(value);
  const last = parts.pop();
  return `${escapeText(parts.join(' '))} <em>${escapeText(last)}</em>`;
}

function infoIconKey(item) {
  const chosen = String(item?.icon || 'auto').toLowerCase();
  if (chosen === 'none') return '';
  if (iconOf(CT_INFO_ICONS, chosen)) return chosen;

  const value = String(item?.value || '');
  const label = String(item?.label || '');
  if (/@/.test(value)) return 'mail';
  if (/^\s*[+(]?\d[\d\s().-]{6,}\s*$/.test(value)) return 'phone';
  if (/phone|call|whatsapp|mobile/i.test(label)) return 'phone';
  if (/hour|time|open/i.test(label)) return 'clock';
  if (/https?:\/\/|www\./i.test(value)) return 'web';
  if (/office|address|location|head/i.test(label)) return 'address';
  return 'address';
}

export function ContactHeading({ text }) {
  return <h2 dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(headingHTML(text)) }} />;
}

export function ContactTimeline({ items }) {
  return (
    <div className="ct-timeline">
      {items.filter(Boolean).map((item, index) => <TimelineItem key={index} item={item} index={index} />)}
    </div>
  );
}

function TimelineItem({ item, index }) {
  const side = String(item.side || (index % 2 === 0 ? 'left' : 'right')).toLowerCase() === 'right' ? 'right' : 'left';
  const year = item.year ?? item.date ?? '';
  const text = item.text ?? item.description ?? item.title ?? '';
  const title = item.title && (item.text || item.description) ? item.title : '';
  const imageUrl = safeUrl(item.image);
  const iconSvg = iconOf(CT_TIMELINE_ICONS, String(item.icon || '').toLowerCase());

  let icon = null;
  if (imageUrl) icon = <span className="ct-ico ct-ico-img"><img src={imageUrl} alt="" loading="lazy" /></span>;
  else if (iconSvg) icon = <span className="ct-ico" dangerouslySetInnerHTML={{ __html: svgOnly(iconSvg) }} />;

  return (
    <div className={`ct-item ${side} reveal visible`}>
      <div className="ct-card">
        <div className="ct-card-top">
          {icon}
          <strong>{year}</strong>
        </div>
        {title && <h3>{title}</h3>}
        <p>{text}</p>
      </div>
    </div>
  );
}

export function ContactInfoList({ items }) {
  return (
    <ul>
      {items.filter(Boolean).map((item, index) => <InfoItem key={index} item={item} />)}
    </ul>
  );
}

function InfoItem({ item }) {
  const value = item.value || '';
  const href = item.href || '';
  const key = infoIconKey(item);
  const svg = key ? iconOf(CT_INFO_ICONS, key) : '';
  const external = /^https?:/i.test(href);
  return (
    <li>
      {item.label && <b>{item.label}</b>}
      <div className="ct-line">
        {svg && <span className="ct-ico-sm" dangerouslySetInnerHTML={{ __html: svgOnly(svg) }} />}
        <span className="lead">
          {href ? <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener' : undefined}>{value}</a> : value}
        </span>
      </div>
    </li>
  );
}

export function ContactSocial({ social }) {
  const source = social || {};
  const links = Object.keys(CT_SOCIAL)
    .map((key) => ({ key, url: safeUrl(source[key]) }))
    .filter((entry) => entry.url);
  return (
    <div className="ct-social" hidden={!links.length}>
      {links.map(({ key, url }) => (
        <a key={key} href={url} target="_blank" rel="noopener" aria-label={CT_SOCIAL[key].label} title={CT_SOCIAL[key].label}>
          <span dangerouslySetInnerHTML={{ __html: CT_SOCIAL[key].svg }} />
        </a>
      ))}
    </div>
  );
}

const EMPTY = { fullName: '', email: '', phone: '', message: '' };

/* the contact page form: its labels, button and success text come from the admin panel */
export function ContactPageForm({ form: f, showPhone, country = '' }) {
  const [values, setValues] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const notify = useNotice();
  const placeholder = (key, fallback) => f[`${key}Placeholder`] ?? fallback;
  const buttonText = f.submitText ?? f.buttonText ?? 'Submit';

  const change = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    /* the server has no phone column, so the phone number is added to the message */
    const phone = values.phone.trim();
    const payload = {
      fullName: values.fullName,
      email: values.email,
      message: phone ? `${values.message}\n\nPhone: ${phone}` : values.message,
      country,
    };
    try {
      await sendContact(payload);
      setValues(EMPTY);
      setSent(true);
      notify({ tone: 'success', title: 'Thank you', message: 'Your message has been sent successfully.' });
    } catch (error) {
      notify({ tone: 'error', message: error.message || 'There was an issue sending your message. Please try again.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <form className="ct-form" onSubmit={submit}>
        <input type="text" name="fullName" placeholder={placeholder('name', 'Name *')} value={values.fullName} onChange={change} required />
        <div className="ct-row">
          <input type="email" name="email" placeholder={placeholder('email', 'Your Email *')} value={values.email} onChange={change} required />
          {showPhone && (
            <input type="tel" name="phone" placeholder={placeholder('phone', 'Your phone')} value={values.phone} onChange={change} />
          )}
        </div>
        <textarea name="message" rows="6" placeholder={placeholder('message', 'Message')} value={values.message} onChange={change} required />
        <button type="submit" className="ct-submit" disabled={sending}>{sending ? 'Sending...' : buttonText}</button>
      </form>
      {sent && (
        <div className="form-success" style={{ display: 'block' }}>
          <span>{f.successMessage || ''}</span>
        </div>
      )}
    </>
  );
}
