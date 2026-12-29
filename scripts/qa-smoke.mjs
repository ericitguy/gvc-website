// QA smoke + integration check against a running server (default http://127.0.0.1:3000).
// Usage: node scripts/qa-smoke.mjs   (server must be running; uses the seeded admin account)
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.QA_BASE || 'http://127.0.0.1:3000';
const DB_PATH = path.join(process.cwd(), 'data', 'gvc.db');
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra = '') {
  if (cond) { pass++; console.log('  ok  ' + name); }
  else { fail++; failures.push(name + (extra ? ' — ' + extra : '')); console.log('  FAIL ' + name + (extra ? ' — ' + extra : '')); }
}

async function req(url, opts = {}) {
  const res = await fetch(BASE + url, { redirect: 'manual', ...opts });
  return res;
}
const TAGS = /<[^>]+>/g;

// ---------- 1. Public routes and internal links ----------
console.log('\n[1] Public routes, links and assets');
const seeds = ['/', '/about', '/about/history', '/about/mission-vision', '/about/values', '/about/approach', '/about/structure', '/about/global-presence', '/leadership', '/programs', '/projects', '/volunteer', '/impact', '/news', '/events', '/publications', '/partnerships', '/contact', '/get-involved', '/support', '/privacy', '/terms', '/search?q=digital', '/admin/login'];
const linkSet = new Set();
for (const p of seeds) {
  const r = await req(p);
  check(`GET ${p} -> 200`, r.status === 200, 'got ' + r.status);
  const html = await r.text();
  for (const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    const u = m[1];
    if (u.startsWith('/_next/') || u.startsWith('/api/')) continue;
    linkSet.add(u);
  }
  if (p === '/') {
    check('security header nosniff present', r.headers.get('x-content-type-options') === 'nosniff');
    check('security header frame options present', r.headers.get('x-frame-options') === 'SAMEORIGIN');
    check('powered-by header hidden', !r.headers.get('x-powered-by'));
    check('no raw CMS debug markers', !html.includes('__gvcDb'));
  }
}
let broken = [];
for (const u of linkSet) {
  const r = await req(u);
  if (r.status !== 200) broken.push(`${u} -> ${r.status}`);
}
check(`all ${linkSet.size} internal links/assets resolve to 200`, broken.length === 0, broken.slice(0, 8).join('; '));

// Dynamic content is not stale: setting change appears immediately without rebuild
{
  const db = new Database(DB_PATH, { readonly: true });
  const before = db.prepare("SELECT value FROM settings WHERE key='footerNote'").get().value;
  db.close();
  const wdb = new Database(DB_PATH);
  wdb.prepare("UPDATE settings SET value = ? WHERE key='footerNote'").run('QA footer note ' + Date.now());
  const r = await req('/');
  const html = await r.text();
  check('home page renders latest settings without rebuild (dynamic rendering)', html.includes('QA footer note'));
  check('home page reflects CMS collections', html.includes('Agomeda'));
  wdb.prepare("UPDATE settings SET value = ? WHERE key='footerNote'").run(before);
  wdb.close();
}

// sitemap / robots / 404 / redirects
{
  const sm = await (await req('/sitemap.xml')).text();
  check('sitemap has 50+ urls', (sm.match(/<loc>/g) || []).length >= 50);
  const rb = await (await req('/robots.txt')).text();
  check('robots disallows admin', rb.includes('Disallow: /admin'));
  const nf = await req('/definitely-not-a-page');
  check('unknown route -> 404', nf.status === 404);
  const rd = await req('/donate');
  check('legacy /donate -> redirect to /support', [301, 308].includes(rd.status) && (rd.headers.get('location') || '').includes('/support'));
}

