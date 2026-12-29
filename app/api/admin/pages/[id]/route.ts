import { NextRequest } from 'next/server';
import { all, get, run } from '@/lib/db';
import { fail, guard, isGuardError, ok } from '@/lib/api';
import { logAudit } from '@/lib/auth';
import { BUILTIN_PAGE_SLUGS, slugify } from '@/lib/utils';
import { sanitizeBlocks } from '@/lib/blocks';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ALLOWED = ['title', 'slug', 'eyebrow', 'excerpt', 'template', 'status', 'seo_title', 'seo_description'];
const STATUSES = ['draft', 'review', 'approved', 'published', 'archived'];
const TEMPLATES = ['page'];
const MAX: Record<string, number> = { title: 200, slug: 200, eyebrow: 200, excerpt: 1000, template: 40, status: 40, seo_title: 200, seo_description: 500 };

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard('pages');
  if (isGuardError(g)) return g.response;
  const id = Number((await params).id);
  const row = get<Record<string, unknown>>('SELECT * FROM pages WHERE id = ?', id);
  if (!row) return fail('Page not found.', 404);
  const revisions = all('SELECT id, title, user_name, created_at FROM page_revisions WHERE page_id = ? ORDER BY id DESC LIMIT 15', id);
  return ok({ row, revisions });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard('pages');
  if (isGuardError(g)) return g.response;
  const id = Number((await params).id);
  const existing = get<Record<string, unknown>>('SELECT * FROM pages WHERE id = ?', id);
  if (!existing) return fail('Page not found.', 404);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return fail('Invalid request.'); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('Invalid request.');

  // ---- Validate everything before writing anything (so a failed request leaves no stray revision) ----
  const updates: Record<string, unknown> = {};
  for (const key of ALLOWED) {
    if (key in body && typeof body[key] === 'string') updates[key] = (body[key] as string).trim().slice(0, MAX[key] || 500);
  }
  if ('blocks' in body) {
    const blocks = sanitizeBlocks(body.blocks);
    if (!blocks) return fail('Blocks must be an array.');
    updates.blocks = JSON.stringify(blocks);
  }
  if ('status' in body) {
    if (!STATUSES.includes(String(updates.status))) return fail('Choose a valid status.');
    if (g.user.role === 'author' && !['draft', 'review'].includes(String(updates.status))) return fail('Authors can save drafts or submit for review only.');
  }
  if ('template' in body && !TEMPLATES.includes(String(updates.template))) updates.template = String(existing.template || 'page');
  if ('slug' in body) {
    let slug = slugify(String(updates.slug || existing.slug || ''));
    if (!slug || slug === String(existing.slug)) {
      delete updates.slug;
    } else if (BUILTIN_PAGE_SLUGS.includes(String(existing.slug))) {
      return fail('The URL of a built-in page cannot be changed. Create a new page instead.');
    } else {
      let base = slug;
      let n = 2;
      while (get('SELECT id FROM pages WHERE slug = ? AND id != ?', slug, id)) slug = `${base}-${n++}`;
      updates.slug = slug;
    }
  }
  if ('title' in body && !updates.title) return fail('Title is required.');

  const cols = Object.keys(updates);
  if (cols.length) {
    // Snapshot the current version only now that the request is known to be valid.
    run('INSERT INTO page_revisions (page_id, title, blocks, user_id, user_name) VALUES (?,?,?,?,?)', id, existing.title, existing.blocks, g.user.id, g.user.name);
    run(`UPDATE pages SET ${cols.map((c) => `${c} = ?`).join(', ')}, updated_at = datetime('now') WHERE id = ?`, ...cols.map((c) => updates[c]), id);
  }
  logAudit(g.user, 'update', 'pages', id, String(updates.title || existing.title));
  return ok({ id, slug: updates.slug || existing.slug });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  // Restore a revision
  const g = await guard('pages');
  if (isGuardError(g)) return g.response;
  const id = Number((await params).id);
  let body: { restoreRevision?: number };
  try { body = await req.json(); } catch { return fail('Invalid request.'); }
  if (!body.restoreRevision) return fail('No revision specified.');
  const rev = get<{ title: string; blocks: string }>('SELECT title, blocks FROM page_revisions WHERE id = ? AND page_id = ?', body.restoreRevision, id);
  if (!rev) return fail('Revision not found.', 404);
  const existing = get<Record<string, unknown>>('SELECT * FROM pages WHERE id = ?', id);
  if (!existing) return fail('Page not found.', 404);
  const safeBlocks = sanitizeBlocks(JSON.parse(rev.blocks || '[]') as unknown);
  run('INSERT INTO page_revisions (page_id, title, blocks, user_id, user_name) VALUES (?,?,?,?,?)', id, existing.title, existing.blocks, g.user.id, g.user.name);
  run("UPDATE pages SET title = ?, blocks = ?, updated_at = datetime('now') WHERE id = ?", rev.title, JSON.stringify(safeBlocks || []), id);
  logAudit(g.user, 'restore', 'pages', id, `revision ${body.restoreRevision}`);
  return ok({ id });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard('pages');
  if (isGuardError(g)) return g.response;
  const id = Number((await params).id);
  const existing = get<{ title: string; slug: string }>('SELECT title, slug FROM pages WHERE id = ?', id);
  if (!existing) return fail('Page not found.', 404);
  if (BUILTIN_PAGE_SLUGS.includes(existing.slug)) return fail('Built-in pages cannot be deleted. You can unpublish them by setting the status to draft.', 400);
  run('DELETE FROM page_revisions WHERE page_id = ?', id);
  run('DELETE FROM pages WHERE id = ?', id);
  logAudit(g.user, 'delete', 'pages', id, existing.title);
  return ok({ id });
}
