'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  RiAddLine,
  RiCalendarEventLine,
  RiDiamondLine,
  RiHome5Line,
  RiInstagramLine,
  RiPhoneLine,
  RiSparklingLine,
  RiUser3Line,
  RiWhatsappLine,
} from '@remixicon/react';
import { ThemeToggle } from '@/components/application/theme/theme-toggle';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { PageTransition } from '@/components/motion/PageTransition';
import { InstallAppPrompt } from '@/components/pwa/InstallAppPrompt';
import { OfflineBanner } from '@/components/pwa/OfflineBanner';
import { PullToRefresh } from '@/components/pwa/PullToRefresh';
import { NavButton } from '@/components/ui/NavButton';
import { cx } from '@/utils/cx';

const NAV_ITEMS = [
  { href: '/', label: 'Home', mobileLabel: 'Home', Icon: RiHome5Line },
  { href: '/nail-studio', label: 'Nail Studio', mobileLabel: 'Nails', Icon: RiSparklingLine },
  { href: '/jewellery', label: 'Jewellery', mobileLabel: 'Jewels', Icon: RiDiamondLine },
  { href: '/pop-ups', label: 'Pop-ups', mobileLabel: 'Pop-ups', Icon: RiCalendarEventLine },
  { href: '/account', label: 'My Account', mobileLabel: 'Account', Icon: RiUser3Line },
] as const;

const CURVED_HEADER_ROUTES = new Set([
  '/',
  '/nail-studio',
  '/jewellery',
  '/pop-ups',
  '/gallery',
  '/account',
]);

export function CustomerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const activeIdx = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => isActive(item.href))
  );

  // Primary customer routes render their unified curved Forest Green header with
  // the transparent official logo and theme toggle on mobile, avoiding double top chrome.
  const hideMobileTopBar = CURVED_HEADER_ROUTES.has(pathname);

  return (
    <div
      data-shyama-customer-root="true"
      className={cx(
        'flex min-h-screen flex-col text-text-primary md:bg-background-full',
        hideMobileTopBar
          ? 'bg-[linear-gradient(to_bottom,var(--color-brand-forest)_0,var(--color-brand-forest)_48px,var(--color-background-full)_48px)]'
          : 'bg-background-full'
      )}
    >
      {/* Seamless edge-to-edge Deep Forest Green behind iOS Dynamic Island / notch (+2px overlap prevents subpixel white joint line) */}
      <div
        aria-hidden="true"
        className={cx(
          'pointer-events-none fixed inset-x-0 top-0 z-30 bg-brand-forest md:hidden',
          hideMobileTopBar ? 'h-[calc(env(safe-area-inset-top)+2px)]' : 'h-[env(safe-area-inset-top)]'
        )}
      />

      <header
        className={cx(
          'sticky top-0 z-40 border-b border-separator-border bg-background-primary-default/90 pt-[env(safe-area-inset-top)] backdrop-blur-md md:pt-0',
          hideMobileTopBar ? 'hidden md:block' : 'block'
        )}
      >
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
                      : 'text-text-secondary hover:bg-background-primary-default/70 hover:text-text-primary'
                  )}
                >
                  <Icon
                    className={cx(
                      'size-4 shrink-0',
                      active ? 'text-brand-forest-ink' : 'text-foreground-icon-secondary'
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
      <PullToRefresh topFill={hideMobileTopBar ? 'forest' : 'surface'}>
        <main className="pb-safe-nav w-full min-w-0 flex-1 md:pb-16">
          <PageTransition>{children}</PageTransition>
        </main>
      </PullToRefresh>

      <footer className="hidden border-t border-separator-border bg-background-secondary-default text-text-primary md:block">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-lg font-semibold text-text-primary">Shyama</span>
              <span className="text-caption-1-medium text-brand-gold-ink">by Krishna Panchal</span>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="tel:+919712121627"
                aria-label="Call Shyama Studio"
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-separator-border bg-background-primary-default px-3 text-caption-1-medium text-text-secondary transition-colors duration-150 hover:text-text-primary"
              >
                <RiPhoneLine className="size-3.5 text-brand-gold-ink" aria-hidden="true" />
                <span>Call</span>
              </a>
              <a
                href="https://wa.me/919712121627"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Shyama Studio"
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-separator-border bg-background-primary-default px-3 text-caption-1-medium text-text-secondary transition-colors duration-150 hover:text-text-primary"
              >
                <RiWhatsappLine className="size-3.5 text-brand-gold-ink" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <a
                href="https://www.instagram.com/shyama_nails_and_jewels/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Shyama on Instagram"
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-separator-border bg-background-primary-default px-3 text-caption-1-medium text-text-secondary transition-colors duration-150 hover:text-text-primary"
              >
                <RiInstagramLine className="size-3.5 text-brand-gold-ink" aria-hidden="true" />
                <span>Instagram</span>
              </a>
            </div>
          </div>
          <p className="text-caption-1-regular text-text-tertiary">
            Design &amp; Developed by Priyank Panchal
          </p>
        </div>
      </footer>

      <InstallAppPrompt />

      {/* Mobile Floating Pill Dock with Gliding Forest Indicator */}
      <div
        aria-label="Mobile navigation"
        className="fixed inset-x-3 z-50 md:hidden"
        style={{ bottom: 'calc(0.75rem + var(--shyama-safe-bottom))' }}
      >
        <nav className="rounded-[24px] border border-separator-border bg-background-primary-default/95 p-1.5 shadow-lg backdrop-blur-md">
          <div className="relative grid grid-cols-5">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/5 rounded-2xl bg-brand-forest shadow-2xs transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ transform: `translateX(${activeIdx * 100}%)` }}
            />
            {NAV_ITEMS.map((item) => {
              const Icon = item.Icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cx(
                    'relative z-10 flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 transition-colors duration-150 active:brightness-95',
                    active ? 'text-brand-forest-ink' : 'text-text-tertiary hover:text-text-primary'
                  )}
                >
                  <Icon className="size-4.5" aria-hidden="true" />
                  <span className={cx('text-xs leading-none', active ? 'font-semibold' : 'font-normal')}>
                    {item.mobileLabel}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
