# STAR GROUP website (MERN)

MongoDB · Express · React · Node.js. Folder layout: [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md).

## Setup

1. Install everything once from this folder:

   ```
   npm run install:all
   ```

2. Copy the environment files and fill them in (they are git-ignored):

   ```
   copy server\.env.example server\.env
   ```

   Set `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_PATH`.
   The `client/.env.example` file only holds public values.

## Run

Three separate apps, one database:

| Folder | What it is | Port (development) |
|---|---|---|
| `client/` | Public website (frontend) | 5173 |
| `admin/` | Admin panel (its own app) | 5174, opened through the website at `/admin/` |
| `server/` | API and database access (backend) | 9000 |

| Command | What it does |
|---|---|
| `npm run install:all` | Installs the dependencies of all three folders (first time) |
| `npm run dev` | Starts the API, the website and the admin panel |
| `npm run server` / `npm run client` / `npm run admin` | One of them only |
| `npm run build` | Production build of the website (`client/dist`) and admin panel (`admin/dist`) |
| `npm start` | Production start: the API serves the website at `/` and the admin at `/admin/` |

The footer of the website has a small dot next to "All rights reserved". It opens the admin sign-in.

## Live updates

The server sends a short event (`GET /api/events`, Server-Sent Events) whenever an enquiry,
application, job, location or page text is saved. The public site and the admin reload only the
list that changed, so no manual refresh is needed. Heartbeat: every 25 seconds.

## Data

The database is the existing MongoDB database; nothing is created or reset by the migration.
To copy data from the old SQLite file once: `npm run import-sqlite -- "<folder>"`.

## Status

The API (`server/`) is migrated and checked against the original. The React website
(`client/`) was ported page by page from the original; the admin panel (`admin/`) is a separate app. Both pass lint and the production build; neither has been compared in a
browser yet. See [docs/PORT_STATUS.md](docs/PORT_STATUS.md) for the details and the open items.
