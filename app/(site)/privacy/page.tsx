import type { Metadata } from 'next';
import CmsPage, { cmsMetadata, cmsPreviewAllowed } from '@/components/site/CmsPage';

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata('privacy', 'Privacy Policy');
}

export default async function PrivacyPage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const { preview } = await searchParams;
  return <CmsPage slug="privacy" preview={await cmsPreviewAllowed(preview)} />;
}
