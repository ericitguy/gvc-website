# Full QA, Audit and Code Review Report

Date: 29 December 2026 · Scope: whole repository (public website, CMS, API routes, auth, database, scripts, docs)
· Environment: Windows, Node 24.18, SQLite, Next.js 15, local production build on 127.0.0.1:3000.

Verification run after all fixes: `npm test` 42/42 · `npx tsc --noEmit` 0 errors · `npm run build` OK ·
`node scripts/qa-smoke.mjs` 101/101 · HTML/SEO audit of 52 pages (see `docs/TESTING_QA.md`).

## 1. Critical / high findings (fixed)

| # | Area | Finding | Fix |
|---|---|---|---|
| 1 | Rendering | All public pages were statically generated at build time. CMS edits, new posts, page revisions and settings changes were **not visible** on the site until the next deploy | `export const dynamic = 'force-dynamic'` in `app/(site)/layout.tsx`. Build output now marks every public route `ƒ` |
| 2 | Stored XSS | Admin article content and page blocks were stored and rendered as raw HTML/attributes. An author (or a compromised account) could inject `<script>`, `onerror=`, `javascript:` links | New `lib/sanitize.ts` allow-list sanitiser, applied on save (posts, page revisions, restore) **and** at render (`news/[slug]`). `lib/blocks.ts` gained `sanitizeBlocks` (unknown blocks/props dropped, local image paths only, safe links, caps). JSON-LD is escaped with `jsonLdString` |
| 3 | Broken redirect | `middleware.ts` threw `TypeError: Invalid URL input: '/support'` on every legacy URL (`/donate`, old blog URLs, …) → 500 error page; and the intended 301 was being normalised to 308 | Rewritten to return a raw `NextResponse` with status **301** and an absolute `Location` from the request host |
| 4 | Uploads | Files uploaded after build were unreachable (**404**): Next.js only serves `public/` files that existed at build | New streaming route `app/uploads/[...path]/route.ts` with MIME allow-list, path-traversal guard, immutable cache |
| 5 | Workflow | Authors could POST a post with `status: published`, skipping review | Create route forces `draft` for users without publish rights; `[id]` route blocks upgrades |
| 6 | Auth / RBAC | Users API allowed changing role to any string, duplicate emails, deactivating yourself, and removing the last active Super Administrator | Full validation in `app/api/admin/[resource]/[id]/route.ts` and create route |
| 7 | Forms | Volunteer form wrote the CV file **before** validating the other fields; CV type checked by MIME only; `consent` and availability were weakly checked | Rewritten: validate everything first, strict consent, availability in allowed list, CV magic-byte check (`%PDF-`, OLE, ZIP), rate limits |
| 8 | Media | SVG upload allowed; file type trusted from the client MIME; no size check on decoded data | SVG removed, magic-byte signature check (JPEG/PNG/GIF/WebP/PDF), size/length limits, UI `accept` list updated |
| 9 | Content integrity | Built-in pages (`/about`, `/privacy`, `/support`, `/terms`, …) could be renamed or deleted through the Pages admin → routes 404 | `BUILTIN_PAGE_SLUGS` in `lib/utils.ts`; Pages API rejects rename/delete of built-in slugs; status restricted to allowed values; block/field limits; restore sanitised |
| 10 | Logic | Scheduled posts with a future `published_at` never auto-published; `getPost()` could return non-public posts; search did not escape `%`/`_` in LIKE | `isPostPublic` + `PUBLIC_POST_SQL` used consistently; `ESCAPE '\'` in `searchAll` |

## 2. Medium findings (fixed)

