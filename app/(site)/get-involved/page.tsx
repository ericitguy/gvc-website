import type { Metadata } from 'next';
import CmsPage, { cmsMetadata, cmsPreviewAllowed } from '@/components/site/CmsPage';

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata('get-involved', 'Get Involved');
}

export default async function GetInvolvedPage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const { preview } = await searchParams;
  return <CmsPage slug="get-involved" preview={await cmsPreviewAllowed(preview)} />;
}
