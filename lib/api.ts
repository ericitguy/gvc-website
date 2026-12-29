import { NextResponse } from 'next/server';
import { getSessionUser, can, type SessionUser } from './auth';

export { clean, isEmail, rateLimit, validateResourceData } from './validate';

export function ok(data: unknown, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}
export function fail(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export async function guard(resource: string): Promise<{ user: SessionUser } | { response: NextResponse }> {
  const user = await getSessionUser();
  if (!user) return { response: fail('Not signed in.', 401) };
  if (!can(user.role, resource)) return { response: fail('You do not have permission to access this area.', 403) };
  return { user };
}

export function isGuardError(g: { user: SessionUser } | { response: NextResponse }): g is { response: NextResponse } {
  return 'response' in g;
}
