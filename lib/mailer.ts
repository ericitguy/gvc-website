import { run } from './db';

interface MailInput {
  to: string;
  subject: string;
  body: string;
}

/**
 * Pluggable mail delivery.
 * - If RESEND_API_KEY is set, mail is sent through Resend (https://resend.com).
 * - Otherwise messages are stored in the `outbox` table (status "logged") so
 *   nothing is lost and administrators can see what would have been sent.
 */
export async function sendMail({ to, subject, body }: MailInput): Promise<{ status: string }> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM || 'Global Volunteers Corps <onboarding@resend.dev>';
  if (key && to) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to: [to], subject, text: body }),
      });
      const status = res.ok ? 'sent' : 'failed';
      run('INSERT INTO outbox (to_email, subject, body, status) VALUES (?,?,?,?)', to, subject, body, status);
      return { status };
    } catch {
      run('INSERT INTO outbox (to_email, subject, body, status) VALUES (?,?,?,?)', to, subject, body, 'failed');
      return { status: 'failed' };
    }
  }
  run('INSERT INTO outbox (to_email, subject, body, status) VALUES (?,?,?,?)', to || 'admin', subject, body, 'logged');
  return { status: 'logged' };
}

export async function notifyAdmin(subject: string, body: string, adminEmail: string) {
  if (!adminEmail) return;
  await sendMail({ to: adminEmail, subject, body });
}
