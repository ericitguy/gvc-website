export type BlockFieldType = 'text' | 'textarea' | 'image' | 'link' | 'items';

export interface BlockField {
  name: string;
  label: string;
  type: BlockFieldType;
  itemFields?: { name: string; label: string; type: 'text' | 'textarea' | 'image' | 'link' }[];
  help?: string;
}

export interface BlockDef {
  type: string;
  label: string;
  description: string;
  fields: BlockField[];
  defaults: Record<string, unknown>;
}

const eyebrow: BlockField = { name: 'eyebrow', label: 'Eyebrow text', type: 'text' };
const title: BlockField = { name: 'title', label: 'Heading', type: 'text' };
const intro: BlockField = { name: 'subtitle', label: 'Intro text', type: 'textarea' };

export const BLOCKS: BlockDef[] = [
  {
    type: 'pageHero', label: 'Hero banner', description: 'Large page header with image and optional button.',
    fields: [eyebrow, title, intro, { name: 'image', label: 'Background image', type: 'image' }, { name: 'cta', label: 'Button', type: 'link' }],
    defaults: { eyebrow: 'Section', title: 'New page header', subtitle: '', image: '/assets/backgrounds/hero-volunteers.jpg', cta: { label: '', href: '' } },
  },
  {
    type: 'prose', label: 'Editorial text', description: 'Heading and rich text, with optional image.',
    fields: [eyebrow, title, { name: 'body', label: 'Text (one paragraph per block, blank line between)', type: 'textarea' }, { name: 'image', label: 'Image (optional)', type: 'image' }],
    defaults: { eyebrow: '', title: 'Text section', body: '', image: '' },
  },
  {
    type: 'stats', label: 'Statistics', description: 'Verified impact indicators.',
    fields: [eyebrow, title, { name: 'items', label: 'Indicators', type: 'items', itemFields: [{ name: 'value', label: 'Value', type: 'text' }, { name: 'label', label: 'Label', type: 'text' }] }],
    defaults: { eyebrow: 'At a glance', title: 'Impact', items: [{ value: '100', label: 'Indicator' }] },
  },
  {
    type: 'cards', label: 'Card grid', description: 'Reusable cards for values, focus areas or links.',
    fields: [eyebrow, title, { name: 'items', label: 'Cards', type: 'items', itemFields: [{ name: 'title', label: 'Title', type: 'text' }, { name: 'body', label: 'Text', type: 'textarea' }, { name: 'link', label: 'Link', type: 'link' }] }],
    defaults: { eyebrow: '', title: 'Cards', items: [{ title: 'Card title', body: 'Card text', link: { label: '', href: '' } }] },
  },
  {
    type: 'timeline', label: 'Timeline', description: 'Historical milestones.',
    fields: [eyebrow, title, { name: 'items', label: 'Milestones', type: 'items', itemFields: [{ name: 'date', label: 'Date', type: 'text' }, { name: 'title', label: 'Title', type: 'text' }, { name: 'body', label: 'Text', type: 'textarea' }] }],
    defaults: { eyebrow: '', title: 'Timeline', items: [{ date: '2026', title: 'Milestone', body: '' }] },
  },
  { type: 'team', label: 'Leadership team', description: 'Automatically shows published leadership profiles.', fields: [eyebrow, title], defaults: { eyebrow: 'Leadership', title: 'Our team' } },
  { type: 'map', label: 'Global presence map', description: 'Interactive map of GVC locations in Ghana.', fields: [eyebrow, title, intro], defaults: { eyebrow: 'Where we work', title: 'Our locations', subtitle: '' } },
  { type: 'programs', label: 'Featured programmes', description: 'Automatically shows published programmes.', fields: [eyebrow, title], defaults: { eyebrow: 'Our work', title: 'Programmes' } },
  { type: 'projects', label: 'Featured projects', description: 'Automatically shows featured projects.', fields: [eyebrow, title], defaults: { eyebrow: 'Projects', title: 'Featured projects' } },
  { type: 'news', label: 'Latest news', description: 'Automatically shows the latest published articles.', fields: [eyebrow, title], defaults: { eyebrow: 'Newsroom', title: 'Latest news' } },
  {
    type: 'gallery', label: 'Image gallery', description: 'Photo gallery with captions.',
    fields: [eyebrow, title, { name: 'items', label: 'Images', type: 'items', itemFields: [{ name: 'image', label: 'Image', type: 'image' }, { name: 'caption', label: 'Caption', type: 'text' }] }],
    defaults: { eyebrow: '', title: 'Gallery', items: [{ image: '/assets/backgrounds/hero-community.jpg', caption: '' }] },
  },
  {
    type: 'cta', label: 'Call to action', description: 'Banner with heading, text and buttons.',
    fields: [eyebrow, title, { name: 'body', label: 'Text', type: 'textarea' }, { name: 'image', label: 'Background image', type: 'image' }, { name: 'primary', label: 'Primary button', type: 'link' }, { name: 'secondary', label: 'Secondary button', type: 'link' }],
    defaults: { eyebrow: '', title: 'Call to action', body: '', image: '/assets/backgrounds/hero-outreach.jpg', primary: { label: 'Get involved', href: '/get-involved' }, secondary: { label: 'Contact us', href: '/contact' } },
  },
  {
    type: 'quotes', label: 'Testimonials', description: 'Approved testimonials from the CMS.',
    fields: [eyebrow, title], defaults: { eyebrow: 'Voices', title: 'Testimonials' },
  },
  {
    type: 'video', label: 'Video', description: 'Embed a YouTube video.',
    fields: [eyebrow, title, { name: 'url', label: 'YouTube URL or video ID', type: 'text' }, { name: 'caption', label: 'Caption', type: 'text' }],
    defaults: { eyebrow: '', title: 'Video', url: 'https://www.youtube.com/watch?v=l3NYTFKFXhM', caption: '' },
  },
];

