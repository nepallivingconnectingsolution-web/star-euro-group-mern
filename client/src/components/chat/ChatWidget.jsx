import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { getJobs } from '../../services/api/publicApi';
import { useSite } from '../../context/siteContextValue';
import { useI18n } from '../../i18n/i18nContext';
import { countryFromPath, pagePath } from '../../utils/country';
import '../../styles/chat.css';

/*
 * The website's assistant: a button in the floating stack and a panel with
 * rule-based answers (jobs, how to apply, services, locations, contact).
 * Every sentence is an English key translated through the active language.
 */

const QUICK = [
  { intent: 'jobs', label: 'Browse jobs' },
  { intent: 'apply', label: 'How to apply' },
  { intent: 'services', label: 'Our services' },
  { intent: 'location', label: 'Locations' },
  { intent: 'contact', label: 'Contact us' },
];

const KEYWORDS = {
  hello: ['hello', 'hi ', 'hey', 'salam', 'good morning', 'good evening'],
  jobs: ['browse', 'job', 'vacanc', 'opening', 'position', 'work', 'hiring'],
  apply: ['apply', 'application', 'how do i', 'process', 'register', 'join'],
  documents: ['document', 'passport', 'cv', 'resume', 'certificate', 'require'],
  salary: ['salary', 'pay', 'wage', 'benefit', 'accommodation', 'food', 'transport'],
  services: ['service', 'executive', 'permanent', 'contract', 'campaign', 'what do you do', 'employer'],
  location: ['location', 'where', 'office', 'country', 'countries', 'europe'],
  contact: ['contact', 'email', 'phone', 'call', 'whatsapp', 'talk', 'human', 'agent', 'consultant', 'speak'],
  about: ['about', 'who are', 'company', 'star group', 'experience'],
  thanks: ['thank', 'great'],
  bye: ['bye', 'goodbye'],
};

const ORDER = ['hello', 'jobs', 'apply', 'documents', 'salary', 'services', 'location', 'contact', 'about', 'thanks', 'bye'];
const SHORT_OK = ['ok', 'okay', 'ок', 'οκ'];

export default function ChatWidget() {
  const { global: site } = useSite();
  const { t } = useI18n();
  const location = useLocation();
  const country = countryFromPath(location.pathname);

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [quickShown, setQuickShown] = useState(false);
  const [text, setText] = useState('');
  const greeted = useRef(false);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);

  const ctx = { tr: t, site: site || {}, country };

  /* keep the newest message in view */
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, typing]);

  /* Escape closes the panel */
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const addUser = useCallback((html) => {
    setMessages((list) => [...list, { who: 'user', html }]);
  }, []);

  /* the bot "types" for a moment, then the answer appears */
  const botSay = useCallback((html, delay = 550) => new Promise((resolve) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages((list) => [...list, { who: 'bot', html }]);
      resolve();
    }, delay);
  }), []);

  async function handleUser(raw) {
    const value = raw.trim();
    if (!value) return;
    addUser(esc(value));
    setText('');
    const jobs = await loadJobs();
    await botSay(replyHTML(ctx, value, jobs));
  }

  /* a quick-reply button: answer that topic directly */
  async function handleIntent(intent, label) {
    addUser(esc(label));
    const jobs = await loadJobs();
    await botSay(answerHTML(ctx, intent, jobs));
  }

  function toggle(value) {
    const willOpen = value == null ? !open : value;
    setOpen(willOpen);
    if (willOpen && !greeted.current) {
      greeted.current = true;
      setQuickShown(true);
      botSay(say(ctx, 'Hi! 👋 I\'m the {company} assistant. Ask me about jobs, how to apply, or our services.', {
        company: esc(brand(site)),
      }), 400);
    }
    if (willOpen) setTimeout(() => inputRef.current && inputRef.current.focus(), 350);
  }

  const label = t(open ? 'Close chat' : 'Open chat');

  return (
    <>
      <button
        type="button"
        className={`sg-chat-fab${open ? ' open' : ''}`}
        aria-label={label}
        onClick={() => toggle()}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4h16a2 2 0 012 2v10a2 2 0 01-2 2H9l-5 4v-4H4a2 2 0 01-2-2V6a2 2 0 012-2z" /></svg>
      </button>

      {createPortal(
        <div className={`sg-chat-panel${open ? ' open' : ''}`} role="dialog" aria-label={`${brand(site)} chat`}>
          <div className="sg-chat-head">
            <div className="sg-chat-avatar"><img src={site.logo || '/assets/logo.png'} alt="" /></div>
            <div className="sg-chat-title">
              <b>{brand(site)} Assistant</b>
              <small>{t('Online · replies instantly')}</small>
            </div>
            <button type="button" className="sg-chat-close" aria-label={t('Close chat')} onClick={() => toggle(false)}>×</button>
          </div>

          <div className="sg-chat-body" ref={bodyRef}>
            {messages.map((m, index) => (
              <div key={index} className={`sg-msg ${m.who}`} dangerouslySetInnerHTML={{ __html: m.html }} />
            ))}
            {typing && (
              <div className="sg-msg bot sg-typing"><i></i><i></i><i></i></div>
            )}
          </div>

          {quickShown && (
            <div className="sg-quick">
              {QUICK.map((q) => (
                <button key={q.intent} type="button" data-no-i18n onClick={() => handleIntent(q.intent, t(q.label))}>
                  {t(q.label)}
                </button>
              ))}
            </div>
          )}

          <form
            className="sg-chat-form"
            autoComplete="off"
            onSubmit={(e) => { e.preventDefault(); handleUser(text); }}
          >
            <input
              ref={inputRef}
              type="text"
              placeholder={t('Type your question…')}
              maxLength={200}
              aria-label={t('Your message')}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button type="submit" aria-label={t('Send')}>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 21l21-9L2 3v7l15 2-15 2z" /></svg>
            </button>
          </form>
        </div>,
        document.body
      )}
    </>
  );
}

