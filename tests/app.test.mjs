import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Compile-free DB fixtures: lib/*.ts are compiled to .test-build by `npm run pretest`.
const require = createRequire(import.meta.url);
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gvc-test-'));
process.env.GVC_DB_PATH = path.join(tmpDir, 'test.db');

const db = require('../.test-build/lib/db.js');
const content = require('../.test-build/lib/content.js');
const resources = require('../.test-build/lib/resources.js');

test.after(() => {
  try { db.getDb().close(); } catch { /* ignore */ }
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('database seeds authentic migrated content', () => {
  const count = (t) => db.get(`SELECT COUNT(*) c FROM ${t}`).c;
  assert.equal(count('posts'), 17);
  assert.equal(count('pages'), 11);
  assert.equal(count('programs'), 4);
  assert.equal(count('projects'), 4);
  assert.equal(count('leadership'), 5);
  assert.equal(count('events'), 4);
  assert.equal(count('publications'), 2);
  assert.equal(count('stories'), 4);
  assert.equal(count('partners'), 10);
  assert.equal(count('opportunities'), 4);
  assert.equal(count('testimonials'), 0, 'no invented testimonials');
  assert.equal(count('media'), 90);
  const settings = content.getSettings();
  assert.equal(settings.email, 'info@globalvolunteercorps.org');
  assert.equal(String(settings.founded), '2023');
  assert.match(settings.phoneRaw, /^\+233/);
});

test('every resource module matches the real database schema', () => {
  const tables = new Set(db.all("SELECT name FROM sqlite_master WHERE type='table'").map((r) => r.name));
  for (const key of resources.RESOURCE_KEYS) {
    const def = resources.RESOURCES[key];
    assert.ok(tables.has(def.table), `${key}: table ${def.table} exists`);
    const cols = new Set(db.all(`PRAGMA table_info(${def.table})`).map((c) => c.name));
    for (const f of def.fields) {
      // The only virtual input is the plain-text password field on users (stored as password_hash).
      if (key === 'users' && f.name === 'password') { assert.ok(cols.has('password_hash')); continue; }
      assert.ok(cols.has(f.name), `${key}: field ${f.name} is a column of ${def.table}`);
    }
    for (const c of def.list) assert.ok(cols.has(c.name), `${key}: list column ${c.name} exists`);
    for (const c of def.search) assert.ok(cols.has(c), `${key}: search column ${c} exists`);
    for (const part of def.orderBy.split(',')) {
      const col = part.trim().split(/\s+/)[0];
      assert.ok(cols.has(col), `${key}: orderBy column ${col} exists`);
    }
    assert.ok(cols.has(def.titleField), `${key}: title field ${def.titleField} exists`);
    for (const f of def.fields) {
      if (f.type === 'select') assert.ok(Array.isArray(f.options) && f.options.length > 0, `${key}.${f.name}: select has options`);
      if (f.type === 'email') assert.equal(f.name, 'email');
    }
  }
});

test('published collections return only public, ordered records', () => {
  const posts = content.getPosts(3);
  assert.equal(posts.length, 3);
  assert.ok(posts.every((p) => p.status === 'published'));
  assert.ok(posts[0].published_at >= posts[1].published_at);
  assert.equal(content.getPost('gvc-constructive-meeting-university-of-ghana')?.status, 'published');
  assert.equal(content.getPost('does-not-exist'), null);
  assert.equal(content.getPrograms().length, 4);
  assert.ok(content.getProgram('education-and-youth-empowerment'));
  assert.equal(content.getProgram('nope'), null);
  assert.equal(content.getStories().length, 4);
  assert.equal(content.getPartners().length, 10);
  assert.equal(content.getOpportunities().every((o) => o.active === 1), true);
  assert.equal(content.getTestimonials().length, 0);
});

test('draft pages, posts and stories are hidden from the public API', () => {
  db.run("INSERT INTO pages (slug, title, status, blocks) VALUES ('qa-draft','QA Draft','draft','[]')");
  db.run("INSERT INTO posts (slug, title, status, content) VALUES ('qa-draft-post','QA Draft Post','draft','x')");
  db.run("INSERT INTO stories (slug, title, status, body) VALUES ('qa-draft-story','QA Draft Story','draft','x')");
  assert.equal(content.getPage('qa-draft'), null);
  assert.equal(content.getPage('qa-draft', true)?.title, 'QA Draft');
  assert.equal(content.getPost('qa-draft-post'), null);
  assert.equal(content.getPost('qa-draft-post', true)?.slug, 'qa-draft-post');
  assert.equal(content.getStory('qa-draft-story'), null);
  assert.equal(content.getPosts(100).some((p) => p.slug === 'qa-draft-post'), false);
});

