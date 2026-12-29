import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ExternalLink } from 'lucide-react';
import Reveal from './Reveal';
import GhanaMap from './GhanaMap';
import { SectionHeader, ProgramCard, ProjectCard, PostCard, LeadershipCard } from './Cards';
import { getPrograms, getProjects, getPosts, getLeadership, getTestimonials } from '@/lib/content';

/* eslint-disable @typescript-eslint/no-explicit-any */
type P = Record<string, any>;

function Cta({ label, href, variant = 'primary' }: { label?: string; href?: string; variant?: 'primary' | 'outline' }) {
  if (!label || !href) return null;
  return (
    <Link href={href} className={variant === 'primary' ? 'btn-primary' : 'btn-outline-light'}>
      {label} <ArrowRight size={15} />
    </Link>
  );
}

function youtubeId(url: string) {
  if (!url) return '';
  const m = url.match(/(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : url;
}

export default function PageBlocks({ blocks }: { blocks: { type: string; props: P }[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        const p = block.props || {};
        switch (block.type) {
          case 'pageHero':
            return (
              <section key={i} className="relative isolate overflow-hidden bg-ink-950">
                {p.image && (
                  <>
                    <Image src={p.image} alt="" fill priority sizes="100vw" className="object-cover opacity-45" />
                    <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/75 to-ink-950/30" aria-hidden="true" />
                  </>
                )}
                <div className="container-page relative py-20 sm:py-28 lg:py-32">
                  <div className="max-w-3xl">
                    {p.eyebrow && <p className="eyebrow-light"><span className="kicker-line" /> {p.eyebrow}</p>}
                    <h1 className="mt-4 font-display text-4xl font-medium leading-[1.08] text-white sm:text-5xl lg:text-6xl">{p.title}</h1>
                    {p.subtitle && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{p.subtitle}</p>}
                    {p.cta?.label && p.cta?.href && (
                      <div className="mt-8"><Cta label={p.cta.label} href={p.cta.href} /></div>
                    )}
                  </div>
                </div>
              </section>
            );

          case 'prose': {
            const paras: string[] = String(p.body || '').split(/\n\s*\n/).filter((x) => x.trim());
            return (
              <section key={i} className="section bg-white">
                <div className="container-page">
                  <div className={`grid gap-10 lg:gap-16 ${p.image ? 'lg:grid-cols-[1fr_0.9fr] lg:items-start' : ''}`}>
                    <Reveal>
                      <div className="max-w-2xl">
                        {p.eyebrow && <p className="eyebrow"><span className="kicker-line" /> {p.eyebrow}</p>}
                        {p.title && <h2 className="mt-3 display-md">{p.title}</h2>}
                        <div className="prose-gvc mt-6">
                          {paras.map((para, j) => <p key={j}>{para}</p>)}
                        </div>
                      </div>
                    </Reveal>
                    {p.image && (
                      <Reveal delay={0.1}>
                        <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-sand-100 lg:sticky lg:top-28">
                          <Image src={p.image} alt={p.title || ''} fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" />
                        </div>
                      </Reveal>
                    )}
                  </div>
                </div>
              </section>
            );
          }

          case 'stats':
            return (
              <section key={i} className="section-dark py-16 sm:py-20">
                <div className="container-page">
                  {(p.eyebrow || p.title) && (
                    <div className="mb-10 max-w-2xl">
                      {p.eyebrow && <p className="eyebrow-light"><span className="kicker-line" /> {p.eyebrow}</p>}
                      {p.title && <h2 className="mt-3 font-display text-3xl font-medium text-white sm:text-4xl">{p.title}</h2>}
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-white/10 bg-white/10 lg:grid-cols-4">
                    {(p.items || []).map((it: P, j: number) => (
                      <Reveal key={j} delay={j * 0.05} className="bg-ink-950 p-7 sm:p-9">
                        <p className="font-display text-4xl font-medium text-gold-300 sm:text-5xl">{it.value}</p>
                        <p className="mt-2 text-sm font-semibold leading-snug text-white/80">{it.label}</p>
                      </Reveal>
                    ))}
                  </div>
                </div>
              </section>
            );

          case 'cards':
            return (
              <section key={i} className="section bg-sand-50">
                <div className="container-page">
                  <SectionHeader eyebrow={p.eyebrow} title={p.title || ''} />
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {(p.items || []).map((it: P, j: number) => (
                      <Reveal key={j} delay={j * 0.05}>
                        <div className="card flex h-full flex-col p-7">
                          <span className="mb-5 h-1 w-10 bg-gold-400" aria-hidden="true" />
                          <h3 className="font-display text-xl font-medium leading-snug text-ink-900">{it.title}</h3>
                          <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-700/80">{it.body}</p>
                          {it.link?.label && it.link?.href && (
                            <Link href={it.link.href} className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600 no-underline hover:text-brand-700">
                              {it.link.label} <ArrowRight size={14} />
                            </Link>
                          )}
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
              </section>
            );

          case 'timeline':
            return (
              <section key={i} className="section bg-white">
                <div className="container-page">
                  {p.title && <SectionHeader eyebrow={p.eyebrow || 'Timeline'} title={p.title} />}
                  <ol className="relative ml-2 border-l border-ink-900/15 pl-8">
                    {(p.items || []).map((it: P, j: number) => (
                      <Reveal key={j} className="relative pb-10 last:pb-0" delay={j * 0.04}>
                        <span className="absolute -left-[2.55rem] top-1.5 h-3 w-3 rounded-full border-2 border-gold-400 bg-white" aria-hidden="true" />
                        <p className="text-xs font-bold uppercase tracking-eyebrow text-gold-600">{it.date}</p>
                        <h3 className="mt-1.5 font-display text-2xl font-medium text-ink-900">{it.title}</h3>
                        <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink-700/80">{it.body}</p>
                      </Reveal>
                    ))}
                  </ol>
                </div>
              </section>
            );

          case 'team': {
            const leaders = getLeadership();
            if (!leaders.length) return null;
            return (
              <section key={i} className="section bg-sand-50">
                <div className="container-page">
                  <SectionHeader eyebrow={p.eyebrow || 'Leadership'} title={p.title || 'Our team'} link={{ label: 'All profiles', href: '/leadership' }} />
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                    {leaders.map((l) => <Reveal key={l.id}><LeadershipCard leader={l} /></Reveal>)}
                  </div>
                </div>
              </section>
            );
          }

          case 'map':
            return (
              <section key={i} className="section-dark section">
                <div className="container-page">
                  <SectionHeader light eyebrow={p.eyebrow || 'Where we work'} title={p.title || 'Our locations'} intro={p.subtitle} />
                  <GhanaMap />
                </div>
              </section>
            );

          case 'programs': {
            const programs = getPrograms();
            return (
              <section key={i} className="section bg-white">
                <div className="container-page">
                  <SectionHeader eyebrow={p.eyebrow || 'Our work'} title={p.title || 'Programmes'} link={{ label: 'All programmes', href: '/programs' }} />
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {programs.map((prog, idx) => <Reveal key={prog.id} delay={idx * 0.05}><ProgramCard program={prog} index={idx} /></Reveal>)}
                  </div>
                </div>
              </section>
            );
          }

          case 'projects': {
            const projects = getProjects().filter((x) => x.featured).slice(0, 3);
            return (
              <section key={i} className="section bg-sand-50">
                <div className="container-page">
                  <SectionHeader eyebrow={p.eyebrow || 'Projects'} title={p.title || 'Featured projects'} link={{ label: 'All projects', href: '/projects' }} />
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {projects.map((proj, idx) => <Reveal key={proj.id} delay={idx * 0.05}><ProjectCard project={proj} /></Reveal>)}
                  </div>
                </div>
              </section>
            );
          }

          case 'news': {
            const posts = getPosts(3);
            return (
              <section key={i} className="section bg-white">
                <div className="container-page">
                  <SectionHeader eyebrow={p.eyebrow || 'Newsroom'} title={p.title || 'Latest news'} link={{ label: 'All news', href: '/news' }} />
                  <div className="grid gap-6 md:grid-cols-3">
                    {posts.map((post, idx) => <Reveal key={post.id} delay={idx * 0.05}><PostCard post={post} /></Reveal>)}
                  </div>
                </div>
              </section>
            );
          }

          case 'gallery':
            return (
              <section key={i} className="section bg-white">
                <div className="container-page">
                  <SectionHeader eyebrow={p.eyebrow || 'Gallery'} title={p.title || 'Photo gallery'} />
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                    {(p.items || []).map((it: P, j: number) => (
                      <Reveal key={j} delay={j * 0.03} className={j % 5 === 0 ? 'col-span-2 row-span-2' : ''}>
                        <figure className={`relative overflow-hidden rounded-sm bg-sand-100 ${j % 5 === 0 ? 'aspect-square' : 'aspect-square'}`}>
                          {it.image && <Image src={it.image} alt={it.caption || 'GVC photograph'} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover transition-transform duration-700 hover:scale-105" />}
                          {it.caption && <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950/85 to-transparent p-3 text-xs font-medium text-white">{it.caption}</figcaption>}
                        </figure>
                      </Reveal>
                    ))}
                  </div>
                </div>
              </section>
            );

          case 'cta':
            return (
              <section key={i} className="relative isolate overflow-hidden bg-ink-950">
                {p.image && (
                  <>
                    <Image src={p.image} alt="" fill sizes="100vw" className="object-cover opacity-35" />
                    <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/80 to-ink-950/40" aria-hidden="true" />
                  </>
                )}
                <div className="container-page relative py-16 sm:py-24">
                  <div className="max-w-3xl">
                    {p.eyebrow && <p className="eyebrow-light"><span className="kicker-line" /> {p.eyebrow}</p>}
                    <h2 className="mt-3 font-display text-3xl font-medium leading-tight text-white sm:text-5xl">{p.title}</h2>
                    {p.body && <p className="mt-4 text-lg leading-relaxed text-white/70">{p.body}</p>}
                    <div className="mt-8 flex flex-wrap gap-3">
                      <Cta label={p.primary?.label} href={p.primary?.href} />
                      <Cta label={p.secondary?.label} href={p.secondary?.href} variant="outline" />
                    </div>
                  </div>
                </div>
              </section>
            );

          case 'quotes': {
            const quotes = getTestimonials();
            if (!quotes.length) return null;
            return (
              <section key={i} className="section bg-sand-50">
                <div className="container-page">
                  <SectionHeader eyebrow={p.eyebrow || 'Voices'} title={p.title || 'Testimonials'} />
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {quotes.map((q) => (
                      <figure key={q.id} className="card p-7">
                        <blockquote className="font-display text-xl leading-snug text-ink-900">“{q.quote}”</blockquote>
                        <figcaption className="mt-5 text-sm font-bold text-ink-900">{q.name}<span className="block text-xs font-medium text-ink-700/60">{q.role}</span></figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          case 'video': {
            const id = youtubeId(p.url);
            if (!id) return null;
            return (
              <section key={i} className="section bg-white">
                <div className="container-page">
                  <SectionHeader eyebrow={p.eyebrow || 'Video'} title={p.title || 'Watch'} />
                  <div className="aspect-video overflow-hidden rounded-sm bg-ink-950">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
                      title={p.title || 'GVC video'}
                      className="h-full w-full"
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  {p.caption && <p className="mt-3 text-sm text-ink-700/70">{p.caption}</p>}
                </div>
              </section>
            );
          }

          default:
            return null;
        }
      })}
    </>
  );
}

export function ExternalLinkIcon() {
  return <ExternalLink size={14} />;
}
