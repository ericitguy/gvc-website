import { redirect } from 'next/navigation';
import { getSessionUser, can, ROLE_LABELS, type Role } from '@/lib/auth';
import { all } from '@/lib/db';
import AdminNav, { type AdminLink } from '@/components/admin/AdminNav';

export const dynamic = 'force-dynamic';

const LINKS = [
  { label: 'Dashboard', href: '/admin', icon: 'LayoutDashboard', resource: 'dashboard', group: 'Overview' },
  { label: 'Pages', href: '/admin/pages', icon: 'FileStack', resource: 'pages', group: 'Content' },
  { label: 'News', href: '/admin/posts', icon: 'Newspaper', resource: 'posts', group: 'Content' },
  { label: 'Programs', href: '/admin/programs', icon: 'Layers', resource: 'programs', group: 'Content' },
  { label: 'Projects', href: '/admin/projects', icon: 'FolderKanban', resource: 'projects', group: 'Content' },
  { label: 'Leadership', href: '/admin/leadership', icon: 'Users', resource: 'leadership', group: 'Content' },
  { label: 'Events', href: '/admin/events', icon: 'CalendarDays', resource: 'events', group: 'Content' },
  { label: 'Publications', href: '/admin/publications', icon: 'FileText', resource: 'publications', group: 'Content' },
  { label: 'Impact Stories', href: '/admin/stories', icon: 'BookHeart', resource: 'stories', group: 'Content' },
  { label: 'Partnerships', href: '/admin/partners', icon: 'Handshake', resource: 'partners', group: 'Content' },
  { label: 'Testimonials', href: '/admin/testimonials', icon: 'Quote', resource: 'testimonials', group: 'Content' },
  { label: 'Opportunities', href: '/admin/opportunities', icon: 'Briefcase', resource: 'opportunities', group: 'Content' },
  { label: 'Media Library', href: '/admin/media', icon: 'Images', resource: 'media', group: 'Engagement' },
  { label: 'Volunteer Applications', href: '/admin/volunteers', icon: 'UserCheck', resource: 'volunteers', group: 'Engagement' },
  { label: 'Partnership Inquiries', href: '/admin/inquiries', icon: 'MessagesSquare', resource: 'inquiries', group: 'Engagement' },
  { label: 'Contact Messages', href: '/admin/messages', icon: 'Mail', resource: 'messages', group: 'Engagement' },
  { label: 'Newsletter', href: '/admin/subscribers', icon: 'Send', resource: 'subscribers', group: 'Engagement' },
  { label: 'Menus', href: '/admin/menus', icon: 'Menu', resource: 'menus', group: 'Site' },
  { label: 'SEO', href: '/admin/seo', icon: 'Search', resource: 'seo', group: 'Site' },
  { label: 'Settings', href: '/admin/settings', icon: 'Settings', resource: 'settings', group: 'Site' },
  { label: 'Users & Roles', href: '/admin/users', icon: 'ShieldCheck', resource: 'users', group: 'Site' },
];

function badgeFor(resource: string, href: string): number | undefined {
  try {
    if (resource === 'volunteers') return (all<{ c: number }>("SELECT COUNT(*) c FROM volunteer_applications WHERE status = 'new'")[0]?.c) || 0;
    if (resource === 'inquiries') return (all<{ c: number }>("SELECT COUNT(*) c FROM partnership_inquiries WHERE status = 'new'")[0]?.c) || 0;
    if (resource === 'messages') return (all<{ c: number }>("SELECT COUNT(*) c FROM contact_messages WHERE status = 'new'")[0]?.c) || 0;
  } catch { /* ignore */ }
  return undefined;
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect('/admin/login');
  const items: AdminLink[] = LINKS.filter((l) => can(user.role, l.resource)).map((l) => ({
    label: l.label, href: l.href, icon: l.icon, group: l.group, badge: badgeFor(l.resource, l.href),
  }));
  return (
    <div className="min-h-screen bg-sand-50">
      <AdminNav items={items} userName={user.name} roleLabel={ROLE_LABELS[user.role as Role] || user.role} />
      <div className="lg:pl-64">
        <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</div>
      </div>
    </div>
  );
}
