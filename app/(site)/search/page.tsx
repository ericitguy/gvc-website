import type { Metadata } from 'next';
import Link from 'next/link';
import { Search as SearchIcon } from 'lucide-react';
import { searchAll } from '@/lib/content';
import { formatDate, pageHref } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search Global Volunteers Corps programmes, projects, news, publications, events and impact stories.',
  alternates: { canonical: '/search' },
  robots: { index: false, follow: true },
};

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const query = (q || '').trim();
  const results = query.length >= 2 ? searchAll(query) : null;
  const total = results ? results.posts.length + results.projects.length + results.programs.length + results.pages.length + results.stories.length + results.events.length : 0;

  return (
    <>
      <section className="bg-ink-950">
        <div className="container-page py-16 sm:py-20">
          <p className="eyebrow-light"><span className="kicker-line" /> Search</p>
          <h1 className="mt-4 font-display text-4xl font-medium text-white sm:text-5xl">Search Global Volunteers Corps</h1>
          <form action="/search" method="get" className="mt-7 flex max-w-2xl gap-3">
            <label htmlFor="q" className="sr-only">Search query</label>
            <input id="q" name="q" defaultValue={query} placeholder="Search programmes, projects, news, stories…" className="input !border-white/20 !bg-white/10 !text-white placeholder:!text-white/50" />
            <button type="submit" className="btn-primary shrink-0"><SearchIcon size={17} /> Search</button>
          </form>
        </div>
      </section>

      <section className="section bg-sand-50">
        <div className="container-page">
          {!query && <p className="text-ink-700/70">Enter a search term above to find content across the website.</p>}
          {query && query.length < 2 && <p className="text-ink-700/70">Please enter at least two characters.</p>}
          {results && (
            <>
              <p className="mb-8 text-sm font-semibold text-ink-700/75">{total} result{total === 1 ? '' : 's'} for “{query}”</p>
              {total === 0 && <div className="rounded-sm border border-dashed border-ink-900/20 bg-white p-10 text-center"><p className="font-display text-2xl text-ink-900">No results found.</p><p className="mt-2 text-sm text-ink-700/70">Try different words, or browse <Link href="/programs" className="font-semibold text-brand-600 underline">programmes</Link> and <Link href="/news" className="font-semibold text-brand-600 underline">news</Link>.</p></div>}

              {results.pages.length > 0 && (
                <div className="mb-10">
                  <h2 className="mb-4 text-xs font-bold uppercase tracking-eyebrow text-gold-600">Pages</h2>
                  <div className="grid gap-3">
                    {results.pages.map((p) => (
                      <Link key={p.slug} href={pageHref(p.slug)} className="card block p-5 no-underline hover:shadow-soft">
                        <h3 className="font-display text-lg text-ink-900">{p.title}</h3>
                        <p className="mt-1 text-sm text-ink-700/70">{p.excerpt}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.programs.length > 0 && (
                <div className="mb-10">
                  <h2 className="mb-4 text-xs font-bold uppercase tracking-eyebrow text-gold-600">Programmes</h2>
                  <div className="grid gap-3 md:grid-cols-2">
                    {results.programs.map((p) => (
                      <Link key={p.slug} href={`/programs/${p.slug}`} className="card block p-5 no-underline hover:shadow-soft">
                        <h3 className="font-display text-lg text-ink-900">{p.title}</h3>
                        <p className="mt-1 line-clamp-2 text-sm text-ink-700/70">{p.summary}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.projects.length > 0 && (
                <div className="mb-10">
                  <h2 className="mb-4 text-xs font-bold uppercase tracking-eyebrow text-gold-600">Projects</h2>
                  <div className="grid gap-3 md:grid-cols-2">
                    {results.projects.map((p) => (
                      <Link key={p.slug} href={`/projects/${p.slug}`} className="card block p-5 no-underline hover:shadow-soft">
                        <h3 className="font-display text-lg text-ink-900">{p.name}</h3>
                        <p className="mt-1 text-xs font-semibold text-gold-600">{p.location}</p>
                        <p className="mt-1 line-clamp-2 text-sm text-ink-700/70">{p.summary}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.posts.length > 0 && (
                <div className="mb-10">
                  <h2 className="mb-4 text-xs font-bold uppercase tracking-eyebrow text-gold-600">News</h2>
                  <div className="grid gap-3 md:grid-cols-2">
                    {results.posts.map((p) => (
                      <Link key={p.slug} href={`/news/${p.slug}`} className="card block p-5 no-underline hover:shadow-soft">
                        <p className="text-xs text-ink-700/60">{formatDate(p.published_at)}</p>
                        <h3 className="mt-1 font-display text-lg leading-snug text-ink-900">{p.title}</h3>
                        <p className="mt-1 line-clamp-2 text-sm text-ink-700/70">{p.excerpt}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.stories.length > 0 && (
                <div className="mb-10">
                  <h2 className="mb-4 text-xs font-bold uppercase tracking-eyebrow text-gold-600">Impact stories</h2>
                  <div className="grid gap-3 md:grid-cols-2">
                    {results.stories.map((s) => (
                      <Link key={s.slug} href={`/impact/stories/${s.slug}`} className="card block p-5 no-underline hover:shadow-soft">
                        <h3 className="font-display text-lg text-ink-900">{s.title}</h3>
                        <p className="mt-1 line-clamp-2 text-sm text-ink-700/70">{s.body.replace(/\n+/g, ' ').slice(0, 140)}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.events.length > 0 && (
                <div>
                  <h2 className="mb-4 text-xs font-bold uppercase tracking-eyebrow text-gold-600">Events</h2>
                  <div className="grid gap-3 md:grid-cols-2">
                    {results.events.map((e) => (
                      <Link key={e.slug} href="/events" className="card block p-5 no-underline hover:shadow-soft">
                        <p className="text-xs text-ink-700/60">{formatDate(e.event_date)}</p>
                        <h3 className="mt-1 font-display text-lg text-ink-900">{e.title}</h3>
                        <p className="mt-1 line-clamp-2 text-sm text-ink-700/70">{e.description}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
