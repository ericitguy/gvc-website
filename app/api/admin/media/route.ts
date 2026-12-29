import { NextRequest } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { all, run } from '@/lib/db';
import { fail, guard, isGuardError, ok } from '@/lib/api';
import { logAudit } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// SVG uploads are intentionally not accepted: SVG can carry script and would be served
// from the same origin. Raster images and PDF only.
const ALLOWED_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'application/pdf': '.pdf',
};

/** Check the file signature so a renamed non-image cannot be uploaded. */
function signatureOk(mime: string, buf: Buffer): boolean {
  if (mime === 'image/jpeg') return buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mime === 'image/png') return buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (mime === 'image/gif') return buf.length > 6 && (buf.subarray(0, 6).toString('latin1') === 'GIF87a' || buf.subarray(0, 6).toString('latin1') === 'GIF89a');
  if (mime === 'image/webp') return buf.length > 12 && buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP';
  if (mime === 'application/pdf') return buf.length > 5 && buf.subarray(0, 5).toString('latin1') === '%PDF-';
  return false;
}

export async function GET(req: NextRequest) {
  const g = await guard('media');
  if (isGuardError(g)) return g.response;
  const q = req.nextUrl.searchParams.get('q')?.trim().slice(0, 100) || '';
  const category = req.nextUrl.searchParams.get('category')?.trim() || '';
  const where: string[] = [];
  const args: unknown[] = [];
  if (q) {
    where.push('(file LIKE ? OR alt LIKE ? OR caption LIKE ? OR title LIKE ?)');
    args.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (category) { where.push('category = ?'); args.push(category); }
  const rows = all(`SELECT * FROM media ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY id DESC`, ...args);
  return ok({ rows });
}

export async function POST(req: NextRequest) {
  const g = await guard('media');
  if (isGuardError(g)) return g.response;
  let form: FormData;
  try { form = await req.formData(); } catch { return fail('Invalid upload.'); }
  const file = form.get('file');
  if (!(file instanceof File)) return fail('No file provided.');
  if (file.size === 0) return fail('The file is empty.');
  if (file.size > 12 * 1024 * 1024) return fail('File is larger than 12 MB.');
  const mime = file.type || 'application/octet-stream';
  const ext = ALLOWED_MIME[mime];
  if (!ext) return fail('Unsupported file type. Allowed: JPG, PNG, WebP, GIF, PDF.');
  const buf = Buffer.from(await file.arrayBuffer());
  if (!signatureOk(mime, buf)) return fail('The file content does not match its type.');

  const now = new Date();
  const dir = path.join(process.cwd(), 'public', 'uploads', String(now.getFullYear()), String(now.getMonth() + 1).padStart(2, '0'));
  fs.mkdirSync(dir, { recursive: true });
  const base = (file.name || 'upload').replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'upload';
  const filename = `${base}-${crypto.randomBytes(4).toString('hex')}${ext}`;
  fs.writeFileSync(path.join(dir, filename), buf);
  const rel = `/uploads/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${filename}`;

  const alt = String(form.get('alt') || '').trim().slice(0, 300);
  const caption = String(form.get('caption') || '').trim().slice(0, 300);
  const category = String(form.get('category') || 'general').trim().slice(0, 40) || 'general';
  const title = String(form.get('title') || '').trim().slice(0, 200) || base.replace(/-/g, ' ');
  const res = run(
    'INSERT INTO media (file, category, alt, caption, title, bytes, mime) VALUES (?,?,?,?,?,?,?)',
    rel, category, alt || base.replace(/-/g, ' '), caption, title, buf.length, mime
  );
  const id = Number(res.lastInsertRowid);
  logAudit(g.user, 'upload', 'media', id, rel);
  return ok({ id, file: rel });
}
