# Content and Asset Migration Report

Migration date: 29 December 2026
Source: `https://globalvolunteerscorps.org/` (WordPress + public REST API)
Destination: GVC CMS (SQLite `data/gvc.db`, seeded from `data/seed.json`)

## 1. Summary

| Category | Count | Status |
|---|---|---|
| Media files downloaded | 90 | ✅ Migrated to `public/assets/` and registered in Media Library |
| News/articles | 17 | ✅ Migrated with title, date, excerpt, sanitised content, cover image |
| Programmes | 4 | ✅ Migrated from the site's four focus areas |
| Projects / initiatives | 4 | ✅ Migrated (Medical Outreach, Digital Literacy Drive, NAEFOP, GDVI) |
| Leadership profiles | 5 | ✅ Migrated with full biographies and photos |
| Institutional pages | 11 | ✅ Migrated/rebuilt in the CMS page builder |
| Events | 4 | ✅ Created from verified article dates |
| Publications | 2 | ✅ 1 PDF downloaded; 1 programme brief entry without file |
| Impact stories | 4 | ✅ Created from verified GVC reporting |
| Partners | 10 | ✅ Created from verified public engagements |
| Volunteer opportunities | 4 | ✅ Derived from the four focus areas |
| Testimonials | 0 | ⚠️ None published on the old site — module empty, section hidden |
| Old URLs redirected | 11 rules | ✅ Permanent redirects as literal HTTP **301** via `middleware.ts` (raw `NextResponse` with absolute `Location` built from the request host) |

## 2. Content successfully migrated

### Pages (CMS page builder)
- About Global Volunteers Corps
- Our History (timeline built from verified dated events)
- Mission and Vision (full text from the old About page)
- Our Values (derived strictly from mission/vision/approach statements)
- Our Approach (full text from the old About page)
- Organisational Structure (executive roles, no invented governance bodies)
- Our Global Presence (Ghana locations + diaspora network)
- Get Involved, Support Our Work
- Privacy Policy, Terms and Conditions (new; standard text; require GVC legal review)

### News (17 posts)
All titles, dates, excerpts and body text migrated. WordPress images/iframes embedded in
post bodies were removed to avoid hotlinking; each post uses its featured cover image.
HTML entities decoded; unsafe tags removed. The old `/2025/05/20/2550/` post was given the
slug `gvc-constructive-meeting-university-of-ghana`; its old URL redirects.

### Projects
- **Medical Outreach Project** — description, objectives, activities, 7 communities, indicators, 6-image gallery.
- **Digital Literacy Drive / Agomeda ICT Project** — full proposal content (objectives, scope, stakeholders, deliverables, timeline, risks), beneficiaries, outcomes, gallery, PDF proposal.
- **NAEFOP** — launch details, stakeholders, objectives, 3-image gallery.
- **Ghana Diaspora Volunteerism Initiative (GDVI)** — endorsement details, objectives, activities.

### Leadership
Stephen Kwaku Darku, Grace Yaa Ackah, Eric Appiah, Mayqueen Attatsitsey, Emmanuel Yao
Amegavi Sosu — names, positions, photographs and biographies migrated from their profile pages.

## 3. Images migrated

- 90 files, original quality, downloaded from old-site uploads (not hotlinked).
- Organised into `public/assets/{brand,leadership,projects,events,community,backgrounds,news,publications}`.
- Descriptive filenames (e.g. `medical-outreach-08.jpg`, `naefop-launch-01.jpg`, `stephen-kwaku-darku.jpg`).
- `public/assets/manifest.json` records local path, category, caption, original URL, bytes, dimensions.
- Original homepage density (gallery of 100+ near-identical 2560px photos) was curated to the
  most representative images to keep performance and licensing manageable.

### Content requiring organisational approval
- **All photographs and the logo**: reuse rights/consent could not be established from the
  public website. Flagged for GVC confirmation or replacement before public launch.
- Captions/descriptions for community and medical gallery photos are generic ("GVC
  volunteers and community engagement") because the old site provided none; update via
  Media Library → Edit.
- Team bios are taken verbatim from the old site; confirm currency.

## 4. Documents migrated
- `Agomeda-ICT-Project-Proposal-1.pdf` → `public/assets/publications/agomeda-ict-project-proposal.pdf` (396 KB).
- "Medical Outreach Project — Programme Brief": listed as a publication without a file; the
  old site had no downloadable brief. Replace with a real document or remove.

## 5. Missing information / not invented
- Aggregate beneficiary counts and annual impact totals were not published → not displayed.
  The homepage shows only verifiable indicators (year founded, focus areas, 7 communities, 30-seat centre).
- Official social media pages were not discoverable → footer socials hidden until added in Settings.
- Formal partnership agreements/logos → partner cards describe the documented relationship only.
- Testimonials, awards, additional team members → none added.
- "Donate" had no destination → `/support` page explains how to contact GVC to give; `/donate` 301 → `/support`.
- Office map coordinates are approximate (World Trade Center, Accra), noted for administrators.
- Governance board / annual reports were not published → no invented governance structure.

## 6. Broken links and legacy URLs
No broken internal links remain. Legacy URLs are permanently redirected in `middleware.ts`:
`/medical-outreach-project`, `/agomeda-ict-project`, `/volunteer-2`, `/blog`, four team
profile URLs, `/2025/05/20/2550`, all `/YYYY/MM/DD/:slug` blog URLs → `/news/:slug`,
`/donate` → `/support`. `middleware.ts` returns a raw response with status **301** and an
absolute `Location` header built from the request host (Next.js `NextResponse.redirect`
would normalise the status to 308). The redirect map is a static list; no other path is
matched or redirected.

## 7. Outstanding tasks

1. GVC to confirm image rights/consent for migrated photos and logo, or supply replacements.
2. Review Privacy Policy and Terms with GVC (and legal adviser) before launch.
3. Replace the "Medical Outreach Program Brief" placeholder with a real document or remove it.
4. Add official social links and any formal partner logos in Settings/Partnerships.
5. Confirm current office coordinates for the contact map.
6. Enter verified impact statistics in Settings when GVC approves them.
7. Collect approved testimonials and tick "Approved for publication".
8. Confirm all 17 migrated articles are still accurate; update or archive as needed.
