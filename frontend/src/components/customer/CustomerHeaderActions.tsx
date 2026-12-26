'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  RiCalendarEventLine,
  RiCloseLine,
  RiDiamondLine,
  RiGalleryLine,
  RiHome5Line,
  RiInstagramLine,
  RiMore2Fill,
  RiNotification3Line,
  RiPhoneLine,
  RiPriceTag3Line,
  RiSparklingLine,
  RiUser3Line,
  RiWhatsappLine,
} from '@remixicon/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ThemeToggle } from '@/components/application/theme/theme-toggle';
import { fetchPopUpEvents, fetchPublicSettings } from '@/lib/public-api';
import {
  formatEventDateDdMmmYy,
  formatTimeRange12Hour,
  type PopUpEventDto,
  type PublicBusinessSettingsDto,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

const DRAWER_LINKS = [
  { href: '/', label: 'Home', Icon: RiHome5Line },
  { href: '/nail-studio', label: 'Private Nail Studio', Icon: RiSparklingLine },
  { href: '/jewellery', label: 'Jewellery Catalogue', Icon: RiDiamondLine },
  { href: '/pop-ups', label: 'Pop-up Schedule', Icon: RiCalendarEventLine },
  { href: '/gallery', label: 'Editorial Gallery', Icon: RiGalleryLine },
  { href: '/account', label: 'My Account & Wishlist', Icon: RiUser3Line },
] as const;

interface CustomerHeaderActionsProps {
  /** Optional pre-fetched upcoming pop-up to avoid duplicate network calls on Home */
  nextEvent?: PopUpEventDto | null;
  /** Optional pre-fetched studio settings */
  settings?: PublicBusinessSettingsDto | null;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/**
 * Unified top-right actions for the Customer PWA:
 * 1) Notification Bell opening a compact floating updates card anchored to the bell icon
 *    with a genuine slow spring-bounce origin reveal (motion/react AnimatePresence).
 * 2) 3-dot Menu button opening the Boutique Slide-Over Drawer (Appearance toggle inside).
 */
export function CustomerHeaderActions({
  nextEvent: propNextEvent,
  settings: propSettings,
}: CustomerHeaderActionsProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [notifOpen, setNotifOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loadedEvent, setLoadedEvent] = useState<PopUpEventDto | null>(null);
  const [loadedSettings, setLoadedSettings] = useState<PublicBusinessSettingsDto | null>(null);

  useEffect(() => {
    setNotifOpen(false);
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (propNextEvent !== undefined && propSettings !== undefined) return;
    let active = true;
    void Promise.all([
      propNextEvent === undefined ? fetchPopUpEvents({ bucket: 'upcoming', limit: 1 }) : null,
      propSettings === undefined ? fetchPublicSettings() : null,
    ]).then(([eventsRes, settingsRes]) => {
      if (!active) return;
      if (eventsRes) setLoadedEvent(eventsRes.items[0] ?? null);
      if (settingsRes) setLoadedSettings(settingsRes);
    });
    return () => {
      active = false;
    };
  }, [propNextEvent, propSettings]);

  useEffect(() => {
    if (!notifOpen && !drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [notifOpen, drawerOpen]);

  const activeEvent = propNextEvent !== undefined ? propNextEvent : loadedEvent;
  const activeSettings = propSettings !== undefined ? propSettings : loadedSettings;

  const krishnaPhone =
    activeSettings?.contactPhone && !activeSettings.contactPhone.endsWith('0000000000')
      ? activeSettings.contactPhone
      : '+919712121627';
  const krishnaWhatsappDigits = (
    activeSettings?.whatsappNumber && !activeSettings.whatsappNumber.endsWith('0000000000')
      ? activeSettings.whatsappNumber
      : '+919712121627'
  ).replace(/\D/g, '');
  const krishnaInstagramUrl =
    activeSettings?.socialLinks?.instagram || 'https://www.instagram.com/shyama_nails_and_jewels/';

  const badgeCount = activeEvent ? 1 : 0;

  return (
    <div className="relative flex shrink-0 items-center gap-2">
      {/* Notification Bell Button */}
      <button
        type="button"
        onClick={() => {
          setDrawerOpen(false);
          setNotifOpen((open) => !open);
        }}
        aria-expanded={notifOpen}
        aria-haspopup="dialog"
        aria-label="Studio notifications"
        className={cx(
          'relative flex size-11 cursor-pointer items-center justify-center rounded-xl border border-separator-border bg-background-primary-default text-text-primary shadow-xs transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-background-secondary-default active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
          notifOpen && 'z-[55]'
        )}
      >
        <RiNotification3Line className="size-4.5" aria-hidden="true" />
        {badgeCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-brand-forest text-[10px] font-bold leading-none text-brand-forest-ink tabular-nums"
          >
            {badgeCount}
          </span>
        ) : null}
      </button>

      {/* 3-Dot Boutique Menu Button */}
      <button
        type="button"
        onClick={() => {
          setNotifOpen(false);
          setDrawerOpen(true);
        }}
        aria-expanded={drawerOpen}
        aria-haspopup="dialog"
        aria-label="Open menu and appearance"
        className="flex size-11 cursor-pointer items-center justify-center rounded-xl border border-separator-border bg-background-primary-default text-text-primary shadow-xs transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-background-secondary-default active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring md:hidden"
      >
        <RiMore2Fill className="size-4.5" aria-hidden="true" />
      </button>

      {/* Notification Backdrop & Spring-Bounce Floating Popover Anchored to Bell */}
      <AnimatePresence>
        {notifOpen ? (
          <>
            <motion.div
              key="notif-backdrop"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              onClick={() => setNotifOpen(false)}
              className="fixed inset-0 z-50 bg-black/15"
            />
            <motion.div
              key="notif-popover"
              role="dialog"
              aria-label="Studio updates"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.14, y: -10 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.16, y: -8 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.15 }
                  : { type: 'spring', stiffness: 210, damping: 16, mass: 0.9 }
              }
              className="origin-[calc(100%-74px)_-12px] md:origin-[calc(100%-22px)_-12px] absolute right-0 top-[calc(100%+10px)] z-[60] w-[276px] rounded-[20px] border border-separator-border bg-background-primary-default p-3 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-separator-border px-1 pb-2">
                <span className="text-xs font-semibold text-text-primary">Updates</span>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  aria-label="Close notifications"
                  className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-text-tertiary transition-colors hover:bg-background-secondary-default hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  <RiCloseLine className="size-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-2 space-y-1.5">
                <Link
                  href="/pop-ups"
                  onClick={() => setNotifOpen(false)}
                  className="flex items-center justify-between gap-2.5 rounded-xl bg-background-secondary-default px-3 py-2.5 transition-colors duration-150 hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-text-primary">
                      {activeEvent ? activeEvent.title : 'Pop-up Showcases'}
                    </p>
                    <p className="truncate text-xs text-text-secondary tabular-nums">
                      {activeEvent
                        ? `${formatEventDateDdMmmYy(activeEvent.startDate)} · ${formatTimeRange12Hour(activeEvent.startTime, activeEvent.endTime)}`
                        : 'View upcoming schedule'}
                    </p>
                  </div>
                  <RiCalendarEventLine
                    className="size-4 shrink-0 text-brand-forest dark:text-brand-gold-soft"
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href="/nail-studio"
                  onClick={() => setNotifOpen(false)}
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-separator-border bg-background-full px-3 py-2.5 transition-colors duration-150 hover:bg-background-secondary-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-text-primary">
                      Weekend Nail Slots
                    </p>
                    <p className="truncate text-xs text-text-secondary">Bookings open</p>
                  </div>
                  <RiSparklingLine
                    className="size-4 shrink-0 text-brand-gold-ink"
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href="/jewellery"
                  onClick={() => setNotifOpen(false)}
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-separator-border bg-background-full px-3 py-2.5 transition-colors duration-150 hover:bg-background-secondary-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-text-primary">
                      Curated Jewels
                    </p>
                    <p className="truncate text-xs text-text-secondary">Sale &amp; new drops</p>
                  </div>
                  <RiPriceTag3Line
                    className="size-4 shrink-0 text-brand-forest dark:text-brand-gold-soft"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>

      {/* Right Slide-Over Boutique Drawer (3-Dot Menu) */}
      <AnimatePresence>
        {drawerOpen ? (
          <>
            <motion.div
              key="drawer-backdrop"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-black/35 md:hidden"
            />
            <motion.aside
              key="drawer-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Boutique menu"
              initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
              animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
              transition={prefersReducedMotion ? { duration: 0.15 } : { duration: 0.28, ease: EASE_OUT }}
              className="fixed inset-y-0 right-0 z-[60] flex w-[82%] max-w-xs flex-col justify-between border-l border-separator-border bg-background-primary-default p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] shadow-2xl md:hidden"
            >
              <div className="space-y-5 overflow-y-auto">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-serif text-2xl font-semibold leading-none text-text-primary">
                      Shyama
                    </p>
                    <p className="mt-1 text-xs font-medium text-brand-gold-ink">
                      by Krishna Panchal
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close menu"
                    className="flex size-11 cursor-pointer items-center justify-center rounded-xl bg-background-secondary-default text-text-primary transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    <RiCloseLine className="size-5" aria-hidden="true" />
                  </button>
                </div>

                {/* Appearance Switch inside 3-dot Menu */}
                <div className="flex items-center justify-between rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 py-2.5">
                  <span className="text-xs font-semibold text-text-primary">Appearance</span>
                  <ThemeToggle appearance="segmented" size="small" />
                </div>

                <nav aria-label="Menu links" className="space-y-1">
                  {DRAWER_LINKS.map(({ href, label, Icon }) => {
                    const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
                    return (
                      <Link
                        key={href}
                        href={href}
                        onClick={() => setDrawerOpen(false)}
                        className={cx(
                          'flex min-h-11 items-center gap-3 rounded-xl px-3 text-body-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                          active
                            ? 'bg-background-secondary-default font-semibold text-brand-forest dark:text-brand-gold-soft'
                            : 'text-text-secondary hover:bg-background-secondary-default/60 hover:text-text-primary'
                        )}
                      >
                        <Icon className="size-4.5 shrink-0" aria-hidden="true" />
                        <span>{label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="space-y-3 border-t border-separator-border pt-4">
                <div className="grid grid-cols-3 gap-2">
                  <a
                    href={`tel:${krishnaPhone}`}
                    aria-label="Call Shyama Studio"
                    className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-background-secondary-default text-xs font-medium text-text-primary transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    <RiPhoneLine className="size-4 text-brand-gold-ink" aria-hidden="true" />
                    <span>Call</span>
                  </a>
                  <a
                    href={`https://wa.me/${krishnaWhatsappDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp Shyama Studio"
                    className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-background-secondary-default text-xs font-medium text-text-primary transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    <RiWhatsappLine className="size-4 text-brand-gold-ink" aria-hidden="true" />
                    <span>Chat</span>
                  </a>
                  <a
                    href={krishnaInstagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram Shyama Studio"
                    className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-background-secondary-default text-xs font-medium text-text-primary transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    <RiInstagramLine className="size-4 text-brand-gold-ink" aria-hidden="true" />
                    <span>IG</span>
                  </a>
                </div>
                <p className="text-center text-xs text-text-tertiary">
                  Design &amp; Developed by Priyank Panchal
                </p>
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
