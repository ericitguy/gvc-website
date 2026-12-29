import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ProgramCard, SectionHeader } from '@/components/site/Cards';
import Reveal from '@/components/site/Reveal';
import { getPrograms } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Our Work — Programmes',
  description: 'GVC programmes in sustainable development, education and youth empowerment, healthcare and well-being, and cultural exchange and global understanding.',
  alternates: { canonical: '/programs' },
};

export default function ProgramsPage() {
  const programs = getPrograms();
  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink-950">
        <div className="container-page relative py-20 sm:py-24">
          <p className="eyebrow-light"><span className="kicker-line" /> Our work</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-tight text-white sm:text-5xl lg:text-6xl">Programmes that address real community needs</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/70">GVC works across four focus areas. Each programme is delivered with communities, partner institutions and volunteers.</p>
        </div>
      </section>
      <section className="section bg-sand-50">
        <div className="container-page">
          <SectionHeader eyebrow="Focus areas" title="Our programmes" link={{ label: 'See projects', href: '/projects' }} />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {programs.map((p, i) => <Reveal key={p.id} delay={i * 0.05}><ProgramCard program={p} index={i} /></Reveal>)}
          </div>
          <div className="mt-14 rounded-sm bg-ink-950 p-8 text-white sm:p-12">
            <div className="max-w-2xl">
              <p className="eyebrow-light"><span className="kicker-line" /> Get involved</p>
              <h2 className="mt-3 font-display text-3xl font-medium text-white sm:text-4xl">Bring your skills to a GVC programme.</h2>
              <p className="mt-3 text-white/70">Volunteer on the ground in Ghana or contribute remotely to projects in your field.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/volunteer" className="btn-primary">Become a volunteer <ArrowRight size={15} /></Link>
                <Link href="/partnerships" className="btn-outline-light">Partner with us</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
