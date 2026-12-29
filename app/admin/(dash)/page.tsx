'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileStack, Newspaper, FolderKanban, UserCheck, Images, Clock, ArrowRight, Eye, TrendingUp, Globe2 } from 'lucide-react';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Dash = any;

function StatCard({ label, value, sub, href, icon: Icon, tone = 'navy' }: { label: string; value: string | number; sub?: string; href?: string; icon: React.ComponentType<{ size?: number }>; tone?: 'navy' | 'gold' | 'green' | 'red' }) {
  const tones: Record<string, string> = {
    navy: 'bg-brand-50 text-brand-600',
    gold: 'bg-gold-50 text-gold-600',
    green: 'bg-emerald-50 text-emerald-700',
    red: 'bg-red-50 text-red-600',
  };
  const inner = (
    <div className="card h-full p-5 transition-shadow hover:shadow-soft">
      <div className="flex items-start justify-between">
        <span className={`flex h-10 w-10 items-center justify-center rounded-sm ${tones[tone]}`}><Icon size={19} /></span>
        {href && <ArrowRight size={15} className="text-ink-700/30" />}
      </div>
      <p className="mt-4 font-display text-3xl font-medium text-ink-900">{value}</p>
      <p className="mt-1 text-sm font-bold text-ink-900">{label}</p>
      {sub && <p className="mt-0.5 text-xs text-ink-700/60">{sub}</p>}
    </div>
  );
  return href ? <Link href={href} className="no-underline">{inner}</Link> : inner;
}

