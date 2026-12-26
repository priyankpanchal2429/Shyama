'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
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
  RiLogoutBoxRLine,
  RiMenuLine,
  RiPaletteLine,
  RiSettings3Line,
  RiShieldCheckLine,
  RiSparklingLine,
} from '@remixicon/react';
import { AdminSessionProvider } from '@/components/admin/AdminAuthContext';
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
import { OfflineBanner } from '@/components/pwa/OfflineBanner';
import { NavButton } from '@/components/ui/NavButton';
import { fetchAdminMe, logoutAdmin } from '@/lib/admin-api';
import type { AdminDto, AdminPermission } from '@shyama/shared';
import { cx } from '@/utils/cx';

export const ADMIN_NAV_ITEMS: Array<{
  href: string;
  label: string;
  Icon: typeof RiDashboardLine;
  permission?: AdminPermission;
}> = [
  { href: '/admin', label: 'Dashboard', Icon: RiDashboardLine, permission: 'dashboard:view' },
  {
    href: '/admin/appointments',
    label: 'Appointments',
    Icon: RiCalendarCheckLine,
    permission: 'appointments:read',
  },
  {
    href: '/admin/products',
    label: 'Jewellery Products',
    Icon: RiDiamondLine,
    permission: 'products:read',
  },
  {
    href: '/admin/categories',
    label: 'Product Categories',
    Icon: RiFolder3Line,
    permission: 'products:read',
  },
  {
    href: '/admin/inventory',
    label: 'Inventory',
    Icon: RiBox3Line,
    permission: 'inventory:read',
  },
  {
    href: '/admin/stock-movements',
    label: 'Stock Movements',
    Icon: RiArrowLeftRightLine,
    permission: 'inventory:read',
  },
  {
    href: '/admin/nail-services',
    label: 'Nail Services',
    Icon: RiSparklingLine,
    permission: 'services:read',
  },
  {
    href: '/admin/nail-portfolio',
    label: 'Nail Portfolio',
    Icon: RiPaletteLine,
    permission: 'services:read',
  },
  {
    href: '/admin/events',
    label: 'Pop-up Events',
    Icon: RiCalendarEventLine,
    permission: 'events:read',
  },
  {
    href: '/admin/customers',
    label: 'Customers',
    Icon: RiGroupLine,
    permission: 'customers:read',
  },
  {
    href: '/admin/enquiries',
    label: 'Enquiries',
    Icon: RiCustomerService2Line,
    permission: 'enquiries:read',
  },
  {
    href: '/admin/gallery',
    label: 'Gallery',
    Icon: RiGalleryLine,
    permission: 'gallery:manage',
  },
  {
    href: '/admin/settings',
    label: 'Business Settings',
    Icon: RiSettings3Line,
    permission: 'settings:read',
  },
  {
    href: '/admin/admins',
    label: 'Admin Management',
    Icon: RiShieldCheckLine,
    permission: 'admins:read',
  },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [moduleQuery, setModuleQuery] = useState('');
  const [admin, setAdmin] = useState<AdminDto | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const isAuthStandalone = pathname === '/admin/login' || pathname === '/admin/offline';

  useEffect(() => {
    if (isAuthStandalone) {
      setAuthChecked(true);
      return;
    }

    let active = true;
    setAuthChecked(false);
    void fetchAdminMe().then((res) => {
      if (!active) return;
      if (!res.ok) {
        setAdmin(null);
        setAuthChecked(true);
        router.replace('/admin/login');
        return;
      }
      setAdmin(res.data.admin);
      setAuthChecked(true);
    });

    return () => {
      active = false;
    };
  }, [isAuthStandalone, pathname, router]);

  const hasPermission = useCallback(
    (perm: AdminPermission) => {
      if (!admin) return false;
      if (admin.role === 'Owner') return true;
      return admin.permissions.includes(perm);
    },
    [admin]
  );

  const handleLogout = useCallback(async () => {
    await logoutAdmin();
    setAdmin(null);
    router.replace('/admin/login');
  }, [router]);

  const filteredItems = useMemo(() => {
    const q = moduleQuery.trim().toLowerCase();
    return ADMIN_NAV_ITEMS.filter((item) => {
      const permitted = !item.permission || hasPermission(item.permission);
      const matchesQuery = !q || item.label.toLowerCase().includes(q);
      return permitted && matchesQuery;
    });
  }, [moduleQuery, hasPermission]);

  if (isAuthStandalone) {
    return (
      <div className="min-h-screen bg-background-full text-text-primary">
        <PageTransition>{children}</PageTransition>
      </div>
    );
  }

  if (!authChecked || !admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background-full p-6 text-text-primary">
        <div className="w-full max-w-md space-y-3 rounded-3xl border border-separator-border bg-background-primary-default p-6 text-center shadow-xs">
          <div className="mx-auto h-8 w-36 animate-pulse rounded-full bg-background-secondary-default" />
          <p className="text-caption-1-regular text-text-secondary">
            Verifying administrator session...
          </p>
        </div>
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
                  : 'text-text-secondary hover:bg-background-secondary-default hover:text-text-primary'
              )}
            >
              <Icon
                className={cx(
                  'size-[18px] shrink-0',
                  active ? 'text-text-white' : 'text-foreground-icon-secondary'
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

  const activeModule = ADMIN_NAV_ITEMS.find((item) => isActive(item.href)) ?? ADMIN_NAV_ITEMS[0]!;
  const ActiveModuleIcon = activeModule.Icon;

  return (
    <AdminSessionProvider value={{ admin, hasPermission, logout: handleLogout }}>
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
            <div className="rounded-2xl bg-background-secondary-default px-3 py-2">
              <p className="truncate text-caption-1-semibold text-text-primary">{admin.fullName}</p>
              <p className="truncate text-caption-2-regular text-text-tertiary">{admin.role}</p>
            </div>
            <ThemeToggle appearance="sidebar-segmented" />
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-separator-border text-caption-1-medium text-text-primary hover:bg-background-secondary-default"
            >
              <RiLogoutBoxRLine className="size-4" aria-hidden="true" />
              <span>Sign out</span>
            </button>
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
                        title={admin.fullName}
                        description={`${admin.role} · Operations console`}
                      />
                      <DrawerBody className="space-y-3">
                        <SearchField
                          aria-label="Filter admin modules"
                          placeholder="Filter modules"
                          size="small"
                          value={moduleQuery}
                          onChange={setModuleQuery}
                        />
                        <nav aria-label="Mobile admin navigation">{renderLinks(close)}</nav>
                      </DrawerBody>
                      <DrawerFooter className="flex-col items-stretch gap-3">
                        <ThemeToggle appearance="sidebar-segmented" />
                        <button
                          type="button"
                          onClick={() => void handleLogout()}
                          className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-separator-border text-caption-1-medium text-text-primary"
                        >
                          <RiLogoutBoxRLine className="size-4" aria-hidden="true" />
                          <span>Sign out</span>
                        </button>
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
                      : 'text-text-secondary hover:text-text-primary'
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
                      : 'text-text-secondary hover:text-text-primary'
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
                      : 'text-text-secondary hover:text-text-primary'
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

          <OfflineBanner scope="admin" />
          <main className="safe-bottom-pad flex-1 px-4 py-2 sm:px-6 lg:px-2 lg:py-1">
            <PageTransition>{children}</PageTransition>
          </main>
        </div>
      </div>
    </AdminSessionProvider>
  );
}
