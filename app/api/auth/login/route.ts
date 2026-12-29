import { NextRequest, NextResponse } from 'next/server';
import { get } from '@/lib/db';
import { checkLoginRate, clearLoginFailures, createSession, recordLoginFailure, SESSION_COOKIE, verifyPassword } from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  let body: { email?: string; password?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 }); }
  const email = (body.email || '').trim().toLowerCase();
  const password = body.password || '';
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const key = `${ip}:${email}`;
  if (!checkLoginRate(key)) {
    return NextResponse.json({ ok: false, error: 'Too many attempts. Please wait 10 minutes.' }, { status: 429 });
  }
  const user = get<{ id: number; name: string; email: string; role: string; password_hash: string; active: number }>(
    'SELECT * FROM users WHERE email = ?', email
  );
  if (!user || !user.active || !verifyPassword(password, user.password_hash)) {
    recordLoginFailure(key);
    return NextResponse.json({ ok: false, error: 'Incorrect email or password.' }, { status: 401 });
  }
  clearLoginFailures(key);
  const { token, expires } = createSession(user.id);
  const res = NextResponse.json({ ok: true, data: { name: user.name, role: user.role } });
  // Secure flag only when the request itself is HTTPS (directly or behind a TLS proxy),
  // so the CMS also works on a plain-HTTP local preview of the production build.
  const isHttps = req.nextUrl.protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https';
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    expires: new Date(expires),
  });
  return res;
}
