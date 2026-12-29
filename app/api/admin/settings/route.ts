import { NextRequest } from 'next/server';
import { all, run } from '@/lib/db';
import { fail, guard, isGuardError, ok } from '@/lib/api';
import { logAudit } from '@/lib/auth';
import { safeLink } from '@/lib/sanitize';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_VALUE = 200000;

/** Keep header menu items but drop unsafe link targets. */
function cleanMenu(value: unknown): unknown {
  let menu: unknown = value;
  if (typeof menu === 'string') { try { menu = JSON.parse(menu); } catch { return []; } }
  if (!Array.isArray(menu)) return [];
  return menu
    .filter((it) => it && typeof it === 'object')
    .slice(0, 12)
    .map((it) => {
      const o = it as Record<string, unknown>;
      const children = Array.isArray(o.children) ? o.children : [];
      return {
        label: String(o.label ?? '').trim().slice(0, 60),
        href: safeLink(String(o.href ?? '')) || '/',
        children: children.filter((c) => c && typeof c === 'object').slice(0, 12).map((c) => {
          const ch = c as Record<string, unknown>;
          return { label: String(ch.label ?? '').trim().slice(0, 60), href: safeLink(String(ch.href ?? '')) || '/', desc: String(ch.desc ?? '').trim().slice(0, 140) };
        }),
      };
    });
}

/** Social URLs must be full http(s) URLs; empty entries are kept empty (hidden in footer). */
function cleanSocial(value: unknown): Record<string, string> {
  let obj: unknown = value;
  if (typeof obj === 'string') { try { obj = JSON.parse(obj); } catch { obj = {}; } }
  const out: Record<string, string> = {};
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      if (!/^[a-z0-9_]{1,20}$/i.test(k)) continue;
      const s = String(v ?? '').trim().slice(0, 300);
      out[k] = /^https?:\/\/[^\s]+$/i.test(s) ? s : '';
    }
  }
  return out;
}

export async function GET() {
  const g = await guard('settings');
  if (isGuardError(g)) return g.response;
  const rows = all<{ key: string; value: string }>('SELECT key, value FROM settings ORDER BY key');
  return ok({ settings: rows });
}

export async function PATCH(req: NextRequest) {
  const g = await guard('settings');
  if (isGuardError(g)) return g.response;
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return fail('Invalid request.'); }
  const entries = Object.entries(body || {});
  if (!entries.length) return fail('No settings provided.');
  for (const [k] of entries) if (!/^[a-zA-Z0-9_]{1,60}$/.test(k)) return fail('Invalid setting key.');

  // Validate special keys before writing anything.
  const prepared: [string, string][] = [];
  for (const [k, v] of entries) {
    let value: unknown = v;
    if (k === 'headerMenu') value = cleanMenu(v);
    else if (k === 'social') value = cleanSocial(v);
    const text = typeof value === 'string' ? value : JSON.stringify(value);
    if (text.length > MAX_VALUE) return fail(`Setting "${k}" is too long.`);
    prepared.push([k, text]);
  }
  for (const [k, text] of prepared) run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', k, text);
  logAudit(g.user, 'update', 'settings', '', entries.map(([k]) => k).join(', '));
  return ok({ updated: entries.length });
}
