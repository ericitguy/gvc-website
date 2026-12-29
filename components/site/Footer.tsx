import Link from 'next/link';
import { Mail, Phone, MapPin, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import NewsletterForm from './NewsletterForm';
import { getSettings } from '@/lib/content';

export default function Footer() {
  const s = getSettings();
  const socials = Object.entries(s.social || {}).filter(([, v]) => v);
  const year = new Date().getFullYear();

  const cols: { title: string; links: { label: string; href: string }[] }[] = [
    {
      title: 'Organisation',
      links: [
        { label: 'About GVC', href: '/about' },
        { label: 'Our History', href: '/about/history' },
        { label: 'Mission & Vision', href: '/about/mission-vision' },
        { label: 'Leadership', href: '/leadership' },
        { label: 'Global Presence', href: '/about/global-presence' },
      ],
    },
    {
      title: 'Our Work',
      links: [
        { label: 'Programmes', href: '/programs' },
        { label: 'Projects', href: '/projects' },
        { label: 'Impact Stories', href: '/impact' },
        { label: 'Publications', href: '/publications' },
        { label: 'Events', href: '/events' },
      ],
    },
    {
      title: 'Get Involved',
      links: [
        { label: 'Volunteer', href: '/volunteer' },
        { label: 'Partnerships', href: '/partnerships' },
        { label: 'Support GVC', href: '/support' },
        { label: 'Newsroom', href: '/news' },
        { label: 'Contact', href: '/contact' },
      ],
    },
  ];

  return (
    <footer className="bg-ink-950 text-white">
      <div className="container-page grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          <div className="inline-flex rounded-sm bg-white px-4 py-3.5 shadow-lift">
            <Image src="/assets/brand/gvc-logo.png" alt="Global Volunteers Corps" width={769} height={498} className="h-28 w-auto" />
          </div>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/65">{s.footerNote}</p>
          <div className="mt-7 space-y-2.5 text-sm text-white/75">
            <p className="flex items-start gap-3"><MapPin size={16} className="mt-0.5 shrink-0 text-gold-300" /> {s.addressLine1}, {s.addressLine2}</p>
            <a href={`mailto:${s.email}`} className="flex items-center gap-3 no-underline hover:text-white"><Mail size={16} className="shrink-0 text-gold-300" /> {s.email}</a>
            <a href={`tel:${s.phoneRaw}`} className="flex items-center gap-3 no-underline hover:text-white"><Phone size={16} className="shrink-0 text-gold-300" /> {s.phone}</a>
          </div>
          {socials.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-3">
              {socials.map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-sm border border-white/15 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-white/80 no-underline hover:border-gold-300 hover:text-gold-200">
                  {name} <ArrowUpRight size={12} />
                </a>
              ))}
            </div>
          )}
        </div>

        {cols.map((col) => (
          <div key={col.title} className="lg:col-span-2">
            <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-gold-300">{col.title}</h2>
            <ul className="space-y-2.5 text-sm">
              {col.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="text-white/70 no-underline transition-colors hover:text-white">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="lg:col-span-2">
          <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-gold-300">Newsletter</h2>
          <p className="mb-4 text-sm leading-relaxed text-white/65">{s.newsletterBlurb}</p>
          <NewsletterForm variant="dark" />
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-start justify-between gap-3 py-6 text-xs text-white/50 sm:flex-row sm:items-center">
          <p>© {year} {s.legalName}. All rights reserved. Established {s.founded}.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy" className="no-underline hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="no-underline hover:text-white">Terms and Conditions</Link>
            <Link href="/about/global-presence" className="no-underline hover:text-white">Global Presence</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
