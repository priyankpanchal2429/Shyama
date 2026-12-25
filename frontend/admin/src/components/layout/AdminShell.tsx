'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeftRight,
  Boxes,
  CalendarCheck,
  CalendarHeart,
  FolderTree,
  Gem,
  Image as ImageIcon,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Palette,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';

export const ADMIN_NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/appointments', label: 'Appointments', icon: CalendarCheck },
  { href: '/products', label: 'Jewellery Products', icon: Gem },
  { href: '/categories', label: 'Product Categories', icon: FolderTree },
  { href: '/inventory', label: 'Inventory', icon: Boxes },
  { href: '/stock-movements', label: 'Stock Movements', icon: ArrowLeftRight },
  { href: '/nail-services', label: 'Nail Services', icon: Sparkles },
  { href: '/nail-portfolio', label: 'Nail Portfolio', icon: Palette },
  { href: '/events', label: 'Pop-up Events', icon: CalendarHeart },
  { href: '/customers', label: 'Customers', icon: Users },
  { href: '/enquiries', label: 'Enquiries', icon: MessageSquareText },
  { href: '/gallery', label: 'Gallery', icon: ImageIcon },
  { href: '/settings', label: 'Business Settings', icon: Settings },
  { href: '/admins', label: 'Admin Management', icon: ShieldCheck },
] as const;

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAuthStandalone = pathname === '/login' || pathname === '/offline';
  if (isAuthStandalone) {
    return <div className="min-h-screen bg-cream text-ink">{children}</div>;
  }

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const renderLinks = (onNavigate?: () => void) => (
    <ul className="space-y-1">
      {ADMIN_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                active
                  ? 'bg-forest text-cream font-medium'
                  : 'text-ink-secondary hover:bg-cream-elevated hover:text-forest'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-gold-soft' : ''}`} />
              <span>{item.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="flex min-h-screen bg-cream text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[264px] shrink-0 flex-col border-r border-hairline bg-white lg:flex">
        <div className="flex h-[72px] items-center border-b border-hairline px-5">
          <BrandLogo />
        </div>
        <nav aria-label="Admin modules" className="flex-1 overflow-y-auto px-3 py-4">
          {renderLinks()}
        </nav>
        <div className="border-t border-hairline px-4 py-3">
          <Link
            href="/login"
            className="flex min-h-[44px] items-center justify-center rounded-lg border border-hairline-strong text-xs font-medium uppercase tracking-[0.16em] text-forest hover:bg-cream"
          >
            Admin Sign-In
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar (Mobile + Tablet + Desktop Context) */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-hairline bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-hairline text-forest hover:bg-cream"
            >
              <Menu className="h-5 w-5" />
            </button>
            <BrandLogo />
          </div>

          <div className="hidden lg:block">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-ink">
              Operations Console
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full border border-hairline bg-cream px-3 py-1 text-xs font-medium text-forest">
              Phase 1 Shell
            </span>
          </div>
        </header>

        {/* Mobile Slide-Over Drawer */}
        {mobileMenuOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
            <div
              className="fixed inset-0 bg-forest/40 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative z-10 flex w-[280px] max-w-[85vw] flex-col bg-white shadow-xl">
              <div className="flex h-16 items-center justify-between border-b border-hairline px-4">
                <BrandLogo />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-forest hover:bg-cream"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav aria-label="Mobile admin navigation" className="flex-1 overflow-y-auto p-3">
                {renderLinks(() => setMobileMenuOpen(false))}
              </nav>
            </div>
          </div>
        ) : null}

        <main className="safe-bottom-pad flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
