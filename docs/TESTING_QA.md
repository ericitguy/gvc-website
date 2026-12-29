# Testing and Quality Assurance Report

Date: 29 December 2026 · Environment: Windows, Node 24.18, local production build (`npm run build && npm run start` on 127.0.0.1:3000).

See also `docs/QA_AUDIT_REPORT.md` for the findings of the full audit and code review.

## 1. Automated checks and results

| Check | Command / file | Result |
|---|---|---|
| Unit tests | `npm test` (`tests/*.test.mjs`, Node test runner, 42 tests) | ✅ 42 passed, 0 failed |
| TypeScript | `npx tsc --noEmit` | ✅ 0 errors |
| Production build | `npm run build` | ✅ Compiled. Every public route is dynamic (`ƒ`), so CMS edits and scheduled posts show at once |
| Integration / smoke | `node scripts/qa-smoke.mjs` (server running) | ✅ **101 passed, 0 failed** |
| Page / SEO / a11y HTML audit | fetch every sitemap URL + `/search?q=` + unknown URL | ✅ 52 pages: HTTP 200 (404 page 404), 1 `<h1>` per page, `lang="en"`, viewport, canonical, JSON-LD valid, no duplicate ids, no img without `alt`, no empty or `javascript:` links. Remaining notes: 16 migrated headlines give titles longer than 70 characters (content, Google truncates) |

Unit test files:

| File | Covers |
|---|---|
| `tests/utils.test.mjs` | `slugify`, `pageHref`, `jsonLdString`, `BUILTIN_PAGE_SLUGS`, dates, status labels |
| `tests/sanitize.test.mjs` | Allow-list HTML sanitiser, `safeLink` (blocks `javascript:`, `data:`, `vbscript:`, `//`), `oneLine` |
| `tests/blocks.test.mjs` | `sanitizeBlocks`: unknown block types dropped, image paths restricted to `/assets` and `/uploads`, unsafe links removed, block/item caps |
| `tests/seo.test.mjs` | `stripSiteSuffix`, `metaTitle` (template vs absolute), `metaDescription` (HTML strip, 160-char cap) |
| `tests/app.test.mjs` | Validation helpers, rate limiter, redirect map, resource definitions |

`scripts/qa-smoke.mjs` covers (against the real server and SQLite database): public routes and legacy redirects (literal **301** with the request host), uploads route, every public form including bad input and CV magic-byte checks, auth (401/403/role checks, cookie flags, deactivated user, last-super-admin protection), CRUD for all resources, page builder revisions and built-in page protection, HTML/URL sanitising, media upload restrictions, settings validation, soft limits and cleanup of all `qa-` rows.

## 2. Visual QA performed

Checked in the preview browser (Chromium) at 1440×900 and 390×844 against the production build:

- **Desktop**: homepage hero, welcome, programmes grid, projects grid, news grid, footer; `/volunteer` hero + full form + FAQ; a news article page (header, hero, cover image); `/admin/login`; admin dashboard; admin Pages list; Page builder (`/admin/pages/1`); Projects list; Media library; Website settings.
- **Mobile (390 px)**: `/volunteer` header, cards, form; header menu open with the About dropdown expanded. No horizontal overflow (probe on every page: `scrollWidth ≤ innerWidth`).
- **DOM probes**: no broken images, one `<h1>` per page, admin pages have no horizontal scroll (dashboard overflow fixed), all interactive controls have labels.
- **Console**: one earlier `400 Bad Request` during login; after the fixes no console errors were seen on the pages above.

Bugs found visually in this pass and fixed:

1. Footer newsletter email field collapsed to ~24 px wide beside the Subscribe button → form is now stacked and full width.
2. Sections using the framer-motion `Reveal` wrapper stayed invisible when animations were paused (preview, reduced-motion, JS delay) → `Reveal` no longer hides content.
3. Admin pages showed the public site `<title>` and were `index, follow` → `app/admin/layout.tsx` sets `title: GVC Studio` and `robots: noindex, nofollow`.
4. Admin dashboard overflowed 11 px horizontally (Recent activity row) → fixed with `min-w-0` and nowrap date.

Not visible in the hidden preview tab (verified through the DOM instead): fixed-position dialogs (resource editor drawer opens with all fields), logo images and media thumbnails paint blank in paused frames although the files load (canvas check on the logo confirmed valid pixels).

## 3. Not verified in this session

- Lighthouse scores were **not** measured. Targets: Performance 90+, Accessibility 95+,
  Best Practices 95+, SEO 95+. Run Lighthouse on the deployed HTTPS site and record real values.
- Full cross-browser and real-device testing (iOS/Android) was not performed.
- Screen-reader testing (NVDA/VoiceOver) was not performed.
- Media upload from the Media Library UI was not exercised through the browser (the API
  validation and upload/download path are covered by the smoke script).
- CV multipart upload from the browser was not exercised through the UI (API path with real
  file signatures is covered by the smoke script).
- Email delivery through Resend was not tested (no API key); messages were verified in the
  `outbox` table as "logged".
- Rate-limit behaviour under parallel load was not stress-tested.

## 4. Manual QA checklist for sign-off

### Functional
- [ ] Header dropdowns (keyboard and mouse), mobile menu, search overlay
- [ ] All navigation links and footer links
- [ ] Project filters (country, programme, status, year) and reset
- [ ] Ghana map location buttons update the detail panel
- [ ] Volunteer form with CV upload (PDF) and consent validation
- [ ] Contact, partnership and newsletter forms from the browser; admin badges appear
- [ ] CMS: sign in, edit page in builder (add/move/delete section, image from library), preview, publish, restore revision
- [ ] CMS: create/edit/delete a project, article, story, event, publication, leader, partner, testimonial, opportunity
- [ ] CMS: upload image, edit alt/caption, copy path, delete upload
- [ ] CMS: update volunteer application status, download CV
- [ ] CMS: settings save; menu edit persists in header; homepage stats update
- [ ] Role test: create an Author and a Volunteer Coordinator; confirm restricted menus and 403s
- [ ] Screen at 360px, 768px, 1024px, 1440px wide

### Performance (targets, measure on production)
- [ ] Lighthouse mobile + desktop; record scores
- [ ] Confirm AVIF/WebP delivery and lazy loading below the fold
- [ ] Confirm font swap and no layout shift
- [ ] Server response time under load; enable caching/CDN at the proxy

### Security
- [ ] Rate limit login (8 failures) and forms
- [ ] Upload rejections: oversized file, .exe, SVG with script, file with wrong magic bytes
- [ ] Unauthenticated and unauthorised access returns 401/403 on all `/api/admin/*`
- [ ] CV files are not reachable under `/uploads` or `/assets`
- [ ] Change default admin password; set `APP_SECRET`; HTTPS/HSTS at proxy

## 5. Known limitations / follow-ups

- SQLite is single-host. For serverless or multi-instance production, move to PostgreSQL and
  object storage (documented in `docs/DEPLOYMENT.md` and `docs/ARCHITECTURE.md`).
- Homepage is a coded showcase; other institutional pages are fully CMS-editable.
- In-memory rate limiting resets on server restart and is per-instance; use edge/WAF rate
  limiting in production.
- Content Security Policy is not set yet (inline styles/scripts from Next.js and JSON-LD would
  need nonces); add it at the proxy first, then in `next.config.mjs`.
- The `zod` dependency is installed and available for stricter validation but current
  handlers use explicit validation in `lib/validate.ts`.
- The contact map is approximate and uses OpenStreetMap; confirm coordinates.
