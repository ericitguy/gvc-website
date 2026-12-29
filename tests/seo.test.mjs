import test from 'node:test';
import assert from 'node:assert/strict';
import { stripSiteSuffix, metaTitle, metaDescription } from '../lib/seo.ts';

test('stripSiteSuffix removes duplicated site-name suffixes', () => {
  assert.equal(stripSiteSuffix('Our History | Global Volunteers Corps'), 'Our History');
  assert.equal(stripSiteSuffix('Our History | Global Volunteers Corps | Global Volunteers Corps'), 'Our History');
  assert.equal(stripSiteSuffix('Our History'), 'Our History');
  assert.equal(stripSiteSuffix(''), '');
});

test('metaTitle uses the template for short titles and absolute for long ones', () => {
  assert.equal(metaTitle('Our History | Global Volunteers Corps'), 'Our History');
  const long = 'Global Volunteers Corps had a fruitful meeting with the Honorable Minister of Youth and Sports';
  assert.deepEqual(metaTitle(long), { absolute: long });
  assert.equal(metaTitle('', 'Fallback Name'), 'Fallback Name');
  const t = metaTitle('Terms and Conditions | Global Volunteers Corps');
  assert.equal(t, 'Terms and Conditions');
});

test('metaDescription strips HTML, normalises whitespace and caps length', () => {
  assert.equal(metaDescription('<p>Hello&nbsp;<b>world</b></p>'), 'Hello world');
  assert.equal(metaDescription('', 'Fallback'), 'Fallback');
  const long = metaDescription('word '.repeat(80));
  assert.ok(long.length <= 160, 'length ' + long.length);
  assert.ok(long.endsWith('…'));
  const short = 'A short description.';
  assert.equal(metaDescription(short), short);
});
