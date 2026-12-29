import type { Metadata } from 'next';

// Admin screens must never be indexed, and use their own title instead of the public site title.
export const metadata: Metadata = {
  title: { absolute: 'GVC Studio' },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
