# Global Volunteers Corps (GVC) — Website & CMS

Premium institutional website and self-contained content management system for
**Global Volunteers Corps**, an international NGO established in 2023 to promote
volunteerism and active citizenship for positive social change.

Built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion,
Lucide Icons, and SQLite (better-sqlite3).

---

## Quick start

```bash
# 1. Install dependencies (Node 20+; tested on Node 24)
npm install

# 2. (Optional) copy environment template and edit
cp .env.example .env.local

# 3. Start the development server
npm run dev
# → http://127.0.0.1:3000

# 4. Production build and start
npm run build
npm run start
```

The database is created and seeded automatically on first run from `data/seed.json`.
If you change content files in `data/content/`, rebuild the seed with:

```bash
node scripts/build-seed.mjs   # regenerates data/seed.json
```

> To re-seed from scratch, delete `data/gvc.db*` and restart. All CMS edits are then reset.

## CMS sign-in

| Field | Default |
|---|---|
| URL | `http://127.0.0.1:3000/admin` |
| Email | `admin@gvc.local` (override with `ADMIN_EMAIL`) |
| Password | `GVC-admin-2026!` (override with `ADMIN_PASSWORD`) |

**Change the password immediately after first sign-in** (CMS → Users & Roles → edit user).
All CMS sign-ins are rate limited and session cookies are HttpOnly.

## Project structure

```
app/
  (site)/            Public website (layout with header/footer, all pages)
  admin/             CMS: login + protected (dash) route group
  api/               Route handlers: auth, admin CRUD, media, forms, analytics
components/
  site/              Public UI: Header, Footer, Cards, PageBlocks, GhanaMap, Forms
  admin/             CMS UI: AdminNav, ResourceManager, PageBuilder, MediaLibrary…
lib/                 db, auth, resources, blocks, content, mailer, nav, utils, api
data/
  content/           Curated migrated content (settings, pages, programs, projects…)
  seed.json          Generated seed consumed by the database
  gvc.db             SQLite database (created at runtime)
  private-cv/        Volunteer CV uploads (not web-accessible)
public/
  assets/            Organised media library (brand, leadership, projects, news…)
  assets/manifest.json  Source URL, caption and category for every migrated image
  uploads/           Runtime uploads from the CMS Media Library
scripts/             Seed builder, asset downloader, WP snapshot, backup, clean-up
docs/                Architecture, brand, CMS guide, migration, QA, security, deployment
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server on 127.0.0.1:3000 |
| `npm run build` | Production build |
| `npm run start` | Production server |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`) |
| `npm run backup` | Backup the SQLite database to `backups/` |
| `npm run seed` | Rebuild `data/seed.json` from `data/content` and the WP snapshot |
| `node scripts/download-assets.mjs` | Re-download migrated media from the old site |
| `node scripts/clean-test-data.mjs` | Remove QA test submissions |

## Documentation

- [docs/CONTENT_INVENTORY.md](docs/CONTENT_INVENTORY.md) — Phase 1 research, content audit, evaluation and redesign strategy
- [docs/BRAND.md](docs/BRAND.md) — Brand direction, colour tokens, typography, components
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Technical architecture, data model, RBAC, CMS design
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — Production deployment, media storage, PostgreSQL migration, backups
- [docs/CMS_ADMIN_GUIDE.md](docs/CMS_ADMIN_GUIDE.md) — Administrator guide for the CMS
- [docs/USER_GUIDE.md](docs/USER_GUIDE.md) — Day-to-day website management guide
- [docs/MIGRATION_REPORT.md](docs/MIGRATION_REPORT.md) — Content and asset migration report
- [docs/TESTING_QA.md](docs/TESTING_QA.md) — Testing, QA results and outstanding items
- [docs/SECURITY.md](docs/SECURITY.md) — Security and privacy measures

## Important notes

- **Authentic content only.** All organisational facts, programmes, projects, team bios
  and news were migrated from the existing website (`globalvolunteerscorps.org`).
  No projects, statistics, testimonials, awards or partners were invented.
- **No hotlinking.** All migrated images are stored locally in `public/assets/`; their
  original source URLs are recorded in `public/assets/manifest.json`.
- **Image rights.** In line with the brief, media reuse rights could not be verified
  from the old website. All migrated images are flagged for GVC approval or replacement
  (see `docs/MIGRATION_REPORT.md`).
- The homepage is a coded showcase; all other institutional pages are fully editable in
  the CMS visual page builder.
