// SEO helpers shared by page metadata functions (pure, unit-testable).

const SITE_SUFFIX = /\s*[|–—-]\s*Global Volunteers Corps\s*$/i;

/** Remove a trailing "| Global Volunteers Corps" so the layout title template does not duplicate it. */
export function stripSiteSuffix(title: string): string {
  let t = String(title || '').trim();
  for (let i = 0; i < 2; i++) t = t.replace(SITE_SUFFIX, '').trim();
  return t;
}

/**
 * Build a Next.js metadata title from a raw headline.
 * Titles longer than 50 characters are used as-is (absolute) so the template suffix does not
 * push them further past search-result limits; shorter titles get the site-name template.
 */
export function metaTitle(raw: string, fallback = 'Global Volunteers Corps'): { absolute: string } | string {
  const t = stripSiteSuffix(raw) || fallback;
  return t.length > 50 ? { absolute: t } : t;
}

/** Plain-text meta description capped at ~158 characters. */
export function metaDescription(raw: string | null | undefined, fallback = ''): string {
  const text = String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim() || fallback;
  if (text.length <= 160) return text;
  return text.slice(0, 157).replace(/\s+\S*$/, '') + '…';
}