/* ---------- helpers (pure; they take the context: translator, site settings, country) ---------- */

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

/* lower-case, no accents (Greek tonos, Bosnian č ć š ž đ, Russian й ё), ς = σ */
const norm = (s) => String(s == null ? '' : s).toLowerCase().normalize('NFD')
  .replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/ς/g, 'σ');

const brand = (site) => site.siteName || 'STAR GROUP';

/* escape a sentence, turn **x** into <b>x</b>, then put {vars} in (values must already be safe HTML) */
function say(ctx, key, vars) {
  let s = esc(ctx.tr(key)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  Object.keys(vars || {}).forEach((k) => { s = s.split(`{${k}}`).join(vars[k]); });
  return s;
}

const link = (ctx, href, labelKey) => `<a href="${href}">${esc(ctx.tr(labelKey))}</a>`;

const vacancyText = (ctx, n) => esc(ctx.tr(n == 1 ? '{n} vacancy' : '{n} vacancies').split('{n}').join(n));

function jobCard(ctx, job) {
  const href = pagePath('job-detail', ctx.country) + `?id=${encodeURIComponent(job.id)}`;
  return `<a class="sg-jobcard" href="${href}">
    <b>${esc(job.flagEmoji || '')} ${esc(job.title)} — ${esc(job.country)}</b>
    <span>${esc(job.salary)} · ${vacancyText(ctx, job.vacancies)}</span></a>`;
}

function contactHTML(ctx) {
  const site = ctx.site;
  const email = site.email || '';
  const phone = site.phone || '';
  const address = site.address || '';
  const whatsapp = String(site.whatsapp || '').replace(/\D/g, '');
  let html = `${say(ctx, 'You can reach our team here:')}<ul>
    <li>📧 <a href="mailto:${esc(email)}">${esc(email)}</a></li>
    <li>📞 ${esc(phone)}</li>
    <li>📍 ${esc(ctx.tr(address))}</li></ul>
    ${say(ctx, 'Or use the {link}.', { link: link(ctx, pagePath('contact', ctx.country), 'contact form') })}`;
  if (whatsapp) {
    html += `<br><br><a href="https://wa.me/${esc(whatsapp)}" target="_blank" rel="noopener">${esc(ctx.tr('💬 Chat on WhatsApp'))}</a>`;
  }
  return html;
}

/* English keywords plus the active language's own ("chatbot keywords: <intent>", comma-separated) */
function wordsFor(ctx, intent) {
  const list = KEYWORDS[intent].slice();
  const key = `chatbot keywords: ${intent}`;
  const local = ctx.tr(key);
  if (local && local !== key) {
    local.split(',').forEach((w) => { const word = w.trim(); if (word) list.push(word); });
  }
  return list.map(norm);
}

const hasIntent = (ctx, text, intent) => wordsFor(ctx, intent).some((w) => text.includes(w));

/* the HTML of the answer for one topic */
function answerHTML(ctx, intent, jobs) {
  const company = esc(brand(ctx.site));
  const jobsPath = pagePath('jobs', ctx.country);
  switch (intent) {
    case 'hello':
      return say(ctx, 'Hello! 👋 Welcome to {company}. I can help you find jobs, explain how to apply, or connect you with our team. What would you like to know?', { company });
    case 'jobs': {
      if (!jobs.length) {
        return say(ctx, "I can't load the job list right now. Please visit our {link} for the latest openings.", { link: link(ctx, jobsPath, 'Jobs page') });
      }
      const countries = [...new Set(jobs.map((j) => j.country))];
      return say(ctx, 'We currently have openings in **{countries}**. Here are some:', { countries: esc(countries.join(', ')) })
        + jobs.slice(0, 4).map((j) => jobCard(ctx, j)).join('')
        + `<br>${say(ctx, 'See everything on the {link}, or tell me a country or job title.', { link: link(ctx, jobsPath, 'Jobs page') })}`;
    }
    case 'apply':
      return `${say(ctx, 'Applying is simple:')}<ul>
        <li>${say(ctx, 'Go to the {link} and open a job.', { link: link(ctx, jobsPath, 'Jobs page') })}</li>
        <li>${say(ctx, 'Fill in the application form.')}</li>
        <li>${say(ctx, 'Upload your documents (passport, CV, certificates).')}</li>
        <li>${say(ctx, 'Our consultants review your profile and contact you for an interview.')}</li></ul>`;
    case 'documents':
      return say(ctx, 'Most jobs ask for a **passport, CV, photo** and — where relevant — **experience certificates** or licenses. The exact list is shown on each job page under “Documents Required”.');
    case 'salary':
      return say(ctx, "Salary and benefits (food, accommodation, transportation) differ per job and are listed on each job page. Tell me a job or country and I'll show you the details.");
    case 'services':
      return `${say(ctx, 'We offer four recruitment services:')}<ul>
        <li>${say(ctx, '**Executive Search** — senior and hard-to-find roles')}</li>
        <li>${say(ctx, '**Permanent Recruitment** — long-term employment')}</li>
        <li>${say(ctx, '**Contract Recruitment** — temporary and project-based hiring')}</li>
        <li>${say(ctx, '**Recruitment Campaigns** — bulk and urgent manpower')}</li></ul>
        ${say(ctx, 'More on the {link}. Employers can also {contact} directly.', {
          link: link(ctx, pagePath('services', ctx.country), 'Services page'),
          contact: link(ctx, pagePath('contact', ctx.country), 'contact us'),
        })}`;
    case 'location':
      return say(ctx, "We're based in **{place}** and recruit for employers across Europe. See all destinations on the {link}.", {
        place: esc(ctx.tr(ctx.site.address || '')),
        link: link(ctx, pagePath('locations', ctx.country), 'Locations page'),
      });
    case 'contact':
      return contactHTML(ctx);
    case 'about':
      return say(ctx, '{company} is a recruitment agency in Qatar connecting European employers with qualified, carefully screened candidates. Learn more on our {link}.', {
        company,
        link: link(ctx, pagePath('about', ctx.country), 'About page'),
      });
    case 'thanks':
      return say(ctx, "You're welcome! 😊 Let me know if there's anything else I can help with.");
    case 'bye':
      return say(ctx, 'Goodbye! Good luck with your application. 🌟');
    default:
      return `${say(ctx, "I'm not sure I understood that. Try one of the buttons below, ask about a **country** or **job title**, or reach our team directly:")}<br><br>${contactHTML(ctx)}`;
  }
}

/* the HTML of the reply to a typed message */
function replyHTML(ctx, raw, jobs) {
  const value = norm(raw).trim();

  /* a specific country or job title first */
  const countryHit = jobs.filter((j) => value.includes(norm(j.country)));
  const titleHit = jobs.filter((j) => norm(j.title).split(/\s+/).some((w) => w.length > 3 && value.includes(w)));
  const matches = countryHit.length ? countryHit : titleHit;
  if (matches.length && !hasIntent(ctx, value, 'documents') && !value.includes('how to apply')) {
    return say(ctx, matches.length > 1 ? 'I found {n} matching jobs:' : 'I found {n} matching job:', { n: matches.length })
      + matches.slice(0, 4).map((j) => jobCard(ctx, j)).join('')
      + `<br>${say(ctx, 'Open a job and press **Apply** to submit your application.')}`;
  }

  let intent = ORDER.find((i) => hasIntent(ctx, value, i));
  if (!intent && value === 'hi') intent = 'hello';
  if (!intent && SHORT_OK.includes(value)) intent = 'thanks';
  return answerHTML(ctx, intent, jobs);
}

async function loadJobs() {
  try {
    const jobs = await getJobs();
    return Array.isArray(jobs) ? jobs : [];
  } catch {
    return [];
  }
}