export const BLOCK_MAP: Record<string, BlockDef> = Object.fromEntries(BLOCKS.map((b) => [b.type, b]));

export function blockLabel(type: string) {
  return BLOCK_MAP[type]?.label || type;
}

// Local-only images; links limited to safe schemes. Duplicated from lib/sanitize/safeLink semantics to keep this module dependency-free.
function safeHref(href: unknown): string {
  const h = String(href ?? '').trim();
  if (!h || /[\u0000-\u001f"'<>`\\]/.test(h)) return '';
  if (h.startsWith('//')) return '';
  if (h.startsWith('/') || h.startsWith('#')) return h;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(h)) return h;
  return '';
}
function safeImage(src: unknown): string {
  const s = String(src ?? '').trim();
  return /^\/(assets|uploads)\/[^\s"'<>]+$/.test(s) ? s : '';
}
function cleanLink(v: unknown) {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  return { label: String(o.label ?? '').trim().slice(0, 120), href: safeHref(o.href) };
}
function cleanText(v: unknown, max = 20000) {
  return String(v ?? '').slice(0, max);
}

/**
 * Validate and normalise page-builder blocks before they are stored.
 * Returns null when the value is not an array. Unknown block types are dropped.
 */
export function sanitizeBlocks(input: unknown): { type: string; props: Record<string, unknown> }[] | null {
  if (!Array.isArray(input)) return null;
  const out: { type: string; props: Record<string, unknown> }[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== 'object') continue;
    const type = String((raw as Record<string, unknown>).type || '');
    const def = BLOCK_MAP[type];
    if (!def) continue;
    const src = ((raw as Record<string, unknown>).props && typeof (raw as Record<string, unknown>).props === 'object' ? (raw as Record<string, unknown>).props : {}) as Record<string, unknown>;
    const props: Record<string, unknown> = {};
    for (const f of def.fields) {
      const v = src[f.name];
      if (f.type === 'image') props[f.name] = safeImage(v);
      else if (f.type === 'link') props[f.name] = cleanLink(v);
      else if (f.type === 'items') {
        const arr = Array.isArray(v) ? v : [];
        props[f.name] = arr.filter((it) => it && typeof it === 'object').slice(0, 60).map((it) => {
          const item: Record<string, unknown> = {};
          for (const sub of f.itemFields || []) {
            const sv = (it as Record<string, unknown>)[sub.name];
            if (sub.type === 'image') item[sub.name] = safeImage(sv);
            else if (sub.type === 'link') item[sub.name] = cleanLink(sv);
            else item[sub.name] = cleanText(sv, 4000);
          }
          return item;
        });
      } else props[f.name] = cleanText(v);
    }
    out.push({ type, props });
    if (out.length >= 40) break;
  }
  return out;
}
