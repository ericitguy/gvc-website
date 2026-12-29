# Security and Privacy

## 1. Authentication and sessions

- Passwords hashed with **bcrypt** (cost 10); minimum 10 characters enforced on creation/reset.
- Sessions: random 256-bit token stored in an **HttpOnly**, `SameSite=Lax` cookie. The
  `Secure` flag is added only when the request is HTTPS (`x-forwarded-proto` or request
  protocol), so local HTTP previews keep working. Only the SHA-256 hash of the token is
  stored in `sessions`; 7-day expiry. Expired sessions are pruned when a new one is created.
- Login endpoint is rate limited (in-memory: 8 failed attempts per IP+email per 10 minutes)
  and returns generic errors. Sessions are revoked on sign-out.
- `/admin` sends `noindex, nofollow` and uses its own `GVC Studio` title.
- Admin pages and every admin API check the session server-side. Admin layout redirects
  unauthenticated visitors to `/admin/login`.

## 2. Authorisation (RBAC)

`lib/auth.ts` defines eight roles and a resource permission map. `guard(resource)` is
called at the top of every admin route handler; mutation routes are unavailable for
view-only submission modules; authors are restricted to draft/review status on posts and
pages (status is forced server-side); users cannot deactivate themselves; the last active
Super Administrator cannot be deactivated or deleted; duplicate emails are rejected.
Privileged settings/users modules are limited to Super Administrator and Website
Administrator.

## 3. Input handling and injection

- All database access uses **parameterised** `better-sqlite3` statements. Table and column
  names come only from the static `lib/resources.ts` whitelist — never from request input.
- `clean()` whitelists writable fields per resource; `lib/validate.ts` checks select
  options, required fields, numbers, email, local image paths, `https` websites and
  file URLs (`zod` remains available for stricter schemas).
- Public forms validate all fields before any file is written; lengths (max 5,000 chars),
  email format, consent and allowed availability options; rate limited per IP (8
  submissions per 15 minutes per form type).
- Slugs are normalised with `slugify()` and de-duplicated.
- HTML: `lib/sanitize.ts` allow-list sanitiser removes scripts, styles, iframes, forms,
  event handlers and unsafe URLs. It runs on **save** (admin post create/update, page
  revisions, revision restore) and again on **render** (article page). `safeLink()` blocks
  `javascript:`, `data:`, `vbscript:` and protocol-relative URLs; `jsonLdString()` escapes
  `<` so JSON-LD cannot close its script tag.
- Page builder blocks are validated with `sanitizeBlocks()`: unknown block types and props
  are dropped, images must be local `/assets` or `/uploads` paths, link targets are
  sanitised, and limits apply (40 blocks per page, 60 items per list).
- Built-in page slugs (`about`, `history`, `support`, `privacy`, `terms`, …) cannot be
  renamed or deleted, so core routes always resolve.

## 4. File uploads

- Media upload allows JPG, PNG, WebP, GIF and PDF only (SVG is **not** allowed because
  it can carry script); max 12 MB; the file signature (magic bytes) is checked in addition
  to the MIME type. Files are stored under `public/uploads/YYYY/MM/` with randomised names.
- Runtime uploads are served by the route `app/uploads/[...path]/route.ts` (Next.js does
  not serve files added to `public/` after build): allowed MIME types only, path traversal
  rejected, immutable cache headers. Extension and signature must agree.
- Volunteer CVs accept PDF/DOC/DOCX only (max 5 MB), must match their magic bytes
  (`%PDF-`, OLE or ZIP header), are stored **outside** the public web root in
  `data/private-cv/`, and are downloadable only through the authenticated `/api/admin/cv`
  route (requires `volunteers` permission) with a strict filename pattern. All other form
  fields are validated before the CV is written.
- File deletion is restricted to the guarded media API; migrated assets under
  `/assets/` are not removed from disk by the library.

## 5. Web protections

- Response headers (`next.config.mjs`): `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`,
  `Permissions-Policy` disabling camera/microphone/geolocation,
  `Strict-Transport-Security` (1 year, includeSubDomains), and `poweredByHeader: false`.
- Legacy URL redirects are served by `middleware.ts` as literal **301** responses with an
  absolute `Location` built from the request host. Only the paths in the static redirect
  map are matched.
- No Content Security Policy yet; add it at the proxy/CDN first (see
  `docs/QA_AUDIT_REPORT.md`, follow-ups).
- External links use `rel="noopener noreferrer"`.
- Cookies: CSRF is mitigated by `SameSite=Lax` and JSON-only mutation endpoints; for
  additional hardening behind a CDN, add a same-origin `Origin` check or a CSRF token.
- Outbound email via Resend only when the API key is configured; otherwise messages are
  logged to the database outbox (no data leaves the server).

## 6. Audit logging

Every CMS create/update/delete/restore/upload and settings change writes to `audit_logs`
(user, action, entity, id, details, timestamp). The dashboard shows recent activity.

## 7. Privacy and data protection

- **Ghana Data Protection Act, 2012 (Act 843)** alignment: lawful purpose, consent on
  volunteer application (required checkbox), data minimisation, access limitation,
  retention guidance, and a published privacy policy with contact for access/deletion.
- Personal data collected: volunteer applications (including optional CV), contact
  messages, partnership inquiries, newsletter emails. Access limited by role.
- Newsletter uses unique emails; subscribers can be marked unsubscribed.
- **Analytics without cookies or identifiers**: page path, referrer host, coarse country
  and device class only; no IP storage, no cross-site tracking, no third-party scripts.
- For international privacy regulations (GDPR-style), the same principles apply: provide
  access, correction and erasure on request via `info@globalvolunteercorps.org`; add a
  Data Processing Agreement and retention schedule; enable encryption at rest and TLS in
  transit in production.

## 8. Production hardening recommendations

- Serve over HTTPS with HSTS at the proxy/CDN.
- Set a strong `APP_SECRET` and replace the seeded admin password immediately.
- Enable multi-factor authentication at the identity/proxy layer (Cloudflare Access, VPN
  or SSO) for `/admin`; the app supports this by fronting the `/admin` path.
- Move to PostgreSQL with least-privilege credentials and encrypted backups.
- Store CVs in private object storage with encryption at rest and signed access.
- Enable managed WAF/rate limiting at the edge and review audit logs routinely.
