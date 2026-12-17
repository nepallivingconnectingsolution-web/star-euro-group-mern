# Project structure

This project is the MERN version of the STAR GROUP website. The original project
(`star-euro-mongodb/star-euro`, Express + plain HTML/JS) was not changed.

```
star-euro-group-mern/
├─ client/                   Frontend: public website (React + Vite, port 5173)
├─ admin/                    Admin panel: separate React + Vite app (port 5174, served at /admin/)
│  ├─ public/                static files (logo, robots.txt, sitemap.xml)
│  └─ src/
│     ├─ assets/             images, fonts, icons used by components
│     ├─ components/         common/ · layout/ · ui/
│     ├─ pages/              one file per page
│     ├─ layouts/            site layout and admin layout
│     ├─ routes/             application routes
│     ├─ hooks/              custom React hooks
│     ├─ context/            global state (language, settings, admin sign-in)
│     ├─ services/api/       calls to the API (one file per feature)
│     ├─ utils/             helper functions
│     ├─ constants/          fixed values used by the client
│     └─ styles/             site.css (the website), admin.css (the admin panel)
│
├─ server/                   Express API + MongoDB (Mongoose)
│  ├─ scripts/               import-sqlite, save-starter, check-translations
│  └─ src/
│     ├─ config/             environment.js, database.js, i18n.js
│     ├─ constants/          fixed values (statuses, file types, country flags)
│     ├─ models/             one Mongoose model per file (same collection names)
│     ├─ routes/             URL → controller (one file per feature)
│     ├─ controllers/        HTTP only: read the request, send the answer
│     ├─ services/           business logic and database work
│     ├─ middleware/         admin sign-in check, uploads, error handling
│     ├─ utils/              small helpers (text, ids, error wrapper)
│     ├─ data/               starter website content, translations
│     ├─ app.js              Express configuration (no listening)
│     └─ server.js           start: connect, prepare the database, listen
│
├─ docs/PROJECT_STRUCTURE.md this file
├─ package.json              root scripts: dev, build, start, install:all
└─ README.md
```

## Request lifecycle (server)

```
Routes → Middleware → Controllers → Services → Models → MongoDB
```

* **routes/** only map a URL and method to a controller, with the admin check where needed.
* **controllers/** read the request and send the answer. They contain no database queries.
* **services/** hold the business rules and the database work. They return plain results
  (`{ notFound: true }`, `{ error }`, `{ job }`), so they do not depend on HTTP.
* **models/** keep the collections exactly as they were in the old database.

## MongoDB

* Connection: `MONGODB_URI` in `server/.env` (see `server/.env.example`).
* Collection names and field names are unchanged: `jobs`, `locations`, `applications`,
  `contacts`, `site_content`, `site_settings`, `languages`, `translations`,
  `auto_translations`, `admin_users`, `password_reset_codes`, `audit_logs`,
  `system_meta`, `counters`, and GridFS bucket `uploads` for files.
* Startup only fills gaps: indexes, the starter content (only when the database is
  empty) and the one-time default languages. It never drops or overwrites records.
* Import from the old SQLite file: `npm run import-sqlite -- "<folder with stargroup.db>"`
  (runs only when MongoDB has no applications or enquiries yet, unless `--replace` is given).

## Status

| Part | State |
|---|---|
| Server: config, models, middleware, routes, controllers, services | Done. Read endpoints checked against the original server (identical responses). |
| Server: write endpoints | Written, not yet exercised (to avoid changing live data). |
| Client: Vite + React + routing setup, styles and static files copied | Done. |
| Client: public website pages | Ported; lint, build and browser check pass. Details in [PORT_STATUS.md](PORT_STATUS.md). |
| Admin panel (`admin/`) | Separate app; lint and build pass; sign-in from the footer dot and the dashboard were browser-checked. |
