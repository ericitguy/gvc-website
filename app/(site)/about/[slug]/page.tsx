import type { Metadata } from 'next';
import CmsPage, { cmsMetadata, cmsPreviewAllowed } from '@/components/site/CmsPage';

const SLUGS = ['history', 'mission-vision', 'values', 'approach', 'structure', 'global-presence'];

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = { history: ['Our History', 'The history and milestones of Global Volunteers Corps since 2023.'], 'mission-vision': ['Mission and Vision', 'The mission and vision of Global Volunteers Corps.'], values: ['Our Values', 'The values that guide Global Volunteers Corps.'], approach: ['Our Approach', 'How Global Volunteers Corps designs and delivers community-led projects.'], structure: ['Organisational Structure', 'The leadership structure of Global Volunteers Corps.'], 'global-presence': ['Our Global Presence', 'Where Global Volunteers Corps works.'] }[slug];
  const md = await cmsMetadata(slug, page?.[0], page?.[1]);
  return { ...md, alternates: { canonical: `/about/${slug}` } };
}

export default async function AboutSubPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ preview?: string }> }) {
  const { slug } = await params;
  if (!SLUGS.includes(slug)) {
    // Allow other published CMS pages under /about/ as well
  }
  const { preview } = await searchParams;
  const allow = await cmsPreviewAllowed(preview);
  return <CmsPage slug={slug} preview={allow} />;
}
