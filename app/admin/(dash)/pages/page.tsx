'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus, Pencil, Trash2, ExternalLink, FileStack, Home } from 'lucide-react';
import { pageHref, statusLabel } from '@/lib/utils';

/* eslint-disable @typescript-eslint/no-explicit-any */
interface PageRow { id: number; slug: string; title: string; eyebrow: string; status: string; template: string; updated_at: string; blocks: string }

export default function AdminPagesList() {
  const router = useRouter();
  const [rows, setRows] = useState<PageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    const res = await fetch('/api/admin/pages', { cache: 'no-store' });
    const j = await res.json();
    if (j.ok) setRows(j.data.rows); else setError(j.error || 'Could not load pages.');
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function create() {
    if (!newTitle.trim()) return;
    setBusy(true);
    const res = await fetch('/api/admin/pages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: newTitle, slug: newSlug, status: 'draft' }) });
    const j = await res.json();
    setBusy(false);
    if (j.ok) router.push(`/admin/pages/${j.data.id}`);
    else setError(j.error || 'Could not create page.');
  }

  async function remove(row: PageRow) {
    if (!window.confirm(`Delete page “${row.title}”? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/pages/${row.id}`, { method: 'DELETE' });
    const j = await res.json();
    if (!j.ok) setError(j.error || 'Delete failed.'); else load();
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow"><span className="kicker-line" /> Content</p>
          <h1 className="mt-2 font-display text-3xl font-medium text-ink-900 sm:text-4xl">Pages</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-700/70">Create and edit pages with the visual page builder. Arrange sections, change text and images, preview and publish.</p>
        </div>
        <button onClick={() => setCreating(true)} className="btn-navy !py-2.5 !text-xs"><Plus size={15} /> New page</button>
      </div>

      {error && <p className="mb-4 rounded-sm border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800" role="alert">{error}</p>}

      <div className="mb-5 rounded-sm border border-brand-200 bg-brand-50 p-4 text-xs leading-relaxed text-ink-700/80">
        <strong className="text-ink-900">Tip:</strong> The homepage is a coded showcase page. Other pages — About, History, Mission, Values, Approach, Structure, Global Presence, Get Involved, Support, Privacy and Terms — are fully editable here with the page builder. New pages appear at <code>/p/your-slug</code>.
      </div>

      <div className="overflow-hidden rounded-sm border border-ink-900/10 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink-900/10 bg-sand-50 text-[0.68rem] font-bold uppercase tracking-wider text-ink-700/65">
            <tr><th className="px-4 py-3">Page</th><th className="px-4 py-3">URL</th><th className="px-4 py-3">Sections</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Updated</th><th className="px-4 py-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-ink-900/5">
            {loading && <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-ink-700/60">Loading…</td></tr>}
            {!loading && rows.map((row) => {
              let count = 0;
              try { count = JSON.parse(row.blocks || '[]').length; } catch { count = 0; }
              return (
                <tr key={row.id} className="hover:bg-sand-50/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {row.slug === 'about' && <Home size={14} className="text-gold-500" />}
                      <span className="font-bold text-ink-900">{row.title}</span>
                    </div>
                    {row.eyebrow && <span className="text-xs text-ink-700/55">{row.eyebrow}</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-700/70">{pageHref(row.slug)}</td>
                  <td className="px-4 py-3 text-xs text-ink-700/70">{count}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider ${row.status === 'published' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-ink-900/10 bg-sand-100 text-ink-700'}`}>{statusLabel(row.status)}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-700/60">{String(row.updated_at).slice(0, 10)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <Link href={`/admin/pages/${row.id}`} className="rounded-sm border border-ink-900/10 p-2 text-ink-700 hover:bg-white hover:text-brand-600" title="Edit page" aria-label="Edit page"><Pencil size={15} /></Link>
                      <Link href={pageHref(row.slug)} target="_blank" className="rounded-sm border border-ink-900/10 p-2 text-ink-700 hover:bg-white hover:text-brand-600" title="View page" aria-label="View page"><ExternalLink size={15} /></Link>
                      <button onClick={() => remove(row)} className="rounded-sm border border-ink-900/10 p-2 text-ink-700 hover:border-red-200 hover:bg-red-50 hover:text-red-600" title="Delete page" aria-label="Delete page"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {creating && (
        <div className="fixed inset-0 z-[88] flex items-center justify-center bg-ink-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="New page">
          <div className="w-full max-w-md rounded-sm bg-white p-6 shadow-lift">
            <h2 className="font-display text-2xl text-ink-900">Create a new page</h2>
            <p className="mt-1 text-xs text-ink-700/60">A starter hero section is added. You can change everything in the page builder.</p>
            <div className="mt-4 grid gap-3">
              <div><label className="label">Page title *</label><input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="input" autoFocus /></div>
              <div><label className="label">URL slug (optional)</label><input value={newSlug} onChange={(e) => setNewSlug(e.target.value)} placeholder="generated from title" className="input" /></div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setCreating(false)} className="btn-ghost !py-2.5 !text-sm">Cancel</button>
              <button onClick={create} disabled={busy || !newTitle.trim()} className="btn-primary !py-2.5 !text-sm"><FileStack size={15} /> {busy ? 'Creating…' : 'Create & edit'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
