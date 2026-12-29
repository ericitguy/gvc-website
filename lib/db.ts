import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';

const DB_PATH = process.env.GVC_DB_PATH || path.join(process.cwd(), 'data', 'gvc.db');

declare global {
  // eslint-disable-next-line no-var
  var __gvcDb: Database.Database | undefined;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'author',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS media (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  file TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  alt TEXT DEFAULT '',
  caption TEXT DEFAULT '',
  title TEXT DEFAULT '',
  source_url TEXT DEFAULT '',
  bytes INTEGER DEFAULT 0,
  width INTEGER,
  height INTEGER,
  mime TEXT DEFAULT 'image/jpeg',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  eyebrow TEXT DEFAULT '',
  excerpt TEXT DEFAULT '',
  template TEXT DEFAULT 'page',
  blocks TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'draft',
  seo_title TEXT DEFAULT '',
  seo_description TEXT DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS page_revisions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  page_id INTEGER NOT NULL,
  title TEXT,
  blocks TEXT,
  user_id INTEGER,
  user_name TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT DEFAULT '',
  content TEXT DEFAULT '',
  cover TEXT DEFAULT '',
  category TEXT DEFAULT 'News',
  tags TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  published_at TEXT,
  author TEXT DEFAULT 'Editorial',
  seo_title TEXT DEFAULT '',
  seo_description TEXT DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS programs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  area TEXT DEFAULT '',
  icon TEXT DEFAULT 'Globe2',
  summary TEXT DEFAULT '',
  cover TEXT DEFAULT '',
  body TEXT DEFAULT '',
  objectives TEXT DEFAULT '',
  activities TEXT DEFAULT '',
  beneficiaries TEXT DEFAULT '',
  coverage TEXT DEFAULT '',
  results TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  position INTEGER DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  location TEXT DEFAULT '',
  country TEXT DEFAULT 'Ghana',
  start_date TEXT DEFAULT '',
  end_date TEXT DEFAULT '',
  status TEXT DEFAULT 'active',
  program_slug TEXT DEFAULT '',
  summary TEXT DEFAULT '',
  description TEXT DEFAULT '',
  objectives TEXT DEFAULT '',
  activities TEXT DEFAULT '',
  beneficiaries TEXT DEFAULT '',
  outcomes TEXT DEFAULT '',
  partners TEXT DEFAULT '',
  indicators TEXT DEFAULT '',
  cover TEXT DEFAULT '',
  gallery TEXT DEFAULT '',
  featured INTEGER DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS leadership (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  position TEXT NOT NULL,
  bio TEXT DEFAULT '',
  photo TEXT DEFAULT '',
  email TEXT DEFAULT '',
  position_order INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  event_date TEXT DEFAULT '',
  location TEXT DEFAULT '',
  description TEXT DEFAULT '',
  cover TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS publications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  type TEXT DEFAULT 'Report',
  file_url TEXT DEFAULT '',
  cover TEXT DEFAULT '',
  published_at TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS stories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  kind TEXT DEFAULT 'Community story',
  person TEXT DEFAULT '',
  role TEXT DEFAULT '',
  location TEXT DEFAULT '',
  quote TEXT DEFAULT '',
  body TEXT DEFAULT '',
  cover TEXT DEFAULT '',
  related_post TEXT DEFAULT '',
  published_at TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS partners (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT DEFAULT '',
  logo TEXT DEFAULT '',
  website TEXT DEFAULT '',
  description TEXT DEFAULT '',
  position_order INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS testimonials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT DEFAULT '',
  quote TEXT NOT NULL,
  photo TEXT DEFAULT '',
  approved INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS opportunities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  location TEXT DEFAULT '',
  mode TEXT DEFAULT '',
  commitment TEXT DEFAULT '',
  description TEXT DEFAULT '',
  skills TEXT DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  position_order INTEGER DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS volunteer_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  country TEXT DEFAULT '',
  area_of_interest TEXT DEFAULT '',
  skills TEXT DEFAULT '',
  experience TEXT DEFAULT '',
  availability TEXT DEFAULT '',
  motivation TEXT DEFAULT '',
  cv_file TEXT DEFAULT '',
  consent INTEGER DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS partnership_inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  organisation TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  partner_type TEXT DEFAULT '',
  message TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  department TEXT DEFAULT '',
  subject TEXT DEFAULT '',
  message TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'subscribed',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  user_name TEXT DEFAULT 'system',
  action TEXT NOT NULL,
  entity TEXT DEFAULT '',
  entity_id TEXT DEFAULT '',
  details TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS analytics_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  path TEXT NOT NULL,
  referrer TEXT DEFAULT '',
  country TEXT DEFAULT '',
  device TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS outbox (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'logged',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status, published_at);
CREATE INDEX IF NOT EXISTS idx_analytics_path ON analytics_events(path);
`;

function seedDatabase(db: Database.Database) {
  const seedPath = path.join(process.cwd(), 'data', 'seed.json');
  if (!fs.existsSync(seedPath)) return;
  const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8'));

  const insertSetting = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(seed.settings || {})) {
    insertSetting.run(k, typeof v === 'string' ? v : JSON.stringify(v));
  }

  // Default administrator + role demos
  const adminPw = process.env.ADMIN_PASSWORD || 'GVC-admin-2026!';
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@gvc.local';
  const insertUser = db.prepare('INSERT OR IGNORE INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)');
  insertUser.run('GVC Administrator', adminEmail, bcrypt.hashSync(adminPw, 10), 'super_admin');

  const mediaStmt = db.prepare('INSERT INTO media (file, category, alt, caption, title, source_url, bytes, width, height, mime) VALUES (?,?,?,?,?,?,?,?,?,?)');
  for (const m of seed.media || []) mediaStmt.run(m.file, m.category, m.alt, m.caption, m.title, m.source_url, m.bytes, m.width, m.height, m.mime);

  const leadStmt = db.prepare('INSERT INTO leadership (name, position, bio, photo, email, position_order, status) VALUES (?,?,?,?,?,?,?)');
  for (const x of seed.leadership || []) leadStmt.run(x.name, x.position, x.bio, x.photo, x.email || '', x.position_order || 0, x.status || 'published');

  const progStmt = db.prepare('INSERT INTO programs (slug, title, area, icon, summary, cover, body, objectives, activities, beneficiaries, coverage, results, status, position) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
  for (const x of seed.programs || []) progStmt.run(x.slug, x.title, x.area, x.icon, x.summary, x.cover, x.body, x.objectives, x.activities, x.beneficiaries, x.coverage, x.results, x.status || 'published', x.position || 0);

  const projStmt = db.prepare('INSERT INTO projects (slug, name, location, country, start_date, end_date, status, program_slug, summary, description, objectives, activities, beneficiaries, outcomes, partners, indicators, cover, gallery, featured) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
  for (const x of seed.projects || []) projStmt.run(x.slug, x.name, x.location, x.country, x.start_date, x.end_date, x.status, x.program_slug, x.summary, x.description, x.objectives, x.activities, x.beneficiaries, x.outcomes, x.partners, x.indicators, x.cover, x.gallery, x.featured || 0);

  const pubStmt = db.prepare('INSERT INTO publications (title, description, type, file_url, cover, published_at, status) VALUES (?,?,?,?,?,?,?)');
  for (const x of seed.publications || []) pubStmt.run(x.title, x.description, x.type, x.file_url, x.cover, x.published_at, x.status || 'published');

  const oppStmt = db.prepare('INSERT INTO opportunities (title, location, mode, commitment, description, skills, active, position_order) VALUES (?,?,?,?,?,?,?,?)');
  for (const x of seed.opportunities || []) oppStmt.run(x.title, x.location, x.mode, x.commitment, x.description, x.skills, x.active ?? 1, x.position_order || 0);

  const evStmt = db.prepare('INSERT INTO events (slug, title, event_date, location, description, cover, status) VALUES (?,?,?,?,?,?,?)');
  for (const x of seed.events || []) evStmt.run(x.slug, x.title, x.event_date, x.location, x.description, x.cover, x.status || 'published');

  const partStmt = db.prepare('INSERT INTO partners (name, type, logo, website, description, position_order, status) VALUES (?,?,?,?,?,?,?)');
  for (const x of seed.partners || []) partStmt.run(x.name, x.type, x.logo || '', x.website || '', x.description, x.position_order || 0, x.status || 'published');

  const storyStmt = db.prepare('INSERT INTO stories (slug, title, kind, person, role, location, quote, body, cover, related_post, published_at, status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)');
  for (const x of seed.stories || []) storyStmt.run(x.slug, x.title, x.kind, x.person || '', x.role || '', x.location || '', x.quote || '', x.body, x.cover, x.related_post || '', x.published_at || '', x.status || 'published');

  const testStmt = db.prepare('INSERT INTO testimonials (name, role, quote, photo, approved) VALUES (?,?,?,?,?)');
  for (const x of seed.testimonials || []) testStmt.run(x.name, x.role || '', x.quote, x.photo || '', x.approved ?? 0);

  const pageStmt = db.prepare('INSERT INTO pages (slug, title, eyebrow, excerpt, template, blocks, status, seo_title, seo_description) VALUES (?,?,?,?,?,?,?,?,?)');
  for (const x of seed.pages || []) pageStmt.run(x.slug, x.title, x.eyebrow || '', x.excerpt || '', x.template || 'page', JSON.stringify(x.blocks || []), x.status || 'published', x.seo_title || '', x.seo_description || '');

  const postStmt = db.prepare('INSERT INTO posts (slug, title, excerpt, content, cover, category, tags, status, published_at, author, seo_title, seo_description) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)');
  for (const x of seed.posts || []) postStmt.run(x.slug, x.title, x.excerpt, x.content, x.cover, x.category, x.tags, x.status, x.published_at, x.author, x.seo_title, x.seo_description);

  db.prepare('INSERT INTO audit_logs (user_name, action, entity, details) VALUES (?,?,?,?)').run('system', 'seed', 'database', 'Initial content migration from globalvolunteerscorps.org');
}

export function getDb(): Database.Database {
  if (globalThis.__gvcDb) return globalThis.__gvcDb;
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);
  const seeded = db.prepare("SELECT value FROM settings WHERE key = 'siteName'").get();
  if (!seeded) seedDatabase(db);
  globalThis.__gvcDb = db;
  return db;
}

export function all<T = Record<string, unknown>>(sql: string, ...params: unknown[]): T[] {
  return getDb().prepare(sql).all(...params) as T[];
}
export function get<T = Record<string, unknown>>(sql: string, ...params: unknown[]): T | undefined {
  return getDb().prepare(sql).get(...params) as T | undefined;
}
export function run(sql: string, ...params: unknown[]) {
  return getDb().prepare(sql).run(...params);
}
