import { NextRequest } from 'next/server';
import { all, run } from '@/lib/db';
import { fail, guard, isGuardError, ok } from '@/lib/api';
import { logAudit } from '@/lib/auth';
import { slugify } from '@/lib/utils';
import { sanitizeBlocks } from '@/lib/blocks';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const STATUSES = ['draft', 'review', 'approved', 'published', 'archived'];

export async function GET() {
  const g = await guard('pages');
  if (isGuardError(g)) return g.response;
  const rows = all("SELECT id, slug, title, eyebrow, status, template, updated_at, blocks FROM pages ORDER BY id");
  return ok({ rows });
}

export async function POST(req: NextRequest) {
  const g = await guard('pages');
  if (isGuardError(g)) return g.response;
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return fail('Invalid request.'); }
  const title = String(body.title || '').trim().slice(0, 200);
  if (!title) return fail('Title is required.');
  const status = String(body.status || 'draft');
  if (!STATUSES.includes(status)) return fail('Choose a valid status.');
  const statusToUse = status === 'published' && g.user.role === 'author' ? 'draft' : status;

  let blocks;
  if (body.blocks !== undefined) {
    blocks = sanitizeBlocks(body.blocks);
    if (!blocks) return fail('Blocks must be an array.');
  } else {
    blocks = [{ type: 'pageHero', props: { eyebrow: 'Page', title, subtitle: '', image: '/assets/backgrounds/hero-volunteers.jpg', cta: { label: '', href: '' } } }];
  }

  let slug = slugify(String(body.slug || title));
  if (!slug) slug = `page-${Date.now()}`;
  let base = slug;
  let n = 2;
  while (all('SELECT id FROM pages WHERE slug = ?', slug).length) slug = `${base}-${n++}`;

  const res = run(
    "INSERT INTO pages (slug, title, eyebrow, excerpt, template, blocks, status, seo_title, seo_description) VALUES (?,?,?,?,?,?,?,?,?)",
    slug, title, String(body.eyebrow || '').slice(0, 200), String(body.excerpt || '').slice(0, 1000), 'page', JSON.stringify(blocks),
    statusToUse, String(body.seo_title || title).slice(0, 200), String(body.seo_description || '').slice(0, 500)
  );
  const id = Number(res.lastInsertRowid);
  logAudit(g.user, 'create', 'pages', id, title);
  return ok({ id, slug });
}
