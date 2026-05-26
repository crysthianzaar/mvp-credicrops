'use client';

import {
  BarChart2Icon, ClipboardListIcon, HomeIcon, PlusCircleIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  { href: '/app',                   label: 'Home',       icon: HomeIcon,          exact: true  },
  { href: '/app/reports',           label: 'Reports',    icon: ClipboardListIcon, exact: false },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="flex w-56 shrink-0 flex-col border-r"
      style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', minHeight: '100dvh' }}>

      {/* Logo */}
      <div className="flex items-center gap-2.5 border-b px-4 py-[18px]"
        style={{ borderColor: 'var(--border)' }}>
        <img src="/credicrops.png" alt="Credicrops" className="size-7 rounded-lg object-contain" />
        <div>
          <span className="block text-sm font-black tracking-tight leading-none">Credicrops</span>
          <span className="block text-[10px] font-medium leading-none mt-0.5" style={{ color: 'var(--muted)' }}>
            Platform
          </span>
        </div>
      </div>

      {/* Primary CTA */}
      <div className="p-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <Link href="/app/score-report/new"
          className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black uppercase tracking-wider transition-all hover:opacity-90 hover:-translate-y-0.5"
          style={{ background: 'var(--green)', color: '#000', boxShadow: '0 2px 12px rgba(61,220,132,.25)' }}>
          <PlusCircleIcon className="size-3.5" />
          New Report
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-0.5 p-3">
        <p className="mb-1 px-2 text-[9px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
          Navigation
        </p>
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link key={href} href={href}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all"
              style={{
                background: active ? 'rgba(61,220,132,.08)' : 'transparent',
                color: active ? 'var(--green)' : 'var(--muted)',
                border: active ? '1px solid rgba(61,220,132,.15)' : '1px solid transparent',
              }}>
              <Icon className="size-4 shrink-0" />
              {label}
              {active && (
                <span className="ml-auto size-1.5 rounded-full" style={{ background: 'var(--green)' }} />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t p-4" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          <BarChart2Icon className="size-3.5 shrink-0" style={{ color: 'var(--muted)' }} />
          <div>
            <p className="text-[10px] font-bold" style={{ color: 'var(--fg-2)' }}>29 data layers</p>
            <p className="text-[10px]" style={{ color: 'var(--muted)' }}>ready to analyze</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
