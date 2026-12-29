import { NextRequest } from 'next/server';
import { get, run } from '@/lib/db';
import { RESOURCES } from '@/lib/resources';
import { clean, fail, guard, isGuardError, isEmail, ok, validateResourceData } from '@/lib/api';
import { hashPassword, logAudit, ROLE_LABELS, type Role } from '@/lib/auth';
import { slugify } from '@/lib/utils';
import { sanitizeHtml } from '@/lib/sanitize';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  const def = RESOURCES[resource];
  if (!def) return fail('Unknown module.', 404);
  const g = await guard(def.permission);
  if (isGuardError(g)) return g.response;
  const row = get(`SELECT * FROM ${def.table} WHERE id = ?`, Number(id));
  if (!row) return fail('Record not found.', 404);
  return ok({ row, def });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  const def = RESOURCES[resource];
  if (!def) return fail('Unknown module.', 404);
  const g = await guard(def.permission);
  if (isGuardError(g)) return g.response;
  const numericId = Number(id);
  const existing = get<Record<string, unknown>>(`SELECT * FROM ${def.table} WHERE id = ?`, numericId);
  if (!existing) return fail('Record not found.', 404);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return fail('Invalid request.'); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('Invalid request.');

  const editable = def.viewOnly ? def.fields.filter((f) => f.name === 'status') : def.fields.filter((f) => f.name !== 'password');
  const data = clean(body, editable);

  if (resource === 'posts' && typeof data.content === 'string') data.content = sanitizeHtml(data.content);

  const v = validateResourceData(editable, data, true);
  if (v.error) return fail(v.error);

  // Authors may submit for review but cannot publish or archive.
  if (g.user.role === 'author' && resource === 'posts') {
    const nextStatus = String(data.status || existing.status);
    if (!['draft', 'review'].includes(nextStatus)) {
      data.status = 'review';
    }
  }

  if (def.fields.some((f) => f.name === 'slug') && 'slug' in data) {
    let slug = slugify(String(data.slug || existing[def.titleField] || ''));
    if (!slug) slug = String(existing.slug || numericId);
    let base = slug;
    let n = 2;
    while (get(`SELECT id FROM ${def.table} WHERE slug = ? AND id != ?`, slug, numericId)) slug = `${base}-${n++}`;
    data.slug = slug;
  }

  if (resource === 'users') {
    const email = typeof data.email === 'string' ? data.email.toLowerCase() : undefined;
    if (email !== undefined) {
      if (!isEmail(email)) return fail('Enter a valid email address.');
      if (get('SELECT id FROM users WHERE email = ? AND id != ?', email, numericId)) return fail('A user with this email already exists.');
      data.email = email;
    }
    if ('role' in data && !(String(data.role) in ROLE_LABELS)) return fail('Choose a valid role.');
    if (numericId === g.user.id && Number(data.active) === 0) return fail('You cannot deactivate your own account.');
    // Never leave the CMS without an active Super Administrator.
    const wasActiveSuper = existing.role === 'super_admin' && Number(existing.active) === 1;
    const staysActiveSuper = (String(data.role ?? existing.role) === 'super_admin') && Number(data.active ?? existing.active) === 1;
    if (wasActiveSuper && !staysActiveSuper) {
      const others = get<{ c: number }>("SELECT COUNT(*) c FROM users WHERE role = 'super_admin' AND active = 1 AND id != ?", numericId)?.c || 0;
      if (others === 0) return fail('At least one active Super Administrator is required.');
    }
    if (body.password) {
      const pw = String(body.password);
      if (pw.length < 10) return fail('Password must be at least 10 characters.');
      data.password_hash = hashPassword(pw);
    }
  }

  const cols = Object.keys(data);
  if (cols.length) {
    const sets = cols.map((c) => `${c} = ?`).join(', ');
    run(`UPDATE ${def.table} SET ${sets} WHERE id = ?`, ...cols.map((c) => data[c]), numericId);
  }
  if ('updated_at' in existing) {
    run(`UPDATE ${def.table} SET updated_at = datetime('now') WHERE id = ?`, numericId);
  }
  logAudit(g.user, 'update', resource, numericId, String(data[def.titleField] || existing[def.titleField] || ''));
  return ok({ id: numericId });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  const def = RESOURCES[resource];
  if (!def) return fail('Unknown module.', 404);
  const g = await guard(def.permission);
  if (isGuardError(g)) return g.response;
  if (def.viewOnly) return fail('This module does not support deleting records.', 405);
  const numericId = Number(id);
  if (resource === 'users' && numericId === g.user.id) return fail('You cannot delete your own account.', 400);
  const existing = get<Record<string, unknown>>(`SELECT * FROM ${def.table} WHERE id = ?`, numericId);
  if (!existing) return fail('Record not found.', 404);
  if (resource === 'users' && existing.role === 'super_admin' && Number(existing.active) === 1) {
    const others = get<{ c: number }>("SELECT COUNT(*) c FROM users WHERE role = 'super_admin' AND active = 1 AND id != ?", numericId)?.c || 0;
    if (others === 0) return fail('At least one active Super Administrator is required.');
  }
  run(`DELETE FROM ${def.table} WHERE id = ?`, numericId);
  logAudit(g.user, 'delete', resource, numericId, String(existing[def.titleField] || ''));
  return ok({ id: numericId });
}

// Keep the Role type referenced for documentation of the valid role set.
export type _Roles = Role;
