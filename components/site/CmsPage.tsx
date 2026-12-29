import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageBlocks from './PageBlocks';
import { getPage } from '@/lib/content';
import { getSessionUser, can } from '@/lib/auth';
import { metaDescription, metaTitle } from '@/lib/seo';

export async function cmsPreviewAllowed(preview: string | undefined) {
  if (preview !== '1') return false;
  const user = await getSessionUser();
  return !!(user && can(user.role, 'pages'));
}

export async function cmsMetadata(slug: string, fallbackTitle?: string, fallbackDesc?: string): Promise<Metadata> {
  const page = getPage(slug, true);
  return {
    title: metaTitle(page?.seo_title || page?.title || fallbackTitle || 'Global Volunteers Corps'),
    description: metaDescription(page?.seo_description || page?.excerpt, fallbackDesc || ''),
    alternates: { canonical: `/${slug === 'about' ? 'about' : slug}` },
  };
}

export default async function CmsPage({ slug, preview }: { slug: string; preview?: boolean }) {
  const includeDrafts = preview ? await cmsPreviewAllowed('1') : false;
  const page = getPage(slug, includeDrafts);
  if (!page) notFound();
  return (
    <>
      {includeDrafts && page.status !== 'published' && (
        <div className="bg-gold-200 px-5 py-2 text-center text-xs font-bold uppercase tracking-wider text-ink-900">
          Preview · This page is {page.status} and not visible to the public
        </div>
      )}
      <PageBlocks blocks={page.blocks} />
    </>
  );
}
