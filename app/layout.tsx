import type { Metadata, Viewport } from 'next';
import { Manrope, Playfair_Display } from 'next/font/google';
import './globals.css';
import { getSettings } from '@/lib/content';

const manrope = Manrope({ subsets: ['latin'], display: 'swap', variable: '--font-manrope' });
const playfair = Playfair_Display({ subsets: ['latin'], display: 'swap', variable: '--font-playfair' });

export async function generateMetadata(): Promise<Metadata> {
  const s = getSettings();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
    title: { default: s.seoTitle || s.siteName, template: `%s | ${s.siteName}` },
    description: s.seoDescription,
    applicationName: s.siteName,
    openGraph: {
      type: 'website',
      siteName: s.siteName,
      title: s.seoTitle || s.siteName,
      description: s.seoDescription,
      images: [{ url: '/assets/backgrounds/hero-volunteers.jpg', width: 2560, height: 1707, alt: 'Global Volunteers Corps volunteers' }],
    },
    twitter: { card: 'summary_large_image', title: s.seoTitle || s.siteName, description: s.seoDescription },
    icons: {
      icon: [
        { url: '/assets/brand/favicon-48.png', sizes: '48x48', type: 'image/png' },
        { url: '/assets/brand/favicon-192.png', sizes: '192x192', type: 'image/png' },
      ],
      apple: '/assets/brand/apple-touch-icon.png',
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: '#0A1B33',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${playfair.variable}`}>
      <body>{children}</body>
    </html>
  );
}
