import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOCKS, BLOCK_MAP, blockLabel, sanitizeBlocks } from '../lib/blocks.ts';

test('block definitions are internally consistent', () => {
  assert.equal(BLOCKS.length, 14);
  assert.equal(new Set(BLOCKS.map((b) => b.type)).size, BLOCKS.length, 'block types must be unique');
  for (const b of BLOCKS) {
    assert.ok(b.label && b.description, `${b.type} has label and description`);
    const fieldNames = b.fields.map((f) => f.name);
    assert.equal(new Set(fieldNames).size, fieldNames.length, `${b.type} field names unique`);
    for (const f of b.fields) {
      assert.ok(f.name in b.defaults, `${b.type}.${f.name} has a default`);
      if (f.type === 'items') {
        assert.ok(Array.isArray(b.defaults[f.name]), `${b.type}.${f.name} default is an array`);
        assert.ok(Array.isArray(f.itemFields) && f.itemFields.length > 0, `${b.type}.${f.name} declares itemFields`);
        for (const it of b.defaults[f.name]) {
          for (const sub of f.itemFields) assert.ok(sub.name in it, `${b.type}.${f.name} default item has ${sub.name}`);
        }
      }
    }
  }
  assert.equal(blockLabel('pageHero'), 'Hero banner');
  assert.equal(blockLabel('unknown'), 'unknown');
});

test('sanitizeBlocks returns null for non-arrays', () => {
  assert.equal(sanitizeBlocks('nope'), null);
  assert.equal(sanitizeBlocks({}), null);
  assert.equal(sanitizeBlocks(undefined), null);
});

test('sanitizeBlocks drops unknown block types and unknown props', () => {
  const out = sanitizeBlocks([
    { type: 'pageHero', props: { title: 'Hi', evil: '<script>' } },
    { type: 'doesNotExist', props: { title: 'x' } },
    'junk',
    { type: 'prose', props: { body: 'text' } },
  ]);
  assert.equal(out.length, 2);
  assert.equal(out[0].type, 'pageHero');
  assert.equal(out[0].props.title, 'Hi');
  assert.equal('evil' in out[0].props, false);
});

test('sanitizeBlocks keeps only local image paths', () => {
  const out = sanitizeBlocks([
    { type: 'pageHero', props: { title: 'T', image: 'https://evil.test/x.jpg' } },
    { type: 'prose', props: { title: 'T', image: '/assets/backgrounds/hero-field.jpg' } },
    { type: 'prose', props: { title: 'T', image: '/uploads/2026/01/a.png' } },
  ]);
  assert.equal(out[0].props.image, '');
  assert.equal(out[1].props.image, '/assets/backgrounds/hero-field.jpg');
  assert.equal(out[2].props.image, '/uploads/2026/01/a.png');
});

test('sanitizeBlocks neutralises unsafe links (top-level and inside items)', () => {
  const out = sanitizeBlocks([
    { type: 'cta', props: { title: 'Join', primary: { label: 'Go', href: 'javascript:alert(1)' }, secondary: { label: 'Ok', href: '/volunteer' } } },
    { type: 'cards', props: { title: 'Cards', items: [{ title: 'A', body: 'B', link: { label: 'Bad', href: 'data:text/html,x' } }, { title: 'C', body: 'D', link: { label: 'Good', href: 'https://example.org' } }] } },
  ]);
  assert.deepEqual(out[0].props.primary, { label: 'Go', href: '' });
  assert.deepEqual(out[0].props.secondary, { label: 'Ok', href: '/volunteer' });
  assert.equal(out[1].props.items[0].link.href, '');
  assert.equal(out[1].props.items[1].link.href, 'https://example.org');
});

test('sanitizeBlocks caps block count and item count', () => {
  const many = Array.from({ length: 60 }, () => ({ type: 'prose', props: { title: 'x' } }));
  assert.equal(sanitizeBlocks(many).length, 40);
  const items = Array.from({ length: 100 }, (_, i) => ({ title: 'Card ' + i, body: 'b', link: { label: '', href: '' } }));
  const out = sanitizeBlocks([{ type: 'cards', props: { items } }]);
  assert.equal(out[0].props.items.length, 60);
});

test('every block default survives a sanitize round trip', () => {
  const input = BLOCKS.map((b) => ({ type: b.type, props: JSON.parse(JSON.stringify(b.defaults)) }));
  const out = sanitizeBlocks(input);
  assert.equal(out.length, BLOCKS.length);
  for (const b of out) assert.ok(BLOCK_MAP[b.type], `${b.type} preserved`);
});
