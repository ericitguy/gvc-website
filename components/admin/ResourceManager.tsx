'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Plus, Search, X, Save, Trash2, Pencil, ExternalLink, RefreshCw, ChevronLeft } from 'lucide-react';
import { ImageField } from './MediaPicker';
import { statusLabel } from '@/lib/utils';

/* eslint-disable @typescript-eslint/no-explicit-any */
interface FieldDef { name: string; label: string; type: string; options?: string[]; help?: string; required?: boolean; full?: boolean; placeholder?: string }
interface ResourceDef { key: string; label: string; singular: string; description: string; viewOnly?: boolean; titleField: string; list: { name: string; label: string; type?: string }[]; fields: FieldDef[] }

function fmtDate(v: string) {
  if (!v) return '';
  const d = new Date(v.includes('T') || v.includes(' ') ? v.replace(' ', 'T') : v.length <= 10 ? v + 'T00:00:00' : v);
  if (isNaN(d.getTime())) return v;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function Badge({ value }: { value: string }) {
  const colors: Record<string, string> = {
    published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    subscribed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    completed: 'bg-blue-50 text-blue-700 border-blue-200',
    draft: 'bg-sand-100 text-ink-700 border-ink-900/10',
    review: 'bg-amber-50 text-amber-700 border-amber-200',
    scheduled: 'bg-blue-50 text-blue-700 border-blue-200',
    archived: 'bg-gray-100 text-gray-600 border-gray-200',
    new: 'bg-gold-100 text-gold-700 border-gold-300',
    in_progress: 'bg-blue-50 text-blue-700 border-blue-200',
    planned: 'bg-blue-50 text-blue-700 border-blue-200',
    reviewed: 'bg-amber-50 text-amber-700 border-amber-200',
    shortlisted: 'bg-purple-50 text-purple-700 border-purple-200',
    declined: 'bg-red-50 text-red-700 border-red-200',
  };
  return <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider ${colors[value] || 'bg-sand-100 text-ink-700 border-ink-900/10'}`}>{statusLabel(value)}</span>;
}

export default function ResourceManager({ resource, initialOpenId, backHref }: { resource: string; initialOpenId?: number; backHref?: string }) {
  const [def, setDef] = useState<ResourceDef | null>(null);
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editing, setEditing] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const openedRef = useRef(false);

  const load = useCallback(async (query = q, status = statusFilter) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/${resource}?q=${encodeURIComponent(query)}&status=${encodeURIComponent(status)}`, { cache: 'no-store' });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || 'Could not load records.');
      setDef(j.data.def);
      setRows(j.data.rows);
      if (initialOpenId && !openedRef.current) {
        const found = j.data.rows.find((r: any) => r.id === initialOpenId);
        if (found) { openedRef.current = true; setEditing(found); }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load records.');
    } finally {
      setLoading(false);
    }
  }, [resource, q, statusFilter, initialOpenId]);

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [resource]);

  function openNew() {
    if (!def) return;
    const blank: Record<string, any> = {};
    for (const f of def.fields) {
      blank[f.name] = f.type === 'checkbox' ? 0 : f.type === 'select' ? (f.options?.[0] || '') : f.type === 'number' ? 0 : '';
      if (f.name === 'status' && f.options) blank[f.name] = f.options.includes('draft') ? 'draft' : f.options[0];
      // New opportunities are active by default; testimonials and other checkboxes start unticked (e.g. approval is a deliberate step).
      if (f.name === 'active') blank[f.name] = 1;
    }
    setFormError('');
    setEditing({ __new: true, ...blank });
  }

  async function save() {
    if (!editing || !def) return;
    setSaving(true);
    setFormError('');
    try {
      const payload: Record<string, any> = {};
      for (const f of def.fields) payload[f.name] = editing[f.name];
      const isNew = !!editing.__new;
      const res = await fetch(isNew ? `/api/admin/${resource}` : `/api/admin/${resource}/${editing.id}`, {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || 'Save failed.');
      setNotice(isNew ? `${def.singular} created.` : `${def.singular} saved.`);
      setEditing(null);
      await load();
      setTimeout(() => setNotice(''), 4000);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

  async function remove(row: any) {
    if (!def) return;
    if (!window.confirm(`Delete this ${def.singular.toLowerCase()}? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/${resource}/${row.id}`, { method: 'DELETE' });
    const j = await res.json();
    if (!j.ok) { setError(j.error || 'Delete failed.'); return; }
    setNotice(`${def.singular} deleted.`);
    await load();
    setTimeout(() => setNotice(''), 4000);
  }

  const statusField = def?.fields.find((f) => f.name === 'status' && f.options);
  const hasStatusFilter = !!statusField && !def?.viewOnly;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {backHref && <a href={backHref} className="mb-2 inline-flex items-center gap-1 text-xs font-bold text-brand-600 no-underline"><ChevronLeft size={14} /> Back to list</a>}
          <p className="eyebrow"><span className="kicker-line" /> Content</p>
          <h1 className="mt-2 font-display text-3xl font-medium text-ink-900 sm:text-4xl">{def?.label || resource}</h1>
          {def?.description && <p className="mt-1 max-w-2xl text-sm text-ink-700/70">{def.description}</p>}
        </div>
        <div className="flex gap-2">
          <button onClick={() => load()} className="btn-ghost !px-3 !py-2.5 !text-xs" title="Refresh"><RefreshCw size={15} /></button>
          {def && !def.viewOnly && (
            <button onClick={openNew} className="btn-navy !py-2.5 !text-xs"><Plus size={15} /> New {def.singular.toLowerCase()}</button>
          )}
        </div>
      </div>

      {notice && <p className="mb-4 rounded-sm border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800" role="status">{notice}</p>}
      {error && <p className="mb-4 rounded-sm border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800" role="alert">{error}</p>}

      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-700/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') load(q, statusFilter); }} placeholder={`Search ${def?.label?.toLowerCase() || resource}…`} className="input !py-2.5 !pl-9" aria-label="Search records" />
        </div>
        {hasStatusFilter && (
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); load(q, e.target.value); }} className="input !w-auto !py-2.5" aria-label="Filter by status">
            <option value="">All statuses</option>
            {statusField!.options!.map((o) => <option key={o} value={o}>{statusLabel(o)}</option>)}
          </select>
        )}
        <button onClick={() => load(q, statusFilter)} className="btn-navy !px-5 !py-2.5 !text-xs">Search</button>
      </div>

      <div className="overflow-hidden rounded-sm border border-ink-900/10 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-ink-900/10 bg-sand-50 text-[0.68rem] font-bold uppercase tracking-wider text-ink-700/65">
              <tr>
                {def?.list.map((c) => <th key={c.name} className="px-4 py-3">{c.label}</th>)}
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-900/5">
              {loading && <tr><td colSpan={12} className="px-4 py-10 text-center text-sm text-ink-700/60">Loading…</td></tr>}
              {!loading && rows.length === 0 && <tr><td colSpan={12} className="px-4 py-10 text-center text-sm text-ink-700/60">No records found.</td></tr>}
              {!loading && rows.map((row) => (
                <tr key={row.id} className="align-middle transition-colors hover:bg-sand-50/60">
                  {def?.list.map((c) => (
                    <td key={c.name} className="px-4 py-3">
                      {c.type === 'image' ? (
                        row[c.name] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={row[c.name]} alt="" className="h-11 w-16 rounded-sm object-cover" />
                        ) : <span className="flex h-11 w-16 items-center justify-center rounded-sm bg-sand-100 text-[0.6rem] text-ink-700/40">—</span>
                      ) : c.type === 'badge' ? (
                        <Badge value={String(row[c.name] || '')} />
                      ) : c.type === 'date' ? (
                        fmtDate(String(row[c.name] || ''))
                      ) : (
                        <span className={`block max-w-[320px] truncate ${c.name === def.titleField ? 'font-bold text-ink-900' : 'text-ink-700/80'}`}>{String(row[c.name] ?? '')}</span>
                      )}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <button onClick={() => { setFormError(''); setEditing({ ...row }); }} className="rounded-sm border border-ink-900/10 p-2 text-ink-700 hover:bg-white hover:text-brand-600" title={def?.viewOnly ? 'View' : 'Edit'} aria-label={def?.viewOnly ? 'View' : 'Edit'}>
                        {def?.viewOnly ? <ExternalLink size={15} /> : <Pencil size={15} />}
                      </button>
                      {def && !def.viewOnly && (
                        <button onClick={() => remove(row)} className="rounded-sm border border-ink-900/10 p-2 text-ink-700 hover:border-red-200 hover:bg-red-50 hover:text-red-600" title="Delete" aria-label="Delete">
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor drawer */}
      {editing && def && (
        <div className="fixed inset-0 z-[85] flex justify-end bg-ink-950/50 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`${editing.__new ? 'New' : 'Edit'} ${def.singular}`}>
          <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-lift">
            <div className="flex items-center justify-between border-b border-ink-900/10 px-6 py-4">
              <div>
                <h2 className="font-display text-2xl text-ink-900">{editing.__new ? `New ${def.singular.toLowerCase()}` : `Edit ${def.singular.toLowerCase()}`}</h2>
                <p className="text-xs text-ink-700/55">{def.label}</p>
              </div>
              <button onClick={() => setEditing(null)} aria-label="Close editor" className="rounded-sm p-2 hover:bg-sand-100"><X size={19} /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {formError && <p className="mb-4 rounded-sm border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800" role="alert">{formError}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                {def.fields.map((f) => {
                  const val = editing[f.name];
                  const setVal = (v: any) => setEditing({ ...editing, [f.name]: v });
                  if (f.type === 'checkbox') {
                    return (
                      <label key={f.name} className="flex items-start gap-3 sm:col-span-2 rounded-sm border border-ink-900/10 bg-sand-50 p-3 text-sm">
                        <input type="checkbox" checked={!!val} onChange={(e) => setVal(e.target.checked ? 1 : 0)} className="mt-0.5 h-4 w-4 accent-brand-600" />
                        <span><span className="block font-bold text-ink-900">{f.label}</span>{f.help && <span className="text-xs text-ink-700/60">{f.help}</span>}</span>
                      </label>
                    );
                  }
                  return (
                    <div key={f.name} className={f.full || f.type === 'textarea' || f.type === 'image' ? 'sm:col-span-2' : ''}>
                      {f.type === 'image' ? (
                        <ImageField label={f.label} value={String(val || '')} onChange={setVal} />
                      ) : (
                        <>
                          <label htmlFor={`f-${f.name}`} className="label">{f.label}{f.required ? ' *' : ''}</label>
                          {f.type === 'textarea' && <textarea id={`f-${f.name}`} rows={f.name === 'content' || f.name === 'body' || f.name === 'description' ? 8 : 4} value={String(val ?? '')} onChange={(e) => setVal(e.target.value)} className="input" placeholder={f.placeholder} />}
                          {f.type === 'select' && (
                            <select id={`f-${f.name}`} value={String(val ?? '')} onChange={(e) => setVal(e.target.value)} className="input">
                              {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                            </select>
                          )}
                          {f.type === 'text' && <input id={`f-${f.name}`} value={String(val ?? '')} onChange={(e) => setVal(e.target.value)} className="input" placeholder={f.placeholder} />}
                          {f.type === 'email' && <input id={`f-${f.name}`} type="email" value={String(val ?? '')} onChange={(e) => setVal(e.target.value)} className="input" />}
                          {f.type === 'password' && <input id={`f-${f.name}`} type="password" value={String(val ?? '')} onChange={(e) => setVal(e.target.value)} className="input" autoComplete="new-password" placeholder={editing.__new ? 'Minimum 10 characters' : 'Leave blank to keep current password'} />}
                          {f.type === 'date' && <input id={`f-${f.name}`} type="date" value={String(val ?? '').slice(0, 10)} onChange={(e) => setVal(e.target.value)} className="input" />}
                          {f.type === 'number' && <input id={`f-${f.name}`} type="number" value={Number(val ?? 0)} onChange={(e) => setVal(Number(e.target.value))} className="input" />}
                          {f.type === 'file' && <input id={`f-${f.name}`} value={String(val ?? '')} onChange={(e) => setVal(e.target.value)} className="input" />}
                          {f.help && <p className="mt-1.5 text-xs text-ink-700/55">{f.help}</p>}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
              {resource === 'volunteers' && editing.cv_file && (
                <div className="mt-4 rounded-sm border border-ink-900/10 bg-sand-50 p-4 text-sm">
                  <p className="font-bold text-ink-900">CV attached</p>
                  <a href={`/api/admin/cv?file=${encodeURIComponent(editing.cv_file)}`} className="mt-1 inline-block text-xs font-bold text-brand-600 underline">Download CV</a>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-ink-900/10 bg-sand-50 px-6 py-4">
              <button onClick={() => setEditing(null)} className="btn-ghost !py-2.5 !text-sm">Cancel</button>
              <button onClick={save} disabled={saving} className="btn-primary !py-2.5 !text-sm"><Save size={15} /> {saving ? 'Saving…' : 'Save changes'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
