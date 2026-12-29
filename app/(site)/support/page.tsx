import type { Metadata } from 'next';
import CmsPage, { cmsMetadata, cmsPreviewAllowed } from '@/components/site/CmsPage';

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata('support', 'Support Our Work');
}

export default async function SupportPage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const { preview } = await searchParams;
  return <CmsPage slug="support" preview={await cmsPreviewAllowed(preview)} />;
}
