'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  RiCalendarEventLine,
  RiDiamondLine,
  RiHome5Line,
  RiSparklingLine,
  RiUser3Line,
} from '@remixicon/react';
import { ThemeToggle } from '@/components/application/theme/theme-toggle';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { PageTransition } from '@/components/motion/PageTransition';
import { NavButton } from '@/components/ui/NavButton';
import { cx } from '@/utils/cx';

const NAV_ITEMS = [
  { href: '/', label: 'Home', Icon: RiHome5Line },
  { href: '/nail-studio', label: 'Nail Studio', Icon: RiSparklingLine },
  { href: '/jewellery', label: 'Jewellery', Icon: RiDiamondLine },
  { href: '/pop-ups', label: 'Pop-ups', Icon: RiCalendarEventLine },
  { href: '/account', label: 'My Account', Icon: RiUser3Line },
] as const;

export function CustomerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <div className="flex min-h-screen flex-col bg-background-full text-text-primary">
      {/* Desktop & Mobile Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-separator-border bg-background-primary-default/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandLogo priority />

          <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cx(
                    'relative py-5 text-body-medium transition-colors duration-150',
                    active ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary',
                  )}
                >
                  {item.label}
                  <span
                    className={cx(
                      'absolute inset-x-0 bottom-0 h-[2px] transition-opacity duration-150',
                      active ? 'bg-brand-gold opacity-100' : 'opacity-0',
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle appearance="segmented" size="small" />
            <div className="hidden md:block">
              <NavButton href="/nail-studio" variant="primary" size="medium">
                Book studio
              </NavButton>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content with BoardUI Route Transition */}
      <main className="pb-safe-nav flex-1 md:pb-16">
        <PageTransition>{children}</PageTransition>
      </main>

      {/* Editorial Footer */}
      <footer className="hidden border-t border-separator-border bg-background-primary-default text-text-primary md:block">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-6 py-12 lg:grid-cols-3 lg:px-8">
          <div className="space-y-2.5">
            <p className="font-serif text-title-1-medium text-text-primary">Shyama Nails &amp; Jewels</p>
            <p className="max-w-sm text-body-regular text-text-secondary">
              Private appointment-only nail artistry, curated anti-tarnish and 18K gold-plated
              jewellery, and weekend pop-up showcases.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <p className="text-caption-1-semibold text-brand-gold-ink">Explore</p>
              <ul className="space-y-2 text-body-regular text-text-secondary">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors duration-150 hover:text-text-primary"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2.5">
              <p className="text-caption-1-semibold text-brand-gold-ink">Collections</p>
              <ul className="space-y-2 text-body-regular text-text-secondary">
                <li>
                  <Link href="/jewellery" className="transition-colors duration-150 hover:text-text-primary">
                    Anti-Tarnish Jewellery
                  </Link>
                </li>
                <li>
                  <Link href="/jewellery" className="transition-colors duration-150 hover:text-text-primary">
                    18K Gold-Plated
                  </Link>
                </li>
                <li>
                  <Link href="/nail-studio" className="transition-colors duration-150 hover:text-text-primary">
                    Private Nail Studio
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-caption-1-semibold text-brand-gold-ink">Studio &amp; Concierge</p>
            <p className="text-body-regular text-text-secondary">
              Studio address, hours, and WhatsApp concierge number sync directly from live Business
              Settings once Phases 2 and 3 connect.
            </p>
          </div>
        </div>
        <div className="border-t border-separator-border px-6 py-4 text-center text-caption-1-regular text-text-tertiary">
          &copy; {new Date().getFullYear()} Shyama Nails &amp; Jewels. All rights reserved.
        </div>
      </footer>

      {/* Mobile Bottom Navigation with iOS safe-area support */}
      <nav
        aria-label="Mobile navigation"
        className="safe-bottom-bar fixed inset-x-0 bottom-0 z-50 border-t border-separator-border bg-background-primary-default/95 backdrop-blur-md md:hidden"
      >
        <div className="grid h-[68px] grid-cols-5 items-center px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.Icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cx(
                  'flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl px-1 transition-colors duration-150',
                  active ? 'text-text-primary' : 'text-text-tertiary hover:text-text-primary',
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
                <span className={cx('text-[11px]', active ? 'font-semibold' : 'font-normal')}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
