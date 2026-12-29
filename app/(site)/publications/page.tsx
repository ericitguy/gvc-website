import type { Metadata } from 'next';
import Link from 'next/link';
import { Download, FileText, ArrowRight } from 'lucide-react';
import { getPublications } from '@/lib/content';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Publications and Reports',
  description: 'Reports, proposals, briefs and downloadable documents from Global Volunteers Corps.',
  alternates: { canonical: '/publications' },
};

export default function PublicationsPage() {
  const pubs = getPublications();
  return (
    <>
      <section className="bg-ink-950">
        <div className="container-page py-20 sm:py-24">
          <p className="eyebrow-light"><span className="kicker-line" /> Resources</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-tight text-white sm:text-5xl">Publications and reports</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/70">Project proposals, programme briefs and reports. Documents are available to download in PDF format.</p>
        </div>
      </section>
      <section className="section bg-sand-50">
        <div className="container-page grid gap-6 md:grid-cols-2">
          {pubs.map((p) => (
            <article key={p.id} className="card flex h-full flex-col p-7 sm:p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-sm bg-brand-50 text-brand-600"><FileText size={22} /></span>
              <p className="mt-5 text-[0.68rem] font-bold uppercase tracking-eyebrow text-gold-600">{p.type} · {formatDate(p.published_at)}</p>
              <h2 className="mt-2 font-display text-2xl font-medium leading-snug text-ink-900">{p.title}</h2>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-700/80">{p.description}</p>
              {p.file_url ? (
                <a href={p.file_url} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-brand-600 no-underline hover:text-brand-700">
                  <Download size={16} /> Download PDF
                </a>
              ) : (
                <Link href="/contact" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-brand-600 no-underline hover:text-brand-700">
                  Request a copy <ArrowRight size={15} />
                </Link>
              )}
            </article>
          ))}
          {pubs.length === 0 && <p className="text-ink-700/70">No publications have been uploaded yet.</p>}
        </div>
      </section>
    </>
  );
}
