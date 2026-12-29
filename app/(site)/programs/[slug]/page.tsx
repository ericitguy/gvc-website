import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { ProjectCard, SectionHeader, StoryCard } from '@/components/site/Cards';
import Reveal from '@/components/site/Reveal';
import { getProgram, getPrograms, getProjects, getStories, parseLines } from '@/lib/content';
import { jsonLdString } from '@/lib/utils';
import { metaDescription, metaTitle } from '@/lib/seo';

export async function generateStaticParams() {
  return getPrograms().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProgram(slug);
  if (!p) return { title: 'Programme not found' };
  const description = metaDescription(p.summary, `${p.title} — a Global Volunteers Corps programme.`);
  return {
    title: metaTitle(p.title),
    description,
    alternates: { canonical: `/programs/${p.slug}` },
    openGraph: { title: p.title, description, images: p.cover ? [p.cover] : [] },
  };
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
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

export default async function ProgramDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const program = getProgram(slug);
  if (!program) notFound();
  const relatedProjects = getProjects({ program: program.slug });
  const stories = getStories().slice(0, 3);
  const jsonLd = { '@context': 'https://schema.org', '@type': 'WebPage', name: program.title, description: program.summary };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <section className="relative isolate overflow-hidden bg-ink-950">
        {program.cover && (
          <>
            <Image src={program.cover} alt="" fill priority sizes="100vw" className="object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/80 to-ink-950/30" aria-hidden="true" />
          </>
        )}
        <div className="container-page relative py-20 sm:py-28">
          <Link href="/programs" className="inline-flex items-center gap-2 text-sm font-semibold text-white/70 no-underline hover:text-white"><ArrowLeft size={15} /> All programmes</Link>
          <p className="eyebrow-light mt-8"><span className="kicker-line" /> {program.area || 'Programme'}</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-tight text-white sm:text-5xl lg:text-6xl">{program.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{program.summary}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/volunteer" className="btn-primary">Volunteer with this programme <ArrowRight size={15} /></Link>
            <Link href="/support" className="btn-outline-light">Support this work</Link>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="eyebrow"><span className="kicker-line" /> Overview</p>
            <div className="prose-gvc mt-5">
              {program.body.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <div className="mt-10"><ListBlock title="Objectives" items={parseLines(program.objectives)} /></div>
            <div><ListBlock title="Activities" items={parseLines(program.activities)} /></div>
            {program.results && (
              <div>
                <h2 className="mb-3 font-display text-2xl font-medium text-ink-900">Results and outcomes</h2>
                <p className="text-base leading-relaxed text-ink-700/85">{program.results}</p>
              </div>
            )}
          </div>
          <aside className="space-y-4">
            <div className="rounded-sm border border-ink-900/10 bg-sand-50 p-7">
              <h2 className="font-display text-xl text-ink-900">Programme at a glance</h2>
              <dl className="mt-5 space-y-4 text-sm">
                <div><dt className="text-[0.68rem] font-bold uppercase tracking-wider text-gold-600">Beneficiaries</dt><dd className="mt-1 leading-relaxed text-ink-700/85">{program.beneficiaries || 'Communities and volunteers'}</dd></div>
                <div><dt className="text-[0.68rem] font-bold uppercase tracking-wider text-gold-600">Geographical coverage</dt><dd className="mt-1 leading-relaxed text-ink-700/85">{program.coverage || 'Ghana'}</dd></div>
                <div><dt className="text-[0.68rem] font-bold uppercase tracking-wider text-gold-600">Related projects</dt><dd className="mt-1 leading-relaxed text-ink-700/85">{relatedProjects.length}</dd></div>
              </dl>
            </div>
            <div className="rounded-sm bg-brand-600 p-7 text-white">
              <h2 className="font-display text-2xl text-white">Take part</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/80">Volunteers and partners make this programme possible. Join GVC today.</p>
              <Link href="/volunteer" className="btn-primary mt-5 w-full">Become a volunteer</Link>
            </div>
          </aside>
        </div>
      </section>

      {relatedProjects.length > 0 && (
        <section className="section bg-sand-50">
          <div className="container-page">
            <SectionHeader eyebrow="Related projects" title="Projects under this programme" link={{ label: 'All projects', href: '/projects' }} />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {relatedProjects.map((p, i) => <Reveal key={p.id} delay={i * 0.05}><ProjectCard project={p} /></Reveal>)}
            </div>
          </div>
        </section>
      )}

      {stories.length > 0 && (
        <section className="section bg-white">
          <div className="container-page">
            <SectionHeader eyebrow="Related stories" title="From our impact stories" link={{ label: 'All stories', href: '/impact' }} />
            <div className="grid gap-8 md:grid-cols-3">
              {stories.map((st) => <StoryCard key={st.id} story={st} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
