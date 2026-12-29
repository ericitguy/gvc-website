import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarDays, User } from 'lucide-react';
import { SectionHeader, PostCard } from '@/components/site/Cards';
import { getPost, getPosts } from '@/lib/content';
import { formatDate, jsonLdString } from '@/lib/utils';
import { sanitizeHtml } from '@/lib/sanitize';
import { metaDescription, metaTitle, stripSiteSuffix } from '@/lib/seo';
import { stripHtml } from '@/lib/utils';

export async function generateStaticParams() {
  return getPosts(100).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: 'Article not found' };
  const description = metaDescription(post.seo_description || post.excerpt || stripHtml(post.content), 'News and announcements from Global Volunteers Corps.');
  return {
    title: metaTitle(post.seo_title || post.title),
    description,
    alternates: { canonical: `/news/${post.slug}` },
    openGraph: { type: 'article', title: stripSiteSuffix(post.title), description, publishedTime: post.published_at, images: post.cover ? [post.cover] : [] },
  };
}

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const related = getPosts(20).filter((p) => p.slug !== post.slug).slice(0, 3);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.title,
    description: post.excerpt,
    image: post.cover ? [post.cover] : undefined,
    datePublished: post.published_at,
    author: { '@type': 'Organization', name: post.author || 'Global Volunteers Corps' },
    publisher: { '@type': 'Organization', name: 'Global Volunteers Corps', logo: { '@type': 'ImageObject', url: '/assets/brand/gvc-logo.png' } },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `/news/${post.slug}` },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <article>
        <section className="bg-ink-950 py-16 sm:py-20">
          <div className="container-page">
            <Link href="/news" className="inline-flex items-center gap-2 text-sm font-semibold text-white/70 no-underline hover:text-white"><ArrowLeft size={15} /> All news</Link>
            <p className="eyebrow-light mt-8"><span className="kicker-line" /> {post.category}</p>
            <h1 className="mt-4 max-w-4xl font-display text-3xl font-medium leading-tight text-white sm:text-4xl lg:text-5xl">{post.title}</h1>
            <p className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/65">
              <span className="inline-flex items-center gap-2"><CalendarDays size={15} className="text-gold-300" /> {formatDate(post.published_at)}</span>
              <span className="inline-flex items-center gap-2"><User size={15} className="text-gold-300" /> {post.author}</span>
            </p>
          </div>
        </section>
        <div className="bg-white">
          {post.cover && (
            <div className="container-page -mt-0 pt-10 sm:pt-14">
              <div className="relative aspect-[16/9] overflow-hidden rounded-sm bg-sand-100">
                <Image src={post.cover} alt={post.title} fill priority sizes="100vw" className="object-cover" />
              </div>
            </div>
          )}
        </div>
        <div className="section bg-white !pt-10">
          <div className="container-page grid gap-12 lg:grid-cols-[1.6fr_1fr]">
            <div className="prose-gvc max-w-2xl" dangerouslySetInnerHTML={{ __html: post.content ? sanitizeHtml(post.content) : `<p>${post.excerpt}</p>` }} />
            <aside>
              <div className="rounded-sm border border-ink-900/10 bg-sand-50 p-6">
                <p className="text-[0.68rem] font-bold uppercase tracking-eyebrow text-gold-600">Get involved</p>
                <h2 className="mt-2 font-display text-xl text-ink-900">Be part of the GVC story</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-700/80">Volunteer with a project, or partner with Global Volunteers Corps.</p>
                <div className="mt-4 flex flex-col gap-2">
                  <Link href="/volunteer" className="btn-navy w-full">Become a volunteer</Link>
                  <Link href="/partnerships" className="btn-outline w-full">Partner with us</Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </article>
      {related.length > 0 && (
        <section className="section bg-sand-50">
          <div className="container-page">
            <SectionHeader eyebrow="More from the newsroom" title="Related news" link={{ label: 'All news', href: '/news' }} />
            <div className="grid gap-6 md:grid-cols-3">
              {related.map((p) => <PostCard key={p.id} post={p} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
