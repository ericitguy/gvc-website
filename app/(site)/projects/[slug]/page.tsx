import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, MapPin, CalendarDays, Building2, CheckCircle2, Target, Users } from 'lucide-react';
import { SectionHeader, StoryCard } from '@/components/site/Cards';
import Reveal from '@/components/site/Reveal';
import { getProject, getProjects, getStories, parseLines } from '@/lib/content';
import { formatDate, jsonLdString, statusLabel } from '@/lib/utils';
import { metaDescription, metaTitle } from '@/lib/seo';

export async function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return { title: 'Project not found' };
  const description = metaDescription(p.summary, `${p.name} — a Global Volunteers Corps project in ${p.location || p.country}.`);
  return {
    title: metaTitle(p.name),
    description,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { title: p.name, description, images: p.cover ? [p.cover] : [] },
  };
}

function CheckList({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="mb-9">
      <h2 className="mb-4 font-display text-2xl font-medium text-ink-900">{title}</h2>
      <ul className="space-y-3">
        {items.map((it, i) => (
          <li key={i} className="flex items-start gap-3 text-base leading-relaxed text-ink-700/85">
            <CheckCircle2 size={18} className="mt-1 shrink-0 text-gold-500" /> <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const gallery = parseLines(project.gallery);
  const indicators = parseLines(project.indicators);
  const relatedStories = getStories().filter((s) => s.related_post || s.kind);
  const jsonLd = { '@context': 'https://schema.org', '@type': 'Project', name: project.name, description: project.summary, locationCreated: project.location, startDate: project.start_date || undefined, endDate: project.end_date || undefined };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <section className="relative isolate overflow-hidden bg-ink-950">
        {project.cover && (
          <>
            <Image src={project.cover} alt="" fill priority sizes="100vw" className="object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/80 to-ink-950/30" aria-hidden="true" />
          </>
        )}
        <div className="container-page relative py-20 sm:py-28">
          <Link href="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-white/70 no-underline hover:text-white"><ArrowLeft size={15} /> All projects</Link>
          <p className="eyebrow-light mt-8"><span className="kicker-line" /> {statusLabel(project.status)} · {project.country}</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-medium leading-tight text-white sm:text-5xl lg:text-6xl">{project.name}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{project.summary}</p>
          <dl className="mt-9 flex flex-wrap gap-x-10 gap-y-4 text-sm text-white/75">
            <div className="flex items-center gap-2"><MapPin size={16} className="text-gold-300" /><dt className="sr-only">Location</dt><dd>{project.location}</dd></div>
            <div className="flex items-center gap-2"><CalendarDays size={16} className="text-gold-300" /><dt className="sr-only">Period</dt><dd>{formatDate(project.start_date)}{project.end_date ? ` – ${formatDate(project.end_date)}` : ' – ongoing'}</dd></div>
            {project.partners && <div className="flex items-center gap-2"><Building2 size={16} className="text-gold-300" /><dt className="sr-only">Partners</dt><dd className="max-w-md">{project.partners}</dd></div>}
          </dl>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="eyebrow"><span className="kicker-line" /> Project description</p>
            <div className="prose-gvc mt-5">
              {project.description.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <div className="mt-10">
              <CheckList title="Objectives" items={parseLines(project.objectives)} />
              <CheckList title="Activities" items={parseLines(project.activities)} />
            </div>
            {project.outcomes && (
              <div className="mb-9">
                <h2 className="mb-3 font-display text-2xl font-medium text-ink-900">Outcomes</h2>
                <p className="text-base leading-relaxed text-ink-700/85">{project.outcomes}</p>
              </div>
            )}
          </div>
          <aside className="space-y-4">
            <div className="rounded-sm border border-ink-900/10 bg-sand-50 p-7">
              <h2 className="font-display text-xl text-ink-900">Project profile</h2>
              <dl className="mt-5 space-y-4 text-sm">
                <div><dt className="flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-wider text-gold-600"><Users size={13} /> Beneficiaries</dt><dd className="mt-1 leading-relaxed text-ink-700/85">{project.beneficiaries || 'Community members'}</dd></div>
                <div><dt className="flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-wider text-gold-600"><Target size={13} /> Impact indicators</dt>
                  <dd className="mt-2 space-y-2">
                    {indicators.length ? indicators.map((it, i) => <p key={i} className="leading-relaxed text-ink-700/85">{it}</p>) : <p className="text-ink-700/70">See outcomes above.</p>}
                  </dd>
                </div>
                {project.partners && <div><dt className="text-[0.68rem] font-bold uppercase tracking-wider text-gold-600">Partners</dt><dd className="mt-1 leading-relaxed text-ink-700/85">{project.partners}</dd></div>}
              </dl>
            </div>
            <div className="rounded-sm bg-brand-600 p-7 text-white">
              <h2 className="font-display text-2xl text-white">Get involved</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/80">Support a project like this through volunteering or partnership.</p>
              <div className="mt-5 flex flex-col gap-2">
                <Link href="/volunteer" className="btn-primary w-full">Volunteer <ArrowRight size={15} /></Link>
                <Link href="/partnerships" className="btn-outline-light w-full">Partner with us</Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {gallery.length > 0 && (
        <section className="section bg-sand-50">
          <div className="container-page">
            <SectionHeader eyebrow="Photo gallery" title={`${project.name} in pictures`} />
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
              {gallery.map((src, i) => (
                <Reveal key={src + i} delay={i * 0.04}>
                  <div className={`relative overflow-hidden rounded-sm bg-sand-200 ${i === 0 ? 'col-span-2 aspect-[16/10]' : 'aspect-[4/3]'}`}>
                    <Image src={src} alt={`${project.name} photograph ${i + 1}`} fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover transition-transform duration-700 hover:scale-105" />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {relatedStories.length > 0 && (
        <section className="section bg-white">
          <div className="container-page">
            <SectionHeader eyebrow="Related stories" title="Stories from our work" link={{ label: 'All stories', href: '/impact' }} />
            <div className="grid gap-8 md:grid-cols-3">
              {relatedStories.slice(0, 3).map((st) => <StoryCard key={st.id} story={st} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
