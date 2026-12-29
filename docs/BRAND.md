# Brand Direction and Design System

## 1. Positioning

The redesigned GVC website is the organisation's **digital headquarters**: institutional,
editorial and calm. It borrows the credibility of international organisations (UN, IFRC,
World Vision, IRC) in structure and restraint, while staying distinctly GVC.

**Design principles**
- Editorial hierarchy: large Playfair Display headlines, quiet Manrope body text.
- Photography carries the story: full-bleed imagery with controlled navy overlays.
- Generous whitespace and an 8-point spacing rhythm.
- Sharp 2px corners (not pill-shaped) for an institutional feel.
- Restrained motion: subtle reveal-on-scroll only; honours `prefers-reduced-motion`.
- No gradients as decoration, no cartoon illustrations, no generic charity templates.

## 2. Colour tokens

Derived from the official GVC navy + amber logo and refined for contrast and premium feel.
Defined in `tailwind.config.ts`.

| Token | Hex | Usage |
|---|---|---|
| `ink.950` | `#061224` | Deep institutional background (hero, footer, dark sections) |
| `ink.900` | `#0A1B33` | Primary text on light backgrounds |
| `ink.800` / `ink.700` | `#102A4A` / `#173A63` | Secondary dark surfaces / body text on light |
| `brand.600` (primary) | `#15386A` | Primary brand navy — buttons, links, headings accents |
| `brand.500` / `brand.700` | `#2E5FA3` / `#102C54` | Hover / pressed states |
| `brand.50` | `#EEF3FA` | Light tint chips and icon backgrounds |
| `gold.400` (accent) | `#D99A3E` | Primary CTA, highlights on dark |
| `gold.300` | `#E5B66C` | Accent text on dark backgrounds |
| `gold.600` | `#A96C22` | Eyebrow text on light backgrounds (AA on white) |
| `sand.50` | `#FAF8F4` | Warm neutral section background |
| `sand.100` / `sand.200` | `#F4F1EA` / `#E9E3D7` | Image placeholders, subtle surfaces |
| Border | `ink-900/10` | Hairline borders and dividers |
| Focus ring | `gold.400` (3px) | Visible keyboard focus |

**Contrast:** body text `ink.900`/`ink.700` on white and `sand.50`; white/gold-300 on
`ink.950`. Gold is used as a large UI accent (buttons use dark text on gold-400, which
passes AA for bold 14px+ text). Eyebrow labels use `gold.600` on light and `gold.300` on dark.

## 3. Typography

| Role | Font | Notes |
|---|---|---|
| Editorial headlines, display, pull quotes | **Playfair Display** (500) | `font-display`; tight leading, slight negative tracking at large sizes |
| Body, UI, navigation, buttons, data | **Manrope** (400–800) | `font-sans`; tabular numerals for stats |
| Eyebrow labels | Manrope 700 | Uppercase, `0.18em` tracking |

Loaded with `next/font/google` (self-hosted at build, `display: swap`, no layout shift).
Scale utilities: `.display-xl`, `.display-lg`, `.display-md`, `.lead`, `.prose-gvc`.

## 4. Components

- **Header:** navy utility bar (address, email, phone, tagline) + sticky white nav with
  mega-menu dropdowns, search overlay, mobile accordion, "Support GVC" CTA. Navigation
  is editable in CMS → Menus (`headerMenu` setting; default in `lib/nav.ts`).
- **Logo:** the official GVC logo artwork is used directly (not a redraw).
  `public/assets/brand/gvc-logo-original.jpeg` is the authentic source file;
  `scripts/process-logo.mjs` derives `gvc-logo.png` (full lockup), `gvc-emblem.png`
  (circular emblem for the header and CMS), `favicon-48.png`, `favicon-192.png` and
  `apple-touch-icon.png`. `components/site/Logo.tsx` shows the emblem with the official
  wordmark treatment (GLOBAL in navy, VOLUNTEERS light + CORPS bold in amber); the footer
  and admin sign-in show the full lockup on a white plate.
- **Buttons:** `.btn-primary` (gold), `.btn-navy`, `.btn-outline`, `.btn-outline-light`,
  `.btn-ghost`. Every button has a real destination.
- **Cards:** `.card` / `.card-hover`; programme (image overlay), project, news, story,
  leadership, event.
- **Page blocks (CMS):** hero, editorial prose, statistics, card grid, timeline, team,
  interactive map, programmes, projects, news, gallery, CTA banner, testimonials, video.
- **Interactive Ghana map:** keyboard-accessible location buttons and SVG pins for Accra,
  Agomeda, Winneba, Ho, Mepe and Battor; clearly labelled "illustrative map".
- **Footer:** navy, mission statement, contact block, three link columns, newsletter form,
  legal links, socials only when configured.

## 5. Motion & accessibility

- Reveal-on-scroll via Framer Motion, `once: true`, small 16–18px translate.
- All animations disabled under `prefers-reduced-motion`.
- WCAG 2.2 AA practices: skip link, landmarks, semantic headings, labels on every field,
  `aria-expanded`/`aria-pressed`, visible focus, contrast-checked palette, descriptive
  alt text on meaningful images, decorative images `alt=""`, accessible form errors.

## 6. Image treatment

- Navy overlay gradients on hero and CTA imagery; slight zoom on card hover.
- Next.js `<Image>` with AVIF/WebP and responsive `sizes`.
- Migrated photos preserved at original quality in `public/assets/` and served through
  the optimiser. Source URLs/captions in `public/assets/manifest.json`.
