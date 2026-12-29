# Phase 1 — Research, Content Inventory and Redesign Strategy

Source investigated: `https://globalvolunteerscorps.org/` (WordPress 6.9.12 + Elementor +
Slider Revolution, theme "Profund"). Research was done on 29 December 2026 via the site's
HTML pages and its public WordPress REST API (`/wp-json/wp/v2/posts`, `/media`, `/pages`).

---

## 1. Organisational content audit

### Identity
| Item | Found on existing site |
|---|---|
| Name | Global Volunteers Corps (GVC) |
| Tagline (site title) | "Helping hand" / "empower communities — WE Volunteers across the world" |
| Established | 2023 |
| Type | International non-governmental organisation (NGO) |
| Mission | "To empower individuals and communities through volunteerism, fostering sustainable development, and creating a more equitable and just world." |
| Vision | "To create a world where every community is empowered to thrive and where individuals come together to make a positive impact on a global scale." |
| Description | "GVC is an international non-governmental organization (NGO) dedicated to promoting volunteerism and active citizenship for positive social change. Established in 2023, GVC will be at the forefront of mobilizing volunteers and implementing impactful projects worldwide." |
| Approach | Holistic; recognises interconnected social, economic and environmental factors; collaborates with local communities, grassroots organisations and partner agencies. |

### Core focus areas (4)
1. Sustainable Development Initiatives (community development, environmental conservation, renewable energy, agriculture)
2. Education and Youth Empowerment (access to education, mentorship, skills training)
3. Healthcare and Well-being (medical support, health education, preventive care)
4. Cultural Exchange and Global Understanding (immersion, mutual understanding)

### Leadership (5 profiles with biographies)
- Stephen Kwaku Darku — President
- Grace Yaa Ackah — Country Director, Ghana
- Eric Appiah — Environmental Sustainability and IT Director
- Mayqueen Attatsitsey — Project Director
- Emmanuel Yao Amegavi Sosu — International Relations Director

No separate governance board, annual reports or organogram were published. The
"Organisational Structure" page was created from the verified executive roles and the
approach text, without inventing governance bodies.

### Projects and initiatives (verified)
- **Medical Outreach Project** — Volta Region response to the Akosombo Dam spillage (Oct 2023). Relief items and medical outreach in seven communities: Battor, Dekukope, Aveyime, Degorme, Mepe, Dadome, Nyatikpo.
- **Agomeda ICT Project / Digital Literacy Drive (DLD)** — 6 months (Jan–Jun 2025), Agomeda, Dangme West, Greater Accra Region. 30-seat community ICT centre, solar energy, local trainers. Downloadable proposal PDF.
- **National Artisans Empowerment and Formalization Project (NAEFOP)** — launched 23 Oct 2025 at Tang Palace Hotel, Accra; theme "Crafting a Better Future: Formalizing Skills, Empowering Lives".
- **Ghana Diaspora Volunteerism Initiative (GDVI)** — partnership endorsed by the Diaspora Affairs Office of the President (June 2026).
- Other verified activities: land reclamation & afforestation collaboration (DRI, World Vision, Ho); National Active Citizens Campaign MoU with NCCE; outreach at Weija Leprosarium and Nsawam Prisons; International Youth Day celebration.

### Partnerships and engagements (verified from published articles)
NCCE (MoU), Diaspora Affairs Office of the President (endorsed partnership), Desert
Research Institute, World Vision, The Church of Pentecost (Pokrom District), University of
Education Winneba, University of Ghana, UPSA, Ghana Broadcasting Corporation, Star-Ghana
Foundation, Ministry of Trade, Office of the Registrar of Companies, GRA, Ghana Enterprises
Agency, NEIP, MASLOC, National Youth Authority (NAEFOP launch stakeholders), Ministry of
Education, Ministry of Youth and Sports, Ministry of Information, BuzstopBoys (meeting).

Each partnership entry on the new site describes the actual documented relationship; none
is presented as a formal partnership beyond what the sources state.

