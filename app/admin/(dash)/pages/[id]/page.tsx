import PageBuilder from '@/components/admin/PageBuilder';

export default async function AdminPageEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PageBuilder pageId={Number(id)} />;
}
