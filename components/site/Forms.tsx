'use client';
import { useState } from 'react';
import { CheckCircle2, AlertCircle, Upload } from 'lucide-react';

function Success({ title, message, reference }: { title: string; message: string; reference?: string }) {
  return (
    <div className="rounded-sm border border-brand-200 bg-brand-50 p-7" role="status">
      <CheckCircle2 className="text-brand-600" size={28} />
      <h3 className="mt-3 font-display text-2xl text-ink-900">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-700/80">{message}</p>
      {reference && <p className="mt-3 inline-block rounded-sm bg-white px-3 py-1.5 text-xs font-bold tracking-wider text-brand-700">Reference: {reference}</p>}
    </div>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <p className="flex items-start gap-2 rounded-sm border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800" role="alert">
      <AlertCircle size={17} className="mt-0.5 shrink-0" /> {message}
    </p>
  );
}

const AREAS = [
  'Sustainable Development',
  'Education and Youth Empowerment',
  'Healthcare and Well-being',
  'Cultural Exchange and Global Understanding',
  'General / Other',
];

export function VolunteerForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending');
    setError('');
    const form = e.currentTarget;
    const fd = new FormData(form);
    try {
      const res = await fetch('/api/forms/volunteer', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Submission failed. Please try again.');
      setReference(data.data?.reference || '');
      setStatus('done');
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed.');
      setStatus('error');
    }
  }

  if (status === 'done') {
    return (
      <Success
        title="Application received"
        message="Thank you for applying to volunteer with Global Volunteers Corps. Our team will review your application and contact you about next steps. A confirmation email has been prepared for you."
        reference={reference}
      />
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2" noValidate={false}>
      <div>
        <label htmlFor="v-name" className="label">Full name *</label>
        <input id="v-name" name="fullName" required className="input" autoComplete="name" />
      </div>
      <div>
        <label htmlFor="v-email" className="label">Email *</label>
        <input id="v-email" name="email" type="email" required className="input" autoComplete="email" />
      </div>
      <div>
        <label htmlFor="v-phone" className="label">Telephone</label>
        <input id="v-phone" name="phone" type="tel" className="input" autoComplete="tel" />
      </div>
      <div>
        <label htmlFor="v-country" className="label">Country *</label>
        <input id="v-country" name="country" required className="input" autoComplete="country-name" />
      </div>
      <div>
        <label htmlFor="v-area" className="label">Area of interest *</label>
        <select id="v-area" name="areaOfInterest" required className="input" defaultValue="">
          <option value="" disabled>Select an area</option>
          {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="v-availability" className="label">Availability *</label>
        <select id="v-availability" name="availability" required className="input" defaultValue="">
          <option value="" disabled>Select availability</option>
          <option>Immediately</option>
          <option>Within 1 month</option>
          <option>Within 1–3 months</option>
          <option>Flexible / project-based</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="v-skills" className="label">Skills and qualifications</label>
        <textarea id="v-skills" name="skills" rows={3} className="input" placeholder="Tell us about the skills you would bring to a GVC project." />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="v-exp" className="label">Volunteer experience</label>
        <textarea id="v-exp" name="experience" rows={3} className="input" placeholder="Previous volunteering, community work or relevant experience." />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="v-motivation" className="label">Motivation statement *</label>
        <textarea id="v-motivation" name="motivation" rows={4} required className="input" placeholder="Why do you want to volunteer with Global Volunteers Corps?" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="v-cv" className="label">CV upload (optional, PDF/DOC/DOCX, max 5 MB)</label>
        <div className="flex items-center gap-3 rounded-sm border border-dashed border-ink-900/20 bg-sand-50 px-4 py-3">
          <Upload size={17} className="text-gold-600" />
          <input id="v-cv" name="cv" type="file" accept=".pdf,.doc,.docx,application/pdf" className="w-full text-sm" />
        </div>
      </div>
      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 text-sm leading-relaxed text-ink-700/85">
          <input type="checkbox" name="consent" value="1" required className="mt-1 h-4 w-4 rounded-sm border-ink-900/30 accent-brand-600" />
          <span>I consent to Global Volunteers Corps storing and processing the information in this application to review it and contact me. I have read the <a href="/privacy" className="font-semibold text-brand-600 underline">Privacy Policy</a>. *</span>
        </label>
      </div>
      {status === 'error' && <div className="sm:col-span-2"><ErrorBox message={error} /></div>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={status === 'sending'} className="btn-primary w-full sm:w-auto">
          {status === 'sending' ? 'Submitting…' : 'Submit application'}
        </button>
      </div>
    </form>
  );
}

export function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending');
    setError('');
    const form = e.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch('/api/forms/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Sending failed.');
      setReference(data.data?.reference || '');
      setStatus('done');
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sending failed.');
      setStatus('error');
    }
  }

  if (status === 'done') {
    return <Success title="Message sent" message="Thank you for contacting Global Volunteers Corps. Our team will respond shortly." reference={reference} />;
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="c-name" className="label">Name *</label>
        <input id="c-name" name="name" required className="input" autoComplete="name" />
      </div>
      <div>
        <label htmlFor="c-email" className="label">Email *</label>
        <input id="c-email" name="email" type="email" required className="input" autoComplete="email" />
      </div>
      <div>
        <label htmlFor="c-phone" className="label">Telephone</label>
        <input id="c-phone" name="phone" type="tel" className="input" autoComplete="tel" />
      </div>
      <div>
        <label htmlFor="c-dept" className="label">Department</label>
        <select id="c-dept" name="department" className="input" defaultValue="General enquiries">
          <option>General enquiries</option>
          <option>Volunteering</option>
          <option>Partnerships</option>
          <option>Programmes and projects</option>
          <option>Media and press</option>
          <option>Publications</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="c-subject" className="label">Subject</label>
        <input id="c-subject" name="subject" className="input" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="c-message" className="label">Message *</label>
        <textarea id="c-message" name="message" rows={5} required className="input" />
      </div>
      {status === 'error' && <div className="sm:col-span-2"><ErrorBox message={error} /></div>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={status === 'sending'} className="btn-primary">{status === 'sending' ? 'Sending…' : 'Send message'}</button>
      </div>
    </form>
  );
}

