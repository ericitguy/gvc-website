'use client';
import { useCallback, useEffect, useState } from 'react';
import { Search, Upload, Trash2, Pencil, X, Copy, Check, Save } from 'lucide-react';

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function MediaLibrary() {
  const [rows, setRows] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [copied, setCopied] = useState('');
  const [showUpload, setShowUpload] = useState(false);

  const load = useCallback(async (query = q) => {
    setLoading(true);
    const res = await fetch(`/api/admin/media?q=${encodeURIComponent(query)}`, { cache: 'no-store' });
    const j = await res.json();
    if (j.ok) setRows(j.data.rows); else setError(j.error || 'Could not load media.');
    setLoading(false);
  }, [q]);

  useEffect(() => { load(''); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  function flash(msg: string) { setNotice(msg); setTimeout(() => setNotice(''), 3500); }

  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setUploading(true); setError('');
    try {
      const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || 'Upload failed.');
      form.reset();
      setShowUpload(false);
      flash('File uploaded and added to the media library.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function saveEdit() {
    if (!editing) return;
    const res = await fetch(`/api/admin/media/${editing.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ alt: editing.alt, caption: editing.caption, title: editing.title, category: editing.category, file: editing.file }) });
    const j = await res.json();
    if (!j.ok) { setError(j.error || 'Save failed.'); return; }
    setEditing(null);
    flash('Media details saved.');
    load();
  }

  async function remove(row: any) {
    if (!window.confirm(`Delete ${row.file.split('/').pop()}?${row.file.startsWith('/uploads/') ? ' This removes the file from disk.' : ' This migrated asset stays on disk and is only removed from the library.'}`)) return;
    const res = await fetch(`/api/admin/media/${row.id}`, { method: 'DELETE' });
    const j = await res.json();
    if (!j.ok) { setError(j.error || 'Delete failed.'); return; }
    flash('Media removed.');
    load();
  }

  function copyPath(file: string) {
    navigator.clipboard?.writeText(file).then(() => { setCopied(file); setTimeout(() => setCopied(''), 1800); }).catch(() => {});
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow"><span className="kicker-line" /> Media</p>
          <h1 className="mt-2 font-display text-3xl font-medium text-ink-900 sm:text-4xl">Media library</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-700/70">Upload, organise and reuse images and documents across pages, projects and articles. Click a path to copy it for use in a project gallery.</p>
        </div>
        <button onClick={() => setShowUpload(true)} className="btn-navy !py-2.5 !text-xs"><Upload size={15} /> Upload file</button>
      </div>

      {notice && <p className="mb-4 rounded-sm border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800" role="status">{notice}</p>}
      {error && <p className="mb-4 rounded-sm border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800" role="alert">{error}</p>}

      <div className="mb-4 flex gap-2">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-700/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') load(q); }} placeholder="Search by file name, title, alt text or caption…" className="input !py-2.5 !pl-9" aria-label="Search media" />
        </div>
        <button onClick={() => load(q)} className="btn-navy !px-5 !py-2.5 !text-xs">Search</button>
      </div>

      {loading ? <p className="text-sm text-ink-700/60">Loading media…</p> : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {rows.map((m) => (
            <figure key={m.id} className="group overflow-hidden rounded-sm border border-ink-900/10 bg-white">
              <div className="relative aspect-[4/3] bg-sand-100">
                {/\.pdf$/i.test(m.file) ? (
                  <a href={m.file} target="_blank" rel="noopener noreferrer" className="flex h-full flex-col items-center justify-center gap-1 text-xs font-bold text-brand-600 no-underline"><span className="text-3xl">PDF</span> Open document</a>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.file} alt={m.alt || ''} loading="lazy" className="h-full w-full object-cover" />
                )}
                <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button onClick={() => setEditing({ ...m })} className="rounded-sm bg-white/95 p-1.5 text-ink-900 shadow-sm hover:text-brand-600" title="Edit details" aria-label="Edit details"><Pencil size={14} /></button>
                  <button onClick={() => remove(m)} className="rounded-sm bg-white/95 p-1.5 text-ink-900 shadow-sm hover:text-red-600" title="Delete" aria-label="Delete"><Trash2 size={14} /></button>
                </div>
              </div>
              <figcaption className="p-3">
                <p className="truncate text-xs font-bold text-ink-900" title={m.caption || m.alt}>{m.caption || m.title || m.file.split('/').pop()}</p>
                <p className="mt-0.5 text-[0.65rem] text-ink-700/55">{m.category} · {(m.bytes / 1024).toFixed(0)} KB</p>
                <button onClick={() => copyPath(m.file)} className="mt-2 inline-flex w-full items-center gap-1.5 truncate rounded-sm bg-sand-50 px-2 py-1.5 text-left text-[0.65rem] font-semibold text-ink-700/75 hover:bg-sand-100" title="Copy path">
                  {copied === m.file ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />} <span className="truncate">{m.file}</span>
                </button>
              </figcaption>
            </figure>
          ))}
          {rows.length === 0 && <p className="col-span-full text-sm text-ink-700/60">No media found.</p>}
        </div>
      )}

      {showUpload && (
        <div className="fixed inset-0 z-[88] flex items-center justify-center bg-ink-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Upload file">
          <form onSubmit={upload} className="w-full max-w-lg rounded-sm bg-white p-6 shadow-lift">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl text-ink-900">Upload file</h2>
              <button type="button" onClick={() => setShowUpload(false)} aria-label="Close" className="rounded-sm p-2 hover:bg-sand-100"><X size={18} /></button>
            </div>
            <div className="grid gap-4">
              <div>
                <label className="label">File (JPG, PNG, WebP, GIF or PDF · max 12 MB) *</label>
                <input type="file" name="file" required accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" className="input" />
              </div>
              <div>
                <label className="label">Title</label>
                <input name="title" className="input" placeholder="e.g. NAEFOP launch audience" />
              </div>
              <div>
                <label className="label">Alternative text (for accessibility) *</label>
                <input name="alt" className="input" placeholder="Describe what is in the image" />
              </div>
              <div>
                <label className="label">Caption</label>
                <input name="caption" className="input" />
              </div>
              <div>
                <label className="label">Category / folder</label>
                <select name="category" className="input" defaultValue="general">
                  {['general', 'brand', 'leadership', 'projects', 'community', 'events', 'programs', 'campaigns', 'backgrounds', 'news', 'publications', 'documents'].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setShowUpload(false)} className="btn-ghost !py-2.5 !text-sm">Cancel</button>
              <button type="submit" disabled={uploading} className="btn-primary !py-2.5 !text-sm"><Upload size={15} /> {uploading ? 'Uploading…' : 'Upload'}</button>
            </div>
          </form>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[88] flex items-center justify-center bg-ink-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Edit media">
          <div className="w-full max-w-lg rounded-sm bg-white p-6 shadow-lift">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl text-ink-900">Edit media details</h2>
              <button onClick={() => setEditing(null)} aria-label="Close" className="rounded-sm p-2 hover:bg-sand-100"><X size={18} /></button>
            </div>
            <div className="grid gap-4">
              <div><label className="label">File path or URL</label><input value={editing.file} onChange={(e) => setEditing({ ...editing, file: e.target.value })} className="input !text-xs" /></div>
              <div><label className="label">Title</label><input value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="input" /></div>
              <div><label className="label">Alternative text</label><input value={editing.alt || ''} onChange={(e) => setEditing({ ...editing, alt: e.target.value })} className="input" /></div>
              <div><label className="label">Caption</label><input value={editing.caption || ''} onChange={(e) => setEditing({ ...editing, caption: e.target.value })} className="input" /></div>
              <div><label className="label">Category / folder</label><input value={editing.category || ''} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="input" /></div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setEditing(null)} className="btn-ghost !py-2.5 !text-sm">Cancel</button>
              <button onClick={saveEdit} className="btn-primary !py-2.5 !text-sm"><Save size={15} /> Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
