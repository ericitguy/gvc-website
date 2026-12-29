import Link from 'next/link';

export default function RootNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink-950 px-5 text-center">
      <div className="max-w-lg">
        <p className="text-xs font-bold uppercase tracking-eyebrow text-gold-300">404</p>
        <h1 className="mt-4 font-display text-5xl font-medium text-white">Page not found</h1>
        <p className="mt-4 text-base leading-relaxed text-white/65">The page you are looking for may have moved.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">Return to homepage</Link>
          <Link href="/search" className="btn-outline-light">Search the site</Link>
        </div>
      </div>
    </main>
  );
}
