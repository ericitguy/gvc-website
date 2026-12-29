'use client';
import { useEffect, useState } from 'react';
import { Search, X, Check } from 'lucide-react';

interface MediaRow { id: number; file: string; alt: string; caption: string; category: string; mime: string }

export default function MediaPicker({ onSelect, onClose, title = 'Choose an image' }: { onSelect: (path: string) => void; onClose: () => void; title?: string }) {
  const [rows, setRows] = useState<MediaRow[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  async function load(query = '') {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/media?q=${encodeURIComponent(query)}`);
      const j = await res.json();
      if (j.ok) setRows(j.data.rows.filter((r: MediaRow) => /^image\//.test(r.mime) || /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(r.file)));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(''); }, []);

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-ink-950/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={title}>
      <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-sm bg-white shadow-lift">
        <div className="flex items-center justify-between border-b border-ink-900/10 px-5 py-4">
          <h2 className="font-display text-xl text-ink-900">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-sm p-2 hover:bg-sand-100"><X size={18} /></button>
        </div>
        <div className="flex gap-2 border-b border-ink-900/10 px-5 py-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') load(q); }} placeholder="Search media by name, caption or alt text…" className="input !py-2.5" aria-label="Search media" />
          <button onClick={() => load(q)} className="btn-navy !px-4 !py-2.5"><Search size={16} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <p className="text-sm text-ink-700/60">Loading media…</p>
          ) : rows.length === 0 ? (
            <p className="text-sm text-ink-700/60">No images found.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
              {rows.map((m) => (
                <button key={m.id} onClick={() => onSelect(m.file)} className="group overflow-hidden rounded-sm border border-ink-900/10 bg-sand-50 text-left transition-shadow hover:shadow-soft" title={m.caption || m.alt}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.file} alt={m.alt || ''} loading="lazy" className="aspect-square w-full object-cover" />
                  <span className="block truncate px-2 py-1.5 text-[0.68rem] font-semibold text-ink-700">{m.caption || m.alt || m.file.split('/').pop()}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-ink-900/10 bg-sand-50 px-5 py-3 text-xs text-ink-700/60">
          <span>Click an image to select it. Upload new images in the <a href="/admin/media" className="font-bold text-brand-600 underline">Media Library</a>.</span>
          <button onClick={onClose} className="btn-ghost !px-3 !py-1.5 !text-xs">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export function ImageField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-sm border border-ink-900/10 bg-sand-100">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full items-center justify-center text-[0.65rem] font-semibold text-ink-700/45">No image</span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="/assets/... or upload in Media Library" className="input !py-2 !text-xs" aria-label={`${label} path`} />
          <div className="flex gap-2">
            <button type="button" onClick={() => setOpen(true)} className="btn-outline !px-3 !py-1.5 !text-xs"><Check size={13} /> Choose from library</button>
            {value && <button type="button" onClick={() => onChange('')} className="btn-ghost !px-3 !py-1.5 !text-xs">Remove</button>}
          </div>
        </div>
      </div>
      {open && <MediaPicker title={`Choose image — ${label}`} onClose={() => setOpen(false)} onSelect={(p) => { onChange(p); setOpen(false); }} />}
    </div>
  );
}
