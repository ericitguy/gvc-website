import type { Metadata } from 'next';
import CmsPage, { cmsMetadata, cmsPreviewAllowed } from '@/components/site/CmsPage';

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata('about', 'About Global Volunteers Corps');
}

export default async function AboutPage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const { preview } = await searchParams;
  const allow = await cmsPreviewAllowed(preview);
  return <CmsPage slug="about" preview={allow} />;
}
