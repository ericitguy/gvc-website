import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import Analytics from '@/components/site/Analytics';
import { getSettings } from '@/lib/content';
import type { NavItem } from '@/lib/nav';

// Every public page reads content (header, footer, settings, collections) from the CMS
// database, so it must be rendered on demand. Without this, Next.js would prerender the
// pages at build time and CMS edits would not appear until the next deployment.
export const dynamic = 'force-dynamic';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = getSettings() as unknown as Record<string, unknown>;
  const nav = Array.isArray(s.headerMenu) ? (s.headerMenu as NavItem[]) : undefined;
  const email = String(s.email || '');
  const phone = String(s.phone || '');
  const address = `${s.addressLine1 || ''}, ${s.addressLine2 || ''}`;
  const tagline = String(s.tagline || '');
  return (
    <>
      <Header email={email} phone={phone} address={address} menu={nav} tagline={tagline} />
      <main id="main">{children}</main>
      <Footer />
      <Analytics enabled={String(s.analyticsEnabled) !== 'false'} />
    </>
  );
}
