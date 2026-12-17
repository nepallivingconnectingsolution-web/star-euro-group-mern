# Port status (MERN migration)

Source of truth for what is ported from `star-euro-mongodb/star-euro`.

## Admin panel (client/src/admin, client/admin.html) — ported
- Served at `/admin` (`admin.html`, separate stylesheet `admin/admin.css`).
- Sections: Dashboard, Account, Jobs (form, photo, duplicate, status, delete),
  Applications (files viewed/downloaded with token, status), Contact enquiries
  (view, reply through server mailer, mark read, delete), Countries (form with
  gallery, videos, topics, translations), Languages (add/edit/remove, default,
  visibility, translations, custom texts), Home / About / Services / Contact
  page editors (CMS fields, "More sections" extras, blocks), Jobs Page and
  Locations Page (schema editors), Page Settings (global + per page: top banner
  background, blocks, map, footer map, CTA line and picture), Website Content
  (JSON editor), Media Library, and the country selector for website pages.
- Known differences: CMS editors save the whole page document (unknown keys are
  kept), where the original rebuilt the payload from its fields. Sidebar
  count badges refresh after each change.

## Public site (client/src) — ported (lint and build pass; not yet compared in a browser)

Pages and behaviour:
- Routes use country paths (`/greece`, `/greece/jobs`). Layout, header, footer,
  floating stack (LinkedIn, TikTok, WhatsApp, call, chat, back to top), 404.
- Preloader: the logo in `index.html` fades out once the site settings load
  (never longer than 4 s).
- Smooth scroll: the inertia wheel scroll, slower anchor and back-to-top glides,
  inner scrollers keep their own wheel (`hooks/useSmoothScroll.js`).
- Mobile menu: opens and closes with the burger, Escape, a link, an outside tap,
  or a window wider than 900 px.
- Home: hero (image or video from Page Settings, word-by-word title entrance and
  word hover), slideshow, story with stats (count-up), why-us (slideshow or the
  horizontal showcase with the "See more" dialog), what-we-do (accordion, and a
  slideshow when there are several pictures), featured jobs (search and card
  stack), global presence carousel, contact form, extra blocks, custom HTML.
  Cursor effects: custom cursor, hero spotlight, magnetic buttons (mouse only).
- Country pickers (no country chosen): navbar dropdown, the "Select Your Country"
  bar on the home hero (five countries, then "Other Countries" opens a searchable
  dialog). Choosing a country opens its path.
- Country details (a country is chosen): hero eyebrow, title and description;
  jobs and locations headings; the locations banner "Showing details for …";
  about and services eyebrows; the contact description and contact details list;
  the country is sent with every contact message. The admin's own texts for that
  country (the server's `isCountryOverride`) win over these.
- Titles and descriptions: each page sets its own (from the original HTML),
  the admin's SEO values win, and a country gives its own title.
- About: story, custom HTML, extra blocks, home stats, values, gallery, CTA.
- Services: cards (with image), custom HTML, industries (rich chips), CTA.
- Contact: hero (image or video background, breadcrumb), intro and timeline,
  form (CMS labels, phone toggle, success text), info list, social links,
  brochure, custom HTML, section visibility.
- Jobs: search by title, filters, cards. Job detail: fields and application form.
- Locations: picture cards. Location detail: sections, videos (YouTube, Vimeo,
  uploaded), topics, translated text.
- Page extras (Page Settings): top banner background on every non-home page,
  extra blocks and page map above the footer, footer map on every page, CTA
  subtitle and picture from global settings.
- Chat assistant: the floating chat button and panel with the same rule-based
  answers (jobs, apply, documents, salary, services, locations, contact, about),
  quick replies, and the active language's keywords.
- Language switcher and translation: country language, dictionary from
  `/api/languages/:code/translations`, machine translation of unknown text, RTL.
  Privacy policy: its own translations (`public/js/privacy-i18n/*.js`) in the
  eleven languages that have them; English otherwise.

Checked by: lint, production build, and a node test of the translation matching
engine. Not checked: any of the above in a browser.

Deliberate differences from the original:
- Countries are URL paths; the original's per-tab country storage is not used.
- The home CTA background (`media.cta`) has no target: the home page has no CTA
  banner in the original either, so nothing is shown for it.
- Contact details for a country show the email as the value of "For Employers"
  and "For Candidates" (the original also wrote a short sentence before it).
- The hero `size` field in Page Settings is ignored; banners always use `cover`.
- Contact hero reads its background from Page Settings first, then from its own
  CMS hero. The Contact admin keeps both in step.
- Page-level `contact` extras beyond the hero and info list are covered by the
  ContactPage's own CMS fields; no separate step is needed.

Checked in a real browser (Chrome, against the live database):
- Every public page loads without page errors; country pick, chat, mobile menu.
- The Greek pages (`/greece` and its sub-pages) show no untranslated English
  sentences; the remaining English is brand names and e-mail addresses.
- Navbar: on desktop the links, logo and CTA fit on one line from 1201px up
  (Greek included). Below 1200px the menu becomes a drawer for all languages.
- Responsive audit: 13 public pages at 320, 375, 390, 768, 1024, 1200, 1280,
  1440 and 1920 px. No page scrolls sideways, and the nav fits at every width.
  Below 1200px the floating contact buttons form one compact row at the
  bottom-right, so they cover less content.

Known open items:
- Admin sign-in page checked; the logged-in admin screens were not (no admin
  credentials were provided to the check).
- The Greece test word ("GREECEEEE") was replaced with "GREECE" in the live
  database (one page-content field and one translation record; backups were kept
  in the session scratchpad) and in the seed file.
- `.env` contains secrets and is not edited; one line in it is not written in a
  form a shell can source. The app reads it through dotenv, so this does not
  affect running the app.
