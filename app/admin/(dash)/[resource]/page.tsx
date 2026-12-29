import { notFound } from 'next/navigation';
import ResourceManager from '@/components/admin/ResourceManager';
import { RESOURCES } from '@/lib/resources';

const CUSTOM = ['pages', 'media', 'menus', 'settings', 'seo'];

export default async function AdminResourcePage({
  params,
  searchParams,
}: {
  params: Promise<{ resource: string }>;
  searchParams: Promise<{ id?: string }>;
}) {
  const { resource } = await params;
  if (CUSTOM.includes(resource) || !RESOURCES[resource]) notFound();
  const { id } = await searchParams;
  return <ResourceManager resource={resource} initialOpenId={id ? Number(id) : undefined} />;
}
