import { NextRequest } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { get, run } from '@/lib/db';
import { isEmail, ok, fail, rateLimit } from '@/lib/api';
import { getSettings } from '@/lib/content';
import { notifyAdmin, sendMail } from '@/lib/mailer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const str = (v: unknown, max = 5000) => String(v ?? '').trim().slice(0, max);

const AVAILABILITY = ['Immediately', 'Within 1 month', 'Within 1–3 months', 'Flexible / project-based'];

const CV_MIME: Record<string, { ext: string; ok: (b: Buffer) => boolean }> = {
  'application/pdf': { ext: '.pdf', ok: (b) => b.length > 5 && b.subarray(0, 5).toString('latin1') === '%PDF-' },
  'application/msword': { ext: '.doc', ok: (b) => b.length > 8 && b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0 },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { ext: '.docx', ok: (b) => b.length > 4 && b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04 },
};

export async function POST(req: NextRequest, { params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (!rateLimit(`form:${type}:${ip}`, 8, 15 * 60 * 1000)) {
    return fail('Too many submissions. Please try again later.', 429);
  }
  const settings = getSettings();
  const adminTo = settings.email || '';

  if (type === 'newsletter') {
    let body: Record<string, unknown>;
    try { body = await req.json(); } catch { return fail('Invalid request.'); }
    const email = str(body.email, 254).toLowerCase();
    if (!isEmail(email)) return fail('Enter a valid email address.');
    const existing = get<{ id: number; status: string }>('SELECT id, status FROM subscribers WHERE email = ?', email);
    if (existing) {
      if (existing.status !== 'subscribed') run("UPDATE subscribers SET status = 'subscribed' WHERE id = ?", existing.id);
      return ok({ message: 'You are subscribed.' });
    }
    run('INSERT INTO subscribers (email) VALUES (?)', email);
    await notifyAdmin('New newsletter subscriber', `New subscriber: ${email}`, adminTo);
    return ok({ message: 'Thank you. You are subscribed.' });
  }

  if (type === 'volunteer') {
    let data: Record<string, unknown> = {};
    let cvFile = '';
    let cvBuffer: Buffer | null = null;
    const ct = req.headers.get('content-type') || '';
    if (ct.includes('multipart/form-data')) {
      let form: FormData;
      try { form = await req.formData(); } catch { return fail('Invalid request.'); }
      for (const [k, v] of form.entries()) if (typeof v === 'string') data[k] = v;
      const cv = form.get('cv');
      if (cv instanceof File && cv.size > 0) {
        if (cv.size > 5 * 1024 * 1024) return fail('CV must be 5 MB or smaller.');
        const allowed = CV_MIME[cv.type];
        if (!allowed) return fail('CV must be a PDF, DOC or DOCX file.');
        const buf = Buffer.from(await cv.arrayBuffer());
        if (!allowed.ok(buf)) return fail('The CV file content does not match its type.');
        cvFile = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${allowed.ext}`;
        cvBuffer = buf;
      }
    } else {
      try { data = await req.json(); } catch { return fail('Invalid request.'); }
    }
    const fullName = str(data.fullName, 160);
    const email = str(data.email, 254).toLowerCase();
    const country = str(data.country, 100);
    const area = str(data.areaOfInterest, 160);
    const availability = str(data.availability, 100);
    const motivation = str(data.motivation, 4000);
    // ---- Validate all fields BEFORE anything is written to disk ----
    if (!fullName || fullName.length < 2) return fail('Please enter your full name.');
    if (!isEmail(email)) return fail('Please enter a valid email address.');
    if (!country) return fail('Please enter your country.');
    if (!area) return fail('Please select an area of interest.');
    if (!availability) return fail('Please select your availability.');
    if (!AVAILABILITY.includes(availability)) return fail('Please select a valid availability option.');
    if (!motivation || motivation.length < 20) return fail('Please write a short motivation statement (at least 20 characters).');
    const consent = data.consent === true || data.consent === 'true' || data.consent === '1' || data.consent === 'on' || data.consent === 1;
    if (!consent) return fail('Please confirm the consent and privacy acknowledgement.');

    if (cvFile && cvBuffer) {
      const dir = path.join(process.cwd(), 'data', 'private-cv');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, cvFile), cvBuffer);
    }

    const res = run(
      `INSERT INTO volunteer_applications (full_name, email, phone, country, area_of_interest, skills, experience, availability, motivation, cv_file, consent)
       VALUES (?,?,?,?,?,?,?,?,?,?,1)`,
      fullName, email, str(data.phone, 60), country, area, str(data.skills, 2000), str(data.experience, 2000), availability, motivation, cvFile
    );
    await notifyAdmin(
      'New volunteer application',
      `A new volunteer application was submitted.\n\nName: ${fullName}\nEmail: ${email}\nCountry: ${country}\nArea: ${area}\n\nView it in the CMS: /admin/volunteers`,
      adminTo
    );
    await sendMail({
      to: email,
      subject: 'Thank you for your volunteer application — Global Volunteers Corps',
      body: `Dear ${fullName},\n\nThank you for applying to volunteer with Global Volunteers Corps. Our team has received your application and will contact you about next steps.\n\nReference: GVC-V-${res.lastInsertRowid}\n\nWith appreciation,\nGlobal Volunteers Corps\n${settings.email} | ${settings.phone}`,
    });
    return ok({ message: 'Thank you. Your application has been received.', reference: `GVC-V-${res.lastInsertRowid}` });
  }

  if (type === 'partnership') {
    let body: Record<string, unknown>;
    try { body = await req.json(); } catch { return fail('Invalid request.'); }
    const organisation = str(body.organisation, 200);
    const contactName = str(body.contactName, 160);
    const email = str(body.email, 254).toLowerCase();
    const message = str(body.message, 4000);
    if (!organisation) return fail('Please enter your organisation name.');
    if (!contactName) return fail('Please enter a contact name.');
    if (!isEmail(email)) return fail('Please enter a valid email address.');
    if (!message || message.length < 10) return fail('Please describe your proposed partnership.');
    const res = run(
      'INSERT INTO partnership_inquiries (organisation, contact_name, email, phone, partner_type, message) VALUES (?,?,?,?,?,?)',
      organisation, contactName, email, str(body.phone, 60), str(body.partnerType, 100), message
    );
    await notifyAdmin('New partnership inquiry', `Organisation: ${organisation}\nContact: ${contactName} <${email}>\nType: ${str(body.partnerType, 100)}\n\n${message}\n\nView it in the CMS: /admin/inquiries`, adminTo);
    await sendMail({
      to: email,
      subject: 'We received your partnership inquiry — Global Volunteers Corps',
      body: `Dear ${contactName},\n\nThank you for your interest in partnering with Global Volunteers Corps. Our team has received your inquiry on behalf of ${organisation} and will respond shortly.\n\nReference: GVC-P-${res.lastInsertRowid}\n\nWith appreciation,\nGlobal Volunteers Corps\n${settings.email} | ${settings.phone}`,
    });
    return ok({ message: 'Thank you. Your partnership inquiry has been received.', reference: `GVC-P-${res.lastInsertRowid}` });
  }

  if (type === 'contact') {
    let body: Record<string, unknown>;
    try { body = await req.json(); } catch { return fail('Invalid request.'); }
    const name = str(body.name, 160);
    const email = str(body.email, 254).toLowerCase();
    const message = str(body.message, 5000);
    if (!name) return fail('Please enter your name.');
    if (!isEmail(email)) return fail('Please enter a valid email address.');
    if (!message || message.length < 10) return fail('Please enter a message.');
    const res = run(
      'INSERT INTO contact_messages (name, email, phone, department, subject, message) VALUES (?,?,?,?,?,?)',
      name, email, str(body.phone, 60), str(body.department, 100), str(body.subject, 200), message
    );
    await notifyAdmin('New contact message', `From: ${name} <${email}>\nDepartment: ${str(body.department, 100)}\nSubject: ${str(body.subject, 200)}\n\n${message}\n\nView it in the CMS: /admin/messages`, adminTo);
    await sendMail({
      to: email,
      subject: 'We received your message — Global Volunteers Corps',
      body: `Dear ${name},\n\nThank you for contacting Global Volunteers Corps. Our team has received your message and will respond shortly.\n\nReference: GVC-C-${res.lastInsertRowid}\n\nWith appreciation,\nGlobal Volunteers Corps\n${settings.email} | ${settings.phone}`,
    });
    return ok({ message: 'Thank you. Your message has been sent.', reference: `GVC-C-${res.lastInsertRowid}` });
  }

  return fail('Unknown form.', 404);
}