test('scheduled articles go live automatically when the publish date arrives', () => {
  const base = { status: 'scheduled', content: 'x', category: 'News', author: 'QA' };
  // Past date -> public
  db.run("INSERT INTO posts (slug, title, status, published_at, content, category, author) VALUES ('qa-sched-past','Past','scheduled','2020-01-01','x','News','QA')");
  // Future date -> hidden
  db.run("INSERT INTO posts (slug, title, status, published_at, content, category, author) VALUES ('qa-sched-future','Future','scheduled','2999-01-01','x','News','QA')");
  assert.ok(content.getPost('qa-sched-past'));
  assert.equal(content.getPost('qa-sched-future'), null);
  assert.ok(content.getPosts(200).some((p) => p.slug === 'qa-sched-past'));
  assert.equal(content.getPosts(200).some((p) => p.slug === 'qa-sched-future'), false);
  assert.equal(content.isPostPublic({ status: 'scheduled', published_at: '2020-01-01' }, '2026-01-01'), true);
  assert.equal(content.isPostPublic({ status: 'scheduled', published_at: '2030-01-01' }, '2026-01-01'), false);
  assert.equal(content.isPostPublic({ status: 'draft', published_at: '2020-01-01' }, '2026-01-01'), false);
  assert.equal(content.isPostPublic({ status: 'published', published_at: '2999-01-01' }, '2026-01-01'), true);
  assert.ok(base);
});

test('project filters combine country, programme, status and year', () => {
  const all = content.getProjects();
  assert.equal(all.length, 4);
  const edu = content.getProjects({ program: 'education-and-youth-empowerment' });
  assert.ok(edu.some((p) => p.slug === 'agomeda-ict-project'));
  assert.ok(edu.every((p) => p.program_slug === 'education-and-youth-empowerment'));
  const ghana = content.getProjects({ country: 'Ghana' });
  assert.equal(ghana.length, 4);
  const none = content.getProjects({ country: 'Atlantis' });
  assert.equal(none.length, 0);
  const status = content.getProjects({ status: all[0].status });
  assert.ok(status.length >= 1);
  const year = content.getProjects({ year: all[0].start_date.slice(0, 4) });
  assert.ok(year.length >= 1);
  const combined = content.getProjects({ country: 'Ghana', program: 'education-and-youth-empowerment' });
  assert.ok(combined.length >= 1);
});

test('site search finds content across collections and treats wildcards literally', () => {
  const digital = content.searchAll('digital literacy');
  assert.ok(digital.posts.length + digital.projects.length + digital.programs.length + digital.pages.length > 0);
  const agomeda = content.searchAll('Agomeda');
  assert.ok(agomeda.projects.some((p) => p.slug === 'agomeda-ict-project'));
  const education = content.searchAll('education');
  assert.ok(education.programs.length >= 1);
  assert.ok(education.posts.length >= 1);
  const nope = content.searchAll('zzzz-no-such-term-zzzz');
  assert.equal(Object.values(nope).reduce((n, list) => n + list.length, 0), 0);
  // '%' and '_' must not act as "match everything" wildcards
  const pct = content.searchAll('%');
  assert.equal(pct.posts.length, 0);
  const underscore = content.searchAll('_____');
  assert.equal(underscore.posts.length, 0);
});

test('parseLines and parseBlocks handle normal and malformed input', () => {
  assert.deepEqual(content.parseLines(' a \n\n b \r\nc '), ['a', 'b', 'c']);
  assert.deepEqual(content.parseLines(null), []);
  assert.deepEqual(content.parseBlocks('[{"type":"prose","props":{}}]').length, 1);
  assert.deepEqual(content.parseBlocks('not json'), []);
  assert.deepEqual(content.parseBlocks('{"a":1}'), []);
});

test('seeded built-in pages are published and have valid block structures', () => {
  for (const slug of ['about', 'history', 'mission-vision', 'values', 'approach', 'structure', 'global-presence', 'get-involved', 'support', 'privacy', 'terms']) {
    const page = content.getPage(slug);
    assert.ok(page, `page ${slug} exists and is published`);
    assert.ok(Array.isArray(page.blocks) && page.blocks.length > 0, `page ${slug} has blocks`);
    for (const b of page.blocks) assert.ok(typeof b.type === 'string' && b.props && typeof b.props === 'object', `page ${slug} block valid`);
  }
});
