'use client';
import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';

export default function NewsletterForm({ variant = 'dark' }: { variant?: 'dark' | 'light' }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState('loading');
    try {
      const res = await fetch('/api/forms/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Subscription failed.');
      setState('done');
      setMsg(data.data?.message || 'Thank you. You are subscribed.');
      setEmail('');
    } catch (err) {
      setState('error');
      setMsg(err instanceof Error ? err.message : 'Subscription failed.');
    }
  }

  if (state === 'done') {
    return (
      <p className={`flex items-center gap-2 text-sm font-semibold ${variant === 'dark' ? 'text-gold-200' : 'text-brand-600'}`}>
        <Check size={16} /> {msg}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="w-full">
      {/* Stacked layout: the form also sits in narrow footer columns, where a side-by-side input collapsed. */}
      <div className="flex flex-col gap-2">
        <label htmlFor="newsletter-email" className="sr-only">Email address</label>
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          className={variant === 'dark'
            ? 'w-full rounded-sm border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/50 focus:border-gold-300 focus:outline-none'
            : 'input'}
        />
        <button type="submit" disabled={state === 'loading'} className="btn-primary w-full shrink-0 justify-center">
          {state === 'loading' ? 'Subscribing…' : 'Subscribe'} <ArrowRight size={15} />
        </button>
      </div>
      {state === 'error' && <p className="mt-2 text-xs font-semibold text-red-300">{msg}</p>}
    </form>
  );
}
