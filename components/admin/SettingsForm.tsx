'use client';
import { useEffect, useState } from 'react';
import { Save, Globe, BarChart3 } from 'lucide-react';

/* eslint-disable @typescript-eslint/no-explicit-any */
const SCALAR_FIELDS: { key: string; label: string; type?: 'text' | 'textarea' | 'checkbox'; full?: boolean }[] = [
  { key: 'siteName', label: 'Organisation name' },
  { key: 'shortName', label: 'Short name' },
  { key: 'tagline', label: 'Tagline', full: true },
  { key: 'founded', label: 'Year founded' },
  { key: 'email', label: 'Contact email' },
  { key: 'phone', label: 'Phone (display)' },
  { key: 'phoneRaw', label: 'Phone (for tel: link)' },
  { key: 'officeHours', label: 'Office hours' },
  { key: 'addressLine1', label: 'Address line 1', full: true },
  { key: 'addressLine2', label: 'Address line 2', full: true },
  { key: 'mission', label: 'Mission statement', type: 'textarea', full: true },
  { key: 'vision', label: 'Vision statement', type: 'textarea', full: true },
  { key: 'seoTitle', label: 'Default SEO title', full: true },
  { key: 'seoDescription', label: 'Default SEO description', type: 'textarea', full: true },
  { key: 'newsletterBlurb', label: 'Newsletter blurb', type: 'textarea', full: true },
  { key: 'footerNote', label: 'Footer mission statement', type: 'textarea', full: true },
  { key: 'analyticsEnabled', label: 'Privacy-conscious website analytics enabled', type: 'checkbox', full: true },
];

const SOCIALS = ['facebook', 'x', 'instagram', 'linkedin', 'youtube'];

function parseRows(rows: any[]) {
  const out: Record<string, any> = {};
  for (const r of rows) {
    try { out[r.key] = JSON.parse(r.value); } catch { out[r.key] = r.value; }
  }
  return out;
}

export default function SettingsForm({ mode = 'all' }: { mode?: 'all' | 'seo' | 'general' }) {
  const [data, setData] = useState<Record<string, any> | null>(null);
  const [statsText, setStatsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/settings', { cache: 'no-store' }).then((r) => r.json()).then((j) => {
      if (!j.ok) { setError(j.error || 'Could not load settings.'); return; }
      const parsed = parseRows(j.data.settings);
      parsed.social = parsed.social || {};
      parsed.analyticsEnabled = String(parsed.analyticsEnabled) !== 'false';
      setData(parsed);
      setStatsText(JSON.stringify(parsed.stats || [], null, 2));
    }).catch(() => setError('Could not load settings.'));
  }, []);

  async function save() {
    if (!data) return;
    setSaving(true); setError(''); setNotice('');
    try {
      let stats = data.stats;
      if (mode === 'all') {
        try { stats = JSON.parse(statsText); if (!Array.isArray(stats)) throw new Error('Stats must be a JSON array.'); }
        catch (e) { throw new Error('Homepage statistics must be valid JSON: ' + (e instanceof Error ? e.message : '')); }
      }
      const payload: Record<string, any> = {};
      if (mode === 'all') {
        for (const f of SCALAR_FIELDS) {
          if (f.type === 'checkbox') payload[f.key] = data[f.key] ? 'true' : 'false';
          else payload[f.key] = String(data[f.key] ?? '');
        }
        const social: Record<string, string> = {};
        for (const s of SOCIALS) social[s] = String(data.social?.[s] || '');
        payload.social = JSON.stringify(social);
        payload.stats = JSON.stringify(stats || []);
      }
      if (mode === 'seo' || mode === 'all') {
        payload.seoTitle = String(data.seoTitle || '');
        payload.seoDescription = String(data.seoDescription || '');
      }
      const res = await fetch('/api/admin/settings', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || 'Save failed.');
      setNotice('Settings saved.');
      setTimeout(() => setNotice(''), 3500);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

  if (!data) return error ? <p className="rounded-sm border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p> : <div className="h-64 animate-pulse rounded-sm bg-white" />;

  const fields = mode === 'seo' ? SCALAR_FIELDS.filter((f) => f.key === 'seoTitle' || f.key === 'seoDescription') : SCALAR_FIELDS;

  return (
    <div className="space-y-6">
      {notice && <p className="rounded-sm border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800" role="status">{notice}</p>}
      {error && <p className="rounded-sm border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800" role="alert">{error}</p>}

      <div className="card p-6">
        <h2 className="flex items-center gap-2 font-display text-xl text-ink-900"><Globe size={18} className="text-gold-500" /> {mode === 'seo' ? 'Search engine settings' : 'Organisation information'}</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.key} className={f.full || f.type === 'textarea' ? 'sm:col-span-2' : ''}>
              {f.type === 'checkbox' ? (
                <label className="flex items-center gap-3 rounded-sm border border-ink-900/10 bg-sand-50 p-3 text-sm">
                  <input type="checkbox" checked={!!data[f.key]} onChange={(e) => setData({ ...data, [f.key]: e.target.checked })} className="h-4 w-4 accent-brand-600" />
                  <span className="font-semibold text-ink-900">{f.label}</span>
                </label>
              ) : f.type === 'textarea' ? (
                <>
                  <label htmlFor={`s-${f.key}`} className="label">{f.label}</label>
                  <textarea id={`s-${f.key}`} rows={f.key === 'mission' || f.key === 'vision' ? 3 : 2} value={String(data[f.key] ?? '')} onChange={(e) => setData({ ...data, [f.key]: e.target.value })} className="input" />
                </>
              ) : (
                <>
                  <label htmlFor={`s-${f.key}`} className="label">{f.label}</label>
                  <input id={`s-${f.key}`} value={String(data[f.key] ?? '')} onChange={(e) => setData({ ...data, [f.key]: e.target.value })} className="input" />
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {mode === 'all' && (
        <>
          <div className="card p-6">
            <h2 className="font-display text-xl text-ink-900">Social media links</h2>
            <p className="mt-1 text-xs text-ink-700/60">Only links you enter are shown in the website footer. Leave a field empty to hide it.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {SOCIALS.map((s) => (
                <div key={s}>
                  <label htmlFor={`social-${s}`} className="label">{s === 'x' ? 'X (Twitter)' : s.charAt(0).toUpperCase() + s.slice(1)} URL</label>
                  <input id={`social-${s}`} value={String(data.social?.[s] || '')} onChange={(e) => setData({ ...data, social: { ...data.social, [s]: e.target.value } })} placeholder="https://…" className="input" />
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="flex items-center gap-2 font-display text-xl text-ink-900"><BarChart3 size={18} className="text-gold-500" /> Homepage statistics</h2>
            <p className="mt-1 text-xs text-ink-700/60">These indicators appear on the homepage and About page. Only enter verified figures from GVC records.</p>
            <textarea rows={12} value={statsText} onChange={(e) => setStatsText(e.target.value)} className="input mt-4 font-mono !text-xs" aria-label="Homepage statistics JSON" />
            <p className="mt-2 text-xs text-ink-700/55">Format: a JSON array of objects with <code>value</code>, <code>label</code> and optional <code>note</code>.</p>
          </div>
        </>
      )}

      <div className="flex justify-end">
        <button onClick={save} disabled={saving} className="btn-primary"><Save size={15} /> {saving ? 'Saving…' : 'Save settings'}</button>
      </div>
    </div>
  );
}
