# Deployment, Backups and Operations

## 1. Build and run

```bash
npm ci
npm run build
npm run start        # http://127.0.0.1:3000
```

Environment: copy `.env.example` to `.env.local` (or set variables in the host panel).
Required for production: `NEXT_PUBLIC_SITE_URL`, `APP_SECRET`, changed `ADMIN_PASSWORD`,
and `RESEND_API_KEY`/`MAIL_FROM` for real email.

## 2. Deployment options

### Option A — Node server (recommended for the current SQLite build)
Works on a VPS, AWS Lightsail/EC2, DigitalOcean, Railway, Render, Fly.io or a Docker host
with a persistent disk.
- Run `npm run build` then `npm run start` behind a reverse proxy (Nginx/Caddy) with HTTPS.
- Persist two folders: `data/` (database + private CVs) and `public/uploads/` (runtime media).
- Put the process under a supervisor (systemd, PM2) and set `NODE_ENV=production`.
- Example systemd unit: `WorkingDirectory=/srv/gvc`, `ExecStart=/usr/bin/npm run start`,
  `EnvironmentFile=/srv/gvc/.env.local`.

### Option B — Vercel / Cloudflare / serverless
- The Next.js app deploys cleanly, **but** the filesystem is ephemeral and read-only outside
  `/tmp`. Before using serverless:
  1. Move the database to PostgreSQL (see `docs/ARCHITECTURE.md` §7) and set `DATABASE_URL`.
  2. Move uploads to object storage (S3, Cloudinary or Vercel Blob) and serve CVs from
     private storage.
  3. Set environment variables in the project settings.
- On Vercel, `x-vercel-ip-country` provides visitor country for analytics. On Cloudflare,
  `cf-ipcountry`.

### Media storage recommendation
For production, use **Cloudinary** (image transforms + CDN) or **Amazon S3** (durable
object storage) with a CDN. Only one adapter file changes (`app/api/admin/media/route.ts`
plus the media URL stored in `media.file`).

## 3. Database backups

```bash
npm run backup
# → backups/gvc-YYYY-MM-DD-HHMMSS.db  (consistent SQLite online backup)
```

Back up regularly and keep copies off-site, encrypted. Also back up:
- `public/uploads/` — media uploaded through the CMS.
- `data/private-cv/` — CVs from volunteer applications (personal data — encrypt at rest).
- `.env.local` — keep in a password manager, not in the repo.

**Restore:** stop the server, copy the backup file to `data/gvc.db` (remove `gvc.db-wal`
and `gvc.db-shm` if present), start the server. Test a restore at least quarterly.

For PostgreSQL production, use managed automated backups + point-in-time recovery and
`pg_dump` before schema changes.

## 4. Environment variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public base URL for sitemap, robots, canonical and OG URLs |
| `APP_SECRET` | Application secret (use a long random value in production) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Seed administrator (only used on first database creation) |
| `GVC_DB_PATH` | Optional custom SQLite path (default `data/gvc.db`) |
| `RESEND_API_KEY`, `MAIL_FROM` | Outbound email delivery (optional) |

## 5. Post-deploy checklist

1. Sign in at `/admin` and change the default administrator password.
2. CMS → Settings: confirm organisation info, contact details, mission, default SEO,
   social links and verified homepage statistics.
3. CMS → Users & Roles: create accounts for staff with least-privilege roles.
4. CMS → Media Library: review migrated images, confirm usage rights, replace if needed.
5. Add approved testimonials, partner logos and official social links when available.
6. Verify `/sitemap.xml`, `/robots.txt`, and one old URL redirect (e.g. `/medical-outreach-project` → 301).
7. Submit the sitemap in Google Search Console; set up uptime monitoring.
8. Configure backups (cron: `npm run backup` daily) and test one restore.
9. Run Lighthouse against the live site; record actual results.
10. Ensure `NEXT_PUBLIC_SITE_URL` uses `https://` and the CDN/proxy sets forwarded headers.
