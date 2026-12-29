'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, Menu, X, Search, MapPin, Phone, Mail, ArrowRight } from 'lucide-react';
import Logo from './Logo';
import { DEFAULT_NAV, type NavItem } from '@/lib/nav';

export default function Header({ email, phone, address, menu, tagline }: { email: string; phone: string; address: string; menu?: NavItem[]; tagline?: string }) {
  const NAV: NavItem[] = menu && menu.length ? menu : DEFAULT_NAV;
  const TAGLINE = tagline || 'Volunteerism and active citizenship for positive social change';
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [mobileSub, setMobileSub] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
      setQuery('');
    }
  };

  const isActive = (href: string) => pathname === href || (href !== '/' && pathname.startsWith(href + '/'));

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-gold-400 focus:px-4 focus:py-2 focus:text-ink-900">
        Skip to content
      </a>
      {/* Utility bar */}
      <div className="hidden bg-ink-950 text-white lg:block">
        <div className="container-page flex h-10 items-center justify-between text-xs">
          <div className="flex items-center gap-6 text-white/75">
            <span className="inline-flex items-center gap-2"><MapPin size={13} className="text-gold-300" /> {address}</span>
            <a href={`mailto:${email}`} className="inline-flex items-center gap-2 no-underline hover:text-white"><Mail size={13} className="text-gold-300" /> {email}</a>
            <a href={`tel:${phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-2 no-underline hover:text-white"><Phone size={13} className="text-gold-300" /> {phone}</a>
          </div>
          <p className="font-semibold uppercase tracking-[0.16em] text-gold-200">{TAGLINE}</p>
        </div>
      </div>
      <header className={`sticky top-0 z-50 border-b bg-white/95 backdrop-blur transition-shadow ${scrolled ? 'border-ink-900/10 shadow-soft' : 'border-transparent'}`}>
        <div className="container-page flex h-[76px] items-center justify-between gap-6">
          <Logo variant="dark" />
          <nav aria-label="Main navigation" className="hidden items-center gap-0.5 xl:flex">
            {NAV.map((item) => (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => setOpenMenu(item.children ? item.label : null)}
                onMouseLeave={() => setOpenMenu(null)}
                onFocus={() => setOpenMenu(item.children ? item.label : null)}
                onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenMenu(null); }}
                onKeyDown={(e) => { if (e.key === 'Escape') setOpenMenu(null); }}
              >
                <Link
                  href={item.href}
                  className={`flex items-center gap-1 rounded-sm px-3.5 py-2 text-[0.92rem] font-semibold no-underline transition-colors ${isActive(item.href) ? 'text-brand-600' : 'text-ink-900/80 hover:text-brand-600'}`}
                  aria-haspopup={item.children ? 'true' : undefined}
                  aria-expanded={item.children ? openMenu === item.label : undefined}
                >
                  {item.label}
                  {item.children && <ChevronDown size={14} className={`transition-transform ${openMenu === item.label ? 'rotate-180' : ''}`} />}
                </Link>
                {item.children && openMenu === item.label && (
                  <div className="absolute left-0 top-full w-[340px] pt-2">
                    <div className="rounded-sm border border-ink-900/10 bg-white p-2 shadow-lift">
                      {item.children.map((child) => (
                        <Link key={child.href + child.label} href={child.href} className="block rounded-sm px-4 py-3 no-underline transition-colors hover:bg-sand-50">
                          <span className="block text-sm font-bold text-ink-900">{child.label}</span>
                          {child.desc && <span className="mt-0.5 block text-xs text-ink-700/70">{child.desc}</span>}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => setSearchOpen(true)} aria-label="Search the website" className="rounded-sm p-2.5 text-ink-900/70 transition-colors hover:bg-sand-100 hover:text-ink-900">
              <Search size={19} />
            </button>
            <Link href="/support" className="btn-primary hidden !px-5 !py-2.5 !text-[0.82rem] sm:inline-flex">
              Support GVC <ArrowRight size={15} />
            </Link>
            <button onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} className="rounded-sm p-2.5 text-ink-900 xl:hidden">
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile navigation */}
        {open && (
          <div className="max-h-[calc(100vh-76px)] overflow-y-auto border-t border-ink-900/10 bg-white xl:hidden">
            <nav aria-label="Mobile navigation" className="container-page py-4">
              {NAV.map((item) => (
                <div key={item.label} className="border-b border-ink-900/5">
                  {item.children ? (
                    <>
                      <button
                        onClick={() => setMobileSub(mobileSub === item.label ? null : item.label)}
                        className="flex w-full items-center justify-between py-3.5 text-left text-base font-semibold text-ink-900"
                        aria-expanded={mobileSub === item.label}
                      >
                        {item.label}
                        <ChevronDown size={16} className={`transition-transform ${mobileSub === item.label ? 'rotate-180' : ''}`} />
                      </button>
                      {mobileSub === item.label && (
                        <div className="pb-3 pl-4">
                          {item.children.map((child) => (
                            <Link key={child.href + child.label} href={child.href} className="block py-2 text-sm font-medium text-ink-700 no-underline hover:text-brand-600">
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <Link href={item.href} className="block py-3.5 text-base font-semibold text-ink-900 no-underline hover:text-brand-600">
                      {item.label}
                    </Link>
                  )}
                </div>
              ))}
              <div className="mt-5 flex flex-col gap-3 pb-6">
                <Link href="/volunteer" className="btn-navy">Become a volunteer</Link>
                <Link href="/support" className="btn-primary">Support GVC</Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Search overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center bg-ink-950/70 px-5 pt-28 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Search">
          <div className="w-full max-w-2xl rounded-sm bg-white p-6 shadow-lift sm:p-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl">Search Global Volunteers Corps</h2>
              <button onClick={() => setSearchOpen(false)} aria-label="Close search" className="rounded-sm p-2 hover:bg-sand-100"><X size={20} /></button>
            </div>
            <form onSubmit={submitSearch} className="flex gap-3">
              <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search programmes, projects, news…" className="input" aria-label="Search query" />
              <button type="submit" className="btn-navy shrink-0"><Search size={17} /></button>
            </form>
            <p className="mt-3 text-xs text-ink-700/60">Press Enter to search. Try “Digital Literacy”, “Volta” or “NAEFOP”.</p>
          </div>
        </div>
      )}
    </>
  );
}
