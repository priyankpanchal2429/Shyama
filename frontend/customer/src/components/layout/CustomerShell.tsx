'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarHeart, Gem, Home, Sparkles, User } from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/nail-studio', label: 'Nail Studio', icon: Sparkles },
  { href: '/jewellery', label: 'Jewellery', icon: Gem },
  { href: '/pop-ups', label: 'Pop-ups', icon: CalendarHeart },
  { href: '/account', label: 'My Account', icon: User },
] as const;

export function CustomerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink">
      {/* Desktop & Mobile Top Editorial Bar */}
      <header className="sticky top-0 z-40 border-b border-hairline bg-cream/95 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo priority />

          <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-2 text-xs font-medium uppercase tracking-[0.18em] transition-colors ${
                    active ? 'text-forest' : 'text-ink-secondary hover:text-forest'
                  }`}
                >
                  {item.label}
                  {active ? (
                    <span className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-gold" />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center">
            <Link
              href="/nail-studio"
              className="inline-flex min-h-[44px] items-center rounded-full border border-forest bg-forest px-5 text-xs font-medium uppercase tracking-[0.16em] text-cream transition-colors hover:bg-forest-hover"
            >
              Book Studio
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-safe-nav md:pb-16">{children}</main>

      {/* Editorial Footer */}
      <footer className="hidden border-t border-hairline bg-forest text-cream md:block">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 lg:grid-cols-3 lg:px-8">
          <div>
            <p className="font-serif text-2xl text-cream">Shyama Nails &amp; Jewels</p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-cream/80">
              Private appointment-only nail artistry, curated anti-tarnish and 18K gold-plated
              jewellery, and intimate weekend pop-up showcases.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-gold-soft">Explore</p>
              <ul className="mt-3 space-y-2.5 text-cream/85">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="hover:text-gold-soft transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-gold-soft">Collections</p>
              <ul className="mt-3 space-y-2.5 text-cream/85">
                <li>
                  <Link href="/jewellery" className="hover:text-gold-soft transition-colors">
                    Anti-Tarnish Jewellery
                  </Link>
                </li>
                <li>
                  <Link href="/jewellery" className="hover:text-gold-soft transition-colors">
                    18K Gold-Plated
                  </Link>
                </li>
                <li>
                  <Link href="/nail-studio" className="hover:text-gold-soft transition-colors">
                    Private Nail Studio
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="text-sm">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gold-soft">Studio &amp; Enquiries</p>
            <p className="mt-3 text-cream/80">
              Studio address, business hours, and WhatsApp concierge details load dynamically from
              live Business Settings once Phase 2 &amp; 3 connect.
            </p>
          </div>
        </div>
        <div className="border-t border-cream/10 px-6 py-4 text-center text-xs text-cream/65">
          &copy; {new Date().getFullYear()} Shyama Nails &amp; Jewels. All rights reserved.
        </div>
      </footer>

      {/* Compact Mobile Bottom Navigation with iOS safe-area support */}
      <nav
        aria-label="Mobile navigation"
        className="safe-bottom-bar fixed inset-x-0 bottom-0 z-50 border-t border-hairline bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="grid h-[68px] grid-cols-5 items-center px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-lg px-1 transition-colors ${
                  active ? 'text-forest' : 'text-ink-muted hover:text-forest'
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? 'stroke-[2]' : 'stroke-[1.5]'}`} />
                <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