function fmtDate(d: string) {
  if (!d) return '';
  const date = new Date(d.includes('T') || d.includes(' ') ? d.replace(' ', 'T') + (d.includes('Z') ? '' : 'Z') : d + 'T00:00:00');
  if (isNaN(date.getTime())) return d;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function AdminDashboard() {
  const [data, setData] = useState<Dash | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/dashboard')
      .then((r) => r.json())
      .then((j) => { if (j.ok) setData(j.data); else setError(j.error || 'Could not load dashboard.'); })
      .catch(() => setError('Could not load dashboard.'));
  }, []);

  if (error) return <p className="rounded-sm border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">{error}</p>;
  if (!data) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-36 animate-pulse rounded-sm bg-white" />)}</div>;

  const s = data.stats;
  const maxViews = Math.max(1, ...(data.analytics.topPages || []).map((p: any) => p.views));

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow"><span className="kicker-line" /> Overview</p>
          <h1 className="mt-2 font-display text-3xl font-medium text-ink-900 sm:text-4xl">Dashboard</h1>
          <p className="mt-1 text-sm text-ink-700/70">A snapshot of your website content, submissions and activity.</p>
        </div>
        <Link href="/" target="_blank" className="btn-outline !py-2.5 !text-xs">View live website <ArrowRight size={14} /></Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Published pages" value={s.pagesPublished} sub={`${s.pagesDraft} draft`} href="/admin/pages" icon={FileStack} />
        <StatCard label="Published articles" value={s.postsPublished} sub="News and announcements" href="/admin/posts" icon={Newspaper} tone="gold" />
        <StatCard label="Active projects" value={s.projectsActive} sub={`${s.projectsTotal} total`} href="/admin/projects" icon={FolderKanban} tone="green" />
        <StatCard label="New volunteer applications" value={s.applicationsNew} sub={`${s.applicationsTotal} received in total`} href="/admin/volunteers" icon={UserCheck} tone={s.applicationsNew > 0 ? 'red' : 'navy'} />
        <StatCard label="Media library" value={s.media} sub={`${(s.mediaBytes / 1024 / 1024).toFixed(1)} MB stored`} href="/admin/media" icon={Images} />
        <StatCard label="Partnership inquiries" value={s.inquiriesNew} sub="New inquiries" href="/admin/inquiries" icon={Globe2} tone="gold" />
        <StatCard label="Contact messages" value={s.messagesNew} sub="New messages" href="/admin/messages" icon={Eye} tone="gold" />
        <StatCard label="Newsletter subscribers" value={s.subscribers} sub="Active subscribers" href="/admin/subscribers" icon={TrendingUp} tone="green" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Analytics */}
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-ink-900">Website analytics</h2>
            <span className="chip">Last 30 days</span>
          </div>
          {data.analyticsEnabled ? (
            <>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-sm bg-sand-50 p-4"><p className="text-xs font-bold uppercase tracking-wider text-ink-700/60">Page views</p><p className="mt-1 font-display text-3xl text-ink-900">{data.analytics.views30}</p></div>
                <div className="rounded-sm bg-sand-50 p-4"><p className="text-xs font-bold uppercase tracking-wider text-ink-700/60">Top page</p><p className="mt-1 truncate text-sm font-bold text-ink-900">{data.analytics.topPages[0]?.path || '—'}</p></div>
                <div className="rounded-sm bg-sand-50 p-4"><p className="text-xs font-bold uppercase tracking-wider text-ink-700/60">Top country</p><p className="mt-1 text-sm font-bold text-ink-900">{data.analytics.countries.find((c: any) => c.country !== 'Unknown')?.country || '—'}</p></div>
              </div>
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <div>
                  <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-ink-700/60">Popular pages</h3>
                  <div className="space-y-2.5">
                    {data.analytics.topPages.map((p: any) => (
                      <div key={p.path}>
                        <div className="mb-1 flex justify-between text-xs font-semibold text-ink-700/85"><span className="truncate pr-2">{p.path}</span><span>{p.views}</span></div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-sand-200"><div className="h-full rounded-full bg-brand-500" style={{ width: `${(p.views / maxViews) * 100}%` }} /></div>
                      </div>
                    ))}
                    {data.analytics.topPages.length === 0 && <p className="text-xs text-ink-700/55">No views recorded yet. Views appear once the site is visited.</p>}
                  </div>
                </div>
                <div>
                  <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-ink-700/60">Referral sources</h3>
                  <div className="space-y-2">
                    {data.analytics.topReferrers.map((r: any) => <div key={r.referrer} className="flex justify-between text-xs font-semibold text-ink-700/85"><span className="truncate pr-2">{r.referrer}</span><span>{r.views}</span></div>)}
                    {data.analytics.topReferrers.length === 0 && <p className="text-xs text-ink-700/55">No referral data yet.</p>}
                  </div>
                  <h3 className="mb-3 mt-5 text-xs font-bold uppercase tracking-wider text-ink-700/60">Visitor locations</h3>
                  <div className="space-y-2">
                    {data.analytics.countries.map((c: any) => <div key={c.country} className="flex justify-between text-xs font-semibold text-ink-700/85"><span>{c.country}</span><span>{c.views}</span></div>)}
                    {data.analytics.countries.length === 0 && <p className="text-xs text-ink-700/55">Location data is provided by the hosting platform when available.</p>}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <p className="mt-4 text-sm text-ink-700/70">Analytics is turned off in Settings. Enable <code>analyticsEnabled</code> to collect privacy-conscious page-view data.</p>
          )}
        </div>

        {/* Content awaiting approval */}
        <div className="card p-6">
          <h2 className="font-display text-2xl text-ink-900">Content awaiting approval</h2>
          <p className="mt-1 text-xs text-ink-700/60">{s.awaitingApproval} item{s.awaitingApproval === 1 ? '' : 's'} in draft or review</p>
          <div className="mt-4 space-y-2">
            {data.awaiting.map((a: any) => (
              <Link key={a.kind + a.id} href={a.kind === 'post' ? `/admin/posts?id=${a.id}` : `/admin/pages/${a.id}`} className="flex items-center justify-between gap-2 rounded-sm border border-ink-900/10 bg-sand-50 p-3 no-underline hover:border-brand-300">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink-900">{a.title}</p>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-ink-700/55">{a.kind} · {a.status}</p>
                </div>
                <ArrowRight size={14} className="shrink-0 text-ink-700/40" />
              </Link>
            ))}
            {data.awaiting.length === 0 && <p className="text-sm text-ink-700/60">Nothing is awaiting approval.</p>}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-ink-900">Recent volunteer applications</h2>
            <Link href="/admin/volunteers" className="text-xs font-bold text-brand-600 no-underline">View all</Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.recent.applications.map((a: any) => (
              <div key={a.id} className="flex items-center justify-between gap-2 border-b border-ink-900/5 pb-3 last:border-0 last:pb-0">
                <div className="min-w-0"><p className="truncate text-sm font-bold text-ink-900">{a.full_name}</p><p className="truncate text-xs text-ink-700/60">{a.country} · {a.area_of_interest}</p></div>
                <span className="chip shrink-0 !text-[0.65rem]">{a.status}</span>
              </div>
            ))}
            {data.recent.applications.length === 0 && <p className="text-sm text-ink-700/60">No applications yet.</p>}
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-ink-900">Recent contact messages</h2>
            <Link href="/admin/messages" className="text-xs font-bold text-brand-600 no-underline">View all</Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.recent.messages.map((m: any) => (
              <div key={m.id} className="flex items-center justify-between gap-2 border-b border-ink-900/5 pb-3 last:border-0 last:pb-0">
                <div className="min-w-0"><p className="truncate text-sm font-bold text-ink-900">{m.name}</p><p className="truncate text-xs text-ink-700/60">{m.subject || m.email}</p></div>
                <span className="chip shrink-0 !text-[0.65rem]">{m.status}</span>
              </div>
            ))}
            {data.recent.messages.length === 0 && <p className="text-sm text-ink-700/60">No messages yet.</p>}
          </div>
        </div>
        <div className="card p-6">
          <h2 className="flex items-center gap-2 font-display text-xl text-ink-900"><Clock size={18} className="text-gold-500" /> Recent activity</h2>
          <div className="mt-4 space-y-3">
            {data.recentActivity.map((a: any) => (
              <div key={a.id} className="flex items-start justify-between gap-3 border-b border-ink-900/5 pb-3 text-xs last:border-0 last:pb-0">
                <div className="min-w-0"><p className="break-words font-bold text-ink-900">{a.user_name} <span className="font-medium text-ink-700/60">{a.action} {a.entity}</span></p>{a.details && <p className="mt-0.5 truncate text-ink-700/55">{a.details}</p>}</div>
                <span className="shrink-0 whitespace-nowrap text-ink-700/45">{fmtDate(a.created_at)}</span>
              </div>
            ))}
            {data.recentActivity.length === 0 && <p className="text-sm text-ink-700/60">No activity recorded yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