// ---------- 2. Auth ----------
console.log('\n[2] Authentication and authorisation');
const ADMIN = { email: 'admin@gvc.local', password: 'GVC-admin-2026!' };
async function login(email, password) {
  const r = await req('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  const sc = r.headers.get('set-cookie') || '';
  const m = sc.match(/gvc_session=([^;]+)/);
  return { status: r.status, cookie: m ? 'gvc_session=' + m[1] : '', rawCookie: sc };
}
check('admin API rejects anonymous (401)', (await req('/api/admin/posts')).status === 401);
check('wrong password -> 401', (await login(ADMIN.email, 'wrong-password-123')).status === 401);
const adminLogin = await login(ADMIN.email, ADMIN.password);
check('admin login -> 200 with session cookie', adminLogin.status === 200 && !!adminLogin.cookie);
check('session cookie is HttpOnly and SameSite=Lax', /HttpOnly/i.test(adminLogin.rawCookie) && /SameSite=Lax/i.test(adminLogin.rawCookie));
const authH = { Cookie: adminLogin.cookie };
const jH = { ...authH, 'Content-Type': 'application/json' };

// ---------- 3. Posts: sanitisation, validation, workflow ----------
console.log('\n[3] Articles: sanitisation, validation, scheduling, roles');
const createdPosts = [];
{
  const xss = '<p>Hello <strong>world</strong></p><script>alert("xss")</script><img src=x onerror="alert(1)"><a href="javascript:alert(1)">bad</a><a href="https://example.org">good</a>';
  let r = await req('/api/admin/posts', { method: 'POST', headers: jH, body: JSON.stringify({ title: 'QA XSS check', slug: 'qa-xss-check', content: xss, status: 'published', category: 'News' }) });
  let j = await r.json();
  check('create article with unsafe HTML -> 200', r.status === 200 && j.ok, JSON.stringify(j).slice(0, 120));
  const id = j?.data?.id; if (id) createdPosts.push(id);
  const page = await req('/news/qa-xss-check');
  const html = await page.text();
  const body = html.slice(html.indexOf('prose-gvc'));
  check('public article renders sanitised content', page.status === 200 && body.includes('<strong>world</strong>') && body.includes('href="https://example.org"'));
  check('script tag removed from article', !body.includes('alert("xss")') && !/<script>alert/.test(html.replace(/self\.__next_f[\s\S]*?<\/script>/g, '')));
  check('event handler removed from article', !body.includes('onerror='));
  check('javascript: link removed from article', !body.includes('javascript:alert'));

  r = await req('/api/admin/posts', { method: 'POST', headers: jH, body: JSON.stringify({ title: 'Bad select', slug: 'qa-bad-select', content: 'x', status: 'deleted', category: 'News' }) });
  check('invalid status option -> 400', r.status === 400);
  r = await req('/api/admin/posts', { method: 'POST', headers: jH, body: JSON.stringify({ title: 'Bad cover', slug: 'qa-bad-cover', content: 'x', status: 'draft', category: 'News', cover: 'https://evil.test/x.jpg' }) });
  check('external image URL rejected -> 400', r.status === 400);
  r = await req('/api/admin/posts', { method: 'POST', headers: jH, body: JSON.stringify({ title: '', slug: 'qa-empty', content: 'x', status: 'draft', category: 'News' }) });
  check('empty required title -> 400', r.status === 400);

  // Scheduled workflow
  const future = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  const past = '2020-02-02';
  r = await req('/api/admin/posts', { method: 'POST', headers: jH, body: JSON.stringify({ title: 'QA Scheduled Future', slug: 'qa-sched-future', content: '<p>x</p>', status: 'scheduled', category: 'News', published_at: future }) });
  j = await r.json(); if (j?.data?.id) createdPosts.push(j.data.id);
  check('future scheduled article is NOT public', (await req('/news/qa-sched-future')).status === 404);
  r = await req('/api/admin/posts', { method: 'POST', headers: jH, body: JSON.stringify({ title: 'QA Scheduled Past', slug: 'qa-sched-past', content: '<p>x</p>', status: 'scheduled', category: 'News', published_at: past }) });
  j = await r.json(); if (j?.data?.id) createdPosts.push(j.data.id);
  check('scheduled article with past date IS public', (await req('/news/qa-sched-past')).status === 200);

  // Draft article is hidden and no cover does not crash the detail page
  r = await req('/api/admin/posts', { method: 'POST', headers: jH, body: JSON.stringify({ title: 'QA Draft No Cover', slug: 'qa-draft-nocover', content: '<p>draft body</p>', status: 'draft', category: 'News' }) });
  j = await r.json(); if (j?.data?.id) createdPosts.push(j.data.id);
  check('draft article is NOT public (404)', (await req('/news/qa-draft-nocover')).status === 404);
  r = await req('/api/admin/posts', { method: 'POST', headers: jH, body: JSON.stringify({ title: 'QA Published No Cover', slug: 'qa-pub-nocover', content: '<p>visible body</p>', status: 'published', category: 'News' }) });
  j = await r.json(); if (j?.data?.id) createdPosts.push(j.data.id);
  check('published article without cover renders (no crash)', (await req('/news/qa-pub-nocover')).status === 200);
}

// ---------- 4. Pages: blocks, revisions, built-in protection ----------
console.log('\n[4] Pages: blocks, revisions, built-in protection');
{
  let r = await req('/api/admin/pages', { method: 'POST', headers: jH, body: JSON.stringify({ title: 'QA Page', slug: 'qa-page', status: 'published', blocks: [{ type: 'pageHero', props: { title: 'QA Hero', image: 'https://evil.test/a.jpg', cta: { label: 'Go', href: 'javascript:alert(1)' } } }, { type: 'unknownBlock', props: {} }, { type: 'cta', props: { title: 'Join', primary: { label: 'Click', href: 'javascript:alert(1)' }, secondary: { label: 'Safe', href: '/volunteer' } } }] }) });
  let j = await r.json();
  check('create page with mixed blocks -> 200', r.status === 200 && j.ok);
  const pid = j?.data?.id;
  if (pid) {
    r = await req(`/api/admin/pages/${pid}`, { headers: authH });
    j = await r.json();
    const stored = JSON.parse(j.data.row.blocks);
    check('unknown block type dropped on save', stored.length === 2);
    check('external hero image neutralised', stored[0].props.image === '');
    check('javascript block button neutralised', stored[1].props.primary.href === '');
    check('safe block button kept', stored[1].props.secondary.href === '/volunteer');
    const revBefore = j.data.revisions.length;
    r = await req(`/api/admin/pages/${pid}`, { method: 'PATCH', headers: jH, body: JSON.stringify({ blocks: 'not-an-array' }) });
    check('invalid blocks (string) -> 400', r.status === 400);
    r = await req(`/api/admin/pages/${pid}`, { headers: authH });
    j = await r.json();
    check('failed save leaves no stray revision', j.data.revisions.length === revBefore);
    r = await req(`/api/admin/pages/${pid}`, { method: 'PATCH', headers: jH, body: JSON.stringify({ status: 'bogus' }) });
    check('invalid page status -> 400', r.status === 400);
    r = await req(`/api/admin/pages/${pid}`, { method: 'PATCH', headers: jH, body: JSON.stringify({ title: 'QA Page v2', status: 'draft' }) });
    check('valid page update -> 200', r.status === 200);
    r = await req(`/api/admin/pages/${pid}`, { headers: authH });
    j = await r.json();
    check('revision recorded after valid save', j.data.revisions.length === revBefore + 1);
    check('draft page not public', (await req('/p/qa-page')).status === 404);
    await req(`/api/admin/pages/${pid}`, { method: 'DELETE', headers: authH });
  }
  r = await req('/api/admin/pages', { headers: authH });
  j = await r.json();
  const about = j.data.rows.find((p) => p.slug === 'about');
  r = await req(`/api/admin/pages/${about.id}`, { method: 'PATCH', headers: jH, body: JSON.stringify({ slug: 'about-us' }) });
  check('built-in page URL cannot be renamed -> 400', r.status === 400);
  r = await req(`/api/admin/pages/${about.id}`, { method: 'DELETE', headers: authH });
  check('built-in page cannot be deleted -> 400', r.status === 400);
}

// ---------- 5. Users, roles, last-super-admin guard ----------
console.log('\n[5] Users, roles and guards');
const createdUsers = [];
{
  let r = await req('/api/admin/users', { method: 'POST', headers: jH, body: JSON.stringify({ name: 'QA Author', email: 'qa-author@qa.test', role: 'author', password: 'qa-password-123', active: 1 }) });
  let j = await r.json();
  check('create author account -> 200', r.status === 200 && j.ok, JSON.stringify(j).slice(0, 100));
  const authorId = j?.data?.id; if (authorId) createdUsers.push(authorId);
  r = await req('/api/admin/users', { method: 'POST', headers: jH, body: JSON.stringify({ name: 'Dup', email: 'qa-author@qa.test', role: 'author', password: 'qa-password-123', active: 1 }) });
  check('duplicate email on create -> 400', r.status === 400);
  r = await req('/api/admin/users', { method: 'POST', headers: jH, body: JSON.stringify({ name: 'Bad Role', email: 'qa-badrole@qa.test', role: 'root', password: 'qa-password-123', active: 1 }) });
  check('invalid role on create -> 400', r.status === 400);
  r = await req('/api/admin/users', { method: 'POST', headers: jH, body: JSON.stringify({ name: 'Short', email: 'qa-short@qa.test', role: 'author', password: 'short', active: 1 }) });
  check('short password -> 400', r.status === 400);
  r = await req('/api/admin/users', { method: 'POST', headers: jH, body: JSON.stringify({ name: 'QA Editor', email: 'qa-editor@qa.test', role: 'editor', password: 'qa-password-123', active: 1 }) });
  j = await r.json(); const editorId = j?.data?.id; if (editorId) createdUsers.push(editorId);
  check('create editor account -> 200', r.status === 200);

  r = await req(`/api/admin/users/${authorId}`, { method: 'PATCH', headers: jH, body: JSON.stringify({ email: 'qa-editor@qa.test' }) });
  check('duplicate email on update -> 400 (not 500)', r.status === 400);

  // Author restrictions
  const authorLogin = await login('qa-author@qa.test', 'qa-password-123');
  check('author can sign in', authorLogin.status === 200);
  const aH = { Cookie: authorLogin.cookie, 'Content-Type': 'application/json' };
  check('author blocked from settings API -> 403', (await req('/api/admin/settings', { headers: { Cookie: authorLogin.cookie } })).status === 403);
  r = await req('/api/admin/posts', { method: 'POST', headers: aH, body: JSON.stringify({ title: 'QA Author Post', slug: 'qa-author-post', content: '<p>x</p>', status: 'published', category: 'News' }) });
  j = await r.json(); if (j?.data?.id) createdPosts.push(j.data.id);
  r = await req('/api/admin/posts', { headers: { Cookie: authorLogin.cookie } });
  j = await r.json();
  let mine = j.data.rows.find((p) => p.slug === 'qa-author-post');
  check('author-created article saved as draft (not published)', mine && mine.status === 'draft');
  r = await req(`/api/admin/posts/${mine.id}`, { method: 'PATCH', headers: aH, body: JSON.stringify({ status: 'published' }) });
  r = await req('/api/admin/posts', { headers: { Cookie: authorLogin.cookie } });
  j = await r.json(); mine = j.data.rows.find((p) => p.slug === 'qa-author-post');
  check('author publish attempt downgraded to review', mine && mine.status === 'review');

  // Editor can publish
  const editorLogin = await login('qa-editor@qa.test', 'qa-password-123');
  const eH = { Cookie: editorLogin.cookie, 'Content-Type': 'application/json' };
  r = await req(`/api/admin/posts/${mine.id}`, { method: 'PATCH', headers: eH, body: JSON.stringify({ status: 'published' }) });
  r = await req(`/api/admin/posts/${mine.id}`, { headers: eH });
  j = await r.json();
  check('editor can publish article', j.ok && j.data.row.status === 'published');
  check('editor blocked from users module -> 403', (await req('/api/admin/users', { headers: { Cookie: editorLogin.cookie } })).status === 403);

  // Self and last-super-admin protection
  const me = await (await req('/api/admin/dashboard', { headers: authH })).json();
  check('dashboard loads for admin', me.ok === true);
  const db = new Database(DB_PATH, { readonly: true });
  const adminRow = db.prepare("SELECT id FROM users WHERE email = ?").get(ADMIN.email);
  db.close();
  r = await req(`/api/admin/users/${adminRow.id}`, { method: 'PATCH', headers: jH, body: JSON.stringify({ active: 0 }) });
  check('admin cannot deactivate own account -> 400', r.status === 400);
  r = await req(`/api/admin/users/${adminRow.id}`, { method: 'PATCH', headers: jH, body: JSON.stringify({ role: 'author' }) });
  check('last active super admin cannot be demoted -> 400', r.status === 400);
}

// ---------- 6. Media uploads ----------
console.log('\n[6] Media uploads');
{
  const fd = new FormData();
  fd.append('file', new File(['<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'], 'x.svg', { type: 'image/svg+xml' }));
  fd.append('alt', 'x');
  let r = await req('/api/admin/media', { method: 'POST', headers: authH, body: fd });
  check('SVG upload rejected -> 400', r.status === 400);
  const fd2 = new FormData();
  fd2.append('file', new File(['not really a jpeg'], 'fake.jpg', { type: 'image/jpeg' }));
  r = await req('/api/admin/media', { method: 'POST', headers: authH, body: fd2 });
  check('fake JPEG (wrong signature) rejected -> 400', r.status === 400);
  // Minimal valid 1x1 PNG
  const png = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082', 'hex');
  const fd3 = new FormData();
  fd3.append('file', new File([png], 'qa-pixel.png', { type: 'image/png' }));
  fd3.append('alt', 'QA pixel'); fd3.append('category', 'general');
  r = await req('/api/admin/media', { method: 'POST', headers: authH, body: fd3 });
  const j = await r.json();
  check('valid PNG upload -> 200', r.status === 200 && j.ok, JSON.stringify(j).slice(0, 100));
  const file = j?.data?.file; const id = j?.data?.id;
  if (file) {
    check('uploaded file is served', (await req(file)).status === 200);
    r = await req(`/api/admin/media/${id}`, { method: 'DELETE', headers: authH });
    check('delete media -> 200', r.status === 200);
    check('uploaded file removed from disk', !fs.existsSync(path.join(process.cwd(), 'public', file)));
  }
}

// ---------- 7. Public forms: volunteer with CV ----------
console.log('\n[7] Volunteer form with CV upload');
{
  const cvDir = path.join(process.cwd(), 'data', 'private-cv');
  const cvBefore = fs.existsSync(cvDir) ? fs.readdirSync(cvDir).length : 0;
  const mkForm = (fields, cv) => {
    const fd = new FormData();
    for (const [k, v] of Object.entries(fields)) fd.append(k, v);
    if (cv) fd.append('cv', cv);
    return fd;
  };
  const base = { fullName: 'QA Tester', email: 'qa-volunteer@qa.test', country: 'Ghana', areaOfInterest: 'General / Other', availability: 'Immediately', motivation: 'I want to support community projects in Ghana this year.', consent: '1' };
  // Invalid motivation + CV -> must fail and NOT store the file
  const pdf = new File(['%PDF-1.4\n% QA test\n'], 'cv.pdf', { type: 'application/pdf' });
  let r = await req('/api/forms/volunteer', { method: 'POST', body: mkForm({ ...base, motivation: 'short' }, pdf) });
  check('invalid volunteer application -> 400', r.status === 400);
  const cvAfterFail = fs.existsSync(cvDir) ? fs.readdirSync(cvDir).length : 0;
  check('rejected application stores no CV file', cvAfterFail === cvBefore, `${cvBefore} -> ${cvAfterFail}`);
  // Spoofed CV content
  const fakePdf = new File(['<html><script>alert(1)</script></html>'], 'cv.pdf', { type: 'application/pdf' });
  r = await req('/api/forms/volunteer', { method: 'POST', body: mkForm(base, fakePdf) });
  check('spoofed PDF content rejected -> 400', r.status === 400);
  // No availability
  r = await req('/api/forms/volunteer', { method: 'POST', body: mkForm({ ...base, availability: '' }) });
  check('missing availability -> 400', r.status === 400);
  // Valid application with CV
  r = await req('/api/forms/volunteer', { method: 'POST', body: mkForm(base, pdf) });
  const j = await r.json();
  check('valid volunteer application -> 200 with reference', r.status === 200 && /^GVC-V-\d+$/.test(j?.data?.reference || ''), JSON.stringify(j).slice(0, 120));
  const appId = Number((j?.data?.reference || '').replace('GVC-V-', ''));
  const cvAfter = fs.existsSync(cvDir) ? fs.readdirSync(cvDir).length : 0;
  check('valid application stores CV file', cvAfter === cvBefore + 1);
  const db = new Database(DB_PATH, { readonly: true });
  const row = db.prepare('SELECT cv_file, availability FROM volunteer_applications WHERE id = ?').get(appId);
  db.close();
  check('CV filename recorded on application', row && /^\d+-[a-f0-9]+\.pdf$/.test(row.cv_file));
  check('CV download requires session -> 401', (await req('/api/admin/cv?file=' + encodeURIComponent(row.cv_file))).status === 401);
  const dl = await req('/api/admin/cv?file=' + encodeURIComponent(row.cv_file), { headers: authH });
  check('admin can download CV', dl.status === 200 && (dl.headers.get('content-disposition') || '').includes('attachment'));
  const trav = await req('/api/admin/cv?file=' + encodeURIComponent('../gvc.db'), { headers: authH });
  check('CV path traversal blocked -> 400', trav.status === 400);
  // Contact + partnership + newsletter
  r = await req('/api/forms/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'QA Person', email: 'qa-contact@qa.test', message: 'This is a QA message for the contact form.' }) });
  check('contact form -> 200', r.status === 200);
  r = await req('/api/forms/partnership', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ organisation: 'QA Org', contactName: 'QA', email: 'qa-partner@qa.test', message: 'We would like to explore a partnership with GVC.' }) });
  check('partnership form -> 200', r.status === 200);
  r = await req('/api/forms/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'qa-newsletter@qa.test' }) });
  check('newsletter form -> 200', r.status === 200);
  r = await req('/api/forms/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'QA', email: 'not-an-email', message: 'x' }) });
  check('invalid email -> 400', r.status === 400);
  r = await req('/api/forms/unknown', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  check('unknown form type -> 404', r.status === 404);
}

// ---------- 8. Cleanup test data ----------
console.log('\n[8] Cleanup');
{
  const db = new Database(DB_PATH);
  const outboxBefore = db.prepare('SELECT MAX(id) m FROM outbox').get().m || 0;
  db.prepare("DELETE FROM posts WHERE slug LIKE 'qa-%'").run();
  db.prepare("DELETE FROM pages WHERE slug LIKE 'qa-%'").run();
  db.prepare("DELETE FROM users WHERE email LIKE 'qa-%@qa.test'").run();
  db.prepare("DELETE FROM volunteer_applications WHERE email = 'qa-volunteer@qa.test'").run();
  db.prepare("DELETE FROM contact_messages WHERE email = 'qa-contact@qa.test'").run();
  db.prepare("DELETE FROM partnership_inquiries WHERE email = 'qa-partner@qa.test'").run();
  db.prepare("DELETE FROM subscribers WHERE email = 'qa-newsletter@qa.test'").run();
  db.prepare('DELETE FROM outbox WHERE id > ?').run(outboxBefore);
  db.prepare("DELETE FROM audit_logs WHERE details LIKE 'QA %' OR details LIKE '%qa-%' OR details LIKE 'qa-%'").run();
  for (const f of fs.existsSync(path.join(process.cwd(), 'data', 'private-cv')) ? fs.readdirSync(path.join(process.cwd(), 'data', 'private-cv')) : []) {
    if (f !== '.gitkeep') fs.unlinkSync(path.join(process.cwd(), 'data', 'private-cv', f));
  }
  const left = {
    posts: db.prepare("SELECT COUNT(*) c FROM posts WHERE slug LIKE 'qa-%'").get().c,
    pages: db.prepare("SELECT COUNT(*) c FROM pages WHERE slug LIKE 'qa-%'").get().c,
    users: db.prepare("SELECT COUNT(*) c FROM users WHERE email LIKE 'qa-%@qa.test'").get().c,
    apps: db.prepare('SELECT COUNT(*) c FROM volunteer_applications').get().c,
    contacts: db.prepare('SELECT COUNT(*) c FROM contact_messages').get().c,
    inquiries: db.prepare('SELECT COUNT(*) c FROM partnership_inquiries').get().c,
    subs: db.prepare('SELECT COUNT(*) c FROM subscribers').get().c,
  };
  db.close();
  check('test data removed', left.posts === 0 && left.pages === 0 && left.users === 0 && left.apps === 0 && left.contacts === 0 && left.inquiries === 0 && left.subs === 0, JSON.stringify(left));
}

console.log(`\nRESULT: ${pass} passed, ${fail} failed`);
if (fail) { console.log('Failures:\n - ' + failures.join('\n - ')); process.exit(1); }
