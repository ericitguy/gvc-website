import Link from 'next/link';
import SettingsForm from '@/components/admin/SettingsForm';

export default function AdminSeoPage() {
  return (
    <div>
      <div className="mb-6">
        <p className="eyebrow"><span className="kicker-line" /> Site</p>
        <h1 className="mt-2 font-display text-3xl font-medium text-ink-900 sm:text-4xl">SEO settings</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-700/70">Default search metadata for the whole website. Individual pages and articles have their own SEO fields in their editors.</p>
      </div>
      <SettingsForm mode="seo" />
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="card p-5">
          <h2 className="font-display text-lg text-ink-900">XML sitemap</h2>
          <p className="mt-1 text-xs text-ink-700/65">Generated automatically from all published pages, programmes, projects, stories and news.</p>
          <Link href="/sitemap.xml" target="_blank" className="mt-3 inline-block text-xs font-bold text-brand-600 underline">Open /sitemap.xml</Link>
        </div>
        <div className="card p-5">
          <h2 className="font-display text-lg text-ink-900">Robots.txt</h2>
          <p className="mt-1 text-xs text-ink-700/65">Blocks admin and API routes from indexing and points to the sitemap.</p>
          <Link href="/robots.txt" target="_blank" className="mt-3 inline-block text-xs font-bold text-brand-600 underline">Open /robots.txt</Link>
        </div>
        <div className="card p-5">
          <h2 className="font-display text-lg text-ink-900">Structured data</h2>
          <p className="mt-1 text-xs text-ink-700/65">Organization, NGO, NewsArticle and Project schema are included automatically on the relevant pages.</p>
          <span className="mt-3 inline-block text-xs font-bold text-emerald-700">Enabled</span>
        </div>
      </div>
    </div>
  );
}
