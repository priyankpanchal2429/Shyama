'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  RiAddLine,
  RiCalendarEventLine,
  RiDiamondLine,
  RiHome5Line,
  RiSparklingLine,
  RiUser3Line,
} from '@remixicon/react';
import { ThemeToggle } from '@/components/application/theme/theme-toggle';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { PageTransition } from '@/components/motion/PageTransition';
import { OfflineBanner } from '@/components/pwa/OfflineBanner';
import { NavButton } from '@/components/ui/NavButton';
import { cx } from '@/utils/cx';

const NAV_ITEMS = [
  { href: '/', label: 'Home', mobileLabel: 'Home', Icon: RiHome5Line },
  { href: '/nail-studio', label: 'Nail Studio', mobileLabel: 'Nails', Icon: RiSparklingLine },
  { href: '/jewellery', label: 'Jewellery', mobileLabel: 'Jewels', Icon: RiDiamondLine },
  { href: '/pop-ups', label: 'Pop-ups', mobileLabel: 'Pop-ups', Icon: RiCalendarEventLine },
  { href: '/account', label: 'My Account', mobileLabel: 'Account', Icon: RiUser3Line },
] as const;

export function CustomerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <div className="flex min-h-screen flex-col bg-background-full text-text-primary">
      {/* Desktop & Mobile Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-separator-border bg-background-primary-default/90 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo priority />
          </div>

          {/* Segmented Pill Desktop Navigation with RemixIcons */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-full border border-separator-border bg-background-secondary-default p-1 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.Icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cx(
                    'inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-body-medium transition-colors duration-150',
                    active
                      ? 'bg-brand-forest text-brand-forest-ink shadow-2xs'
                      : 'text-text-secondary hover:bg-background-primary-default/70 hover:text-text-primary',
                  )}
                >
                  <Icon
                    className={cx(
                      'size-4 shrink-0',
                      active ? 'text-brand-forest-ink' : 'text-foreground-icon-secondary',
                    )}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            <ThemeToggle appearance="segmented" size="small" />
            <NavButton
              href="/nail-studio"
              variant="primary"
              size="medium"
              iconOnly
              leadingIcon={RiAddLine}
              aria-label="Book nail studio appointment"
              className="rounded-full md:hidden"
            />
            <div className="hidden md:block">
              <NavButton
                href="/nail-studio"
                variant="primary"
                size="medium"
                leadingIcon={RiAddLine}
                className="rounded-full px-4"
              >
                Book
              </NavButton>
            </div>
          </div>
        </div>
      </header>

      <OfflineBanner scope="customer" />
      <main className="pb-safe-nav flex-1 md:pb-16">
        <PageTransition>{children}</PageTransition>
      </main>

      <footer className="hidden border-t border-separator-border bg-background-secondary-default text-text-primary md:block">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-body-medium text-text-primary">Shyama Nails &amp; Jewels</span>
            <span className="text-caption-1-regular text-text-tertiary">
              Private Nail Studio · Anti-Tarnish &amp; 18K Jewellery
            </span>
          </div>
          <p className="text-caption-1-regular text-text-tertiary">
            &copy; {new Date().getFullYear()} Shyama Nails &amp; Jewels
          </p>
        </div>
      </footer>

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
                  {item.mobileLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
