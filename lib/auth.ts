import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { all, get, run } from './db';

export const SESSION_COOKIE = 'gvc_session';
const SESSION_DAYS = 7;

export type Role =
  | 'super_admin'
  | 'website_admin'
  | 'content_manager'
  | 'editor'
  | 'author'
  | 'volunteer_coordinator'
  | 'project_manager'
  | 'communications_officer';

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: 'Super Administrator',
  website_admin: 'Website Administrator',
  content_manager: 'Content Manager',
  editor: 'Editor',
  author: 'Author',
  volunteer_coordinator: 'Volunteer Coordinator',
  project_manager: 'Project Manager',
  communications_officer: 'Communications Officer',
};

// Resource-level permissions. `manage` = create/edit/delete, `view` = read submissions.
export const PERMISSIONS: Record<Role, string[]> = {
  super_admin: ['*'],
  website_admin: ['pages', 'media', 'menus', 'settings', 'seo', 'users', 'programs', 'projects', 'posts', 'leadership', 'events', 'publications', 'stories', 'partners', 'testimonials', 'opportunities', 'volunteers', 'inquiries', 'messages', 'subscribers', 'dashboard'],
  content_manager: ['pages', 'media', 'programs', 'projects', 'posts', 'leadership', 'events', 'publications', 'stories', 'partners', 'testimonials', 'opportunities', 'dashboard'],
  editor: ['pages', 'posts', 'stories', 'events', 'media', 'partners', 'testimonials', 'dashboard'],
  author: ['posts', 'media', 'dashboard'],
  volunteer_coordinator: ['volunteers', 'opportunities', 'subscribers', 'messages', 'dashboard'],
  project_manager: ['projects', 'programs', 'publications', 'media', 'dashboard'],
  communications_officer: ['posts', 'stories', 'events', 'media', 'partners', 'testimonials', 'publications', 'messages', 'subscribers', 'dashboard'],
};

export function can(role: string, resource: string): boolean {
  const perms = PERMISSIONS[role as Role] || [];
  if (perms.includes('*')) return true;
  return perms.includes(resource);
}

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export function hashPassword(pw: string) {
  return bcrypt.hashSync(pw, 10);
}

export function verifyPassword(pw: string, hash: string) {
  return bcrypt.compareSync(pw, hash);
}

function tokenHash(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function createSession(userId: number) {
  // Housekeeping: remove expired sessions so the table does not grow without limit.
  run('DELETE FROM sessions WHERE expires_at < ?', new Date().toISOString());
  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5).toISOString();
  run('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)', tokenHash(token), userId, expires);
  return { token, expires };
}

export function destroySession(token: string) {
  run('DELETE FROM sessions WHERE token = ?', tokenHash(token));
}

export function getUserBySession(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const row = get<{ id: number; name: string; email: string; role: Role; expires_at: string; active: number }>(
    `SELECT u.id, u.name, u.email, u.role, s.expires_at, u.active
     FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?`,
    tokenHash(token)
  );
  if (!row || !row.active) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) return null;
  return { id: row.id, name: row.name, email: row.email, role: row.role };
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  return getUserBySession(store.get(SESSION_COOKIE)?.value);
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new Error('UNAUTHORIZED');
  return user;
}

export async function requireRole(resource: string): Promise<SessionUser> {
  const user = await requireUser();
  if (!can(user.role, resource)) throw new Error('FORBIDDEN');
  return user;
}

export function logAudit(user: SessionUser | null, action: string, entity: string, entityId: string | number = '', details = '') {
  run(
    'INSERT INTO audit_logs (user_id, user_name, action, entity, entity_id, details) VALUES (?, ?, ?, ?, ?, ?)',
    user?.id ?? null,
    user?.name ?? 'system',
    action,
    entity,
    String(entityId),
    details
  );
}

// Simple in-memory login rate limiter
const attempts = new Map<string, { count: number; until: number }>();
export function checkLoginRate(key: string): boolean {
  const a = attempts.get(key);
  if (!a) return true;
  if (Date.now() > a.until) {
    attempts.delete(key);
    return true;
  }
  return a.count < 8;
}
export function recordLoginFailure(key: string) {
  const a = attempts.get(key);
  const now = Date.now();
  if (!a || now > a.until) attempts.set(key, { count: 1, until: now + 10 * 60 * 1000 });
  else a.count += 1;
}
export function clearLoginFailures(key: string) {
  attempts.delete(key);
}

export function listUsers() {
  return all<{ id: number; name: string; email: string; role: string; active: number; created_at: string }>(
    'SELECT id, name, email, role, active, created_at FROM users ORDER BY id'
  );
}
