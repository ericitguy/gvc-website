# Technical Architecture

## 1. Stack decision

| Layer | Choice | Reason |
|---|---|---|
| Frontend | Next.js 15 App Router, React 19, TypeScript, Tailwind CSS 3, Framer Motion, Lucide | Recommended stack; SSR/SSG, image optimisation, strong SEO and performance primitives |
| CMS | **Purpose-built CMS inside the app** | Evaluated Payload, Strapi and Directus. All require an external database and/or service and add operational overhead for a small NGO team. A built-in CMS gives visual page editing, structured modules, RBAC, workflow, media library, revisions and audit logs with zero extra infrastructure — and is fully owned by GVC. |
| Database | SQLite via `better-sqlite3` (WAL mode) | Zero-dependency local operation, reliable on Windows, simple backups. Schema is plain SQL and portable to PostgreSQL (see §7). |
| Media | Local filesystem (`public/assets`, `public/uploads`) with DB metadata | No third-party account needed to run. Object storage adapter documented for production (§8 and DEPLOYMENT.md). |
| Mail | Built-in outbox + optional Resend API | Works with no configuration (messages logged to `outbox`), real delivery when `RESEND_API_KEY` is set. |
| Analytics | First-party, cookieless page-view counter | Privacy-conscious; no third-party scripts. Country from hosting headers when available. |

## 2. Directory layout

See `README.md` → Project structure. Key boundaries:
- `app/(site)/*` — public pages; rendered mostly on the server from SQLite.
- `app/admin/login` — unauthenticated sign-in.
- `app/admin/(dash)/*` — protected CMS (server layout checks the session; APIs re-check RBAC).
- `app/api/*` — JSON route handlers (Node runtime, `force-dynamic`).
- `lib/*` — shared server modules; `lib/resources.ts` and `lib/blocks.ts` are pure config and also imported by client components.
- `components/site/*`, `components/admin/*` — UI.

## 3. Database schema

Defined in `lib/db.ts` (`SCHEMA`), created automatically on first run. Summary:

**Identity & security:** `users` (name, email, bcrypt `password_hash`, role, active),
`sessions` (SHA-256 hashed token, user_id, expires_at), `audit_logs`
(user, action, entity, entity_id, details, created_at).

**Content:** `pages` (slug unique, title, eyebrow, excerpt, template, `blocks` JSON,
status, SEO fields, timestamps), `page_revisions` (snapshot of title + blocks, author,
created_at), `posts` (news/articles: slug, title, excerpt, content HTML, cover, category,
tags, status, published_at, author, SEO), `programs`, `projects` (location, country,
dates, status, program_slug, summary, description, objectives/activities JSON-lines,
beneficiaries, outcomes, partners, indicators, cover, gallery, featured), `leadership`,
`events`, `publications`, `stories`, `partners`, `testimonials`, `opportunities`.

**Media:** `media` (file path, category, alt, caption, title, source_url, bytes, width,
height, mime).

**Engagement:** `volunteer_applications` (full profile, motivation, `cv_file`, consent,
status), `partnership_inquiries`, `contact_messages`, `subscribers` (unique email),
`outbox` (email log/delivery), `analytics_events` (path, referrer host, country, device).

**Settings:** `settings` key/value (org info, contact, mission/vision, socials, stats JSON,
SEO defaults, analytics flag, `headerMenu` JSON).

Migrations: schema uses `CREATE TABLE IF NOT EXISTS`; `npm run seed` regenerates
`data/seed.json`. For an explicit migration history in production, adopt a migration tool
when moving to PostgreSQL (see §7).

## 4. Content workflow and revisions

Statuses: `draft → review → approved → scheduled → published → archived` (posts and pages).
Only `published` records are visible publicly. Pages save a snapshot to `page_revisions`
before every update; admins can restore any of the last 15 snapshots. Authors can only
move their posts between draft/review; other roles with edit rights can publish.
Preview: `/p/[slug]?preview=1` (or the mapped institutional URL) renders drafts only to
signed-in users with `pages` permission and shows a preview banner.

## 5. Visual page builder

