import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, ArrowRight, MapPin, CalendarDays } from 'lucide-react';
import { formatDate, formatMonthYear, statusLabel } from '@/lib/utils';
import type { ProjectRecord, ProgramRecord, PostRecord, StoryRecord, LeadershipRecord, EventRecord } from '@/lib/content';

export function SectionHeader({
  eyebrow, title, intro, light = false, align = 'left', link,
}: {
  eyebrow?: string; title: string; intro?: string; light?: boolean; align?: 'left' | 'center'; link?: { label: string; href: string };
}) {
  return (
    <div className={`mb-10 flex flex-col gap-5 sm:mb-14 ${align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'}`}>
      <div className={align === 'center' ? 'max-w-2xl' : 'max-w-2xl'}>
        {eyebrow && (
          <p className={light ? 'eyebrow-light' : 'eyebrow'}>
            <span className="kicker-line" aria-hidden="true" /> {eyebrow}
          </p>
        )}
        <h2 className={`mt-3 display-md ${light ? 'text-white' : ''}`}>{title}</h2>
        {intro && <p className={`mt-4 text-base leading-relaxed ${light ? 'text-white/70' : 'text-ink-700/75'}`}>{intro}</p>}
      </div>
      {link && (
        <Link href={link.href} className={`group inline-flex shrink-0 items-center gap-2 text-sm font-bold no-underline ${light ? 'text-gold-200 hover:text-white' : 'text-brand-600 hover:text-brand-700'}`}>
          {link.label} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

export function ProgramCard({ program, index = 0 }: { program: ProgramRecord; index?: number }) {
  return (
    <Link href={`/programs/${program.slug}`} className="group relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-sm bg-ink-950 no-underline">
      {program.cover && (
        <Image src={program.cover} alt={program.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover opacity-70 transition-transform duration-700 group-hover:scale-105 group-hover:opacity-55" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/50 to-transparent" aria-hidden="true" />
      <div className="relative p-7 text-white">
        <span className="text-[0.68rem] font-bold uppercase tracking-eyebrow text-gold-300">0{index + 1} · {program.area || 'Focus area'}</span>
        <h3 className="mt-3 font-display text-2xl font-medium leading-tight text-white">{program.title}</h3>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/70">{program.summary}</p>
        <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-200">
          Explore programme <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}

export function ProjectCard({ project, compact = false }: { project: ProjectRecord; compact?: boolean }) {
  return (
    <article className="card card-hover group overflow-hidden">
      <Link href={`/projects/${project.slug}`} className="block no-underline">
        <div className={`relative overflow-hidden bg-sand-100 ${compact ? 'aspect-[16/10]' : 'aspect-[16/11]'}`}>
          {project.cover && (
            <Image src={project.cover} alt={project.name} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
          )}
          <span className="absolute left-4 top-4 rounded-sm bg-white/95 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-ink-900">
            {statusLabel(project.status)}
          </span>
        </div>
        <div className="p-6">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-700/65"><MapPin size={13} className="text-gold-500" /> {project.location || project.country}</p>
          <h3 className="mt-2.5 font-display text-xl font-medium leading-snug text-ink-900 group-hover:text-brand-600">{project.name}</h3>
          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-700/75">{project.summary}</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600">
            Read more <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
    </article>
  );
}

export function PostCard({ post, featured = false }: { post: PostRecord; featured?: boolean }) {
  return (
    <article className={`card card-hover group overflow-hidden ${featured ? 'md:col-span-2' : ''}`}>
      <Link href={`/news/${post.slug}`} className="flex h-full flex-col no-underline">
        <div className={`relative overflow-hidden bg-sand-100 ${featured ? 'aspect-[16/9]' : 'aspect-[16/10]'}`}>
          {post.cover && (
            <Image src={post.cover} alt={post.title} fill sizes={featured ? '(max-width: 768px) 100vw, 66vw' : '(max-width: 768px) 100vw, 33vw'} className="object-cover transition-transform duration-700 group-hover:scale-105" />
          )}
          <span className="absolute left-4 top-4 rounded-sm bg-ink-950/85 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-gold-200">{post.category}</span>
        </div>
        <div className="flex flex-1 flex-col p-6">
          <p className="flex items-center gap-1.5 text-xs text-ink-700/60"><CalendarDays size={13} className="text-gold-500" /> {formatDate(post.published_at)}</p>
          <h3 className={`mt-2.5 font-display font-medium leading-snug text-ink-900 group-hover:text-brand-600 ${featured ? 'text-2xl' : 'text-lg'}`}>{post.title}</h3>
          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-700/75">{post.excerpt}</p>
          <span className="mt-auto pt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600">
            Read article <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
    </article>
  );
}

export function StoryCard({ story }: { story: StoryRecord }) {
  return (
    <Link href={`/impact/stories/${story.slug}`} className="group block overflow-hidden rounded-sm bg-white no-underline">
      <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-sand-100">
        {story.cover && (
          <Image src={story.cover} alt={story.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
        )}
      </div>
      <div className="pt-5">
        <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-eyebrow text-gold-600">{story.kind} · {story.location}</p>
        <h3 className="mt-2 font-display text-xl font-medium leading-snug text-ink-900 group-hover:text-brand-600">{story.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-700/70">{story.body.replace(/\n+/g, ' ').slice(0, 150)}…</p>
      </div>
    </Link>
  );
}

export function LeadershipCard({ leader }: { leader: LeadershipRecord }) {
  return (
    <article className="group overflow-hidden rounded-sm border border-ink-900/10 bg-white">
      <div className="relative aspect-[4/5] overflow-hidden bg-sand-100">
        {leader.photo ? (
          <Image src={leader.photo} alt={`${leader.name}, ${leader.position}`} fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-4xl text-brand-300">{leader.name.charAt(0)}</div>
        )}
      </div>
      <div className="p-5">
        <h3 className="font-display text-xl font-medium text-ink-900">{leader.name}</h3>
        <p className="mt-1 text-xs font-bold uppercase tracking-wider text-gold-600">{leader.position}</p>
        <details className="group/d mt-3">
          <summary className="cursor-pointer list-none text-sm font-semibold text-brand-600 hover:text-brand-700">Read biography</summary>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink-700/80">
            {leader.bio.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </details>
      </div>
    </article>
  );
}

export function EventCard({ event }: { event: EventRecord }) {
  return (
    <article className="card overflow-hidden">
      <div className="grid sm:grid-cols-[220px_1fr]">
        <div className="relative min-h-[160px] bg-sand-100">
          {event.cover && <Image src={event.cover} alt={event.title} fill sizes="220px" className="object-cover" />}
        </div>
        <div className="flex flex-col justify-center p-6">
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-ink-700/65">
            <span className="inline-flex items-center gap-1.5"><CalendarDays size={13} className="text-gold-500" /> {formatMonthYear(event.event_date)}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin size={13} className="text-gold-500" /> {event.location}</span>
          </p>
          <h3 className="mt-2 font-display text-xl font-medium leading-snug text-ink-900">{event.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-700/75">{event.description}</p>
        </div>
      </div>
    </article>
  );
}
