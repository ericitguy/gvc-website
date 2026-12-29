import { all, get } from './db';

export type Json = Record<string, unknown>;

export interface Settings {
  siteName: string;
  shortName: string;
  tagline: string;
  legalName: string;
  founded: string;
  mission: string;
  vision: string;
  email: string;
  phone: string;
  phoneRaw: string;
  addressLine1: string;
  addressLine2: string;
  officeHours: string;
  social: Record<string, string>;
  stats: { value: string; label: string; note?: string }[];
  seoTitle: string;
  seoDescription: string;
  analyticsEnabled: string;
  newsletterBlurb: string;
  footerNote: string;
}

export function getSettings(): Settings {
  const rows = all<{ key: string; value: string }>('SELECT key, value FROM settings');
  const out: Record<string, unknown> = {};
  for (const r of rows) {
    try {
      out[r.key] = JSON.parse(r.value);
    } catch {
      out[r.key] = r.value;
    }
  }
  return out as unknown as Settings;
}

export function parseLines(s: string | null | undefined): string[] {
  if (!s) return [];
  return String(s)
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
}

export interface PageRecord {
  id: number;
  slug: string;
  title: string;
  eyebrow: string;
  excerpt: string;
  template: string;
  blocks: { type: string; props: Json }[];
  status: string;
  seo_title: string;
  seo_description: string;
  updated_at: string;
}

export function parseBlocks(blocks: string): { type: string; props: Json }[] {
  try {
    const b = JSON.parse(blocks || '[]');
    return Array.isArray(b) ? b : [];
  } catch {
    return [];
  }
}

export function getPage(slug: string, includeDrafts = false): PageRecord | null {
  const row = get<PageRecord & { blocks: string }>('SELECT * FROM pages WHERE slug = ?', slug);
  if (!row) return null;
  if (!includeDrafts && row.status !== 'published') return null;
  return { ...row, blocks: parseBlocks(row.blocks) };
}

export function getPages(includeDrafts = false) {
  const where = includeDrafts ? '' : "WHERE status = 'published'";
  return all<PageRecord & { blocks: string }>(`SELECT * FROM pages ${where} ORDER BY id`).map((r) => ({ ...r, blocks: parseBlocks(r.blocks) }));
}

export interface PostRecord {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover: string;
  category: string;
  tags: string;
  status: string;
  published_at: string;
  author: string;
  seo_title: string;
  seo_description: string;
}

// An article is public when it is published, or scheduled with a publish date that has arrived.
export function isPostPublic(row: { status: string; published_at?: string | null }, today = new Date().toISOString().slice(0, 10)): boolean {
  if (row.status === 'published') return true;
  if (row.status === 'scheduled' && row.published_at && String(row.published_at).slice(0, 10) <= today) return true;
  return false;
}
const PUBLIC_POST_SQL = "(status = 'published' OR (status = 'scheduled' AND published_at IS NOT NULL AND substr(published_at, 1, 10) <= date('now'))) ";

export function getPosts(limit = 50): PostRecord[] {
  return all<PostRecord>(`SELECT * FROM posts WHERE ${PUBLIC_POST_SQL} ORDER BY published_at DESC, id DESC LIMIT ?`, limit);
}

export function getPost(slug: string, includeDrafts = false): PostRecord | null {
  const row = get<PostRecord>('SELECT * FROM posts WHERE slug = ?', slug);
  if (!row) return null;
  if (!includeDrafts && !isPostPublic(row)) return null;
  return row;
}

export interface ProgramRecord {
  id: number;
  slug: string;
  title: string;
  area: string;
  icon: string;
  summary: string;
  cover: string;
  body: string;
  objectives: string;
  activities: string;
  beneficiaries: string;
  coverage: string;
  results: string;
  status: string;
  position: number;
}

export function getPrograms(): ProgramRecord[] {
  return all<ProgramRecord>("SELECT * FROM programs WHERE status = 'published' ORDER BY position, id");
}
export function getProgram(slug: string): ProgramRecord | null {
  return get<ProgramRecord>("SELECT * FROM programs WHERE slug = ? AND status = 'published'", slug) || null;
}

export interface ProjectRecord {
  id: number;
  slug: string;
  name: string;
  location: string;
  country: string;
  start_date: string;
  end_date: string;
  status: string;
  program_slug: string;
  summary: string;
  description: string;
  objectives: string;
  activities: string;
  beneficiaries: string;
  outcomes: string;
  partners: string;
  indicators: string;
  cover: string;
  gallery: string;
  featured: number;
}

export function getProjects(filter: { country?: string; program?: string; status?: string; year?: string } = {}): ProjectRecord[] {
  const where: string[] = [];
  const params: unknown[] = [];
  if (filter.country) { where.push('country = ?'); params.push(filter.country); }
  if (filter.program) { where.push('program_slug = ?'); params.push(filter.program); }
  if (filter.status) { where.push('status = ?'); params.push(filter.status); }
  if (filter.year) { where.push("substr(COALESCE(NULLIF(start_date,''), created_at), 1, 4) = ?"); params.push(filter.year); }
  const sql = `SELECT * FROM projects ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY featured DESC, start_date DESC, id DESC`;
  return all<ProjectRecord>(sql, ...params);
}
export function getProject(slug: string): ProjectRecord | null {
  return get<ProjectRecord>('SELECT * FROM projects WHERE slug = ?', slug) || null;
}