`components/admin/PageBuilder.tsx` + `lib/blocks.ts`.
- Add any of 14 reusable blocks; edit fields (text, textarea, image picker, link, item lists).
- Reorder by drag-and-drop or up/down buttons; delete blocks.
- Edit page title, slug, eyebrow, excerpt, workflow status, SEO title/description.
- Save, preview, view revision history and restore.
- Public rendering: `components/site/PageBlocks.tsx` maps each block type to a server-rendered section.

## 6. Roles and permissions (RBAC)

Defined in `lib/auth.ts` (`PERMISSIONS`). Every admin API call runs `guard(resource)` which
checks the session and role before any query.

| Role | Access |
|---|---|
| Super Administrator | Everything, including Users & Roles |
| Website Administrator | Pages, media, menus, settings, SEO, users, all content, submissions |
| Content Manager | Pages, media, programmes, projects, posts, leadership, events, publications, stories, partners, testimonials, opportunities |
| Editor | Pages, posts, stories, events, media, partners, testimonials |
| Author | Posts (draft/review only), media |
| Volunteer Coordinator | Volunteer applications, opportunities, newsletter, contact messages |
| Project Manager | Projects, programmes, publications, media |
| Communications Officer | Posts, stories, events, media, partners, testimonials, publications, messages, newsletter |

Admin APIs are generic: `GET/POST /api/admin/[resource]`, `GET/PATCH/DELETE
/api/admin/[resource]/[id]`. `lib/resources.ts` whitelists table, columns, labels, field
types and searchable fields; user input never supplies SQL identifiers, and all values are
parameterised. Submission modules (`volunteers`, `inquiries`, `messages`, `subscribers`,
`users`) are view-only except for allowed fields (e.g. status).

Special serializers: `pages` (dedicated routes with revisions), `media` (multipart upload,
validation, private CV route), `settings`.

## 7. Moving to PostgreSQL (production recommendation)

The data layer is isolated in `lib/db.ts` (`all`, `get`, `run`) and `scripts/backup.mjs`.
To migrate:
1. Provision PostgreSQL (Neon, Supabase, RDS, etc.) and set `DATABASE_URL`.
2. Translate `SCHEMA` to PostgreSQL (replace `INTEGER PRIMARY KEY AUTOINCREMENT` with
   `GENERATED ALWAYS AS IDENTITY`, `datetime('now')` with `now()`, `LIKE` with `ILIKE`
   where desired). JSON columns can become `jsonb`.
3. Replace the `better-sqlite3` calls in `lib/db.ts` with a `pg` Pool exposing the same
   `all/get/run` helpers (async), and await them at call sites, **or** adopt Payload CMS 3
   (PostgreSQL adapter) and port the `lib/resources.ts` collections.
4. Run the seed script against PostgreSQL.

Why not done by default: a hosted database requires GVC accounts/credentials. The shipped
SQLite build is complete and runs with no external services.

## 8. Media and email adapters

- **Media:** `app/api/admin/media/route.ts` writes to `public/uploads/YYYY/MM/`. To use
  S3/Cloudinary/Vercel Blob, replace the write step with an SDK upload and store the
  returned URL in `media.file`. Existing `public/assets` paths can remain or be mirrored.
- **Email:** `lib/mailer.ts`. Set `RESEND_API_KEY` + `MAIL_FROM` to send real email;
  otherwise every message is recorded in `outbox` with status `logged`.

## 9. SEO

- Metadata per route via `generateMetadata`; CMS SEO fields on pages, posts, programmes, projects, stories.
- `app/sitemap.ts` (dynamic, includes all published content), `app/robots.ts` (blocks `/admin`, `/api`, `/search`).
- JSON-LD: `NGO` on the homepage, `NewsArticle` on articles, `Project` on projects, `WebPage` on programmes.
- Canonical URLs, Open Graph and Twitter cards, security headers in `next.config.mjs`.
- Legacy WordPress URLs 301-redirect to new routes (`next.config.mjs`).

## 10. Analytics

`components/site/Analytics.tsx` sends a beacon to `POST /api/analytics` for public page
views; the handler stores path, referrer host, device type and country (from
`x-vercel-ip-country` / `cf-ipcountry` when hosted). No cookies, no personal identifiers.
The dashboard shows views (30 days), popular pages, referrers, visitor locations and
conversion-relevant submission counts. Disable with `analyticsEnabled=false` in Settings.
