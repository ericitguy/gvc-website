import type { Metadata } from 'next';
import Link from 'next/link';
import { ProjectCard, SectionHeader } from '@/components/site/Cards';
import Reveal from '@/components/site/Reveal';
import { getPrograms, getProjects } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'GVC projects in Ghana: medical outreach in the Volta Region, the Agomeda Digital Literacy Drive, NAEFOP and the Ghana Diaspora Volunteerism Initiative.',
  alternates: { canonical: '/projects' },
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ country?: string; program?: string; status?: string; year?: string }>;
}) {
  const sp = await searchParams;
  const all = getProjects();
  const programs = getPrograms();
  const countries = Array.from(new Set(all.map((p) => p.country).filter(Boolean)));
  const statuses = Array.from(new Set(all.map((p) => p.status).filter(Boolean)));
  const years = Array.from(new Set(all.map((p) => (p.start_date || '').slice(0, 4)).filter(Boolean))).sort().reverse();
  const projects = getProjects({ country: sp.country, program: sp.program, status: sp.status, year: sp.year });
  const hasFilter = !!(sp.country || sp.program || sp.status || sp.year);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink-950">
        <div className="container-page relative py-20 sm:py-24">
          <p className="eyebrow-light"><span className="kicker-line" /> Project portfolio</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-tight text-white sm:text-5xl lg:text-6xl">Projects and initiatives</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/70">Every GVC project is documented with its location, objectives, activities, beneficiaries and outcomes.</p>
        </div>
      </section>

      <section className="section bg-sand-50">
        <div className="container-page">
          <form method="get" className="mb-10 grid gap-4 rounded-sm border border-ink-900/10 bg-white p-5 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label htmlFor="f-country" className="label">Country</label>
              <select id="f-country" name="country" defaultValue={sp.country || ''} className="input">
                <option value="">All countries</option>
                {countries.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="f-program" className="label">Programme</label>
              <select id="f-program" name="program" defaultValue={sp.program || ''} className="input">
                <option value="">All programmes</option>
                {programs.map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="f-status" className="label">Status</label>
              <select id="f-status" name="status" defaultValue={sp.status || ''} className="input">
                <option value="">All statuses</option>
                {statuses.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="f-year" className="label">Year</label>
              <select id="f-year" name="year" defaultValue={sp.year || ''} className="input">
                <option value="">All years</option>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button type="submit" className="btn-navy flex-1 !px-4">Filter</button>
              {hasFilter && <Link href="/projects" className="btn-ghost !px-3">Reset</Link>}
            </div>
          </form>

          <SectionHeader eyebrow="Portfolio" title={hasFilter ? `${projects.length} project${projects.length === 1 ? '' : 's'} found` : 'All projects'} />
          {projects.length === 0 ? (
            <div className="rounded-sm border border-dashed border-ink-900/20 bg-white p-10 text-center">
              <p className="font-display text-2xl text-ink-900">No projects match these filters.</p>
              <p className="mt-2 text-sm text-ink-700/70">Try another combination, or <Link href="/projects" className="font-semibold text-brand-600 underline">reset the filters</Link>.</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((p, i) => <Reveal key={p.id} delay={i * 0.04}><ProjectCard project={p} /></Reveal>)}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
