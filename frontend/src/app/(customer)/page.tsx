'use client';

import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  RiArrowLeftSLine,
  RiArrowRightLine,
  RiArrowRightSLine,
  RiCalendarCheckLine,
  RiCalendarEventLine,
  RiDiamondLine,
  RiEqualizerLine,
  RiGalleryLine,
  RiInstagramLine,
  RiMapPinLine,
  RiPhoneLine,
  RiSearchLine,
  RiShoppingBag3Line,
  RiSparklingLine,
  RiWhatsappLine,
} from '@remixicon/react';
import { StatusDot } from '@/components/base/badges/status-dot';
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from '@/components/base/drawer/drawer';
import { toast } from '@/components/base/toast/toast';
import { CustomerHeroHeader } from '@/components/customer/CustomerHeroHeader';
import { GalleryGrid } from '@/components/customer/GalleryGrid';
import { ProductCard } from '@/components/customer/ProductCard';
import { FlipCountdown } from '@/components/ui/FlipCountdown';
import { NavButton } from '@/components/ui/NavButton';
import { SpecialOffersCarousel } from '@/components/ui/SpecialOffersCarousel';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { createAppointmentRequest, fetchAvailableSlots, fetchMyWishlist } from '@/lib/customer-api';
import {
  fetchCategories,
  fetchCustomerSession,
  fetchGalleryItems,
  fetchNailServices,
  fetchPopUpEvents,
  fetchProducts,
  fetchPublicSettings,
  toIstIsoTimestamp,
} from '@/lib/public-api';
import {
  formatCurrency,
  JEWELLERY_COLLECTIONS,
  type AvailableTimeSlotDto,
  type CategoryDto,
  type GalleryItemDto,
  type NailServiceDto,
  type PopUpEventDto,
  type PublicBusinessSettingsDto,
  type PublicProductDto,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

const FALLBACK_CARDS = [
  {
    id: 'nail-studio',
    title: 'Nail Studio',
    subtitle: 'By appointment',
    meta: 'INR menu',
    href: '/nail-studio',
    Icon: RiSparklingLine,
    ctaIcon: RiCalendarCheckLine,
  },
  {
    id: 'anti-tarnish',
    title: 'Anti-Tarnish',
    subtitle: 'Waterproof wear',
    meta: 'Everyday wear',
    href: '/jewellery?collection=Anti-Tarnish+Jewellery',
    Icon: RiDiamondLine,
    ctaIcon: RiWhatsappLine,
  },
  {
    id: 'gold-plated',
    title: '18K Gold',
    subtitle: 'Curated pieces',
    meta: 'Signature line',
    href: '/jewellery?collection=18K+Gold-Plated+Jewellery',
    Icon: RiDiamondLine,
    ctaIcon: RiShoppingBag3Line,
  },
  {
    id: 'pop-ups',
    title: 'Pop-up Stalls',
    subtitle: 'Live weekends',
    meta: 'Schedule',
    href: '/pop-ups',
    Icon: RiMapPinLine,
    ctaIcon: RiArrowRightLine,
  },
];

function getTodayIstYyyyMmDd(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

export default function CustomerHomePage() {
  const router = useRouter();
  const isOnline = useOnlineStatus();
  const nailStudioRef = useRef<HTMLElement | null>(null);
  const nailRailRef = useRef<HTMLDivElement | null>(null);
  const popUpRef = useRef<HTMLElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedCollection, setSelectedCollection] = useState<string>('All');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [activeRailDot, setActiveRailDot] = useState(0);

  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [products, setProducts] = useState<PublicProductDto[]>([]);
  const [wishlistedIds, setWishlistedIds] = useState<Set<string>>(new Set());
  const [nailServices, setNailServices] = useState<NailServiceDto[]>([]);
  const [nextEvent, setNextEvent] = useState<PopUpEventDto | null>(null);
  const [galleryItems, setGalleryItems] = useState<GalleryItemDto[]>([]);
  const [settings, setSettings] = useState<PublicBusinessSettingsDto | null>(null);

  // Quick-Book Bottom Sheet state
  const [quickBookService, setQuickBookService] = useState<NailServiceDto | null>(null);
  const todayIst = useMemo(() => getTodayIstYyyyMmDd(), []);
  const [qbDate, setQbDate] = useState<string>(todayIst);
  const [qbSlots, setQbSlots] = useState<AvailableTimeSlotDto[]>([]);
  const [qbLoadingSlots, setQbLoadingSlots] = useState(false);
  const [qbSelectedSlot, setQbSelectedSlot] = useState('');
  const [qbNotes, setQbNotes] = useState('');
  const [qbSubmitting, setQbSubmitting] = useState(false);
  const [qbError, setQbError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      const [cats, prods, svcs, events, gallery, pubSettings, session] = await Promise.all([
        fetchCategories(),
        fetchProducts({ limit: 8 }),
        fetchNailServices({ limit: 4 }),
        fetchPopUpEvents({ bucket: 'upcoming', limit: 1 }),
        fetchGalleryItems({ limit: 4 }),
        fetchPublicSettings(),
        fetchCustomerSession(),
      ]);
      if (!active) return;
      setCategories(cats);
      setProducts(prods.items);
      setNailServices(svcs.items);
      setNextEvent(events.items[0] ?? null);
      setGalleryItems(gallery.items);
      setSettings(pubSettings);

      if (session) {
        const wish = await fetchMyWishlist();
        if (active && wish.ok) {
          setWishlistedIds(new Set(wish.data.map((item) => item.productId)));
        }
      }
    }
    void loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!quickBookService || !qbDate) {
      setQbSlots([]);
      return;
    }
    let active = true;
    setQbLoadingSlots(true);
    setQbSelectedSlot('');
    setQbError(null);
    void fetchAvailableSlots(qbDate, quickBookService.id).then((res) => {
      if (!active) return;
      if (res.ok) {
        setQbSlots(res.data);
        if (res.data[0]) setQbSelectedSlot(res.data[0].startTime);
      } else {
        setQbSlots([]);
      }
      setQbLoadingSlots(false);
    });
    return () => {
      active = false;
    };
  }, [quickBookService, qbDate]);

  const categoryPills = useMemo(() => {
    const names = categories.map((c) => c.name);
    return ['All', 'Nail Studio', ...names, 'Pop-ups'];
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((prod) => {
      const matchesCat =
        selectedCategory === 'All' ||
        selectedCategory === 'Nail Studio' ||
        selectedCategory === 'Pop-ups' ||
        prod.category?.name === selectedCategory ||
        prod.collection.toLowerCase().includes(selectedCategory.toLowerCase());
      const matchesCollection =
        selectedCollection === 'All' || prod.collection === selectedCollection;
      const matchesStock = !inStockOnly || prod.variants.some((v) => v.inStock);
      const matchesSearch =
        !q ||
        prod.name.toLowerCase().includes(q) ||
        prod.description.toLowerCase().includes(q) ||
        prod.variants.some((v) => v.sku.toLowerCase().includes(q));
      return matchesCat && matchesCollection && matchesStock && matchesSearch;
    });
  }, [products, selectedCategory, selectedCollection, inStockOnly, searchQuery]);

  const activeFilterCount =
    (selectedCollection !== 'All' ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (selectedCategory !== 'All' &&
    selectedCategory !== 'Nail Studio' &&
    selectedCategory !== 'Pop-ups'
      ? 1
      : 0);

  const handleCategorySelect = (pill: string) => {
    setSelectedCategory(pill);
    if (pill === 'Nail Studio') {
      nailStudioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (pill === 'Pop-ups') {
      popUpRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleRailScroll = () => {
    const el = railRef.current;
    if (!el) return;
    const idx = Math.max(0, Math.min(2, Math.round(el.scrollLeft / 190)));
    setActiveRailDot(idx);
  };

  const scrollRailBy = (ref: RefObject<HTMLDivElement | null>, delta: number) => {
    ref.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleQuickBookSubmit = async () => {
    if (!quickBookService || !qbSelectedSlot) return;
    if (!isOnline) {
      setQbError('You are offline. Reconnect before requesting an appointment.');
      return;
    }

    setQbSubmitting(true);
    setQbError(null);
    const session = await fetchCustomerSession();
    if (!session) {
      setQbSubmitting(false);
      const target = `/nail-studio?service=${encodeURIComponent(quickBookService.id)}`;
      setQuickBookService(null);
      toast.info('Sign in or create an account to confirm your studio slot');
      router.push(`/account?next=${encodeURIComponent(target)}`);
      return;
    }

    const res = await createAppointmentRequest({
      serviceId: quickBookService.id,
      date: qbDate,
      slotStartTime: qbSelectedSlot,
      customerNotes: qbNotes.trim() || undefined,
    });
    setQbSubmitting(false);
    if (!res.ok) {
      setQbError(res.message);
      return;
    }

    setQbNotes('');
    setQuickBookService(null);
    toast.success(`Pending booking requested for ${qbDate} · ${qbSelectedSlot}`);
  };

  const nextEventTargetIso = nextEvent
    ? toIstIsoTimestamp(nextEvent.startDate, nextEvent.startTime)
    : undefined;

  const krishnaPhone =
    settings?.contactPhone && !settings.contactPhone.endsWith('0000000000')
      ? settings.contactPhone
      : '+919712121627';
  const krishnaWhatsappDigits = (
    settings?.whatsappNumber && !settings.whatsappNumber.endsWith('0000000000')
      ? settings.whatsappNumber
      : '+919712121627'
  ).replace(/\D/g, '');
  const krishnaInstagramUrl =
    settings?.socialLinks?.instagram || 'https://www.instagram.com/shyama_nails_and_jewels/';

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1440px] space-y-6 pb-8 md:space-y-8 md:px-6 md:py-6 lg:px-8">
      <CustomerHeroHeader
        eyebrow={settings?.businessName ?? 'Shyama Nails & Jewels'}
        hideEyebrowOnMobile
        title="Discover Your Style"
        subtitle="Private nail studio & curated anti-tarnish jewellery"
        rightSlot={
          <div className="flex w-full items-center gap-2.5">
            <label className="flex h-11 flex-1 items-center gap-2.5 rounded-2xl bg-white/15 px-3.5 text-brand-forest-ink backdrop-blur-xs transition-colors duration-150 focus-within:bg-white/20">
              <RiSearchLine
                className="size-4 shrink-0 text-brand-forest-ink/80"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search hoops, chains, or nail art"
                aria-label="Search services or jewellery"
                className="w-full bg-transparent text-body-regular text-brand-forest-ink placeholder:text-brand-forest-ink/65 focus:outline-none"
              />
            </label>
            <button
              type="button"
              onClick={() => setFilterDrawerOpen(true)}
              aria-label="Open jewellery and collection filters"
              className="relative flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-background-primary-default text-text-primary shadow-xs transition-colors duration-150 hover:bg-background-secondary-default active:brightness-95"
            >
              <RiEqualizerLine className="size-5" aria-hidden="true" />
              {activeFilterCount > 0 ? (
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-brand-gold text-[11px] font-bold text-white tabular-nums">
                  {activeFilterCount}
                </span>
              ) : null}
            </button>
          </div>
        }
      />

      <div className="min-w-0 space-y-7 px-4 md:space-y-8 md:px-0">
        {/* Top Categories Pill Strip */}
        <section aria-label="Browse curations" className="min-w-0 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-title-3-semibold text-text-primary">Browse Curations</h2>
            <Link
              href="/jewellery"
              className="text-caption-1-medium text-text-secondary hover:text-text-primary"
            >
              View all
            </Link>
          </div>

          <div className="no-scrollbar flex w-full items-center gap-2 overflow-x-auto pb-1">
            {categoryPills.map((pill) => {
              const active = selectedCategory === pill;
              return (
                <button
                  key={pill}
                  type="button"
                  onClick={() => handleCategorySelect(pill)}
                  className={cx(
                    'h-9 shrink-0 cursor-pointer rounded-full border px-4 text-caption-1-medium transition-colors duration-150 active:brightness-95',
                    active
                      ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                      : 'border-separator-border bg-background-primary-default text-text-secondary hover:border-border-button-hover hover:text-text-primary'
                  )}
                >
                  {pill}
                </button>
              );
            })}
          </div>
        </section>

        {/* Featured Jewellery Rail (Mobile Snap-Scroll Rail -> Desktop Grid) */}
        <div className="grid min-w-0 gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-3.5 lg:col-span-8">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-title-3-semibold text-text-primary">
                {filteredProducts.length > 0 ? 'Featured Jewellery' : 'Explore Shyama'}
              </h2>
              <div className="flex items-center gap-2">
                {filteredProducts.length > 1 ? (
                  <div className="flex items-center gap-1.5 md:hidden">
                    <div className="flex items-center gap-1" aria-hidden="true">
                      {[0, 1, 2].map((dot) => (
                        <span
                          key={dot}
                          className={cx(
                            'h-1.5 rounded-full transition-all duration-200',
                            activeRailDot === dot ? 'w-4 bg-brand-forest' : 'w-1.5 bg-separator-border'
                          )}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => scrollRailBy(railRef, -220)}
                      aria-label="Scroll featured jewellery left"
                      className="flex size-7 cursor-pointer items-center justify-center rounded-full border border-separator-border bg-background-primary-default text-text-primary active:brightness-95"
                    >
                      <RiArrowLeftSLine className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollRailBy(railRef, 220)}
                      aria-label="Scroll featured jewellery right"
                      className="flex size-7 cursor-pointer items-center justify-center rounded-full border border-separator-border bg-background-primary-default text-text-primary active:brightness-95"
                    >
                      <RiArrowRightSLine className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
                <Link
                  href="/jewellery"
                  className="text-caption-1-medium text-text-secondary hover:text-text-primary"
                >
                  {filteredProducts.length > 0 ? 'Catalogue' : `${FALLBACK_CARDS.length} worlds`}
                </Link>
              </div>
            </div>

            {filteredProducts.length > 0 ? (
              <div
                ref={railRef}
                onScroll={handleRailScroll}
                className="no-scrollbar flex w-full snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-smooth pb-1 [-webkit-overflow-scrolling:touch] md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:pb-0"
              >
                {filteredProducts.slice(0, 6).map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    layout="rail"
                    isWishlisted={wishlistedIds.has(product.id)}
                    onWishlistChange={(productId, isSaved) => {
                      setWishlistedIds((prev) => {
                        const next = new Set(prev);
                        if (isSaved) next.add(productId);
                        else next.delete(productId);
                        return next;
                      });
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
                {FALLBACK_CARDS.map((card) => {
                  const Icon = card.Icon;
                  const CtaIcon = card.ctaIcon;
                  return (
                    <article
                      key={card.id}
                      className="group flex flex-col justify-between rounded-3xl border border-separator-border bg-background-primary-default p-3 shadow-xs transition-colors duration-150 hover:border-border-button-hover sm:p-4"
                    >
                      <div className="relative flex h-36 items-center justify-center rounded-2xl bg-background-secondary-default sm:h-44">
                        <div className="flex size-14 items-center justify-center rounded-full bg-background-primary-default text-brand-gold-ink shadow-xs">
                          <Icon className="size-6" aria-hidden="true" />
                        </div>
                      </div>

                      <div className="mt-3 flex items-end justify-between gap-2 px-1">
                        <div className="min-w-0">
                          <h3 className="truncate text-body-medium font-semibold text-text-primary sm:text-headline-semibold">
                            {card.title}
                          </h3>
                          <p className="truncate text-caption-1-regular text-text-tertiary">
                            {card.subtitle}
                          </p>
                          <p className="mt-1 text-caption-1-semibold text-text-primary">
                            {card.meta}
                          </p>
                        </div>

                        <Link
                          href={card.href}
                          aria-label={`Open ${card.title}`}
                          className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-forest text-brand-forest-ink transition-all duration-150 hover:brightness-110 active:brightness-95"
                        >
                          <CtaIcon className="size-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Private Nail Studio Section: Photo-First Rail on Mobile + Sidebar on Desktop */}
          <aside ref={nailStudioRef} className="min-w-0 lg:col-span-4">
            {/* Mobile (< lg): Fits screen cleanly with horizontal photo cards */}
            <div className="min-w-0 space-y-3.5 lg:hidden">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-title-3-semibold text-text-primary">Private Nail Studio</h2>
                  <p className="text-caption-1-regular text-text-secondary">
                    By appointment · INR menu
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {nailServices.length > 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => scrollRailBy(nailRailRef, -230)}
                        aria-label="Scroll nail services left"
                        className="flex size-7 cursor-pointer items-center justify-center rounded-full border border-separator-border bg-background-primary-default text-text-primary active:brightness-95"
                      >
                        <RiArrowLeftSLine className="size-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollRailBy(nailRailRef, 230)}
                        aria-label="Scroll nail services right"
                        className="flex size-7 cursor-pointer items-center justify-center rounded-full border border-separator-border bg-background-primary-default text-text-primary active:brightness-95"
                      >
                        <RiArrowRightSLine className="size-4" aria-hidden="true" />
                      </button>
                    </>
                  ) : null}
                  <Link
                    href="/nail-studio"
                    className="pl-1 text-caption-1-medium text-text-secondary hover:text-text-primary"
                  >
                    Full menu
                  </Link>
                </div>
              </div>

              {nailServices.length > 0 ? (
                <div
                  ref={nailRailRef}
                  className="no-scrollbar flex w-full snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-smooth pb-1 [-webkit-overflow-scrolling:touch]"
                >
                  {nailServices.map((svc) => (
                    <article
                      key={svc.id}
                      className="flex w-[216px] shrink-0 snap-start flex-col justify-between rounded-3xl border border-separator-border bg-background-primary-default p-3 shadow-xs"
                    >
                      <div className="relative h-32 overflow-hidden rounded-2xl bg-background-secondary-default">
                        <Image
                          src={svc.images[0] || '/images/offers/nail-studio-offer.jpg'}
                          alt={svc.name}
                          fill
                          sizes="216px"
                          className="object-cover"
                        />
                        <span className="absolute left-2 top-2 rounded-full bg-brand-forest/90 px-2.5 py-0.5 text-xs font-medium text-brand-forest-ink backdrop-blur-xs tabular-nums">
                          {svc.durationMinutes} min
                        </span>
                      </div>

                      <div className="mt-2.5 space-y-2 px-0.5">
                        <div>
                          <p className="text-caption-2-medium text-brand-gold-ink">
                            {svc.category}
                          </p>
                          <h3 className="mt-0.5 line-clamp-2 text-body-medium font-semibold leading-snug text-text-primary">
                            {svc.name}
                          </h3>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <span className="text-body-medium font-semibold text-text-primary tabular-nums">
                            {formatCurrency(svc.priceInr)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQuickBookService(svc)}
                            className="h-8 cursor-pointer rounded-full bg-brand-forest px-3.5 text-xs font-semibold text-brand-forest-ink transition-all duration-150 active:brightness-95"
                          >
                            Book
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-3xl border border-separator-border bg-background-primary-default p-5">
                  <p className="text-caption-1-regular text-text-secondary">
                    Explore bespoke nail extensions, gel artistry, and private appointments.
                  </p>
                  <NavButton
                    href="/nail-studio"
                    variant="primary"
                    size="medium"
                    leadingIcon={RiCalendarCheckLine}
                    className="mt-3 w-full rounded-full"
                  >
                    Open Nail Studio
                  </NavButton>
                </div>
              )}
            </div>

            {/* Desktop (>= lg): Sleek Sidebar Card with Thumbnails */}
            <div className="hidden rounded-3xl border border-separator-border bg-background-primary-default p-6 shadow-xs lg:block">
              <div className="flex items-center justify-between">
                <span className="text-caption-1-semibold text-brand-gold-ink">
                  Private Nail Studio
                </span>
                <span className="flex size-8 items-center justify-center rounded-full bg-background-secondary-default text-text-secondary">
                  <RiSparklingLine className="size-4" aria-hidden="true" />
                </span>
              </div>

              <div className="mt-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-title-3-semibold text-text-primary">
                    {nailServices.length > 0 ? 'Featured Treatments' : 'Appointment Studio'}
                  </h3>
                  <span className="text-caption-2-regular text-text-tertiary">IST slots</span>
                </div>

                {nailServices.length > 0 ? (
                  <div className="space-y-2.5">
                    {nailServices.slice(0, 3).map((svc) => (
                      <div
                        key={svc.id}
                        className="flex items-center justify-between gap-3 rounded-2xl bg-background-secondary-default p-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-background-primary-default">
                            <Image
                              src={svc.images[0] || '/images/offers/nail-studio-offer.jpg'}
                              alt={svc.name}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-caption-1-semibold text-text-primary">
                              {svc.name}
                            </p>
                            <p className="text-caption-2-regular text-text-secondary">
                              {svc.durationMinutes} min · {svc.category}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-caption-1-semibold text-text-primary tabular-nums">
                            {formatCurrency(svc.priceInr)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQuickBookService(svc)}
                            className="h-8 cursor-pointer rounded-full bg-brand-forest px-3 text-xs font-semibold text-brand-forest-ink transition-all duration-150 hover:brightness-110 active:brightness-95"
                          >
                            Book
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-caption-1-regular text-text-secondary">
                    Explore bespoke nail extensions, gel artistry, and private appointments.
                  </p>
                )}

                <div className="pt-2">
                  <NavButton
                    href="/nail-studio"
                    variant="primary"
                    size="medium"
                    leadingIcon={RiCalendarCheckLine}
                    className="w-full rounded-full"
                  >
                    Book studio appointment
                  </NavButton>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Horizontal Slide-by-Slide Special Offers */}
        <SpecialOffersCarousel />

        {/* Compact Next Pop-up Store Section */}
        <section ref={popUpRef} aria-label="Next pop-up store" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-title-3-semibold text-text-primary sm:text-title-2-semibold">
                Next Pop-up Store
              </h2>
              <p className="text-caption-1-regular text-text-secondary">
                Weekend stall location &amp; IST hours
              </p>
            </div>
            <Link
              href="/pop-ups"
              className="text-caption-1-medium text-text-secondary hover:text-text-primary"
            >
              All events
            </Link>
          </div>

          <div className="grid items-center gap-4 rounded-3xl border border-separator-border bg-background-primary-default p-4 shadow-sm sm:p-6 lg:grid-cols-12 lg:gap-6">
            <div className="space-y-3.5 lg:col-span-6">
              <div className="flex items-center gap-3.5">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-background-secondary-default">
                  <Image
                    src={nextEvent?.images[0] || '/images/offers/popup-offer.jpg'}
                    alt={nextEvent?.title ?? 'Shyama Pop-up Store'}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-background-secondary-default px-2.5 py-0.5 text-caption-2-medium text-text-primary">
                      <StatusDot color="green" />
                      <span>{nextEvent ? nextEvent.status : 'Upcoming'}</span>
                    </span>
                    <span className="text-caption-2-regular text-text-tertiary">
                      {nextEvent ? `${nextEvent.startDate} · ${nextEvent.startTime}–${nextEvent.endTime} IST` : 'Weekend IST'}
                    </span>
                  </div>
                  <h3 className="mt-1 truncate text-headline-semibold text-text-primary sm:text-title-2-semibold">
                    {nextEvent ? nextEvent.title : 'Weekend Jewellery Pop-up'}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-caption-1-regular text-text-secondary">
                    <RiMapPinLine className="size-3.5 shrink-0 text-brand-gold-ink" aria-hidden="true" />
                    <span className="truncate">
                      {nextEvent ? `${nextEvent.venue}, ${nextEvent.address}` : 'Venue updates live'}
                    </span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
                {nextEvent?.googleMapsUrl ? (
                  <a
                    href={nextEvent.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-border-button-default bg-background-secondary-default px-4 text-caption-1-medium text-text-primary transition-colors duration-150 hover:bg-background-primary-default active:brightness-95"
                  >
                    <RiMapPinLine className="size-3.5 text-brand-gold-ink" aria-hidden="true" />
                    <span>Directions</span>
                  </a>
                ) : (
                  <NavButton
                    href="/pop-ups"
                    variant="secondary"
                    size="small"
                    leadingIcon={RiMapPinLine}
                    className="h-9 rounded-full px-4"
                  >
                    Directions
                  </NavButton>
                )}
                <NavButton
                  href="/pop-ups"
                  variant="primary"
                  size="small"
                  leadingIcon={RiCalendarEventLine}
                  className="h-9 rounded-full px-4"
                >
                  Event details
                </NavButton>
              </div>
            </div>

            <div className="rounded-2xl border border-separator-border bg-background-secondary-default p-3 sm:p-4 lg:col-span-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-caption-2-semibold text-brand-gold-ink">
                  Opening Countdown
                </span>
                <span className="text-caption-2-regular text-text-tertiary">IST</span>
              </div>
              <FlipCountdown targetIso={nextEventTargetIso} compact />
            </div>
          </div>
        </section>

        {/* Editorial Gallery Preview Strip */}
        <section aria-label="Editorial gallery" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-title-2-semibold text-text-primary">Editorial Gallery</h2>
              <p className="text-caption-1-regular text-text-secondary">
                Nail Art, Jewellery, Studio &amp; Pop-up highlights
              </p>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 text-caption-1-medium text-text-secondary hover:text-text-primary"
            >
              <RiGalleryLine className="size-4" aria-hidden="true" />
              <span>View gallery</span>
            </Link>
          </div>
          <GalleryGrid items={galleryItems} />
        </section>

        {/* Modern Compact Visit or Enquire Studio Card */}
        <section className="relative overflow-hidden rounded-3xl border border-brand-gold/35 bg-brand-forest p-5 text-brand-forest-ink shadow-md sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 -right-10 size-36 rounded-full border border-brand-gold/20"
          />
          <div className="relative grid gap-5 md:grid-cols-12 md:items-center">
            <div className="space-y-1.5 md:col-span-6">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium tracking-[0.06em] text-[#DFC78F]">
                  VISIT OR ENQUIRE
                </span>
                <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[11px] font-medium text-[#DFC78F]">
                  By appointment
                </span>
              </div>
              <h2 className="font-serif text-2xl font-semibold leading-tight text-white sm:text-3xl">
                Shyama Studio
              </h2>
              <p className="text-caption-1-regular text-white/80">
                by Krishna Panchal ·{' '}
                {settings?.studioAddress ?? '14th Road Courtyard Studio, Bandra West, Mumbai'}
              </p>
            </div>

            <div className="space-y-2.5 md:col-span-6">
              <div className="grid grid-cols-3 gap-2">
                <a
                  href={`tel:${krishnaPhone}`}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-2xl bg-white/12 px-2.5 text-caption-1-medium text-white transition-colors hover:bg-white/20 active:brightness-95"
                >
                  <RiPhoneLine className="size-4 shrink-0 text-[#DFC78F]" aria-hidden="true" />
                  <span className="truncate">Call</span>
                </a>
                <a
                  href={`https://wa.me/${krishnaWhatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 items-center justify-center gap-1.5 rounded-2xl bg-white/12 px-2.5 text-caption-1-medium text-white transition-colors hover:bg-white/20 active:brightness-95"
                >
                  <RiWhatsappLine className="size-4 shrink-0 text-[#DFC78F]" aria-hidden="true" />
                  <span className="truncate">WhatsApp</span>
                </a>
                <a
                  href={krishnaInstagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 items-center justify-center gap-1.5 rounded-2xl bg-white/12 px-2.5 text-caption-1-medium text-white transition-colors hover:bg-white/20 active:brightness-95"
                >
                  <RiInstagramLine className="size-4 shrink-0 text-[#DFC78F]" aria-hidden="true" />
                  <span className="truncate">Insta</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <a
                  href={`tel:${krishnaPhone}`}
                  className="text-caption-1-medium text-white/85 tabular-nums hover:text-white"
                >
                  {krishnaPhone === '+919712121627' ? '+91 97121 21627' : krishnaPhone} ·{' '}
                  <span className="text-[#DFC78F]">@shyama_nails_and_jewels</span>
                </a>
                <Link
                  href="/nail-studio"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#F8F5EF] px-4 text-caption-1-semibold text-[#143125] transition-all active:brightness-95"
                >
                  <span>Book Studio</span>
                  <RiArrowRightLine className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Mobile Credit Line at Bottom */}
        <p className="pb-2 text-center text-caption-1-regular text-text-tertiary md:hidden">
          Design &amp; Developed by Priyank Panchal
        </p>
      </div>

      {/* BoardUI Bottom Sheet Drawer: Jewellery & Curation Filters */}
      <Drawer
        placement="bottom"
        isOpen={filterDrawerOpen}
        onOpenChange={setFilterDrawerOpen}
        aria-label="Filter jewellery and curations"
      >
        {({ close }) => (
          <>
            <DrawerHeader
              title="Filter Boutique"
              description="Narrow down jewellery collections and availability right here."
            />
            <DrawerBody className="space-y-4">
              <div className="space-y-2">
                <p className="text-caption-1-semibold text-text-secondary">Collection</p>
                <div className="flex flex-wrap gap-2">
                  {(['All', ...JEWELLERY_COLLECTIONS] as const).map((col) => {
                    const active = selectedCollection === col;
                    return (
                      <button
                        key={col}
                        type="button"
                        onClick={() => setSelectedCollection(col)}
                        className={cx(
                          'h-9 cursor-pointer rounded-full border px-3.5 text-caption-1-medium transition-colors duration-150 active:brightness-95',
                          active
                            ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                            : 'border-separator-border bg-background-secondary-default text-text-primary'
                        )}
                      >
                        {col}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-separator-border bg-background-secondary-default px-4 py-3">
                <span className="text-body-medium text-text-primary">In Stock pieces only</span>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="size-4 accent-brand-forest"
                />
              </label>
            </DrawerBody>
            <DrawerFooter className="grid grid-cols-2 gap-2.5 sm:flex sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedCollection('All');
                  setInStockOnly(false);
                  setSearchQuery('');
                  close();
                }}
                className="h-10 cursor-pointer rounded-full border border-border-button-default px-4 text-caption-1-medium text-text-primary transition-colors duration-150 hover:bg-background-secondary-default active:brightness-95"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={close}
                className="h-10 cursor-pointer rounded-full bg-brand-forest px-5 text-caption-1-semibold text-brand-forest-ink transition-all duration-150 hover:brightness-110 active:brightness-95"
              >
                Show {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'}
              </button>
            </DrawerFooter>
          </>
        )}
      </Drawer>

      {/* BoardUI Bottom Sheet Drawer: Nail Studio Quick-Book */}
      <Drawer
        placement="bottom"
        isOpen={Boolean(quickBookService)}
        onOpenChange={(open) => {
          if (!open) setQuickBookService(null);
        }}
        aria-label="Quick-book nail studio appointment"
      >
        {({ close }) =>
          quickBookService ? (
            <>
              <DrawerHeader
                title={quickBookService.name}
                description={`${quickBookService.durationMinutes} min · ${formatCurrency(quickBookService.priceInr)} · Status starts Pending`}
              />
              <DrawerBody className="space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-caption-1-semibold text-text-secondary">
                    Preferred Date (IST)
                  </span>
                  <input
                    type="date"
                    min={todayIst}
                    value={qbDate}
                    onChange={(e) => setQbDate(e.target.value)}
                    className="h-11 w-full rounded-xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary"
                  />
                </label>

                <div className="space-y-2">
                  <span className="text-caption-1-semibold text-text-secondary">
                    Available IST Slots
                  </span>
                  {qbLoadingSlots ? (
                    <p className="text-caption-1-regular text-text-tertiary">
                      Checking studio calendar...
                    </p>
                  ) : qbSlots.length === 0 ? (
                    <p className="text-caption-1-regular text-text-secondary">
                      No open slots for this date. Try another date or view full Nail Studio page.
                    </p>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      {qbSlots.slice(0, 6).map((slot) => {
                        const selected = qbSelectedSlot === slot.startTime;
                        return (
                          <button
                            key={slot.startTime}
                            type="button"
                            onClick={() => setQbSelectedSlot(slot.startTime)}
                            className={cx(
                              'h-10 cursor-pointer rounded-xl border text-caption-1-medium tabular-nums transition-colors duration-150 active:brightness-95',
                              selected
                                ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                                : 'border-separator-border bg-background-secondary-default text-text-primary'
                            )}
                          >
                            {slot.startTime}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <label className="block space-y-1.5">
                  <span className="text-caption-1-semibold text-text-secondary">
                    Optional Notes
                  </span>
                  <input
                    type="text"
                    value={qbNotes}
                    onChange={(e) => setQbNotes(e.target.value)}
                    placeholder="Shape, length, or design preference"
                    className="h-11 w-full rounded-xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary placeholder:text-text-tertiary"
                  />
                </label>

                {qbError ? (
                  <p role="alert" className="text-caption-1-medium text-red-600 dark:text-red-400">
                    {qbError}
                  </p>
                ) : null}
              </DrawerBody>
              <DrawerFooter className="grid grid-cols-2 gap-2.5 sm:flex sm:justify-end">
                <button
                  type="button"
                  onClick={close}
                  className="h-10 cursor-pointer rounded-full border border-border-button-default px-4 text-caption-1-medium text-text-primary transition-colors duration-150 hover:bg-background-secondary-default active:brightness-95"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!qbSelectedSlot || qbSubmitting || !isOnline}
                  onClick={() => void handleQuickBookSubmit()}
                  className="h-10 cursor-pointer rounded-full bg-brand-forest px-5 text-caption-1-semibold text-brand-forest-ink transition-all duration-150 hover:brightness-110 active:brightness-95 disabled:opacity-50"
                >
                  {qbSubmitting ? 'Submitting...' : 'Request Pending Slot'}
                </button>
              </DrawerFooter>
            </>
          ) : null
        }
      </Drawer>
    </div>
  );
}
