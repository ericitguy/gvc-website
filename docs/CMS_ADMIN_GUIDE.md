# CMS Administrator Guide — GVC Studio

GVC Studio is the content management system at `/admin`. It lets GVC staff manage the
whole website without writing code.

## 1. Signing in

1. Go to `https://your-domain/admin` (locally `http://127.0.0.1:3000/admin`).
2. Enter your email and password.
3. First sign-in (default): `admin@gvc.local` / `GVC-admin-2026!`.
4. **Change the password right away:** Users & Roles → edit your user → enter a new password
   (minimum 10 characters) → Save.

Forgotten password: a Super Administrator or Website Administrator can set a new password
in Users & Roles.

## 2. Dashboard

Shows at a glance:
- Published pages and drafts, published articles, active projects, new volunteer
  applications, media library size, partnership inquiries, contact messages, subscribers.
- Website analytics (last 30 days): page views, popular pages, referral sources, visitor
  locations (collected without cookies).
- Content awaiting approval (draft/review pages and articles).
- Recent volunteer applications, contact messages and recent administrative activity.

Click any card or item to open that module.

## 3. Editing a page (visual page builder)

1. Open **Pages**.
2. Click the pencil icon on a page, or **New page** to create one.
3. The editor has three parts:
   - **Page sections**: each section (hero, text, statistics, cards, timeline, team, map,
     programmes, projects, news, gallery, CTA, testimonials, video) appears as a card.
   - **Right panel**: title, URL slug, eyebrow, excerpt, status, SEO title and description.
   - **Top buttons**: History, Preview, Save page.
4. To edit a section: click its header to open it, then change the fields. Use **Choose from
   library** for images, and **Add item** for lists (cards, timeline entries, gallery images).
5. To reorder: drag a section by its handle (⋮⋮) or use the up/down arrows.
6. To remove: click the trash icon on the section.
7. To add: click **Add section** and pick a block type.
8. Click **Preview** to open the page in a new tab. Drafts are visible only to signed-in
   staff and show a yellow preview banner.
9. Set **Status** to `Published`, then click **Save page**.

### Workflow and revision history
Statuses: Draft → In review → Approved → Published → Archived. The public only sees
Published content. Every save stores a snapshot. Click **History** to view snapshots and
**Restore** an earlier version (the current version is snapshotted first).

### What is editable here
About Us, Our History, Mission & Vision, Our Values, Our Approach, Organisational
Structure, Our Global Presence, Get Involved, Support Our Work, Privacy Policy, Terms and
any new page (published at `/p/your-slug`). The homepage is a coded showcase page; its
content comes from Settings, Programmes, Projects, Stories, News, Partners and Leadership.

## 4. Content modules

Open any module from the left menu. Every module has a list with search, a status filter
(where relevant), edit/delete actions, and a **New** button.

| Module | What you manage |
|---|---|
| Pages | Visual pages (see above) |
| News | Articles, announcements, press releases. Include cover image, category, excerpt, content (simple HTML: `<p>`, `<h2>`, `<ul>`, `<strong>`, `<a href="...">`), tags, author, publish date and status |
| Programs | Thematic programmes with overview, objectives/activities (one per line), beneficiaries, coverage, results, cover image |
| Projects | Project portfolio: name, country/location, dates, status, programme, summary, description, objectives, activities, beneficiaries, outcomes, partners, indicators, cover, gallery paths (one per line), featured toggle |
| Leadership | Name, position, photo, biography (blank line between paragraphs), display order |
| Events | Title, slug, date, location, cover, description |
| Publications | Title, document type, date, cover, file URL (upload the PDF in Media Library and paste its path), description |
| Impact Stories | Title, type, person/role (optional), location, cover, pull quote, story, related news slug, date |
| Partnerships | Partner name, type, logo, website, description, display order |
| Testimonials | Name, role, quote, photo, **Approved for publication** checkbox (only approved quotes appear) |
| Opportunities | Volunteer pathways: title, location, mode, commitment, description, skills, active toggle |
| Media Library | Uploads and media details (see §5) |
| Volunteer Applications | Review applications, change status (new → reviewed → shortlisted → accepted/declined), download CV |
| Partnership Inquiries | Review and update status |
| Contact Messages | Review and update status |
| Newsletter | Subscriber list and status |
| Menus | Edit the header navigation (labels, links, dropdowns, order) |
| SEO | Default SEO title/description, sitemap and robots links |
| Settings | Organisation info, contact details, mission/vision, social links, analytics toggle, homepage statistics |
| Users & Roles | Create staff accounts, assign roles, reset passwords, deactivate accounts |

### Gallery images on projects
Project galleries use one image path per line. In Media Library use the **copy path**
button on any image and paste the path into the project's "Gallery image paths" field.

## 5. Media Library

- **Upload**: click Upload file, choose a JPG/PNG/WebP/GIF/PDF (max 12 MB; SVG is not accepted), add a title,
  **alternative text**, caption and category. Save.
- **Search**: by file name, title, alt text or caption.
- **Edit**: pencil icon → change title, alternative text, caption, category or file path.
- **Reuse**: click the path under any image to copy it; or use "Choose from library" in the
  page builder and module editors.
- **Delete**: trash icon. Runtime uploads in `/uploads/` are removed from disk; migrated
  assets in `/assets/` remain on disk but are removed from the library.

Always write meaningful **alternative text** — it is read by screen readers and improves SEO.

## 6. Forms and submissions

Public forms save to the CMS automatically:
- Volunteer application → **Volunteer Applications** (CV available to authorised staff).
- Contact form → **Contact Messages**.
- Partnership form → **Partnership Inquiries**.
- Newsletter → **Newsletter**.

Each submission also generates a reference number (e.g. `GVC-V-1`) and a confirmation email
in the outbox (sent for real when `RESEND_API_KEY` is configured). Administrators are
notified by email of new submissions when email delivery is configured. New submissions
show a count badge in the sidebar.

## 7. Users and roles

| Role | Typical person | Access |
|---|---|---|
| Super Administrator | IT lead | Everything |
| Website Administrator | Web manager | All content, media, menus, settings, SEO, users |
| Content Manager | Programme communications | All content modules and pages |
| Editor | Editorial team | Pages, news, stories, events, partners, testimonials, media |
| Author | Contributor | News articles (draft/review only) and media |
| Volunteer Coordinator | Volunteer team | Volunteer applications, opportunities, newsletter, contact messages |
| Project Manager | Project staff | Projects, programmes, publications, media |
| Communications Officer | Comms team | News, stories, events, partners, testimonials, publications, messages, newsletter, media |

Give each person the least access they need. Deactivate accounts when staff leave.
All actions are recorded in the audit log (recent activity on the dashboard).

## 8. Settings you will likely change

- **Contact details and address** — appear in the header utility bar, footer and contact page.
- **Social media links** — empty fields are hidden; add a URL to display a link in the footer.
- **Homepage statistics** — JSON list of `{ "value", "label", "note" }`. Use only verified
  figures. Example: `[{"value":"2023","label":"Year established"}]`.
- **Default SEO title/description** — used by search engines and social sharing.
- **Navigation menu** — Menus; "Reset to default" restores the standard structure.

## 9. Good practice

- Write a unique SEO title (under ~60 characters) and description (under ~155 characters)
  for important pages and articles.
- Use a strong, relevant cover image for every article, project and story.
- Save as Draft, preview, then Publish.
- Never enter unverified statistics or claims — the website must reflect GVC facts only.
- Keep volunteer CVs confidential; only the Volunteer Coordinator and administrators can
  download them.
