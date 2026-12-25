'use client';

import { useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  RiArrowLeftRightLine,
  RiBox3Line,
  RiCalendarCheckLine,
  RiCalendarEventLine,
  RiCustomerService2Line,
  RiDashboardLine,
  RiDiamondLine,
  RiExternalLinkLine,
  RiFolder3Line,
  RiGalleryLine,
  RiGroupLine,
  RiMenuLine,
  RiPaletteLine,
  RiSettings3Line,
  RiShieldCheckLine,
  RiSparklingLine,
} from '@remixicon/react';
import { ThemeToggle } from '@/components/application/theme/theme-toggle';
import { StatusDot } from '@/components/base/badges/status-dot';
import { Button } from '@/components/base/buttons/button';
import {
  Drawer,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  DrawerTrigger,
} from '@/components/base/drawer/drawer';
import { SearchField } from '@/components/base/search-field/search-field';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { PageTransition } from '@/components/motion/PageTransition';
import { NavButton } from '@/components/ui/NavButton';
import { cx } from '@/utils/cx';

export const ADMIN_NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', Icon: RiDashboardLine },
  { href: '/admin/appointments', label: 'Appointments', Icon: RiCalendarCheckLine },
  { href: '/admin/products', label: 'Jewellery Products', Icon: RiDiamondLine },
  { href: '/admin/categories', label: 'Product Categories', Icon: RiFolder3Line },
  { href: '/admin/inventory', label: 'Inventory', Icon: RiBox3Line },
  { href: '/admin/stock-movements', label: 'Stock Movements', Icon: RiArrowLeftRightLine },
  { href: '/admin/nail-services', label: 'Nail Services', Icon: RiSparklingLine },
  { href: '/admin/nail-portfolio', label: 'Nail Portfolio', Icon: RiPaletteLine },
  { href: '/admin/events', label: 'Pop-up Events', Icon: RiCalendarEventLine },
  { href: '/admin/customers', label: 'Customers', Icon: RiGroupLine },
  { href: '/admin/enquiries', label: 'Enquiries', Icon: RiCustomerService2Line },
  { href: '/admin/gallery', label: 'Gallery', Icon: RiGalleryLine },
  { href: '/admin/settings', label: 'Business Settings', Icon: RiSettings3Line },
  { href: '/admin/admins', label: 'Admin Management', Icon: RiShieldCheckLine },
] as const;

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [moduleQuery, setModuleQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = moduleQuery.trim().toLowerCase();
    if (!q) return ADMIN_NAV_ITEMS;
    return ADMIN_NAV_ITEMS.filter((item) => item.label.toLowerCase().includes(q));
  }, [moduleQuery]);

  const isAuthStandalone = pathname === '/admin/login' || pathname === '/admin/offline';
  if (isAuthStandalone) {
    return (
      <div className="min-h-screen bg-background-full text-text-primary">
        <PageTransition>{children}</PageTransition>
      </div>
    );
  }

  const isActive = (href: string) =>
    href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);

  const renderLinks = (onNavigate?: () => void) => (
    <ul className="space-y-1">
      {filteredItems.map((item) => {
        const Icon = item.Icon;
        const active = isActive(item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              className={cx(
                'flex min-h-[38px] items-center gap-2.5 rounded-xl px-3 py-1.5 text-body-medium transition-colors duration-150',
                active
                  ? 'bg-accent-600 text-text-white shadow-nav-selected'
                  : 'text-text-secondary hover:bg-background-secondary-default hover:text-text-primary',
              )}
            >
              <Icon
                className={cx(
                  'size-[18px] shrink-0',
                  active ? 'text-text-white' : 'text-foreground-icon-secondary',
                )}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );

  const activeModule = ADMIN_NAV_ITEMS.find((item) => isActive(item.href)) ?? ADMIN_NAV_ITEMS[0];
  const ActiveModuleIcon = activeModule.Icon;

  return (
    <div className="flex min-h-screen gap-4 bg-background-full p-0 text-text-primary lg:p-4">
      {/* BoardUI Floating Desktop Sidebar */}
      <aside className="hidden w-[264px] shrink-0 flex-col rounded-3xl bg-background-primary-default p-4 shadow-sidebar lg:flex">
        <div className="flex items-center justify-between border-b border-separator-border pb-4">
          <BrandLogo
            href="/admin"
            src="/brand/admin-logo-placeholder.svg"
            alt="Shyama Admin"
          />
        </div>

        <div className="pt-3">
          <SearchField
            aria-label="Filter admin modules"
            placeholder="Filter modules"
            size="small"
            value={moduleQuery}
            onChange={setModuleQuery}
          />
        </div>

        <nav aria-label="Admin modules" className="mt-3 flex-1 overflow-y-auto pr-1">
          {renderLinks()}
        </nav>

        <div className="mt-3 space-y-3 border-t border-separator-border pt-3">
          <ThemeToggle appearance="sidebar-segmented" />
          <NavButton href="/admin/login" variant="secondary" size="small" className="w-full">
            Admin sign-in
          </NavButton>
        </div>
      </aside>

      {/* Fluid Operations Column */}
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-separator-border bg-background-primary-default/95 px-4 backdrop-blur-md lg:rounded-2xl lg:border lg:border-border-button-default lg:px-6 lg:shadow-card">
          <div className="flex items-center gap-3 lg:hidden">
            <DrawerTrigger>
              <Button
                variant="secondary"
                size="medium"
                iconOnly
                leadingIcon={RiMenuLine}
                aria-label="Open navigation menu"
              />
              <Drawer placement="start" size="sm">
                {({ close }) => (
                  <>
                    <DrawerHeader
                      title="Shyama Admin"
                      description="Operations console"
                    />
                    <DrawerBody className="space-y-3">
                      <SearchField
                        aria-label="Filter admin modules"
                        placeholder="Filter modules"
                        size="small"
                        value={moduleQuery}
                        onChange={setModuleQuery}
                      />
                      <nav aria-label="Mobile admin navigation">
                        {renderLinks(close)}
                      </nav>
                    </DrawerBody>
                    <DrawerFooter className="flex-col items-stretch gap-3">
                      <ThemeToggle appearance="sidebar-segmented" />
                      <NavButton
                        href="/admin/login"
                        variant="secondary"
                        size="medium"
                        className="w-full"
                      >
                        Admin sign-in
                      </NavButton>
                    </DrawerFooter>
                  </>
                )}
              </Drawer>
            </DrawerTrigger>

            <BrandLogo
              href="/admin"
              src="/brand/admin-logo-placeholder.svg"
              alt="Shyama Admin"
            />
          </div>

          <div className="hidden items-center gap-3 lg:flex">
            <span className="flex size-8 items-center justify-center rounded-full bg-background-secondary-default text-text-primary">
              <ActiveModuleIcon className="size-4" aria-hidden="true" />
            </span>
            <span className="text-body-medium text-text-primary">{activeModule.label}</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-separator-border bg-background-secondary-default px-2.5 py-1 text-caption-1-medium text-text-secondary">
              <StatusDot color="green" />
              IST
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1 rounded-full border border-separator-border bg-background-secondary-default p-1 lg:flex">
              <Link
                href="/admin/appointments"
                className={cx(
                  'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-caption-1-medium transition-colors duration-150',
                  pathname.startsWith('/admin/appointments')
                    ? 'bg-brand-forest text-brand-forest-ink'
                    : 'text-text-secondary hover:text-text-primary',
                )}
              >
                <RiCalendarCheckLine className="size-3.5" aria-hidden="true" />
                <span>Appointments</span>
              </Link>
              <Link
                href="/admin/inventory"
                className={cx(
                  'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-caption-1-medium transition-colors duration-150',
                  pathname.startsWith('/admin/inventory')
                    ? 'bg-brand-forest text-brand-forest-ink'
                    : 'text-text-secondary hover:text-text-primary',
                )}
              >
                <RiBox3Line className="size-3.5" aria-hidden="true" />
                <span>Inventory</span>
              </Link>
              <Link
                href="/admin/enquiries"
                className={cx(
                  'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-caption-1-medium transition-colors duration-150',
                  pathname.startsWith('/admin/enquiries')
                    ? 'bg-brand-forest text-brand-forest-ink'
                    : 'text-text-secondary hover:text-text-primary',
                )}
              >
                <RiCustomerService2Line className="size-3.5" aria-hidden="true" />
                <span>Enquiries</span>
              </Link>
            </div>
            <div className="lg:hidden">
              <ThemeToggle appearance="segmented" size="small" />
            </div>
            <NavButton
              href="/"
              variant="secondary"
              size="small"
              trailingIcon={RiExternalLinkLine}
              className="rounded-full px-3"
            >
              Storefront
            </NavButton>
          </div>
        </header>

        <main className="safe-bottom-pad flex-1 px-4 py-2 sm:px-6 lg:px-2 lg:py-1">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}
