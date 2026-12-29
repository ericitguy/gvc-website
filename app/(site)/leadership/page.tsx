import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { LeadershipCard, SectionHeader } from '@/components/site/Cards';
import Reveal from '@/components/site/Reveal';
import { getLeadership } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Leadership and Governance',
  description: 'Meet the Global Volunteers Corps executive team: President, Country Director – Ghana, Project Director, IT Director and International Relations Director.',
  alternates: { canonical: '/leadership' },
};

export default function LeadershipPage() {
  const leaders = getLeadership();
  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink-950">
        <div className="container-page relative py-20 sm:py-24">
          <p className="eyebrow-light"><span className="kicker-line" /> Leadership and governance</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-tight text-white sm:text-5xl lg:text-6xl">The executive team behind Global Volunteers Corps</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/70">Our leadership brings together experience in volunteerism, business, technology, sustainability and international relations.</p>
        </div>
      </section>
      <section className="section bg-sand-50">
        <div className="container-page">
          <SectionHeader eyebrow="Executive team" title="Leadership profiles" intro="Select “Read biography” to view each leader's full profile." />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {leaders.map((l, i) => <Reveal key={l.id} delay={i * 0.05}><LeadershipCard leader={l} /></Reveal>)}
          </div>
          <div className="mt-12 rounded-sm border border-ink-900/10 bg-white p-8">
            <h2 className="font-display text-2xl text-ink-900">Organisational structure</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-700/75">GVC is led by its President together with directors responsible for country operations, programmes, IT and sustainability, and international relations.</p>
            <Link href="/about/structure" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-600 no-underline hover:text-brand-700">View organisational structure <ArrowRight size={15} /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
