export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ');
}

export function formatDate(input?: string | null) {
  if (!input) return '';
  const d = new Date(input.length <= 10 ? input + 'T00:00:00' : input);
  if (Number.isNaN(d.getTime())) return input;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatMonthYear(input?: string | null) {
  if (!input) return '';
  const d = new Date(input.length <= 10 ? input + 'T00:00:00' : input);
  if (Number.isNaN(d.getTime())) return input;
  return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 90);
}

export function stripHtml(html: string) {
  return (html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}

export function excerpt(text: string, len = 160) {
  const t = stripHtml(text);
  return t.length > len ? t.slice(0, len).trim() + '…' : t;
}

export function statusLabel(s: string) {
  const map: Record<string, string> = {
    new: 'New', reviewed: 'Reviewed', shortlisted: 'Shortlisted', accepted: 'Accepted', declined: 'Declined',
    in_progress: 'In progress', completed: 'Completed', active: 'Active', planned: 'Planned', archived: 'Archived',
    draft: 'Draft', review: 'In review', approved: 'Approved', scheduled: 'Scheduled', published: 'Published',
    subscribed: 'Subscribed', unsubscribed: 'Unsubscribed',
  };
  return map[s] || s;
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

// Built-in CMS page slugs that have dedicated routes (see app/(site)/about/[slug], /p/[slug] and static pages).
export const ABOUT_PAGE_SLUGS = ['history', 'mission-vision', 'values', 'approach', 'structure', 'global-presence'];
export const ROOT_PAGE_SLUGS = ['get-involved', 'support', 'privacy', 'terms'];
export const BUILTIN_PAGE_SLUGS = ['about', ...ABOUT_PAGE_SLUGS, ...ROOT_PAGE_SLUGS];

/** Public URL for a CMS page slug. Single source of truth for links, sitemap and previews. */
export function pageHref(slug: string): string {
  if (slug === 'about') return '/about';
  if (ABOUT_PAGE_SLUGS.includes(slug)) return `/about/${slug}`;
  if (ROOT_PAGE_SLUGS.includes(slug)) return `/${slug}`;
  return `/p/${slug}`;
}

/** Serialise structured data for a <script type="application/ld+json"> tag without allowing tag breakout. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}
