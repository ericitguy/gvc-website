'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard, FileStack, Newspaper, Layers, FolderKanban, Users, CalendarDays, FileText, BookHeart,
  Handshake, Quote, Briefcase, Images, UserCheck, MessagesSquare, Mail, Send, Menu as MenuIcon, Search, Settings,
  ShieldCheck, LogOut, X, ExternalLink,
} from 'lucide-react';

const ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  LayoutDashboard, FileStack, Newspaper, Layers, FolderKanban, Users, CalendarDays, FileText, BookHeart,
  Handshake, Quote, Briefcase, Images, UserCheck, MessagesSquare, Mail, Send, Menu: MenuIcon, Search, Settings, ShieldCheck,
};

export interface AdminLink { label: string; href: string; icon: string; badge?: number; group: string }

export default function AdminNav({ items, userName, roleLabel }: { items: AdminLink[]; userName: string; roleLabel: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  const groups = items.reduce<Record<string, AdminLink[]>>((acc, it) => {
    (acc[it.group] = acc[it.group] || []).push(it);
    return acc;
  }, {});

  const nav = (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/10 px-6 py-5">
        <Link href="/admin" className="flex items-center gap-3 no-underline">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white">
            <Image src="/assets/brand/gvc-emblem.png" alt="" width={40} height={40} className="h-full w-full object-contain" />
          </span>
          <span>
            <span className="block text-sm font-bold tracking-wide text-white">GVC Studio</span>
            <span className="block text-[0.65rem] font-semibold uppercase tracking-widest text-gold-300">Content Management</span>
          </span>
        </Link>
      </div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="CMS admin">
        {Object.entries(groups).map(([group, list]) => (
          <div key={group}>
            <p className="mb-2 px-3 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-white/35">{group}</p>
            <ul className="space-y-0.5">
              {list.map((it) => {
                const Icon = ICONS[it.icon] || FileText;
                const active = it.href === '/admin' ? pathname === '/admin' : pathname === it.href || pathname.startsWith(it.href + '/');
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center justify-between rounded-sm px-3 py-2 text-[0.84rem] font-semibold no-underline transition-colors ${active ? 'bg-white/10 text-gold-200' : 'text-white/65 hover:bg-white/5 hover:text-white'}`}
                    >
                      <span className="flex items-center gap-2.5"><Icon size={16} /> {it.label}</span>
                      {typeof it.badge === 'number' && it.badge > 0 && (
                        <span className="rounded-full bg-gold-400 px-1.5 py-0.5 text-[0.62rem] font-bold text-ink-950">{it.badge}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 px-4 py-4">
        <Link href="/" target="_blank" className="mb-3 flex items-center gap-2 px-2 text-xs font-semibold text-white/55 no-underline hover:text-white"><ExternalLink size={13} /> View website</Link>
        <div className="flex items-center justify-between gap-2 rounded-sm bg-white/5 px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">{userName}</p>
            <p className="truncate text-[0.62rem] font-semibold uppercase tracking-wider text-gold-300">{roleLabel}</p>
          </div>
          <button onClick={logout} aria-label="Sign out" title="Sign out" className="rounded-sm p-2 text-white/60 hover:bg-white/10 hover:text-white"><LogOut size={16} /></button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-ink-900/10 bg-ink-950 px-4 py-3 lg:hidden">
        <Link href="/admin" className="text-sm font-bold text-white no-underline">GVC Studio</Link>
        <button onClick={() => setOpen(true)} aria-label="Open admin menu" className="rounded-sm p-2 text-white"><MenuIcon size={20} /></button>
      </div>
      {open && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div className="absolute inset-0 bg-ink-950/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-ink-950">
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-4 rounded-sm p-2 text-white/70"><X size={18} /></button>
            {nav}
          </div>
        </div>
      )}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-ink-950 lg:block">{nav}</aside>
    </>
  );
}