### News and stories (17 posts migrated)
- Diaspora Affairs Office endorses partnership for Ghana Diaspora Volunteerism Initiative (2026-06-20)
- NAEFOP launched at Tang Palace Hotel, Accra (2025-10-24)
- BuzstopBoys meeting on youth volunteerism (2025-05-20, event 2025-05-06)
- Championing Land Reclamation & Afforestation (2025-05-20, event 2025-03-28)
- Weija Leprosarium visit (2025-05-20, event 2024-11-01)
- Nsawam Prisons outreach with Church of Pentecost (2025-05-20, event 2024-09-28)
- Meeting with the Minister of Education (2025-05-20, event 2024-08-09)
- Meeting with University of Ghana (2025-05-20, event 2024-08-07)
- Meeting with Pro-Vice Chancellor, UEW (2025-05-20)
- Meeting with Director General, GBC (2025-05-20)
- Meeting with Minister of Youth and Sports (2025-05-20, event 2024-07-30)
- Meeting with UPSA management (2025-05-20, event 2024-07-29)
- Meeting with Minister of Information, Hon. Fatimatu Abubakar (2025-05-20, event 2024-07-24)
- NCCE MoU signed (2025-05-20)
- International Youth Day celebration (2025-05-20)
- Akosombo Dam spillage response (2023-10-26)
- Mayqueen Attatsitsey – Project Director profile (2023-11-08)

### Videos (YouTube embeds on the old homepage)
1 Year Anniversary Documentary (`l3NYTFKFXhM`), Medical Outreach documentary
(`lm4JtxR_WN0`), Metro TV – GVC to deploy 100,000 volunteers (`mg9q9tB39s4`),
Presidential Speech at Volta Serene Hotel (`TM-Y913kfbw`), 1 Year Anniversary extract
(`XU0T-BLoTRM`), Volunteers TV final (`ZbLb4JN9UiM`), Building the Africa we want
(`l-LlxsvHkdQ`).

### Documents
- `Agomeda-ICT-Project-Proposal-1.pdf` (migrated to `public/assets/publications/agomeda-ict-project-proposal.pdf`).

### Contact and channels
- Address: First Floor, World Trade Center, Accra, Ghana
- Email: `info@globalvolunteercorps.org` (decoded from the obfuscated contact page address)
- Phone: `+233 24 347 3922`
- Social links: none were discoverable on the old site (footer showed none). The new footer
  only shows social links that an administrator adds in Settings.

### Calls to action on the old site
"Get Started Today", "Register as a Volunteer" / "Volunteer Now", "Donate" (no payment
details or donation page existed), "Read More", "Download Project Proposal".

### Content requiring organisational confirmation (not invented)
- Current verified impact totals (beneficiary counts); only documented facts are displayed.
- Formal partner list and logos.
- Official social media pages.
- Volunteer testimonials (none published → Testimonials module seeded empty and hidden until approved).
- "Donate" payments: the old Donate link had no destination; the new `/support` page
  explains how to contact GVC to give, and `/donate` 301-redirects to `/support`.
- Exact office coordinates (map location is approximate, marked as such for admins).
- Photo ownership/consent for every migrated image (see Migration Report).

---

## 2. Visual and brand asset extraction

`scripts/download-assets.mjs` downloaded **90 media files** directly from the old site's
published uploads (no hotlinking) into `public/assets/`:

| Category | Files | Examples |
|---|---|---|
| brand | 2 | original logo, favicon emblem |
| leadership | 5 | team headshots |
| news | 15 | featured images for migrated articles |
| projects | 28 | Medical Outreach gallery (24), Agomeda (4) |
| events | 6 | NAEFOP launch, high-level engagements |
| community | 28 | volunteer and community engagement photos |
| backgrounds | 6 | hero images |
| publications | 1 | Agomeda proposal PDF |

Each entry in `public/assets/manifest.json` records: local path, category, caption,
original source URL, byte size, width and height. Original-quality files were preserved.
All are registered in the CMS Media Library on seed.

The original logo is navy blue + amber/orange with a dotted ring and the wordmark
"GLOBAL VOLUNTEERS CORPS". The design system refines this to deep navy and warm amber
(see `docs/BRAND.md`).

**Rights flag:** reuse rights for photographs and the logo could not be verified from the
public site. All migrated images are flagged for GVC approval or replacement before launch.
Images were not hotlinked. Brand icons from the old theme (`prof__icon__*`) were not reused.

---

## 3. Evaluation of the existing website

