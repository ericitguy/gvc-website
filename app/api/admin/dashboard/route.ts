import { all, get } from '@/lib/db';
import { guard, isGuardError, ok } from '@/lib/api';
import { getSettings } from '@/lib/content';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function count(sql: string, ...args: unknown[]) {
  return (get<{ c: number }>(sql, ...args)?.c ?? 0) as number;
}

export async function GET() {
  const g = await guard('dashboard');
  if (isGuardError(g)) return g.response;
  const settings = getSettings();

  const stats = {
    pagesPublished: count("SELECT COUNT(*) c FROM pages WHERE status = 'published'"),
    pagesDraft: count("SELECT COUNT(*) c FROM pages WHERE status != 'published'"),
    postsPublished: count("SELECT COUNT(*) c FROM posts WHERE status = 'published'"),
    projectsActive: count("SELECT COUNT(*) c FROM projects WHERE status = 'active'"),
    projectsTotal: count('SELECT COUNT(*) c FROM projects'),
    programs: count("SELECT COUNT(*) c FROM programs WHERE status = 'published'"),
    applicationsNew: count("SELECT COUNT(*) c FROM volunteer_applications WHERE status = 'new'"),
    applicationsTotal: count('SELECT COUNT(*) c FROM volunteer_applications'),
    inquiriesNew: count("SELECT COUNT(*) c FROM partnership_inquiries WHERE status = 'new'"),
    messagesNew: count("SELECT COUNT(*) c FROM contact_messages WHERE status = 'new'"),
    subscribers: count("SELECT COUNT(*) c FROM subscribers WHERE status = 'subscribed'"),
    media: count('SELECT COUNT(*) c FROM media'),
    mediaBytes: count('SELECT COALESCE(SUM(bytes),0) c FROM media'),
    awaitingApproval: count("SELECT COUNT(*) c FROM posts WHERE status IN ('review','approved')") + count("SELECT COUNT(*) c FROM pages WHERE status IN ('review','draft')"),
    users: count('SELECT COUNT(*) c FROM users'),
  };

  const recentApplications = all("SELECT id, full_name, email, country, area_of_interest, status, created_at FROM volunteer_applications ORDER BY created_at DESC LIMIT 6");
  const recentMessages = all("SELECT id, name, email, subject, status, created_at FROM contact_messages ORDER BY created_at DESC LIMIT 6");
  const recentInquiries = all("SELECT id, organisation, contact_name, partner_type, status, created_at FROM partnership_inquiries ORDER BY created_at DESC LIMIT 6");
  const recentActivity = all("SELECT id, user_name, action, entity, entity_id, details, created_at FROM audit_logs ORDER BY id DESC LIMIT 12");
  const awaiting = all("SELECT 'post' AS kind, id, title, status, updated_at FROM posts WHERE status IN ('review','approved') UNION ALL SELECT 'page' AS kind, id, title, status, updated_at FROM pages WHERE status IN ('draft','review') ORDER BY updated_at DESC LIMIT 8");

  const views30 = count("SELECT COUNT(*) c FROM analytics_events WHERE created_at >= datetime('now','-30 days')");
  const topPages = all<{ path: string; views: number }>("SELECT path, COUNT(*) views FROM analytics_events WHERE created_at >= datetime('now','-30 days') GROUP BY path ORDER BY views DESC LIMIT 8");
  const topReferrers = all<{ referrer: string; views: number }>("SELECT CASE WHEN referrer = '' THEN 'Direct' ELSE referrer END referrer, COUNT(*) views FROM analytics_events WHERE created_at >= datetime('now','-30 days') GROUP BY referrer ORDER BY views DESC LIMIT 6");
  const countries = all<{ country: string; views: number }>("SELECT CASE WHEN country = '' THEN 'Unknown' ELSE country END country, COUNT(*) views FROM analytics_events WHERE created_at >= datetime('now','-30 days') GROUP BY country ORDER BY views DESC LIMIT 6");

  return ok({
    stats,
    analyticsEnabled: settings.analyticsEnabled !== 'false',
    analytics: { views30, topPages, topReferrers, countries },
    recent: { applications: recentApplications, messages: recentMessages, inquiries: recentInquiries },
    recentActivity,
    awaiting,
  });
}
