// Builds data/seed.json from curated GVC content + the WordPress snapshot.
// Run: node scripts/build-seed.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const exists = (p) => fs.existsSync(path.join(ROOT, 'public', p));

const settings = read('data/content/settings.json');
const leadership = read('data/content/leadership.json');
const programs = read('data/content/programs.json');
const projects = read('data/content/projects.json');
const publications = read('data/content/publications.json');
const opportunities = read('data/content/opportunities.json');
const events = read('data/content/events.json');
const partners = read('data/content/partners.json');
const stories = read('data/content/stories.json');
const testimonials = read('data/content/testimonials.json');
const pages = [...read('data/content/pages.json'), ...read('data/content/pages-extra.json')];
const manifest = read('public/assets/manifest.json');
const wpPosts = read('scripts/wp-snapshot/posts.json');

const decode = (s = '') =>
  s
    .replace(/&#8217;|&#8216;|&#39;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;|&#8210;/g, '—')
    .replace(/&#038;|&amp;/g, '&')
    .replace(/&#8230;/g, '…')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&hellip;/g, '…')
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)));

function sanitizeHtml(html = '') {
  let s = decode(html);
  s = s.replace(/<(script|style|iframe|noscript|form|input|svg|figure|figcaption)[\s\S]*?<\/\1>/gi, '');
  s = s.replace(/<img[^>]*>/gi, '');
  s = s.replace(/<a [^>]*href="([^"]+)"[^>]*>/gi, (_, href) => {
    if (/^https?:\/\/(www\.)?globalvolunteerscorps\.org/i.test(href)) {
      const slug = href.replace(/\/$/, '').split('/').pop();
      return `<a href="/news/${slug}">`;
    }
    return `<a href="${href}" rel="noopener noreferrer" target="_blank">`;
  });
  const allowed = ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'h2', 'h3', 'h4', 'blockquote', 'a', 'hr'];
  s = s.replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (m, tag) => {
    const t = tag.toLowerCase();
    if (!allowed.includes(t)) return '';
    if (t === 'a') return m;
    return m.replace(/\s+[a-z-]+="[^"]*"/gi, '');
  });
  s = s.replace(/(<p>\s*<\/p>)+/gi, '');
  return s.trim();
}

const strip = (html) => decode((html || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const titleCase = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').slice(0, 90);

const newsFiles = new Set(manifest.filter((m) => m.category === 'news').map((m) => m.file));
const fallbackCover = '/assets/community/community-engagement-11.jpg';

const posts = wpPosts
  .map((p) => {
    const title = strip(p.title.rendered);
    const slug = p.slug === '2550'
      ? 'gvc-constructive-meeting-university-of-ghana'
      : p.slug;
    const excerpt = strip(p.excerpt.rendered).replace(/\[…\]/g, '').replace(/\[\.\.\.\]/g, '').trim();
    const content = sanitizeHtml(p.content.rendered);
    const cover = newsFiles.has(`/assets/news/${slug}.jpg`)
      ? `/assets/news/${slug}.jpg`
      : slug.includes('akosombo')
        ? '/assets/projects/medical/medical-outreach-01.jpg'
        : slug.includes('mayqueen')
          ? '/assets/leadership/mayqueen-attatsitsey.jpg'
          : fallbackCover;
    const date = p.date.slice(0, 10);
    return {
      slug,
      title,
      excerpt: excerpt.slice(0, 220),
      content,
      cover,
      category: /mayqueen|akosombo|naefop|diaspora|buzstop/i.test(slug) ? 'News' : 'News',
      tags: 'GVC,Ghana,Volunteerism',
      status: 'published',
      published_at: date,
      author: 'Editorial',
      seo_title: `${title} | Global Volunteers Corps`,
      seo_description: excerpt.slice(0, 155),
    };
  })
  .sort((a, b) => (a.published_at < b.published_at ? 1 : -1));

const media = manifest.map((m, i) => {
  const base = m.file.split('/').pop().replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    id: i + 1,
    file: m.file,
    category: m.category,
    alt: m.caption || base,
    caption: m.caption || '',
    title: base,
    source_url: m.sourceUrl,
    bytes: m.bytes,
    width: m.width,
    height: m.height,
    mime: m.file.endsWith('.png') ? 'image/png' : 'image/jpeg',
  };
});

fs.writeFileSync(
  path.join(ROOT, 'data/seed.json'),
  JSON.stringify({ settings, leadership, programs, projects, publications, opportunities, events, partners, stories, testimonials, pages, posts, media }, null, 2)
);
console.log(`seed.json written: ${posts.length} posts, ${pages.length} pages, ${media.length} media, ${projects.length} projects, ${programs.length} programs.`);
console.log('Posts:', posts.map((p) => p.slug).join(', '));
