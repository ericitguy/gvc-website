import type { Metadata } from 'next';
import { SectionHeader, PostCard } from '@/components/site/Cards';
import Reveal from '@/components/site/Reveal';
import { getPosts } from '@/lib/content';

export const metadata: Metadata = {
  title: 'News and Announcements',
  description: 'Latest news, announcements, meetings and activities of Global Volunteers Corps in Ghana.',
  alternates: { canonical: '/news' },
};

export default function NewsPage() {
  const posts = getPosts(60);
  const [featured, ...rest] = posts;
  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink-950">
        <div className="container-page relative py-20 sm:py-24">
          <p className="eyebrow-light"><span className="kicker-line" /> Newsroom</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-tight text-white sm:text-5xl lg:text-6xl">News and announcements</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/70">Meetings, partnerships, launches and updates from across Global Volunteers Corps.</p>
        </div>
      </section>
      <section className="section bg-sand-50">
        <div className="container-page">
          {featured && (
            <div className="mb-10">
              <Reveal><PostCard post={featured} featured /></Reveal>
            </div>
          )}
          <SectionHeader eyebrow="Archive" title="All news" />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((post, i) => <Reveal key={post.id} delay={(i % 3) * 0.05}><PostCard post={post} /></Reveal>)}
          </div>
          {posts.length === 0 && <p className="text-ink-700/70">No news has been published yet.</p>}
        </div>
      </section>
    </>
  );
}