export function PartnershipForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending');
    setError('');
    const form = e.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch('/api/forms/partnership', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Sending failed.');
      setReference(data.data?.reference || '');
      setStatus('done');
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sending failed.');
      setStatus('error');
    }
  }

  if (status === 'done') {
    return <Success title="Partnership inquiry received" message="Thank you for your interest in partnering with Global Volunteers Corps. Our team will respond to your inquiry shortly." reference={reference} />;
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="p-org" className="label">Organisation *</label>
        <input id="p-org" name="organisation" required className="input" autoComplete="organization" />
      </div>
      <div>
        <label htmlFor="p-name" className="label">Contact name *</label>
        <input id="p-name" name="contactName" required className="input" autoComplete="name" />
      </div>
      <div>
        <label htmlFor="p-email" className="label">Email *</label>
        <input id="p-email" name="email" type="email" required className="input" autoComplete="email" />
      </div>
      <div>
        <label htmlFor="p-phone" className="label">Telephone</label>
        <input id="p-phone" name="phone" type="tel" className="input" autoComplete="tel" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="p-type" className="label">Partnership type</label>
        <select id="p-type" name="partnerType" className="input" defaultValue="Institutional">
          <option>Institutional</option>
          <option>Corporate</option>
          <option>Development partner</option>
          <option>Academic</option>
          <option>Community-based organisation</option>
          <option>Media</option>
          <option>Other</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="p-message" className="label">Proposed collaboration *</label>
        <textarea id="p-message" name="message" rows={5} required className="input" placeholder="Describe the collaboration you would like to explore with GVC." />
      </div>
      {status === 'error' && <div className="sm:col-span-2"><ErrorBox message={error} /></div>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={status === 'sending'} className="btn-primary">{status === 'sending' ? 'Sending…' : 'Submit inquiry'}</button>
      </div>
    </form>
  );
}
