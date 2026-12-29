import { NextRequest } from 'next/server';
import { all, get, run } from '@/lib/db';
import { RESOURCES } from '@/lib/resources';
import { clean, fail, guard, isGuardError, isEmail, ok, validateResourceData } from '@/lib/api';
import { hashPassword, logAudit, ROLE_LABELS } from '@/lib/auth';
import { slugify } from '@/lib/utils';
import { sanitizeHtml } from '@/lib/sanitize';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, { params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  const def = RESOURCES[resource];
  if (!def) return fail('Unknown module.', 404);
  const g = await guard(def.permission);
  if (isGuardError(g)) return g.response;

  const q = req.nextUrl.searchParams.get('q')?.trim().slice(0, 100) || '';
  const status = req.nextUrl.searchParams.get('status')?.trim() || '';
  const where: string[] = [];
  const args: unknown[] = [];
  if (q && def.search.length) {
    where.push('(' + def.search.map((c) => `${c} LIKE ?`).join(' OR ') + ')');
    def.search.forEach(() => args.push(`%${q}%`));
  }
  if (status && def.fields.some((f) => f.name === 'status')) {
    where.push('status = ?');
    args.push(status);
  }
  const sql = `SELECT * FROM ${def.table} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${def.orderBy}`;
  const rows = all(sql, ...args);
  return ok({ rows, def });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  const def = RESOURCES[resource];
  if (!def) return fail('Unknown module.', 404);
  const g = await guard(def.permission);
  if (isGuardError(g)) return g.response;
  if (def.viewOnly) return fail('This module does not support creating records.', 405);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return fail('Invalid request.'); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('Invalid request.');

  const editable = def.fields.filter((f) => f.name !== 'password');
  const data = clean(body, editable);

  // Rich-text fields are sanitised on save (defence in depth: also sanitised on render).
  if (resource === 'posts' && typeof data.content === 'string') data.content = sanitizeHtml(data.content);

  const v = validateResourceData(editable, data, false);
  if (v.error) return fail(v.error);

  // Authors may create drafts or submit for review, but cannot publish directly.
  if (g.user.role === 'author' && resource === 'posts' && data.status && !['draft', 'review'].includes(String(data.status))) {
    data.status = 'draft';
  }

  // slug generation
  if (def.fields.some((f) => f.name === 'slug')) {
    let slug = slugify(String(data.slug || '') || String(body[def.titleField] || ''));
    if (!slug) slug = `${resource}-${Date.now()}`;
    let base = slug;
    let n = 2;
    while (get(`SELECT id FROM ${def.table} WHERE slug = ?`, slug)) slug = `${base}-${n++}`;
    data.slug = slug;
  }

  if (resource === 'users') {
    const name = String(data.name || '');
    const email = String(data.email || '').toLowerCase();
    const password = String(body.password || '');
    const role = String(data.role || 'author');
    if (!name || !email || !password) return fail('Name, email and password are required.');
    if (!isEmail(email)) return fail('Enter a valid email address.');
    if (!(role in ROLE_LABELS)) return fail('Choose a valid role.');
    if (password.length < 10) return fail('Password must be at least 10 characters.');
    if (get('SELECT id FROM users WHERE email = ?', email)) return fail('A user with this email already exists.');
    const res = run('INSERT INTO users (name, email, password_hash, role, active) VALUES (?,?,?,?,?)', name, email, hashPassword(password), role, data.active ?? 1);
    logAudit(g.user, 'create', 'users', Number(res.lastInsertRowid), `${name} (${role})`);
    return ok({ id: Number(res.lastInsertRowid) });
  }

  // sensible defaults
  if (def.fields.some((f) => f.name === 'published_at') && !data.published_at) data.published_at = new Date().toISOString().slice(0, 10);
  if (def.fields.some((f) => f.name === 'status') && !data.status) {
    data.status = def.fields.find((f) => f.name === 'status')?.options?.[0] || 'draft';
  }
  if (resource === 'projects' && data.cover && !data.gallery) data.gallery = data.cover;

  const cols = Object.keys(data);
  const res = run(`INSERT INTO ${def.table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`, ...cols.map((c) => data[c]));
  const id = Number(res.lastInsertRowid);
  logAudit(g.user, 'create', resource, id, String(data[def.titleField] || ''));
  return ok({ id });
}
