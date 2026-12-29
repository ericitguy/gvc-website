import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';

// Next.js only serves files that were in `public/` at build time. Media uploaded through
// the CMS at runtime is stored in `public/uploads/` and must be streamed by this route.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
};

function notFound() {
  return new NextResponse('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segs } = await params;
  if (!Array.isArray(segs) || segs.length === 0 || segs.length > 4) return notFound();
  for (const s of segs) {
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(s) || s === '.' || s === '..') return notFound();
  }
  const root = path.resolve(process.cwd(), 'public', 'uploads');
  const abs = path.resolve(root, ...segs);
  if (abs !== root && !abs.startsWith(root + path.sep)) return notFound();
  const ext = path.extname(abs).toLowerCase();
  const mime = MIME[ext];
  if (!mime) return notFound();
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) return notFound();
  const buf = fs.readFileSync(abs);
  const headers: Record<string, string> = {
    'Content-Type': mime,
    'Content-Length': String(buf.length),
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  };
  if (ext === '.pdf') headers['Content-Disposition'] = `inline; filename="${path.basename(abs)}"`;
  return new NextResponse(new Uint8Array(buf), { status: 200, headers });
}
