import type { MetadataRoute } from 'next';
import { getPosts, getPrograms, getProjects, getStories, getPages } from '@/lib/content';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const staticPaths = ['', '/about', '/about/history', '/about/mission-vision', '/about/values', '/about/approach', '/about/structure', '/about/global-presence', '/leadership', '/programs', '/projects', '/volunteer', '/impact', '/news', '/events', '/publications', '/partnerships', '/contact', '/get-involved', '/support', '/privacy', '/terms'];
  const known = new Set(['about', 'history', 'mission-vision', 'values', 'approach', 'structure', 'global-presence', 'get-involved', 'support', 'privacy', 'terms']);
  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({ url: base + p, lastModified: new Date(), changeFrequency: p === '' ? 'weekly' : 'monthly', priority: p === '' ? 1 : 0.8 }));
  for (const p of getPages()) {
    if (!known.has(p.slug)) entries.push({ url: `${base}/p/${p.slug}`, lastModified: new Date(p.updated_at || Date.now()), changeFrequency: 'monthly', priority: 0.6 });
  }
  for (const p of getPrograms()) entries.push({ url: `${base}/programs/${p.slug}`, changeFrequency: 'monthly', priority: 0.8 });
  for (const p of getProjects()) entries.push({ url: `${base}/projects/${p.slug}`, changeFrequency: 'monthly', priority: 0.8 });
  for (const p of getStories()) entries.push({ url: `${base}/impact/stories/${p.slug}`, changeFrequency: 'monthly', priority: 0.7 });
  for (const p of getPosts(200)) entries.push({ url: `${base}/news/${p.slug}`, lastModified: new Date(p.published_at || Date.now()), changeFrequency: 'monthly', priority: 0.7 });
  return entries;
}
