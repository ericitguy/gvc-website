import type { Metadata } from 'next';
import CmsPage, { cmsMetadata, cmsPreviewAllowed } from '@/components/site/CmsPage';
import { getPage } from '@/lib/content';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const md = await cmsMetadata(slug);
  return { ...md, alternates: { canonical: `/p/${slug}` } };
}

export default async function DynamicCmsPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ preview?: string }> }) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const allow = await cmsPreviewAllowed(preview);
  const page = getPage(slug, allow);
  return <CmsPage slug={page ? slug : slug} preview={allow} />;
}
