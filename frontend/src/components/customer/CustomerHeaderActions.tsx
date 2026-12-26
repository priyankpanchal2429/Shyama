'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  RiArrowRightLine,
  RiCalendarEventLine,
  RiCloseLine,
  RiDiamondLine,
  RiInstagramLine,
  RiMore2Fill,
  RiPhoneLine,
  RiPriceTag3Line,
  RiShoppingBag3Line,
  RiSparklingLine,
  RiWhatsappLine,
} from '@remixicon/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ThemeToggle } from '@/components/application/theme/theme-toggle';
import { SHYAMA_REFRESH_EVENT } from '@/components/pwa/PullToRefresh';
import { fetchMyWishlist } from '@/lib/customer-api';
import { fetchCustomerSession, fetchPopUpEvents, fetchPublicSettings } from '@/lib/public-api';
import {
  formatCurrency,
  formatEventDateDdMmmYy,
  formatTimeRange12Hour,
  type PopUpEventDto,
  type PublicBusinessSettingsDto,
  type WishlistItemDto,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

interface CustomerHeaderActionsProps {
  /** Optional pre-fetched upcoming pop-up to avoid duplicate network calls on Home */
  nextEvent?: PopUpEventDto | null;
  /** Optional pre-fetched studio settings */
  settings?: PublicBusinessSettingsDto | null;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SEEN_NOTIF_KEY = 'shyama:seen-notification-key';
const DISMISSED_NOTIF_KEY = 'shyama:dismissed-notification-key';
const NOTIF_SYNC_EVENT = 'shyama:notifications-sync';

function readStoredKey(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStoredKey(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
    window.dispatchEvent(new CustomEvent(NOTIF_SYNC_EVENT));
  } catch {
    // Ignore storage access errors in private mode
  }
}

/**
 * Top-right utility cluster for the Customer PWA:
 * 1) Bag / Saved Pieces button opening a compact Saved Jewellery & Enquiries card.
 * 2) 3-dot Menu button opening a Floating Apple Pull-Down Menu Card
 *    with persistent read/clear notification state across page switches and reloads.
 */
export function CustomerHeaderActions({
  nextEvent: propNextEvent,
  settings: propSettings,
}: CustomerHeaderActionsProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [bagOpen, setBagOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loadedEvent, setLoadedEvent] = useState<PopUpEventDto | null>(null);
  const [loadedSettings, setLoadedSettings] = useState<PublicBusinessSettingsDto | null>(null);
  const [wishlistItems, setWishlistItems] = useState<WishlistItemDto[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [seenKey, setSeenKey] = useState<string | null>(null);
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);

  useEffect(() => {
    setBagOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const syncNotifState = () => {
      setSeenKey(readStoredKey(SEEN_NOTIF_KEY));
      setDismissedKey(readStoredKey(DISMISSED_NOTIF_KEY));
      setHydrated(true);
    };
    syncNotifState();
    window.addEventListener(NOTIF_SYNC_EVENT, syncNotifState);
    window.addEventListener('storage', syncNotifState);
    return () => {
      window.removeEventListener(NOTIF_SYNC_EVENT, syncNotifState);
      window.removeEventListener('storage', syncNotifState);
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadMeta() {
      const [eventsRes, settingsRes, session] = await Promise.all([
        propNextEvent === undefined ? fetchPopUpEvents({ bucket: 'upcoming', limit: 1 }) : null,
        propSettings === undefined ? fetchPublicSettings() : null,
        fetchCustomerSession(),
      ]);
      if (!active) return;
      if (eventsRes) setLoadedEvent(eventsRes.items[0] ?? null);
      if (settingsRes) setLoadedSettings(settingsRes);
      setSignedIn(Boolean(session));
      if (session) {
        const wish = await fetchMyWishlist();
        if (active && wish.ok) {
          setWishlistItems(wish.data);
        }
      } else {
        setWishlistItems([]);
      }
    }

    void loadMeta();
    const onRefresh = () => void loadMeta();
    window.addEventListener(SHYAMA_REFRESH_EVENT, onRefresh);
    return () => {
      active = false;
      window.removeEventListener(SHYAMA_REFRESH_EVENT, onRefresh);
    };
  }, [propNextEvent, propSettings]);

  useEffect(() => {
    if (!bagOpen && !menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setBagOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bagOpen, menuOpen]);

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

  const savedCount = wishlistItems.length;
  const activeEventKey = activeEvent
    ? `event:${activeEvent.id}:${activeEvent.startDate}:${activeEvent.startTime}`
    : null;
  const dismissVersionKey = activeEventKey ?? 'studio-default';
  const notificationsDismissed = hydrated && dismissedKey === dismissVersionKey;
  const notificationCount =
    hydrated && activeEventKey && seenKey !== activeEventKey && !notificationsDismissed ? 1 : 0;

  const markCurrentNotificationSeen = () => {
    if (activeEventKey) {
      setSeenKey(activeEventKey);
      writeStoredKey(SEEN_NOTIF_KEY, activeEventKey);
    }
  };

  const handleClearNotifications = () => {
    if (activeEventKey) {
      setSeenKey(activeEventKey);
      writeStoredKey(SEEN_NOTIF_KEY, activeEventKey);
    }
    setDismissedKey(dismissVersionKey);
    writeStoredKey(DISMISSED_NOTIF_KEY, dismissVersionKey);
  };

  return (
    <div className="relative flex shrink-0 items-center gap-2">
      {/* Bag / Saved Pieces Icon Button */}
      <button
        type="button"
        onClick={() => {
          setMenuOpen(false);
          setBagOpen((open) => !open);
        }}
        aria-expanded={bagOpen}
        aria-haspopup="dialog"
        aria-label="Saved pieces and enquiries"
        className={cx(
          'relative flex size-11 cursor-pointer items-center justify-center rounded-xl border border-separator-border bg-background-primary-default text-text-primary shadow-xs transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-background-secondary-default active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
          bagOpen && 'z-[55]'
        )}
      >
        <RiShoppingBag3Line className="size-4.5" aria-hidden="true" />
        {savedCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-brand-forest text-[10px] font-bold leading-none text-brand-forest-ink tabular-nums"
          >
            {savedCount}
          </span>
        ) : null}
      </button>

      {/* 3-Dot Boutique Menu Icon Button (Includes Notifications) */}
      <button
        type="button"
        onClick={() => {
          setBagOpen(false);
          const nextOpen = !menuOpen;
          setMenuOpen(nextOpen);
          if (nextOpen) {
            markCurrentNotificationSeen();
          }
        }}
        aria-expanded={menuOpen}
        aria-haspopup="dialog"
        aria-label="Menu and notifications"
        className={cx(
          'relative flex size-11 cursor-pointer items-center justify-center rounded-xl border border-separator-border bg-background-primary-default text-text-primary shadow-xs transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-background-secondary-default active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
          menuOpen && 'z-[55]'
        )}
      >
        <RiMore2Fill className="size-4.5" aria-hidden="true" />
        {notificationCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-brand-forest text-[10px] font-bold leading-none text-brand-forest-ink tabular-nums"
          >
            {notificationCount}
          </span>
        ) : null}
      </button>

      {/* Shared Dim Backdrop */}
      <AnimatePresence>
        {bagOpen || menuOpen ? (
          <motion.div
            key="header-popover-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            onClick={() => {
              setBagOpen(false);
              setMenuOpen(false);
            }}
            className="fixed inset-0 z-50 bg-black/15"
          />
        ) : null}
      </AnimatePresence>

      {/* Floating Bag / Saved Pieces Popover Card */}
      <AnimatePresence>
        {bagOpen ? (
          <motion.div
            key="bag-popover"
            role="dialog"
            aria-label="Saved pieces"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.14, y: -10 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.16, y: -8 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.15 }
                : { type: 'spring', stiffness: 220, damping: 17, mass: 0.9 }
            }
            className="origin-[calc(100%-74px)_-12px] absolute right-0 top-[calc(100%+10px)] z-[60] w-[280px] rounded-[22px] border border-separator-border bg-background-primary-default p-3.5 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-separator-border px-0.5 pb-2">
              <span className="text-xs font-semibold text-text-primary">Saved Pieces</span>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label="Close saved pieces"
                className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-text-tertiary transition-colors hover:bg-background-secondary-default hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                <RiCloseLine className="size-4" aria-hidden="true" />
              </button>
            </div>

            {savedCount > 0 ? (
              <div className="mt-2.5 space-y-2">
                {wishlistItems.slice(0, 3).map((item) => {
                  const prod = item.product;
                  const price = prod?.variants[0]?.salePriceInr ?? prod?.variants[0]?.priceInr;
                  return (
                    <Link
                      key={item.id}
                      href={prod ? `/jewellery/${prod.slug}` : '/jewellery'}
                      onClick={() => setBagOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl bg-background-secondary-default p-2 transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                    >
                      <div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-background-tertiary-default">
                        {prod?.images[0] ? (
                          <Image
                            src={prod.images[0]}
                            alt={prod.name}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center">
                            <RiDiamondLine className="size-4 text-brand-gold-ink" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-text-primary">
                          {prod?.name ?? 'Jewellery piece'}
                        </p>
                        {price !== undefined ? (
                          <p className="text-xs font-medium text-brand-gold-ink tabular-nums">
                            {formatCurrency(price)}
                          </p>
                        ) : null}
                      </div>
                      <RiArrowRightLine className="size-3.5 shrink-0 text-text-tertiary" aria-hidden="true" />
                    </Link>
                  );
                })}
                <Link
                  href="/account"
                  onClick={() => setBagOpen(false)}
                  className="mt-1 flex h-10 w-full items-center justify-center rounded-full bg-brand-forest text-xs font-semibold text-brand-forest-ink transition-colors hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  View Wishlist &amp; Enquiries
                </Link>
              </div>
            ) : (
              <div className="mt-3 space-y-2.5 text-center">
                <p className="text-xs text-text-secondary">
                  {signedIn
                    ? 'Save jewellery pieces while browsing'
                    : 'Sign in or browse jewellery to save favourites'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/jewellery"
                    onClick={() => setBagOpen(false)}
                    className="flex h-10 items-center justify-center rounded-full bg-brand-forest text-xs font-semibold text-brand-forest-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    Browse
                  </Link>
                  <Link
                    href="/account"
                    onClick={() => setBagOpen(false)}
                    className="flex h-10 items-center justify-center rounded-full border border-border-button-default bg-background-secondary-default text-xs font-medium text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    Account
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Floating Apple Pull-Down Menu Card from ⋮ (Includes Notifications + Navigation + Theme) */}
      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            key="menu-popover"
            role="dialog"
            aria-label="Menu and notifications"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.14, y: -10 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.16, y: -8 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.15 }
                : { type: 'spring', stiffness: 210, damping: 16, mass: 0.9 }
            }
            className="origin-[calc(100%-22px)_-12px] absolute right-0 top-[calc(100%+10px)] z-[60] max-h-[80vh] w-[288px] overflow-y-auto rounded-[24px] border border-separator-border bg-background-primary-default p-3.5 shadow-2xl"
          >
            {/* Header + Theme Row */}
            <div className="flex items-center justify-between gap-2 border-b border-separator-border pb-2.5">
              <div>
                <p className="font-serif text-lg font-semibold leading-none text-text-primary">
                  Shyama
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-brand-gold-ink">
                  by Krishna Panchal
                </p>
              </div>
              <ThemeToggle appearance="segmented" size="small" />
            </div>

            {/* Notifications Section Inside Menu */}
            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between px-1">
                <p className="text-[11px] font-semibold text-text-tertiary">Notifications</p>
                {!notificationsDismissed ? (
                  <button
                    type="button"
                    onClick={handleClearNotifications}
                    className="cursor-pointer rounded text-[11px] font-medium text-brand-gold-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    Clear
                  </button>
                ) : null}
              </div>

              {notificationsDismissed ? (
                <p className="rounded-xl border border-separator-border bg-background-full px-3 py-2.5 text-center text-xs text-text-tertiary">
                  No new updates
                </p>
              ) : (
                <>
                  <Link
                    href="/pop-ups"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between gap-2.5 rounded-xl bg-background-secondary-default px-2.5 py-2 transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-text-primary">
                        {activeEvent ? activeEvent.title : 'Pop-up Showcases'}
                      </p>
                      <p className="truncate text-[11px] text-text-secondary tabular-nums">
                        {activeEvent
                          ? `${formatEventDateDdMmmYy(activeEvent.startDate)} · ${formatTimeRange12Hour(activeEvent.startTime, activeEvent.endTime)}`
                          : 'Schedule live'}
                      </p>
                    </div>
                    <RiCalendarEventLine
                      className="size-4 shrink-0 text-brand-forest dark:text-brand-gold-soft"
                      aria-hidden="true"
                    />
                  </Link>

                  <Link
                    href="/nail-studio"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between gap-2.5 rounded-xl border border-separator-border bg-background-full px-2.5 py-2 transition-colors hover:bg-background-secondary-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-text-primary">
                        Weekend Nail Slots
                      </p>
                      <p className="truncate text-[11px] text-text-secondary">Bookings open</p>
                    </div>
                    <RiSparklingLine
                      className="size-4 shrink-0 text-brand-gold-ink"
                      aria-hidden="true"
                    />
                  </Link>

                  <Link
                    href="/jewellery"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between gap-2.5 rounded-xl border border-separator-border bg-background-full px-2.5 py-2 transition-colors hover:bg-background-secondary-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-text-primary">
                        Curated Jewels
                      </p>
                      <p className="truncate text-[11px] text-text-secondary">Sale &amp; new drops</p>
                    </div>
                    <RiPriceTag3Line
                      className="size-4 shrink-0 text-brand-forest dark:text-brand-gold-soft"
                      aria-hidden="true"
                    />
                  </Link>
                </>
              )}
            </div>

            {/* Contact Store: Call, WhatsApp, Instagram */}
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-separator-border pt-3">
              <span className="text-xs font-semibold text-text-primary">Contact Store</span>
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${krishnaPhone}`}
                  aria-label="Call Shyama Studio"
                  className="flex size-10 items-center justify-center rounded-full border border-separator-border bg-background-secondary-default text-brand-forest transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-background-secondary-hover active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring dark:text-brand-gold-soft"
                >
                  <RiPhoneLine className="size-4.5" aria-hidden="true" />
                </a>
                <a
                  href={`https://wa.me/${krishnaWhatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp Shyama Studio"
                  className="flex size-10 items-center justify-center rounded-full border border-separator-border bg-background-secondary-default text-brand-forest transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-background-secondary-hover active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring dark:text-brand-gold-soft"
                >
                  <RiWhatsappLine className="size-4.5" aria-hidden="true" />
                </a>
                <a
                  href={krishnaInstagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram Shyama Studio"
                  className="flex size-10 items-center justify-center rounded-full border border-separator-border bg-background-secondary-default text-brand-forest transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-background-secondary-hover active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring dark:text-brand-gold-soft"
                >
                  <RiInstagramLine className="size-4.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
