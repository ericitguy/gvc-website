import { NextRequest, NextResponse } from 'next/server';
import { run } from '@/lib/db';
import { rateLimit } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (!rateLimit(`analytics:${ip}`, 120, 60 * 1000)) return NextResponse.json({ ok: true });
  let body: { path?: string; referrer?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const p = String(body.path || '/').split('?')[0].slice(0, 200);
  if (!p.startsWith('/') || p.startsWith('/admin')) return NextResponse.json({ ok: true });
  const ua = req.headers.get('user-agent') || '';
  const device = /mobile|android|iphone/i.test(ua) ? 'mobile' : /tablet|ipad/i.test(ua) ? 'tablet' : 'desktop';
  const country =
    req.headers.get('x-vercel-ip-country') ||
    req.headers.get('cf-ipcountry') ||
    req.headers.get('x-country') ||
    '';
  let referrer = String(body.referrer || '').slice(0, 200);
  try { if (referrer) referrer = new URL(referrer).hostname; } catch { referrer = ''; }
  if (referrer.includes('localhost') || referrer.includes('127.0.0.1')) referrer = '';
  run('INSERT INTO analytics_events (path, referrer, country, device) VALUES (?,?,?,?)', p, referrer, country.slice(0, 2), device);
  return NextResponse.json({ ok: true });
}
