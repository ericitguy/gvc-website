import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, FileText, Download } from 'lucide-react';
import { SectionHeader, StoryCard, EventCard } from '@/components/site/Cards';
import Reveal from '@/components/site/Reveal';
import { getSettings, getStories, getPublications, getEvents, getProjects } from '@/lib/content';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Our Impact',
  description: 'Impact stories, community outcomes, reports and achievements of Global Volunteers Corps in Ghana.',
  alternates: { canonical: '/impact' },
};

export default function ImpactPage() {
  const s = getSettings();
  const stories = getStories();
  const publications = getPublications();
  const events = getEvents();
  const projects = getProjects();

  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink-950">
        <div className="container-page relative py-20 sm:py-28">
          <p className="eyebrow-light"><span className="kicker-line" /> Our impact</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-medium leading-tight text-white sm:text-5xl lg:text-6xl">Stories of communities, volunteers and outcomes</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">GVC documents its work through community stories, project outcomes, reports and publications.</p>
        </div>
      </section>

      <section className="border-b border-ink-900/10 bg-sand-50">
        <div className="container-page grid grid-cols-2 gap-6 py-10 lg:grid-cols-4">
          {[
            { value: String(projects.length), label: 'Documented projects and initiatives' },
            { value: String(stories.length), label: 'Impact stories published' },
            { value: String(publications.length), label: 'Reports and publications' },
            { value: s.founded, label: 'Working in communities since' },
          ].map((x) => (
            <div key={x.label}>
              <p className="font-display text-4xl font-medium text-brand-600 sm:text-5xl">{x.value}</p>
              <p className="mt-1.5 text-sm font-semibold text-ink-700/80">{x.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page">
          <SectionHeader eyebrow="Impact stories" title="Community and programme stories" intro="Each story is based on GVC's published reporting from the field." />
          <div className="grid gap-8 md:grid-cols-3">
            {stories.map((st, i) => <Reveal key={st.id} delay={i * 0.05}><StoryCard story={st} /></Reveal>)}
          </div>
        </div>
      </section>

      <section className="section bg-sand-50">
        <div className="container-page">
          <SectionHeader eyebrow="Reports and publications" title="Read the detail" link={{ label: 'All publications', href: '/publications' }} />
          <div className="grid gap-6 md:grid-cols-2">
            {publications.map((p) => (
              <article key={p.id} className="card flex h-full flex-col p-7">
                <span className="flex h-11 w-11 items-center justify-center rounded-sm bg-brand-50 text-brand-600"><FileText size={20} /></span>
                <p className="mt-4 text-[0.68rem] font-bold uppercase tracking-eyebrow text-gold-600">{p.type} · {formatDate(p.published_at)}</p>
                <h3 className="mt-2 font-display text-2xl font-medium text-ink-900">{p.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-700/80">{p.description}</p>
                {p.file_url ? (
                  <a href={p.file_url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-600 no-underline hover:text-brand-700"><Download size={15} /> Download document</a>
                ) : (
                  <Link href="/contact" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-600 no-underline hover:text-brand-700">Request a copy <ArrowRight size={15} /></Link>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page">
          <SectionHeader eyebrow="Events" title="Recent activities" link={{ label: 'All events', href: '/events' }} />
          <div className="grid gap-6">
            {events.slice(0, 3).map((e) => <EventCard key={e.id} event={e} />)}
          </div>
        </div>
      </section>
    </>
  );
}