| Area | Finding | Fix |
|---|---|---|
| SEO | Titles duplicated the site name (`… | Global Volunteers Corps | Global Volunteers Corps`) because stored `seo_title` values already contain the suffix and the layout template appended it again | `lib/seo.ts`: `stripSiteSuffix`, `metaTitle` (template ≤50 chars, absolute above), `metaDescription` (160-char cap). Applied to CMS pages, news, projects, programmes, stories, homepage |
| SEO | One article had no meta description (empty excerpt); `/search` had no canonical and inherited the long site description | Fallback to stripped article body; search page gets description + canonical |
| SEO | Default SEO title (88 chars) and description (208 chars) were too long | Shortened in `data/content/settings.json`, `data/seed.json` and the live DB (65 and 156 chars) |
| SEO | `/admin` was `index, follow` and used the public site `<title>` | `app/admin/layout.tsx`: `title: GVC Studio`, `robots: noindex, nofollow` |
| Auth | Cookie `secure` flag was set unconditionally, breaking admin login over plain HTTP (local/staging); logout did not mirror cookie options | `secure` only on HTTPS (`x-forwarded-proto`/protocol), mirrored on logout |
| Sessions | Expired session rows accumulated | Pruned inside `createSession` |
| Settings | `headerMenu` hrefs could be `javascript:`; `social` URLs not validated; no size limits | Sanitised/validated in `app/api/admin/settings/route.ts` (http(s) only, length caps, key regex) |
| Search | Result links pointed to `/p/<slug>` (404) for CMS pages | Uses `pageHref()` (home, search, admin pages list, page builder, dashboard) |
| Admin UI | Testimonials created from admin defaulted to `approved=1` without review; dashboard "awaiting" link went to list without filter; drawer re-opened after edit; author status control misleading | Defaults to active only; link `/admin/posts?id=`; `initialOpenId` applied once via ref; status field restricted for authors |
| Header | Utility-bar tagline was hard-coded and ignored the Settings value; dropdowns were mouse-only | Tagline comes from settings; dropdowns open on focus/click, close on blur/Escape (`aria-expanded`) |
| Visual | Footer newsletter input collapsed to ~24 px beside the button | Stacked full-width form (`NewsletterForm.tsx`) |
| Visual | `Reveal` (framer-motion `whileInView`, initial opacity 0) left whole sections **blank** when animations are paused (preview tools, reduced-motion, slow JS) | `Reveal` is now a plain wrapper: content is always visible |
| Visual | Admin dashboard overflowed horizontally (Recent activity date column) | `min-w-0` + `whitespace-nowrap` |
| SEO / quality | News/story cover could be empty (crash risk); `robots.ts` host mismatch | Cover optional in metadata/JSON-LD; host from URL hostname |
| Validation | Generic admin CRUD lacked type/option checks (selects, email, numbers, URLs, local image paths) | `lib/validate.ts` `validateResourceData`, re-exported from `lib/api.ts`, used on POST/PATCH |
| Security headers | Missing HSTS; `X-Powered-By` exposed | Added `Strict-Transport-Security` (1 year, includeSubDomains), `poweredByHeader: false` |

## 3. Code review notes (no change needed now)

- SQL is fully parameterised; table/column names come only from the static `lib/resources.ts`
  map. Verified no string interpolation of request input in SQL.
- `lib/content.ts` public queries consistently filter `status = 'published'` and now also the
  publish date; draft/preview paths require a session.
- Rate limiting (`rateLimit`) is in-memory per process. It is correct for single-instance
  Node, not for serverless/multi-instance. Move to Redis/edge rate limiting if scaling.
- `server-only` data modules: admin routes call `guard()` first; public API routes
  (`/api/forms/*`, `/api/analytics`) never touch admin data.
- Analytics endpoint stores path/referrer host/country/device only — no IP or identifiers.
- `zod` is installed but unused; validation lives in `lib/validate.ts`. Remove the dependency
  or migrate later; harmless today.
- `framer-motion` became unused after the `Reveal` change and was removed from the
  dependencies (`npm uninstall framer-motion`). No scroll-reveal animation remains by design:
  content is never hidden behind an animation.
- Migrated content: 16 news headlines/3 project or story titles give `<title>` > 70 chars after
  the site-name template. This is content length, not a code bug; editors can shorten the
  "SEO title" of those entries in the CMS if desired.

## 4. Open recommendations (not defects)

1. **Content Security Policy**: add at the proxy/CDN (start in report-only) or in
   `next.config.mjs` with nonces for the inline JSON-LD scripts.
2. **Persistence for serverless**: SQLite + local uploads require a single long-lived host.
   Move to PostgreSQL + object storage (see `docs/DEPLOYMENT.md`).
3. **Default admin password** `admin@gvc.local` / `GVC-admin-2026!` must be changed before
   go-live; set a strong `APP_SECRET`; confirm `SESSION` cookie works behind the HTTPS proxy.
4. **Lighthouse / real devices / screen readers** were not run (see `docs/TESTING_QA.md` §3).
5. **Preview-host redirect note**: in the local preview the 301 `Location` shows `localhost`
   instead of `127.0.0.1` because Next.js normalises the request host before middleware runs;
   in production the public host is used. Confirm after deploy with `curl -I https://<domain>/donate`.
6. Clean up test helpers (`scripts/qa-smoke.mjs` is intentionally kept for regression runs; it
   writes only `qa-` rows and removes them at the end).
