'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Lock, ArrowRight } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Sign-in failed.');
      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-950 px-5 py-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(21,56,106,0.55),transparent_55%),radial-gradient(circle_at_85%_80%,rgba(201,134,47,0.18),transparent_50%)]" aria-hidden="true" />
      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto inline-flex rounded-sm bg-white px-5 py-4 shadow-lift">
            <Image src="/assets/brand/gvc-logo.png" alt="Global Volunteers Corps" width={769} height={498} priority className="h-24 w-auto" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-medium text-white">GVC Studio</h1>
          <p className="mt-1.5 text-sm text-white/55">Content management for Global Volunteers Corps</p>
        </div>
        <form onSubmit={onSubmit} className="rounded-sm border border-white/10 bg-white p-7 shadow-lift sm:p-8">
          <h2 className="flex items-center gap-2 font-display text-2xl text-ink-900"><Lock size={19} className="text-gold-500" /> Administrator sign in</h2>
          {error && <p className="mt-4 rounded-sm border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800" role="alert">{error}</p>}
          <div className="mt-5">
            <label htmlFor="login-email" className="label">Email address</label>
            <input id="login-email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
          </div>
          <div className="mt-4">
            <label htmlFor="login-password" className="label">Password</label>
            <input id="login-password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
          </div>
          <button type="submit" disabled={loading} className="btn-navy mt-6 w-full">
            {loading ? 'Signing in…' : 'Sign in'} <ArrowRight size={15} />
          </button>
          <p className="mt-5 text-center text-xs text-ink-700/60">Authorised staff only. All sign-in attempts are rate limited. <Link href="/" className="font-semibold text-brand-600 underline">Back to website</Link></p>
        </form>
      </div>
    </main>
  );
}
