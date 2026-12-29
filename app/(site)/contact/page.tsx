import type { Metadata } from 'next';
import { Mail, Phone, MapPin, Clock, Users, Handshake, Newspaper, FileText } from 'lucide-react';
import { ContactForm } from '@/components/site/Forms';
import { getSettings } from '@/lib/content';
import { getSessionUser, can } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Contact Global Volunteers Corps: First Floor, World Trade Center, Accra, Ghana. Email info@globalvolunteercorps.org or call +233 24 347 3922.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const s = getSettings();
  const user = await getSessionUser();
  const showAnalytics = user && can(user.role, 'dashboard');

  const departments = [
    { icon: Users, title: 'Volunteering', body: 'Applications, placements and volunteer support.', email: s.email },
    { icon: Handshake, title: 'Partnerships', body: 'Institutional, corporate and development partnerships.', email: s.email },
    { icon: Newspaper, title: 'Media and press', body: 'Media inquiries, interviews and press information.', email: s.email },
    { icon: FileText, title: 'Programmes and publications', body: 'Project information and document requests.', email: s.email },
  ];

  return (
    <>
      <section className="bg-ink-950">
        <div className="container-page py-20 sm:py-24">
          <p className="eyebrow-light"><span className="kicker-line" /> Contact</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-tight text-white sm:text-5xl">Talk to Global Volunteers Corps</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/70">For volunteering, partnerships, programmes or media enquiries, contact our team in Accra.</p>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.25fr]">
          <div>
            <p className="eyebrow"><span className="kicker-line" /> Official contact information</p>
            <h2 className="mt-3 display-md">Head office</h2>
            <div className="mt-8 space-y-5 text-base">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-brand-50 text-brand-600"><MapPin size={20} /></span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gold-600">Address</p>
                  <p className="mt-1 leading-relaxed text-ink-900">{s.addressLine1}<br />{s.addressLine2}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-brand-50 text-brand-600"><Mail size={20} /></span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gold-600">Email</p>
                  <a href={`mailto:${s.email}`} className="mt-1 block leading-relaxed text-ink-900 no-underline hover:text-brand-600">{s.email}</a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-brand-50 text-brand-600"><Phone size={20} /></span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gold-600">Telephone</p>
                  <a href={`tel:${s.phoneRaw}`} className="mt-1 block leading-relaxed text-ink-900 no-underline hover:text-brand-600">{s.phone}</a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-brand-50 text-brand-600"><Clock size={20} /></span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gold-600">Office hours</p>
                  <p className="mt-1 leading-relaxed text-ink-900">{s.officeHours}</p>
                </div>
              </div>
            </div>

            <div className="mt-10 rounded-sm border border-ink-900/10 bg-sand-50 p-6">
              <h3 className="font-display text-xl text-ink-900">Office location</h3>
              <div className="mt-4 overflow-hidden rounded-sm border border-ink-900/10">
                <iframe
                  title="Map showing the GVC office at the World Trade Center, Accra"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=-0.1815%2C5.5540%2C-0.1475%2C5.5760&layer=mapnik&marker=5.5650%2C-0.1645"
                  className="h-64 w-full"
                  loading="lazy"
                />
              </div>
              <a href="https://www.openstreetmap.org/?mlat=5.5650&mlon=-0.1645#map=16/5.5650/-0.1645" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs font-bold text-brand-600 underline">Open larger map</a>
            </div>

            {showAnalytics && (
              <div className="mt-8 rounded-sm border border-ink-900/10 bg-white p-5 text-sm">
                <p className="font-bold text-ink-900">Administrator note</p>
                <p className="mt-1 text-ink-700/75">The office map coordinates are approximate. Update them in <code>app/(site)/contact/page.tsx</code>, and review website analytics in the CMS dashboard.</p>
              </div>
            )}
          </div>

          <div>
            <div className="card p-6 sm:p-8">
              <p className="eyebrow"><span className="kicker-line" /> Send a message</p>
              <h2 className="mt-3 font-display text-2xl text-ink-900 sm:text-3xl">Contact form</h2>
              <p className="mt-2 text-sm text-ink-700/75">Messages are delivered to the GVC team and stored securely in the CMS.</p>
              <div className="mt-6"><ContactForm /></div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {departments.map((d) => (
                <div key={d.title} className="rounded-sm border border-ink-900/10 bg-sand-50 p-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-white text-brand-600"><d.icon size={18} /></span>
                  <h3 className="mt-3 font-display text-lg text-ink-900">{d.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-700/75">{d.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
