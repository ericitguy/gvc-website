'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Save, Plus, Trash2, ChevronUp, ChevronDown, GripVertical, Eye, History, RotateCcw, X } from 'lucide-react';
import { BLOCKS, BLOCK_MAP, type BlockField } from '@/lib/blocks';
import { ImageField } from './MediaPicker';
import { pageHref } from '@/lib/utils';

/* eslint-disable @typescript-eslint/no-explicit-any */
interface Revision { id: number; title: string; user_name: string; created_at: string }

function LinkEditor({ label, value, onChange }: { label: string; value: any; onChange: (v: any) => void }) {
  const v = value || {};
  return (
    <div>
      <label className="label">{label}</label>
      <div className="grid gap-2 sm:grid-cols-2">
        <input value={v.label || ''} onChange={(e) => onChange({ ...v, label: e.target.value })} placeholder="Button text" className="input !py-2 !text-xs" aria-label={`${label} text`} />
        <input value={v.href || ''} onChange={(e) => onChange({ ...v, href: e.target.value })} placeholder="/volunteer" className="input !py-2 !text-xs" aria-label={`${label} link`} />
      </div>
    </div>
  );
}

function BlockFields({ type, props, onChange }: { type: string; props: any; onChange: (props: any) => void }) {
  const def = BLOCK_MAP[type];
  if (!def) return null;
  const set = (name: string, val: any) => onChange({ ...props, [name]: val });

  return (
    <div className="grid gap-4">
      {def.fields.map((f: BlockField) => {
        const val = props[f.name];
        if (f.type === 'image') return <ImageField key={f.name} label={f.label} value={String(val || '')} onChange={(v) => set(f.name, v)} />;
        if (f.type === 'link') return <LinkEditor key={f.name} label={f.label} value={val} onChange={(v) => set(f.name, v)} />;
        if (f.type === 'items') {
          const items: any[] = Array.isArray(val) ? val : [];
          const updateItem = (idx: number, name: string, v: any) => {
            const next = items.map((it, i) => (i === idx ? { ...it, [name]: v } : it));
            set(f.name, next);
          };
          return (
            <div key={f.name}>
              <div className="mb-2 flex items-center justify-between">
                <label className="label !mb-0">{f.label}</label>
                <button type="button" onClick={() => set(f.name, [...items, Object.fromEntries((f.itemFields || []).map((x) => [x.name, x.type === 'link' ? { label: '', href: '' } : '']))])} className="btn-ghost !px-2 !py-1 !text-[0.68rem]"><Plus size={12} /> Add item</button>
              </div>
              <div className="space-y-3">
                {items.map((it, idx) => (
                  <div key={idx} className="rounded-sm border border-ink-900/10 bg-sand-50 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[0.65rem] font-bold uppercase tracking-wider text-ink-700/50">Item {idx + 1}</span>
                      <button type="button" onClick={() => set(f.name, items.filter((_, i) => i !== idx))} className="text-ink-700/50 hover:text-red-600" aria-label="Remove item"><Trash2 size={14} /></button>
                    </div>
                    <div className="grid gap-3">
                      {(f.itemFields || []).map((sub) => (
                        <div key={sub.name}>
                          {sub.type === 'image' ? (
                            <ImageField label={sub.label} value={String(it[sub.name] || '')} onChange={(v) => updateItem(idx, sub.name, v)} />
                          ) : sub.type === 'link' ? (
                            <LinkEditor label={sub.label} value={it[sub.name]} onChange={(v) => updateItem(idx, sub.name, v)} />
                          ) : sub.type === 'textarea' ? (
                            <div><label className="label !text-[0.65rem]">{sub.label}</label><textarea rows={2} value={String(it[sub.name] || '')} onChange={(e) => updateItem(idx, sub.name, e.target.value)} className="input !py-2 !text-xs" /></div>
                          ) : (
                            <div><label className="label !text-[0.65rem]">{sub.label}</label><input value={String(it[sub.name] || '')} onChange={(e) => updateItem(idx, sub.name, e.target.value)} className="input !py-2 !text-xs" /></div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                {items.length === 0 && <p className="text-xs text-ink-700/55">No items yet. Click “Add item”.</p>}
              </div>
            </div>
          );
        }
        if (f.type === 'textarea') {
          return (
            <div key={f.name}>
              <label className="label">{f.label}</label>
              <textarea rows={f.name === 'body' ? 7 : 3} value={String(val || '')} onChange={(e) => set(f.name, e.target.value)} className="input" />
              {f.help && <p className="mt-1 text-xs text-ink-700/55">{f.help}</p>}
            </div>
          );
        }
        return (
          <div key={f.name}>
            <label className="label">{f.label}</label>
            <input value={String(val || '')} onChange={(e) => set(f.name, e.target.value)} className="input" />
          </div>
        );
      })}
    </div>
  );
}

export default function PageBuilder({ pageId }: { pageId: number }) {
  const [page, setPage] = useState<any>(null);
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [openBlock, setOpenBlock] = useState<number | null>(0);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/pages/${pageId}`, { cache: 'no-store' });
    const j = await res.json();
    if (!j.ok) { setError(j.error || 'Could not load page.'); return; }
    const row = j.data.row;
    let blocks: any[] = [];
    try { blocks = JSON.parse(row.blocks || '[]'); } catch { blocks = []; }
    setPage({ ...row, blocks });
    setRevisions(j.data.revisions || []);
  }, [pageId]);

  useEffect(() => { load(); }, [load]);

  function flash(msg: string) { setNotice(msg); setTimeout(() => setNotice(''), 3500); }

  async function save() {
    if (!page) return;
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/pages/${pageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: page.title, slug: page.slug, eyebrow: page.eyebrow, excerpt: page.excerpt, status: page.status,
          seo_title: page.seo_title, seo_description: page.seo_description, blocks: page.blocks,
        }),
      });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || 'Save failed.');
      await load();
      flash('Page saved. A revision snapshot was recorded.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

  async function restore(id: number) {
    if (!window.confirm('Restore this earlier version? The current version is saved as a revision first.')) return;
    const res = await fetch(`/api/admin/pages/${pageId}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ restoreRevision: id }) });
    const j = await res.json();
    if (!j.ok) { setError(j.error || 'Restore failed.'); return; }
    await load();
    setShowHistory(false);
    flash('Earlier version restored.');
  }

  function addBlock(type: string) {
    const def = BLOCK_MAP[type];
    if (!def) return;
    const next = [...page.blocks, { type, props: JSON.parse(JSON.stringify(def.defaults)) }];
    setPage({ ...page, blocks: next });
    setOpenBlock(next.length - 1);
    setShowAdd(false);
  }
  function removeBlock(i: number) {
    setPage({ ...page, blocks: page.blocks.filter((_: any, idx: number) => idx !== i) });
    setOpenBlock(null);
  }
  function moveBlock(i: number, dir: number) {
    const j = i + dir;
    if (j < 0 || j >= page.blocks.length) return;
    const next = [...page.blocks];
    [next[i], next[j]] = [next[j], next[i]];
    setPage({ ...page, blocks: next });
    setOpenBlock(j);
  }
  function reorder(from: number, to: number) {
    if (from === to) return;
    const next = [...page.blocks];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setPage({ ...page, blocks: next });
    setOpenBlock(to);
  }
  function updateProps(i: number, props: any) {
    const next = page.blocks.map((b: any, idx: number) => (idx === i ? { ...b, props } : b));
    setPage({ ...page, blocks: next });
  }

  if (!page) {
    return (
      <div>
        {error ? <p className="rounded-sm border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p> : <div className="h-64 animate-pulse rounded-sm bg-white" />}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Link href="/admin/pages" className="mb-2 inline-flex items-center gap-1 text-xs font-bold text-brand-600 no-underline"><ArrowLeft size={13} /> All pages</Link>
          <p className="eyebrow"><span className="kicker-line" /> Visual page editor</p>
          <h1 className="mt-1.5 font-display text-3xl font-medium text-ink-900 sm:text-4xl">{page.title}</h1>
          <p className="mt-1 text-xs text-ink-700/55">{pageHref(page.slug)} · Last updated {String(page.updated_at || '').slice(0, 16)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setShowHistory(true)} className="btn-outline !py-2.5 !text-xs"><History size={14} /> History ({revisions.length})</button>
          <Link href={`${pageHref(page.slug)}?preview=1`} target="_blank" className="btn-outline !py-2.5 !text-xs"><Eye size={14} /> Preview</Link>
          <button onClick={save} disabled={saving} className="btn-primary !py-2.5 !text-xs"><Save size={14} /> {saving ? 'Saving…' : 'Save page'}</button>
        </div>
      </div>

      {notice && <p className="mb-4 rounded-sm border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800" role="status">{notice}</p>}
      {error && <p className="mb-4 rounded-sm border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800" role="alert">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Blocks */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl text-ink-900">Page sections ({page.blocks.length})</h2>
            <button onClick={() => setShowAdd(true)} className="btn-navy !py-2 !text-xs"><Plus size={14} /> Add section</button>
          </div>
          <div className="space-y-3">
            {page.blocks.map((block: any, i: number) => {
              const def = BLOCK_MAP[block.type];
              const open = openBlock === i;
              return (
                <div
                  key={i}
                  draggable
                  onDragStart={() => setDragIndex(i)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => { if (dragIndex !== null) reorder(dragIndex, i); setDragIndex(null); }}
                  className={`rounded-sm border bg-white transition-shadow ${open ? 'border-brand-300 shadow-soft' : 'border-ink-900/10'} ${dragIndex === i ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-center gap-2 px-3 py-3">
                    <span className="cursor-grab text-ink-700/35" title="Drag to reorder" aria-hidden="true"><GripVertical size={17} /></span>
                    <button onClick={() => setOpenBlock(open ? null : i)} className="flex flex-1 items-center gap-3 text-left" aria-expanded={open}>
                      <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-brand-50 text-xs font-bold text-brand-600">{i + 1}</span>
                      <span>
                        <span className="block text-sm font-bold text-ink-900">{def?.label || block.type}</span>
                        <span className="block max-w-md truncate text-xs text-ink-700/55">{block.props?.title || block.props?.eyebrow || def?.description}</span>
                      </span>
                    </button>
                    <div className="flex gap-1">
                      <button onClick={() => moveBlock(i, -1)} disabled={i === 0} className="rounded-sm p-1.5 text-ink-700/60 hover:bg-sand-100 disabled:opacity-25" aria-label="Move section up"><ChevronUp size={15} /></button>
                      <button onClick={() => moveBlock(i, 1)} disabled={i === page.blocks.length - 1} className="rounded-sm p-1.5 text-ink-700/60 hover:bg-sand-100 disabled:opacity-25" aria-label="Move section down"><ChevronDown size={15} /></button>
                      <button onClick={() => removeBlock(i)} className="rounded-sm p-1.5 text-ink-700/60 hover:bg-red-50 hover:text-red-600" aria-label="Delete section"><Trash2 size={15} /></button>
                    </div>
                  </div>
                  {open && (
                    <div className="border-t border-ink-900/10 bg-sand-50/60 p-4">
                      <BlockFields type={block.type} props={block.props || {}} onChange={(props) => updateProps(i, props)} />
                    </div>
                  )}
                </div>
              );
            })}
            {page.blocks.length === 0 && (
              <div className="rounded-sm border border-dashed border-ink-900/20 bg-white p-10 text-center">
                <p className="font-display text-xl text-ink-900">This page has no sections yet.</p>
                <button onClick={() => setShowAdd(true)} className="btn-navy mt-4 !py-2 !text-xs"><Plus size={14} /> Add your first section</button>
              </div>
            )}
          </div>
        </div>

        {/* Settings */}
        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="font-display text-lg text-ink-900">Page settings</h2>
            <div className="mt-4 grid gap-3">
              <div><label className="label">Title</label><input value={page.title} onChange={(e) => setPage({ ...page, title: e.target.value })} className="input !py-2.5 !text-sm" /></div>
              <div><label className="label">URL slug</label><input value={page.slug} onChange={(e) => setPage({ ...page, slug: e.target.value })} className="input !py-2.5 !text-sm" /></div>
              <div><label className="label">Eyebrow</label><input value={page.eyebrow || ''} onChange={(e) => setPage({ ...page, eyebrow: e.target.value })} className="input !py-2.5 !text-sm" /></div>
              <div><label className="label">Excerpt</label><textarea rows={2} value={page.excerpt || ''} onChange={(e) => setPage({ ...page, excerpt: e.target.value })} className="input !text-sm" /></div>
              <div>
                <label className="label">Status</label>
                <select value={page.status} onChange={(e) => setPage({ ...page, status: e.target.value })} className="input !py-2.5 !text-sm">
                  <option value="draft">Draft</option>
                  <option value="review">In review</option>
                  <option value="approved">Approved</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
                <p className="mt-1 text-xs text-ink-700/55">Only “Published” pages are visible to the public.</p>
              </div>
            </div>
          </div>
          <div className="card p-5">
            <h2 className="font-display text-lg text-ink-900">SEO</h2>
            <div className="mt-4 grid gap-3">
              <div><label className="label">SEO title</label><input value={page.seo_title || ''} onChange={(e) => setPage({ ...page, seo_title: e.target.value })} className="input !py-2.5 !text-sm" /></div>
              <div><label className="label">Meta description</label><textarea rows={3} value={page.seo_description || ''} onChange={(e) => setPage({ ...page, seo_description: e.target.value })} className="input !text-sm" /></div>
            </div>
          </div>
          <button onClick={save} disabled={saving} className="btn-primary w-full"><Save size={15} /> {saving ? 'Saving…' : 'Save page'}</button>
        </aside>
      </div>

      {/* Add block modal */}
      {showAdd && (
        <div className="fixed inset-0 z-[88] flex items-center justify-center bg-ink-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Add section">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-sm bg-white p-6 shadow-lift">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl text-ink-900">Add a section</h2>
              <button onClick={() => setShowAdd(false)} aria-label="Close" className="rounded-sm p-2 hover:bg-sand-100"><X size={18} /></button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {BLOCKS.map((b) => (
                <button key={b.type} onClick={() => addBlock(b.type)} className="rounded-sm border border-ink-900/10 p-4 text-left transition-colors hover:border-brand-300 hover:bg-sand-50">
                  <span className="block text-sm font-bold text-ink-900">{b.label}</span>
                  <span className="mt-0.5 block text-xs text-ink-700/60">{b.description}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* History modal */}
      {showHistory && (
        <div className="fixed inset-0 z-[88] flex items-center justify-center bg-ink-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Revision history">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-sm bg-white p-6 shadow-lift">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl text-ink-900">Revision history</h2>
              <button onClick={() => setShowHistory(false)} aria-label="Close" className="rounded-sm p-2 hover:bg-sand-100"><X size={18} /></button>
            </div>
            <div className="space-y-2">
              {revisions.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-3 rounded-sm border border-ink-900/10 bg-sand-50 p-3">
                  <div><p className="text-sm font-bold text-ink-900">{r.title}</p><p className="text-xs text-ink-700/55">{r.user_name} · {String(r.created_at).replace('T', ' ').slice(0, 16)}</p></div>
                  <button onClick={() => restore(r.id)} className="btn-outline !px-3 !py-1.5 !text-xs"><RotateCcw size={13} /> Restore</button>
                </div>
              ))}
              {revisions.length === 0 && <p className="text-sm text-ink-700/60">No revisions yet. A snapshot is saved each time you save the page.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
