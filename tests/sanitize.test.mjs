import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeHtml, safeLink, oneLine } from '../lib/sanitize.ts';

test('keeps the documented formatting tags', () => {
  const html = '<p>Hello <strong>world</strong> and <em>friends</em></p><h2>Title</h2><ul><li>One</li></ul><blockquote>Quote</blockquote>';
  assert.equal(sanitizeHtml(html), html);
});

test('allows http(s), mailto, tel and relative links and adds rel', () => {
  assert.equal(sanitizeHtml('<a href="https://example.org/x?y=1&amp;z=2">link</a>'), '<a href="https://example.org/x?y=1&amp;z=2" rel="noopener noreferrer">link</a>');
  assert.equal(sanitizeHtml('<a href="/about">link</a>'), '<a href="/about" rel="noopener noreferrer">link</a>');
  assert.equal(sanitizeHtml('<a href="mailto:info@globalvolunteercorps.org">mail</a>'), '<a href="mailto:info@globalvolunteercorps.org" rel="noopener noreferrer">mail</a>');
});

test('removes script blocks together with their content', () => {
  assert.equal(sanitizeHtml('<p>Safe</p><script>alert(1)</script><p>After</p>'), '<p>Safe</p><p>After</p>');
  assert.equal(sanitizeHtml('<SCRIPT type="text/javascript">alert(2)</SCRIPT>ok'), 'ok');
});

test('removes event handlers and style attributes', () => {
  assert.equal(sanitizeHtml('<p onclick="alert(1)" style="color:red">Text</p>'), '<p>Text</p>');
  assert.equal(sanitizeHtml('<img src=x onerror=alert(1)>'), '');
});

test('rejects javascript:, data: and vbscript: links but keeps the text', () => {
  assert.equal(sanitizeHtml('<a href="javascript:alert(1)">Click</a>'), 'Click');
  assert.equal(sanitizeHtml('<a href="  JaVaScRiPt:alert(1)">Click</a>'), 'Click');
  assert.equal(sanitizeHtml('<a href="data:text/html;base64,PHNjcmlwdD4=">Click</a>'), 'Click');
  assert.equal(sanitizeHtml('<a href="vbscript:msgbox(1)">Click</a>'), 'Click');
});

test('strips iframes, objects, svg, forms and unknown tags but keeps inner text', () => {
  assert.equal(sanitizeHtml('<iframe src="https://evil.test"></iframe>ok'), 'ok');
  assert.equal(sanitizeHtml('<svg><script>alert(1)</script></svg>ok'), 'ok');
  assert.equal(sanitizeHtml('<form action="/x"><input name="a"></form>ok'), 'ok');
  assert.equal(sanitizeHtml('<div class="x">text</div>'), 'text');
  assert.equal(sanitizeHtml('<marquee>hi</marquee>'), 'hi');
});

test('handles nested and malformed obfuscation attempts', () => {
  const out1 = sanitizeHtml('<scr<script>ipt>alert(1)</scr</script>ipt>');
  assert.equal(/<script/i.test(out1), false);
  const out2 = sanitizeHtml('<script>alert(1)');
  assert.equal(out2.includes('<'), false);
  assert.equal(sanitizeHtml('<a href="https://x.test" onmouseover="alert(1)">x</a>'), '<a href="https://x.test" rel="noopener noreferrer">x</a>');
  assert.equal(sanitizeHtml('<!-- <script>alert(1)</script> -->text'), 'text');
});

test('escapes plain text characters', () => {
  assert.equal(sanitizeHtml('A & B < C > D "q"'), 'A &amp; B &lt; C &gt; D &quot;q&quot;');
});

test('handles empty input', () => {
  assert.equal(sanitizeHtml(''), '');
  assert.equal(sanitizeHtml(null), '');
});

test('safeLink allows only safe schemes and blocks attribute breakout', () => {
  assert.equal(safeLink('/volunteer'), '/volunteer');
  assert.equal(safeLink('https://example.org'), 'https://example.org');
  assert.equal(safeLink('#apply'), '#apply');
  assert.equal(safeLink('javascript:alert(1)'), '');
  assert.equal(safeLink('https://x.test/" onclick="alert(1)'), '');
  assert.equal(safeLink('//evil.test'), '');
  assert.equal(safeLink(''), '');
});

test('oneLine flattens whitespace for single-line contexts', () => {
  assert.equal(oneLine('a\r\nb\t\tc'), 'a b c');
  assert.equal(oneLine('x'.repeat(50), 10).length, 10);
});
