import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="section bg-sand-50">
      <div className="container-page py-16 text-center">
        <p className="eyebrow justify-center"><span className="kicker-line" /> 404</p>
        <h1 className="mt-4 font-display text-5xl font-medium text-ink-900 sm:text-6xl">Page not found</h1>
        <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-ink-700/75">
          The page you are looking for may have moved. Try the homepage, or use search to find what you need.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-navy">Return to homepage</Link>
          <Link href="/search" className="btn-outline">Search the site</Link>
        </div>
      </div>
    </section>
  );
}
