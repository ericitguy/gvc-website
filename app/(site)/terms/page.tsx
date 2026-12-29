import type { Metadata } from 'next';
import CmsPage, { cmsMetadata, cmsPreviewAllowed } from '@/components/site/CmsPage';

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata('terms', 'Terms and Conditions');
}

export default async function TermsPage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const { preview } = await searchParams;
  return <CmsPage slug="terms" preview={await cmsPreviewAllowed(preview)} />;
}
