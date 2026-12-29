import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { guard, isGuardError, fail } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const g = await guard('volunteers');
  if (isGuardError(g)) return g.response;
  const name = req.nextUrl.searchParams.get('file') || '';
  if (!/^[0-9]+-[a-f0-9]+\.(pdf|doc|docx)$/.test(name)) return fail('Invalid file.', 400);
  const dir = path.join(process.cwd(), 'data', 'private-cv');
  const abs = path.join(dir, name);
  if (!abs.startsWith(dir) || !fs.existsSync(abs)) return fail('File not found.', 404);
  const buf = fs.readFileSync(abs);
  const ext = name.split('.').pop();
  const mime = ext === 'pdf' ? 'application/pdf' : ext === 'doc' ? 'application/msword' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  return new NextResponse(buf, {
    headers: {
      'Content-Type': mime,
      'Content-Disposition': `attachment; filename="candidate-cv.${ext}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