| Area | Findings | Addressed in redesign |
|---|---|---|
| Visual identity | Dated 2019-style "Profund" charity template; slider-driven; blue/orange brand diluted by default theme colours; inconsistent headings | Institutional editorial system: navy + amber tokens, Playfair Display + Manrope, composition and whitespace |
| Navigation | Flat top nav (Home, About, Donate, Contact, Projects → 2 items, Volunteer); Projects dropdown inconsistent; no search | Grouped mega-menu (About, Our Work, Our Impact, Get Involved, Resources, News, Contact), utility bar, search overlay, mobile accordions, editable in CMS |
| Information architecture | Most content on one long homepage; no dedicated history, values, leadership index, impact, events, publications, partnerships, privacy/terms pages | Full IA: 30+ routes with dedicated sections (see sitemap below) |
| Responsiveness | Theme responsive but slider and popups cramped on mobile | Mobile-first components, accessible mobile navigation, responsive grids |
| Typography | Roboto / Roboto Slab / Karla mix, no editorial hierarchy | Playfair Display for editorial headlines, Manrope for UI/body |
| Colour consistency | Blue/orange mixed with theme defaults | Tokenised palette with documented usage and contrast |
| Content quality | Strong authentic story, but duplicated text, placeholder-like sections, "Donate" with no destination, empty CTAs | Reorganised, rewritten editorially from source facts only; every CTA has a real destination |
| Accessibility | No skip link, icon-only nav, missing alt text on many images, low-contrast overlays, keyboard traps in sliders | Skip link, semantic landmarks, focus-visible states, alt text, ARIA on menus/forms, reduced-motion support |
| Speed | jQuery, Slick, Slider Revolution, Elementor, multiple font files, unoptimised 2560px JPEGs, many CSS/JS files | Next.js Image optimisation (AVIF/WebP, responsive sizes), minimal JS, local fonts via `next/font`, on-demand rendering |
| SEO | Generic title "Global Volunteers Corps – Helping hand", no meta descriptions, no sitemap/robots, no structured data, blog under date URLs | Per-page metadata, canonicals, OG/Twitter, Organization/NGO/NewsArticle/Project JSON-LD, sitemap, robots, 301 redirects from legacy URLs |
| Trust & credibility | No leadership index, no governance, no privacy policy, no partnerships page, no impact evidence | Leadership profiles, structure, approach, impact stories, publications, partnerships, privacy policy, terms |
| Conversion | Volunteer and Donate CTAs but no working application or inquiry system | Real volunteer application (with CV upload), contact, partnership and newsletter forms stored in CMS, confirmations, admin notifications |
| Administration | WordPress with Elementor/Revolution — plugin sprawl, no structured project/leadership data | Purpose-built CMS with visual page builder, structured modules, roles, workflow, revisions, media library, audit log |

### Redesign strategy

1. **Institutional trust first** — real logo colours, large editorial headlines, photography-led layouts, generous whitespace, consistent captions and metadata.
2. **Clear architecture** — separate About, Work, Impact, Get Involved, Resources, News, Contact; surface leadership, governance and partnerships.
3. **Authentic storytelling** — every project, programme and story grounded in migrated facts; verified indicators only.
4. **Real functionality** — working forms, search, project filtering, interactive map, CMS-driven content; no dead buttons or placeholders.
5. **Easy ownership** — every institutional page editable in a visual page builder; modules for news, projects, programmes, leadership, events, publications, stories, partners, testimonials and volunteer opportunities; media library; workflow and revisions.
6. **Performance and accessibility** — WCAG 2.2 AA practices, Lighthouse targets (not fabricated results), optimised images and fonts.

### Sitemap delivered

```
/                         Homepage
/about                    About Us (CMS)
/about/history            Our History (CMS)
/about/mission-vision     Mission & Vision (CMS)
/about/values             Our Values (CMS)
/about/approach           Our Approach (CMS)
/about/structure          Organisational Structure (CMS)
/about/global-presence    Our Global Presence (CMS + interactive map)
/leadership               Leadership profiles
/programs                 Programmes
/programs/[slug]          Programme detail (4)
/projects                 Projects (filter by country/programme/status/year)
/projects/[slug]          Project profile (4)
/volunteer                Volunteer opportunities + application + FAQ
/impact                   Impact (stories, reports, outcomes, events)
/impact/stories/[slug]    Impact story
/news                     Newsroom
/news/[slug]              Article (17 migrated)
/events                   Events
/publications             Publications
/partnerships             Partnerships + inquiry form
/get-involved             Get Involved (CMS)
/support                  Support Our Work (CMS)
/contact                  Contact + department info + map + form
/search                   Site search
/privacy, /terms          Legal
/p/[slug]                 Any additional CMS page
/admin/*                  CMS (protected)
/sitemap.xml, /robots.txt SEO
```

Legacy URLs (`/medical-outreach-project`, `/agomeda-ict-project`, `/volunteer-2`, `/blog`,
team profile pages, date-based `/YYYY/MM/DD/slug` blog URLs, `/donate`) return **301**
redirects to the corresponding new routes.
