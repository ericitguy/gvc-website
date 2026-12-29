// Allow-list HTML sanitizer for rich text written in the CMS (article content).
// Keeps the small tag set the editor documents; removes scripts, event handlers,
// embedded frames/objects, styles and unsafe link schemes.
// Self-contained (no imports) so it can be unit-tested directly.

const ALLOWED = new Set(['p', 'br', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'blockquote', 'a']);
const DANGEROUS = ['script', 'style', 'iframe', 'object', 'embed', 'noscript', 'template', 'svg', 'math', 'form', 'textarea', 'select', 'button', 'title', 'head'];

function escText(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}

function escAttr(s: string) {
  return escText(s);
}

export function safeLink(href: string): string {
  const h = String(href || '').trim();
  if (!h) return '';
  if (/^javascript\s*:/i.test(h) || /^data\s*:/i.test(h) || /^vbscript\s*:/i.test(h)) return '';
  // Characters that could break out of the attribute or confuse parsers.
  if (/[\u0000-\u001f"'<>`\\]/.test(h)) return '';
  if (h.startsWith('//')) return ''; // protocol-relative URLs point at another host
  if (h.startsWith('/') || h.startsWith('#')) return h;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(h)) return h;
  return '';
}

function getAttr(attrs: string, name: string): string {
  const re = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'i');
  const m = attrs.match(re);
  if (!m) return '';
  return (m[1] ?? m[2] ?? m[3] ?? '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

export function sanitizeHtml(input: string): string {
  let html = String(input || '');
  // 1. Comments
  html = html.replace(/<!--[\s\S]*?-->/g, '');
  // 2. Remove dangerous elements together with their content (repeat for nesting)
  let prev = '';
  while (prev !== html) {
    prev = html;
    for (const t of DANGEROUS) {
      html = html.replace(new RegExp(`<${t}\\b[^>]*>[\\s\\S]*?<\\/${t}\\s*>`, 'gi'), '');
    }
  }
  // 3. Walk every tag; escape all text, keep only allow-listed tags
  const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
  let out = '';
  let last = 0;
  let openA = 0;
  let m: RegExpExecArray | null;
  while ((m = tagRe.exec(html))) {
    out += escText(html.slice(last, m.index));
    last = tagRe.lastIndex;
    const raw = m[0];
    const name = m[1].toLowerCase();
    const attrs = m[2] || '';
    const closing = raw.startsWith('</');
    if (!ALLOWED.has(name)) continue; // drop tag, keep inner text (already handled as text)
    if (closing) {
      if (name === 'a') {
        // Only close a link we actually opened (an unsafe <a> has been dropped).
        if (openA > 0) { out += '</a>'; openA -= 1; }
      } else if (name !== 'br') {
        out += `</${name}>`;
      }
      continue;
    }
    if (name === 'a') {
      const href = safeLink(getAttr(attrs, 'href'));
      if (!href) continue;
      out += `<a href="${escAttr(href)}" rel="noopener noreferrer">`;
      openA += 1;
    } else if (name === 'br') {
      out += '<br />';
    } else {
      out += `<${name}>`;
    }
  }
  out += escText(html.slice(last));
  return out;
}

/** Plain text from user input for e-mail subjects and similar single-line contexts. */
export function oneLine(s: unknown, max = 200): string {
  return String(s ?? '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, max);
}
