import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react';
import { SectionHeader, StoryCard, PostCard } from '@/components/site/Cards';
import { getStory, getStories, getPost } from '@/lib/content';
import { formatDate } from '@/lib/utils';
import { metaDescription, metaTitle } from '@/lib/seo';

export async function generateStaticParams() {
  return getStories().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const story = getStory(slug);
  if (!story) return { title: 'Story not found' };
  return {
    title: metaTitle(story.title),
    description: metaDescription(story.body, `${story.title} — an impact story from Global Volunteers Corps.`),
    alternates: { canonical: `/impact/stories/${story.slug}` },
    openGraph: { title: story.title, images: story.cover ? [story.cover] : [] },
  };
}

export default async function StoryDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = getStory(slug);
  if (!story) notFound();
  const relatedPost = story.related_post ? getPost(story.related_post) : null;
  const others = getStories().filter((s) => s.slug !== story.slug).slice(0, 3);

  return (
    <>
      <section className="bg-ink-950 py-16 sm:py-20">
        <div className="container-page">
          <Link href="/impact" className="inline-flex items-center gap-2 text-sm font-semibold text-white/70 no-underline hover:text-white"><ArrowLeft size={15} /> All impact stories</Link>
          <p className="eyebrow-light mt-8"><span className="kicker-line" /> {story.kind}</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-medium leading-tight text-white sm:text-5xl">{story.title}</h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-white/65">
            <span className="inline-flex items-center gap-1.5"><MapPin size={14} className="text-gold-300" /> {story.location}</span>
            <span>{formatDate(story.published_at)}</span>
          </p>
        </div>
      </section>

      <article className="section bg-white">
        <div className="container-page">
          {story.cover && (
            <div className="relative mb-12 aspect-[16/9] overflow-hidden rounded-sm bg-sand-100">
              <Image src={story.cover} alt={story.title} fill priority sizes="100vw" className="object-cover" />
            </div>
          )}
          <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">
            <div className="prose-gvc max-w-2xl">
              {story.quote && <blockquote className="mb-8 border-l-2 border-gold-400 pl-6 font-display text-2xl leading-snug text-ink-900">“{story.quote}”</blockquote>}
              {story.body.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
              {story.person && <p className="mt-8 text-sm font-bold text-ink-900">{story.person}<span className="block font-medium text-ink-700/60">{story.role}</span></p>}
            </div>
            <aside className="space-y-4">
              {relatedPost && (
                <div className="rounded-sm border border-ink-900/10 bg-sand-50 p-6">
                  <p className="text-[0.68rem] font-bold uppercase tracking-eyebrow text-gold-600">Related news</p>
                  <h2 className="mt-2 font-display text-xl text-ink-900">{relatedPost.title}</h2>
                  <Link href={`/news/${relatedPost.slug}`} className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-brand-600 no-underline hover:text-brand-700">Read the full article <ArrowRight size={14} /></Link>
                </div>
              )}
              <div className="rounded-sm bg-brand-600 p-6 text-white">
                <h2 className="font-display text-2xl text-white">Support work like this</h2>
                <p className="mt-2 text-sm leading-relaxed text-white/80">Volunteer or partner with GVC to expand community impact.</p>
                <Link href="/volunteer" className="btn-primary mt-4 w-full">Become a volunteer</Link>
              </div>
            </aside>
          </div>
        </div>
      </article>

      {others.length > 0 && (
        <section className="section bg-sand-50">
          <div className="container-page">
            <SectionHeader eyebrow="More stories" title="Continue reading" link={{ label: 'All stories', href: '/impact' }} />
            <div className="grid gap-8 md:grid-cols-3">
              {others.map((s) => <StoryCard key={s.id} story={s} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
