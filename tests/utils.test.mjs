import test from 'node:test';
import assert from 'node:assert/strict';
import {
  slugify, formatDate, formatMonthYear, stripHtml, excerpt, statusLabel, isValidEmail, escapeHtml,
  pageHref, jsonLdString, ABOUT_PAGE_SLUGS, ROOT_PAGE_SLUGS, BUILTIN_PAGE_SLUGS, cn,
} from '../lib/utils.ts';
import { isEmail, clean, validateResourceData, rateLimit } from '../lib/validate.ts';

test('slugify builds URL-safe slugs', () => {
  assert.equal(slugify('Medical Outreach Project!'), 'medical-outreach-project');
  assert.equal(slugify('  GVC — Annual Report 2025  '), 'gvc-annual-report-2025');
  assert.equal(slugify('Côte d’Ivoire'), 'cote-divoire');
  assert.equal(slugify('NAEFOP   launch'), 'naefop-launch');
  assert.equal(slugify('a'.repeat(200)).length, 90);
});

test('formatDate and formatMonthYear format ISO dates and tolerate bad input', () => {
  assert.equal(formatDate('2026-12-29'), '29 December 2026');
  assert.equal(formatDate(''), '');
  assert.equal(formatDate(null), '');
  assert.equal(formatDate('not-a-date'), 'not-a-date');
  assert.equal(formatMonthYear('2025-11-01'), 'Nov 2025');
});

test('stripHtml and excerpt clean markup', () => {
  assert.equal(stripHtml('<p>Hello&nbsp;<b>world</b></p>'), 'Hello world');
  assert.equal(excerpt('<p>' + 'word '.repeat(60) + '</p>', 20).endsWith('…'), true);
  assert.equal(excerpt('short', 20), 'short');
});

test('statusLabel maps known workflow states and passes through unknown ones', () => {
  assert.equal(statusLabel('in_progress'), 'In progress');
  assert.equal(statusLabel('published'), 'Published');
  assert.equal(statusLabel('new'), 'New');
  assert.equal(statusLabel('something_else'), 'something_else');
});

test('email validation accepts normal addresses and rejects malformed ones', () => {
  for (const ok of ['info@globalvolunteercorps.org', 'a.b+c@sub.example.co']) {
    assert.equal(isValidEmail(ok), true, ok);
    assert.equal(isEmail(ok), true, ok);
  }
  for (const bad of ['', 'plain', 'a@b', 'a b@c.com', 'a@b.c', '@x.com']) {
    assert.equal(isValidEmail(bad), false, bad);
  }
});

test('escapeHtml escapes all five significant characters', () => {
  assert.equal(escapeHtml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
});

test('pageHref maps built-in slugs to their real routes and others to /p/', () => {
  assert.equal(pageHref('about'), '/about');
  for (const s of ABOUT_PAGE_SLUGS) assert.equal(pageHref(s), `/about/${s}`);
  for (const s of ROOT_PAGE_SLUGS) assert.equal(pageHref(s), `/${s}`);
  assert.equal(pageHref('annual-report'), '/p/annual-report');
  assert.equal(new Set(BUILTIN_PAGE_SLUGS).size, BUILTIN_PAGE_SLUGS.length);
});

test('jsonLdString prevents script-tag breakout but round-trips to the same data', () => {
  const data = { name: 'GVC </script><script>alert(1)</script>', n: 1 };
  const s = jsonLdString(data);
  assert.equal(s.includes('</script>'), false);
  assert.equal(s.includes('<'), false);
  assert.deepEqual(JSON.parse(s), data);
});

test('cn joins truthy class names only', () => {
  assert.equal(cn('a', false, null, undefined, 'b'), 'a b');
});

test('clean keeps declared fields, trims strings and coerces checkbox/number', () => {
  const out = clean(
    { title: '  Hello  ', active: 1, featured: 0, position: '7', object: {}, unknown: 'x' },
    [{ name: 'title', type: 'text' }, { name: 'active', type: 'checkbox' }, { name: 'featured', type: 'checkbox' }, { name: 'position', type: 'number' }]
  );
  assert.deepEqual(out, { title: 'Hello', active: 1, featured: 0, position: 7 });
});

test('validateResourceData enforces required, options, numbers, local images and URLs', () => {
  const fields = [
    { name: 'name', label: 'Name', type: 'text', required: true },
    { name: 'status', label: 'Status', type: 'select', options: ['draft', 'published'] },
    { name: 'cover', label: 'Cover', type: 'image' },
    { name: 'position', label: 'Order', type: 'number' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'website', label: 'Website', type: 'text' },
  ];
  assert.match(validateResourceData(fields, {}, false).error, /Name is required/);
  assert.match(validateResourceData(fields, { name: 'x', status: 'deleted' }, false).error, /listed options/);
  assert.match(validateResourceData(fields, { name: 'x', cover: 'https://evil.test/a.jpg' }, false).error, /Media Library/);
  assert.equal(validateResourceData(fields, { name: 'x', cover: '/assets/a.jpg' }, false).error, undefined);
  assert.match(validateResourceData(fields, { name: 'x', position: 'abc' }, false).error, /number/);
  assert.match(validateResourceData(fields, { name: 'x', email: 'bad' }, false).error, /valid email/);
  assert.match(validateResourceData(fields, { name: 'x', website: 'javascript:alert(1)' }, false).error, /https/);
  assert.equal(validateResourceData(fields, { website: 'https://example.org' }, true).error, undefined);
  assert.equal(validateResourceData(fields, {}, true).error, undefined);
});

test('rateLimit allows up to the limit inside the window then blocks', () => {
  const key = 'test-' + Math.random();
  for (let i = 0; i < 3; i++) assert.equal(rateLimit(key, 3, 10000), true);
  assert.equal(rateLimit(key, 3, 10000), false);
});