export interface LeadershipRecord {
  id: number;
  name: string;
  position: string;
  bio: string;
  photo: string;
  email: string;
  position_order: number;
  status: string;
}
export function getLeadership(): LeadershipRecord[] {
  return all<LeadershipRecord>("SELECT * FROM leadership WHERE status = 'published' ORDER BY position_order, id");
}

export interface EventRecord {
  id: number; slug: string; title: string; event_date: string; location: string; description: string; cover: string; status: string;
}
export function getEvents(): EventRecord[] {
  return all<EventRecord>("SELECT * FROM events WHERE status = 'published' ORDER BY event_date DESC");
}

export interface PublicationRecord {
  id: number; title: string; description: string; type: string; file_url: string; cover: string; published_at: string; status: string;
}
export function getPublications(): PublicationRecord[] {
  return all<PublicationRecord>("SELECT * FROM publications WHERE status = 'published' ORDER BY published_at DESC, id DESC");
}

export interface StoryRecord {
  id: number; slug: string; title: string; kind: string; person: string; role: string; location: string; quote: string; body: string; cover: string; related_post: string; published_at: string; status: string;
}
export function getStories(): StoryRecord[] {
  return all<StoryRecord>("SELECT * FROM stories WHERE status = 'published' ORDER BY published_at DESC, id DESC");
}
export function getStory(slug: string): StoryRecord | null {
  return get<StoryRecord>("SELECT * FROM stories WHERE slug = ? AND status = 'published'", slug) || null;
}

export interface PartnerRecord {
  id: number; name: string; type: string; logo: string; website: string; description: string; position_order: number; status: string;
}
export function getPartners(): PartnerRecord[] {
  return all<PartnerRecord>("SELECT * FROM partners WHERE status = 'published' ORDER BY position_order, id");
}

export interface TestimonialRecord {
  id: number; name: string; role: string; quote: string; photo: string; approved: number;
}
export function getTestimonials(): TestimonialRecord[] {
  return all<TestimonialRecord>('SELECT * FROM testimonials WHERE approved = 1 ORDER BY id DESC');
}

export interface OpportunityRecord {
  id: number; title: string; location: string; mode: string; commitment: string; description: string; skills: string; active: number; position_order: number;
}
export function getOpportunities(): OpportunityRecord[] {
  return all<OpportunityRecord>('SELECT * FROM opportunities WHERE active = 1 ORDER BY position_order, id');
}

export interface MediaRecord {
  id: number; file: string; category: string; alt: string; caption: string; title: string; source_url: string; bytes: number; width: number; height: number; mime: string;
}
export function getMedia(): MediaRecord[] {
  return all<MediaRecord>('SELECT * FROM media ORDER BY category, file');
}

export function searchAll(q: string) {
  // Escape LIKE wildcards so users searching for "%" or "_" get literal matches.
  const safe = String(q).slice(0, 100).replace(/[\\%_]/g, (c) => '\\' + c);
  const term = `%${safe}%`;
  // ESCAPE '\' makes the backslash escaping of % and _ meaningful in SQLite LIKE.
  const posts = all<{ slug: string; title: string; excerpt: string; cover: string; published_at: string }>(
    `SELECT slug, title, excerpt, cover, published_at FROM posts WHERE ${PUBLIC_POST_SQL} AND (title LIKE ? ESCAPE '\\' OR content LIKE ? ESCAPE '\\') ORDER BY published_at DESC LIMIT 12`, term, term);
  const projects = all<{ slug: string; name: string; summary: string; cover: string; location: string }>(
    "SELECT slug, name, summary, cover, location FROM projects WHERE (name LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\') LIMIT 12", term, term);
  const programs = all<{ slug: string; title: string; summary: string; cover: string }>(
    "SELECT slug, title, summary, cover FROM programs WHERE status='published' AND (title LIKE ? ESCAPE '\\' OR body LIKE ? ESCAPE '\\') LIMIT 12", term, term);
  const pages = all<{ slug: string; title: string; excerpt: string }>(
    "SELECT slug, title, excerpt FROM pages WHERE status='published' AND (title LIKE ? ESCAPE '\\' OR blocks LIKE ? ESCAPE '\\') LIMIT 12", term, term);
  const stories = all<{ slug: string; title: string; body: string; cover: string }>(
    "SELECT slug, title, body, cover FROM stories WHERE status='published' AND (title LIKE ? ESCAPE '\\' OR body LIKE ? ESCAPE '\\') LIMIT 12", term, term);
  const events = all<{ slug: string; title: string; description: string; event_date: string }>(
    "SELECT slug, title, description, event_date FROM events WHERE status='published' AND (title LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\') LIMIT 12", term, term);
  return { posts, projects, programs, pages, stories, events };
}
