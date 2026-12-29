import { NextRequest } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { get, run } from '@/lib/db';
import { fail, guard, isGuardError, ok } from '@/lib/api';
import { logAudit } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard('media');
  if (isGuardError(g)) return g.response;
  const id = Number((await params).id);
  const existing = get<Record<string, unknown>>('SELECT * FROM media WHERE id = ?', id);
  if (!existing) return fail('Media not found.', 404);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return fail('Invalid request.'); }
  const allowed = ['alt', 'caption', 'title', 'category', 'file'];
  const updates: Record<string, unknown> = {};
  for (const k of allowed) if (k in body && typeof body[k] === 'string') updates[k] = (body[k] as string).trim();
  if (updates.file && !/^(\/assets\/|\/uploads\/|https?:\/\/)/.test(String(updates.file))) return fail('Invalid file path.');
  const cols = Object.keys(updates);
  if (cols.length) run(`UPDATE media SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`, ...cols.map((c) => updates[c]), id);
  logAudit(g.user, 'update', 'media', id, String(updates.file || existing.file));
  return ok({ id });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard('media');
  if (isGuardError(g)) return g.response;
  const id = Number((await params).id);
  const existing = get<{ file: string }>('SELECT file FROM media WHERE id = ?', id);
  if (!existing) return fail('Media not found.', 404);
  run('DELETE FROM media WHERE id = ?', id);
  // Only delete files uploaded at runtime; migrated assets stay on disk for safety.
  if (existing.file.startsWith('/uploads/')) {
    const abs = path.join(process.cwd(), 'public', existing.file.replace(/^\//, ''));
    const uploadsRoot = path.join(process.cwd(), 'public', 'uploads');
    if (abs.startsWith(uploadsRoot) && fs.existsSync(abs)) {
      try { fs.unlinkSync(abs); } catch { /* ignore */ }
    }
  }
  logAudit(g.user, 'delete', 'media', id, existing.file);
  return ok({ id });
}
