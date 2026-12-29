'use client';
import { useEffect, useState } from 'react';
import { Save, Plus, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import { DEFAULT_NAV, type NavItem } from '@/lib/nav';

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function MenuEditor() {
  const [menu, setMenu] = useState<NavItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/settings', { cache: 'no-store' }).then((r) => r.json()).then((j) => {
      if (!j.ok) { setError(j.error || 'Could not load menus.'); setLoading(false); return; }
      const row = j.data.settings.find((r: any) => r.key === 'headerMenu');
      let parsed: NavItem[] = DEFAULT_NAV;
      if (row) { try { const v = JSON.parse(row.value); if (Array.isArray(v) && v.length) parsed = v; } catch { /* keep default */ } }
      setMenu(JSON.parse(JSON.stringify(parsed)));
      setLoading(false);
    }).catch(() => { setError('Could not load menus.'); setLoading(false); });
  }, []);

  function update(i: number, patch: Partial<NavItem>) { setMenu(menu.map((m, idx) => (idx === i ? { ...m, ...patch } : m))); }
  function move(i: number, dir: number) {
    const j = i + dir; if (j < 0 || j >= menu.length) return;
    const next = [...menu]; [next[i], next[j]] = [next[j], next[i]]; setMenu(next);
  }
  function addTop() { setMenu([...menu, { label: 'New item', href: '/about' }]); }
  function addChild(i: number) {
    const item = menu[i];
    update(i, { children: [...(item.children || []), { label: 'New link', href: '/', desc: '' }] });
  }
  function updateChild(i: number, ci: number, patch: any) {
    const kids = [...(menu[i].children || [])];
    kids[ci] = { ...kids[ci], ...patch };
    update(i, { children: kids });
  }
  function removeChild(i: number, ci: number) {
    const kids = (menu[i].children || []).filter((_, idx) => idx !== ci);
    update(i, { children: kids.length ? kids : undefined });
  }

  async function save() {
    setSaving(true); setError('');
    const res = await fetch('/api/admin/settings', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ headerMenu: JSON.stringify(menu) }) });
    const j = await res.json();
    setSaving(false);
    if (!j.ok) { setError(j.error || 'Save failed.'); return; }
    setNotice('Navigation menu saved. The website header now uses this menu.');
    setTimeout(() => setNotice(''), 4000);
  }

  async function reset() {
    if (!window.confirm('Reset the header menu to the default GVC navigation?')) return;
    setMenu(JSON.parse(JSON.stringify(DEFAULT_NAV)));
    const res = await fetch('/api/admin/settings', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ headerMenu: JSON.stringify(DEFAULT_NAV) }) });
    const j = await res.json();
    if (j.ok) { setNotice('Menu reset to default.'); setTimeout(() => setNotice(''), 3500); }
  }

  if (loading) return <div className="h-64 animate-pulse rounded-sm bg-white" />;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow"><span className="kicker-line" /> Site</p>
          <h1 className="mt-2 font-display text-3xl font-medium text-ink-900 sm:text-4xl">Navigation menus</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-700/70">Edit the main website header menu. Add dropdown links, change labels and reorder items. Footer links are fixed for consistency.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={reset} className="btn-ghost !py-2.5 !text-xs">Reset to default</button>
          <button onClick={save} disabled={saving} className="btn-primary !py-2.5 !text-xs"><Save size={14} /> {saving ? 'Saving…' : 'Save menu'}</button>
        </div>
      </div>
      {notice && <p className="mb-4 rounded-sm border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800" role="status">{notice}</p>}
      {error && <p className="mb-4 rounded-sm border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800" role="alert">{error}</p>}

      <div className="space-y-3">
        {menu.map((item, i) => (
          <div key={i} className="card p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1"><label className="label">Label</label><input value={item.label} onChange={(e) => update(i, { label: e.target.value })} className="input !py-2.5 !text-sm" /></div>
              <div className="flex-1"><label className="label">Link</label><input value={item.href} onChange={(e) => update(i, { href: e.target.value })} className="input !py-2.5 !text-sm" /></div>
              <div className="flex gap-1">
                <button onClick={() => move(i, -1)} disabled={i === 0} className="rounded-sm border border-ink-900/10 p-2 text-ink-700 hover:bg-sand-100 disabled:opacity-30" aria-label="Move up"><ChevronUp size={15} /></button>
                <button onClick={() => move(i, 1)} disabled={i === menu.length - 1} className="rounded-sm border border-ink-900/10 p-2 text-ink-700 hover:bg-sand-100 disabled:opacity-30" aria-label="Move down"><ChevronDown size={15} /></button>
                <button onClick={() => { if (window.confirm(`Remove “${item.label}” from the menu?`)) setMenu(menu.filter((_, idx) => idx !== i)); }} className="rounded-sm border border-ink-900/10 p-2 text-ink-700 hover:border-red-200 hover:bg-red-50 hover:text-red-600" aria-label="Remove item"><Trash2 size={15} /></button>
              </div>
            </div>

            <div className="mt-4 border-t border-ink-900/10 pt-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-700/60">Dropdown links ({item.children?.length || 0})</span>
                <button onClick={() => addChild(i)} className="btn-ghost !px-2 !py-1 !text-[0.68rem]"><Plus size={12} /> Add dropdown link</button>
              </div>
              <div className="space-y-2">
                {(item.children || []).map((child, ci) => (
                  <div key={ci} className="grid gap-2 rounded-sm bg-sand-50 p-3 sm:grid-cols-[1fr_1fr_1.2fr_auto]">
                    <input value={child.label} onChange={(e) => updateChild(i, ci, { label: e.target.value })} placeholder="Label" className="input !py-2 !text-xs" aria-label="Link label" />
                    <input value={child.href} onChange={(e) => updateChild(i, ci, { href: e.target.value })} placeholder="/link" className="input !py-2 !text-xs" aria-label="Link URL" />
                    <input value={child.desc || ''} onChange={(e) => updateChild(i, ci, { desc: e.target.value })} placeholder="Short description" className="input !py-2 !text-xs" aria-label="Link description" />
                    <button onClick={() => removeChild(i, ci)} className="rounded-sm border border-ink-900/10 p-2 text-ink-700 hover:bg-red-50 hover:text-red-600" aria-label="Remove dropdown link"><Trash2 size={14} /></button>
                  </div>
                ))}
                {(item.children || []).length === 0 && <p className="text-xs text-ink-700/50">No dropdown links. This item is a direct link.</p>}
              </div>
            </div>
          </div>
        ))}
        <button onClick={addTop} className="btn-outline w-full !py-3 !text-xs"><Plus size={14} /> Add top-level menu item</button>
      </div>
    </div>
  );
}
