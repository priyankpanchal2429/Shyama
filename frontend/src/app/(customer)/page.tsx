'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  RiArrowRightLine,
  RiCalendarEventLine,
  RiEqualizerLine,
  RiGalleryLine,
  RiInstagramLine,
  RiMapPinLine,
  RiPhoneLine,
  RiSearchLine,
  RiWhatsappLine,
} from '@remixicon/react';
import { motion, useReducedMotion } from 'motion/react';
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from '@/components/base/drawer/drawer';
import { toast } from '@/components/base/toast/toast';
import { CustomerHeroHeader } from '@/components/customer/CustomerHeroHeader';
import { GalleryGrid } from '@/components/customer/GalleryGrid';
import { ProductCard } from '@/components/customer/ProductCard';
import { SHYAMA_REFRESH_EVENT } from '@/components/pwa/PullToRefresh';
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
  formatEventDateDdMmmYy,
  formatTime12Hour,
  formatTimeRange12Hour,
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

interface QuickCategoryItem {
  id: string;
  label: string;
  imageSrc: string;
}

const QUICK_CATEGORIES: QuickCategoryItem[] = [
  { id: 'All', label: 'All', imageSrc: '/images/showcase/aura-hoops.jpg' },
  { id: 'Nail Studio', label: 'Nails', imageSrc: '/images/showcase/russian-biab.jpg' },
  { id: 'Earrings', label: 'Earrings', imageSrc: '/images/showcase/pearl-drops.jpg' },
  { id: 'Necklaces', label: 'Chains', imageSrc: '/images/showcase/kashi-chain.jpg' },
  { id: 'Artistry', label: 'Artistry', imageSrc: '/images/showcase/gold-french-nails.jpg' },
  { id: 'Pop-ups', label: 'Pop-ups', imageSrc: '/images/offers/popup-offer.jpg' },
];

const SHOWCASE_FALLBACK_PRODUCTS = [
  {
    id: 'showcase-hoops',
    name: 'Aura Hoops',
    subtitle: 'Anti-Tarnish',
    meta: 'In Stock · 2 var.',
    price: 1299,
    imageSrc: '/images/showcase/aura-hoops.jpg',
    href: '/jewellery',
  },
  {
    id: 'showcase-chain',
    name: 'Kashi Chain',
    subtitle: '18K Gold-Plated',
    meta: 'In Stock · 2 var.',
    price: 1899,
    imageSrc: '/images/showcase/kashi-chain.jpg',
    href: '/jewellery',
  },
  {
    id: 'showcase-pearl',
    name: 'Pearl Drops',
    subtitle: 'Baroque Pearl',
    meta: 'Low Stock · 1 var.',
    price: 2150,
    imageSrc: '/images/showcase/pearl-drops.jpg',
    href: '/jewellery',
  },
  {
    id: 'showcase-cuff',
    name: 'Shyama Cuff',
    subtitle: '316L Surgical',
    meta: 'In Stock · 2 var.',
    price: 1450,
    imageSrc: '/images/offers/jewellery-offer.jpg',
    href: '/jewellery',
  },
];

function getTodayIstYyyyMmDd(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

export default function CustomerHomePage() {
  const router = useRouter();
  const isOnline = useOnlineStatus();
  const prefersReducedMotion = useReducedMotion();
  const heroTrackRef = useRef<HTMLDivElement | null>(null);
  const nailStudioRef = useRef<HTMLElement | null>(null);
  const popUpRef = useRef<HTMLElement | null>(null);

  const [refreshTick, setRefreshTick] = useState(0);
  const [heroIndex, setHeroIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedCollection, setSelectedCollection] = useState<string>('All');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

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
        fetchProducts({ limit: 12 }),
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
    const onRefresh = () => {
      setRefreshTick((t) => t + 1);
      void loadHomeData();
    };
    window.addEventListener(SHYAMA_REFRESH_EVENT, onRefresh);
    return () => {
      active = false;
      window.removeEventListener(SHYAMA_REFRESH_EVENT, onRefresh);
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

  const heroSlides = useMemo(
    () => [
      {
        id: 'jewellery',
        eyebrow: 'New Arrivals',
        title: 'Wear Gold, Effortlessly',
        subtitle: 'Waterproof anti-tarnish hoops & 18K everyday chains.',
        ctaLabel: 'Explore Now',
        href: '/jewellery',
        imageSrc: '/images/showcase/aura-hoops.jpg',
        imageAlt: 'Aura sculpted gold hoops on travertine stone',
      },
      {
        id: 'studio',
        eyebrow: 'Private Studio',
        title: 'Bespoke Nail Artistry',
        subtitle: 'Russian BIAB & hand-painted sets by appointment.',
        ctaLabel: 'Book Studio',
        href: '/nail-studio',
        imageSrc: '/images/showcase/gold-french-nails.jpg',
        imageAlt: 'Minimalist gold French tip manicure',
      },
      {
        id: 'popup',
        eyebrow: 'Weekend Pop-up',
        title: nextEvent ? nextEvent.title : 'Bandra Courtyard',
        subtitle: nextEvent
          ? `${formatEventDateDdMmmYy(nextEvent.startDate)} · ${formatTimeRange12Hour(nextEvent.startTime, nextEvent.endTime)}`
          : 'Try curated pieces in person this weekend.',
        ctaLabel: 'See Event',
        href: '/pop-ups',
        imageSrc: nextEvent?.images[0] || '/images/offers/popup-offer.jpg',
        imageAlt: nextEvent?.title ?? 'Shyama weekend pop-up jewellery display',
      },
    ],
    [nextEvent]
  );

  const syncHeroSlide = useCallback(() => {
    const track = heroTrackRef.current;
    if (!track) return;
    const slides = Array.from(track.children) as HTMLElement[];
    if (slides.length === 0) return;

    const currentScroll = track.scrollLeft;
    let closest = 0;
    let minDistance = Number.POSITIVE_INFINITY;
    slides.forEach((slide, idx) => {
      const dist = Math.abs(slide.offsetLeft - track.offsetLeft - currentScroll);
      if (dist < minDistance) {
        minDistance = dist;
        closest = idx;
      }
    });
    setHeroIndex(closest);
  }, []);

  const goToHeroSlide = (index: number) => {
    const track = heroTrackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(heroSlides.length - 1, index));
    const slide = track.children[clamped] as HTMLElement | undefined;
    if (!slide) return;
    track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: 'smooth' });
    setHeroIndex(clamped);
  };

  const quickCategories = useMemo(() => {
    if (categories.length === 0) return QUICK_CATEGORIES;
    const catThumbs: Record<string, string> = {
      Earrings: '/images/showcase/pearl-drops.jpg',
      Necklaces: '/images/showcase/kashi-chain.jpg',
      Rings: '/images/showcase/aura-hoops.jpg',
      Bracelets: '/images/offers/jewellery-offer.jpg',
    };
    const dbCats: QuickCategoryItem[] = categories.slice(0, 3).map((cat) => ({
      id: cat.name,
      label: cat.name,
      imageSrc: catThumbs[cat.name] ?? '/images/showcase/aura-hoops.jpg',
    }));
    return [
      { id: 'All', label: 'All', imageSrc: '/images/showcase/aura-hoops.jpg' },
      { id: 'Nail Studio', label: 'Nails', imageSrc: '/images/showcase/russian-biab.jpg' },
      ...dbCats,
      { id: 'Pop-ups', label: 'Pop-ups', imageSrc: '/images/offers/popup-offer.jpg' },
    ];
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((prod) => {
      const matchesCat =
        selectedCategory === 'All' ||
        selectedCategory === 'Nail Studio' ||
        selectedCategory === 'Artistry' ||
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
    selectedCategory !== 'Artistry' &&
    selectedCategory !== 'Pop-ups'
      ? 1
      : 0);

  const handleCategorySelect = (catId: string) => {
    setSelectedCategory(catId);
    if (catId === 'Nail Studio' || catId === 'Artistry') {
      nailStudioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (catId === 'Pop-ups') {
      popUpRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleQuickBookSubmit = async () => {
    if (!quickBookService || !qbSelectedSlot) return;
    if (!isOnline) {
      setQbError('You are offline. Reconnect before requesting an appointment');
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
    <div className="mx-auto w-full min-w-0 max-w-[1440px] pb-10 md:px-6 md:py-6 lg:px-8">
      {/* 1. UNIFIED WARM CREAM TOP BAR (+32px bottom cushion before Hero) */}
      <CustomerHeroHeader title="Shyama" isHome nextEvent={nextEvent} settings={settings} />

      <div className="min-w-0">
        {/* 2. HERO PROMO CAROUSEL + CENTERED DOTS */}
        <motion.section
          key={`hero-${refreshTick}`}
          initial={prefersReducedMotion ? false : { opacity: 0.82, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Featured highlights"
          className="px-4 md:px-0"
        >
          <div
            ref={heroTrackRef}
            onScroll={syncHeroSlide}
            className="no-scrollbar flex flex-nowrap gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth"
          >
            {heroSlides.map((slide, idx) => (
              <div
                key={slide.id}
                className="relative h-[188px] w-full shrink-0 snap-start overflow-hidden rounded-[24px] border border-separator-border bg-background-secondary-default shadow-xs sm:h-[212px]"
              >
                {/* Right Editorial Photo with Smooth Neutral Feather */}
                <div className="pointer-events-none absolute inset-y-0 right-0 w-[52%] overflow-hidden">
                  <Image
                    src={slide.imageSrc}
                    alt={slide.imageAlt}
                    fill
                    priority={idx === 0}
                    sizes="(max-width: 768px) 52vw, 40vw"
                    className="object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-r from-background-secondary-default via-background-secondary-default/45 to-transparent"
                  />
                </div>

                {/* Left Content */}
                <div className="relative z-10 flex h-full w-[58%] flex-col justify-between p-4 sm:p-6">
                  <div>
                    <span className="inline-block rounded-full border border-separator-border bg-background-primary-default px-2.5 py-0.5 text-[11px] font-semibold text-brand-forest dark:text-brand-gold-soft">
                      {slide.eyebrow}
                    </span>
                    <h2 className="mt-2 font-serif text-[21px] font-semibold leading-[1.15] text-text-primary sm:text-title-1-semibold">
                      {slide.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-text-secondary sm:text-caption-1-regular">
                      {slide.subtitle}
                    </p>
                  </div>

                  <Link
                    href={slide.href}
                    className="inline-flex w-fit items-center gap-2 rounded-full border border-separator-border bg-background-primary-default py-1.5 pl-3.5 pr-1.5 text-xs font-semibold text-text-primary shadow-2xs transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-background-primary-hover active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    <span>{slide.ctaLabel}</span>
                    <span className="flex size-6 items-center justify-center rounded-full bg-brand-forest text-brand-forest-ink">
                      <RiArrowRightLine className="size-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-center gap-1.5">
            {heroSlides.map((slide, idx) => {
              const active = heroIndex === idx;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToHeroSlide(idx)}
                  aria-label={`Show highlight ${idx + 1}: ${slide.title}`}
                  className={cx(
                    'h-1.5 cursor-pointer rounded-full transition-[width,background-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                    active ? 'w-5 bg-brand-forest' : 'w-1.5 bg-separator-border-strong'
                  )}
                />
              );
            })}
          </div>
        </motion.section>

        {/* 3. FLOATING SEARCH BAR + FILTER BUTTON */}
        <section aria-label="Search and filter" className="mt-5 flex items-center gap-2.5 px-4 md:px-0">
          <label className="flex h-11 flex-1 items-center gap-2.5 rounded-2xl border border-separator-border bg-background-primary-default px-3.5 text-text-primary shadow-xs transition-[border-color,box-shadow] duration-150 focus-within:border-brand-forest focus-within:ring-2 focus-within:ring-border-focus-ring/25">
            <RiSearchLine className="size-4 shrink-0 text-text-tertiary" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hoops, chains, or nails"
              aria-label="Search services or jewellery"
              className="w-full bg-transparent text-body-regular text-text-primary placeholder:text-text-tertiary focus:outline-none"
            />
          </label>

          <button
            type="button"
            onClick={() => setFilterDrawerOpen(true)}
            aria-label="Open jewellery and collection filters"
            className="relative flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-separator-border bg-background-primary-default text-text-primary shadow-xs transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-background-secondary-default active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            <RiEqualizerLine className="size-4.5" aria-hidden="true" />
            {activeFilterCount > 0 ? (
              <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-brand-gold text-[10px] font-bold text-brand-gold-ink tabular-nums">
                {activeFilterCount}
              </span>
            ) : null}
          </button>
        </section>

        {/* 4. CIRCULAR QUICK CATEGORIES STRIP */}
        <section aria-label="Browse curations" className="mt-6 px-4 md:px-0">
          <div className="no-scrollbar flex items-start justify-between gap-3 overflow-x-auto pb-1">
            {quickCategories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategorySelect(cat.id)}
                  className="flex shrink-0 cursor-pointer flex-col items-center gap-1.5 rounded-xl p-0.5 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  <span
                    className={cx(
                      'relative size-12 overflow-hidden rounded-full bg-background-secondary-default p-1 transition-[border-color] duration-150',
                      active
                        ? 'border-2 border-brand-forest'
                        : 'border border-separator-border'
                    )}
                  >
                    <Image
                      src={cat.imageSrc}
                      alt={cat.label}
                      width={48}
                      height={48}
                      className="size-full rounded-full object-cover"
                    />
                  </span>
                  <span
                    className={cx(
                      'text-xs leading-none',
                      active
                        ? 'font-semibold text-brand-forest dark:text-brand-gold-soft'
                        : 'font-medium text-text-secondary'
                    )}
                  >
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 5. BEST SELLERS / FEATURED JEWELLERY HORIZONTAL RAIL */}
        <section aria-label="Best sellers" className="mt-6 min-w-0">
          <div className="mb-3 flex items-center justify-between px-4 md:px-0">
            <h2 className="text-title-3-semibold text-text-primary">Best Sellers</h2>
            <Link
              href="/jewellery"
              className="inline-flex items-center gap-1 rounded-lg px-1 py-0.5 text-xs font-semibold text-text-primary transition-colors hover:text-brand-gold-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              <span>View All</span>
              <RiArrowRightLine className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="no-scrollbar flex w-full snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 scroll-smooth md:px-0">
              {filteredProducts.slice(0, 8).map((product, idx) => (
                <ProductCard
                  key={`${product.id}-${refreshTick}`}
                  product={product}
                  layout="compact"
                  staggerIndex={idx}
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
            <div className="no-scrollbar flex w-full snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 scroll-smooth md:px-0">
              {SHOWCASE_FALLBACK_PRODUCTS.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="group flex w-[146px] shrink-0 snap-start flex-col justify-between rounded-[20px] border border-separator-border bg-background-primary-default p-2.5 shadow-xs transition-[border-color] duration-150 hover:border-border-button-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring sm:w-[172px]"
                >
                  <div className="relative h-[112px] overflow-hidden rounded-xl bg-background-tertiary-default sm:h-32">
                    <Image
                      src={item.imageSrc}
                      alt={item.name}
                      fill
                      sizes="172px"
                      className="object-cover"
                    />
                  </div>
                  <div className="mt-2.5 space-y-1 px-0.5">
                    <h3 className="truncate text-[13px] font-semibold text-text-primary">
                      {item.name}
                    </h3>
                    <p className="truncate text-xs text-text-secondary">{item.subtitle}</p>
                    <p className="truncate text-xs font-medium text-brand-forest dark:text-brand-gold-soft">
                      {item.meta}
                    </p>
                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-sm font-bold text-text-primary tabular-nums">
                        {formatCurrency(item.price)}
                      </span>
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-forest text-brand-forest-ink">
                        <RiArrowRightLine className="size-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* 6. COMPACT SPECIAL OFFER / POP-UP PROMO CAROUSEL */}
        <motion.div
          key={`offers-${refreshTick}`}
          initial={prefersReducedMotion ? false : { opacity: 0.82, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.09, ease: [0.22, 1, 0.36, 1] }}
          className="mt-7 px-4 md:px-0"
        >
          <SpecialOffersCarousel />
        </motion.div>

        {/* 7. BELOW THE FOLD: AIRY SHYAMA ESSENTIALS */}
        <div className="mt-7 space-y-7 px-4 md:px-0">
          {/* Private Nail Studio */}
          <section ref={nailStudioRef} aria-label="Private Nail Studio" className="min-w-0 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-title-3-semibold text-text-primary">Private Nail Studio</h2>
                <p className="text-xs text-text-secondary">By appointment · INR menu</p>
              </div>
              <Link
                href="/nail-studio"
                className="inline-flex items-center gap-1 rounded-lg px-1 py-0.5 text-xs font-semibold text-brand-gold-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                <span>Full menu</span>
                <RiArrowRightLine className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            {nailServices.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {nailServices.slice(0, 4).map((svc, idx) => (
                  <motion.article
                    key={`${svc.id}-${refreshTick}`}
                    initial={prefersReducedMotion ? false : { opacity: 0.82, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.36,
                      delay: 0.06 + idx * 0.045,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex flex-col justify-between rounded-[20px] border border-separator-border bg-background-primary-default p-2.5 shadow-xs"
                  >
                    <div className="relative h-28 overflow-hidden rounded-xl bg-background-tertiary-default">
                      <Image
                        src={svc.images[0] || '/images/offers/nail-studio-offer.jpg'}
                        alt={svc.name}
                        fill
                        sizes="(max-width: 640px) 45vw, 22vw"
                        className="object-cover"
                      />
                      <span className="absolute left-2 top-2 rounded-full bg-brand-forest/90 px-2.5 py-0.5 text-[11px] font-medium text-brand-forest-ink tabular-nums">
                        {svc.durationMinutes} min
                      </span>
                    </div>

                    <div className="mt-2.5 space-y-1.5 px-0.5">
                      <div>
                        <p className="truncate text-[11px] font-medium text-brand-gold-ink">
                          {svc.category}
                        </p>
                        <h3 className="mt-0.5 line-clamp-1 text-xs font-semibold text-text-primary">
                          {svc.name}
                        </h3>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className="text-sm font-bold text-text-primary tabular-nums">
                          {formatCurrency(svc.priceInr)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuickBookService(svc)}
                          className="h-9 cursor-pointer rounded-full bg-brand-forest px-3.5 text-xs font-semibold text-brand-forest-ink transition-[filter,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:brightness-110 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                        >
                          Book
                        </button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-4 rounded-[20px] border border-separator-border bg-background-primary-default p-4 shadow-xs">
                <p className="text-xs text-text-secondary">
                  Bespoke nail extensions, gel artistry, and private appointments.
                </p>
                <NavButton
                  href="/nail-studio"
                  variant="primary"
                  size="small"
                  className="shrink-0 rounded-full"
                >
                  Open Menu
                </NavButton>
              </div>
            )}
          </section>

          {/* Compact Next Pop-up Store with DD-MMM-YY, 12hr Time & Flip Countdown */}
          <section ref={popUpRef} aria-label="Next pop-up store" className="min-w-0 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-title-3-semibold text-text-primary">Next Pop-up Store</h2>
              <Link
                href="/pop-ups"
                className="inline-flex items-center gap-1 rounded-lg px-1 py-0.5 text-xs font-semibold text-text-primary hover:text-brand-gold-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                <span>All events</span>
                <RiArrowRightLine className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid min-w-0 items-center gap-4 rounded-[22px] border border-separator-border bg-background-primary-default p-4 shadow-xs lg:grid-cols-12 lg:gap-6">
              <div className="flex min-w-0 items-center gap-3 lg:col-span-6">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-background-tertiary-default">
                  <Image
                    src={nextEvent?.images[0] || '/images/offers/popup-offer.jpg'}
                    alt={nextEvent?.title ?? 'Shyama Pop-up Store'}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center gap-1.5 text-xs text-brand-gold-ink tabular-nums">
                    <RiCalendarEventLine className="size-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate font-medium">
                      {nextEvent
                        ? `${formatEventDateDdMmmYy(nextEvent.startDate)} · ${formatTimeRange12Hour(nextEvent.startTime, nextEvent.endTime)}`
                        : 'Weekend · 11:00 AM – 8:00 PM IST'}
                    </span>
                  </div>
                  <h3 className="mt-0.5 truncate text-body-medium font-semibold text-text-primary">
                    {nextEvent ? nextEvent.title : 'Weekend Jewellery Pop-up'}
                  </h3>
                  <p className="flex min-w-0 items-center gap-1 text-xs text-text-secondary">
                    <RiMapPinLine className="size-3.5 shrink-0 text-text-tertiary" aria-hidden="true" />
                    <span className="truncate">
                      {nextEvent ? nextEvent.venue : 'Venue updates live'}
                    </span>
                  </p>
                </div>
              </div>

              <div className="min-w-0 lg:col-span-6 lg:row-span-2">
                <FlipCountdown targetIso={nextEventTargetIso} compact />
              </div>

              <div className="grid min-w-0 grid-cols-2 gap-2.5 lg:col-span-6 lg:flex lg:flex-wrap lg:items-center">
                {nextEvent?.googleMapsUrl ? (
                  <a
                    href={nextEvent.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-full border border-border-button-default bg-background-secondary-default px-4 text-xs font-semibold text-text-primary transition-colors duration-150 hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    <RiMapPinLine className="size-4 shrink-0 text-brand-gold-ink" aria-hidden="true" />
                    <span className="truncate">Directions</span>
                  </a>
                ) : (
                  <NavButton
                    href="/pop-ups"
                    variant="secondary"
                    size="small"
                    leadingIcon={RiMapPinLine}
                    className="h-11 rounded-full px-4"
                  >
                    Directions
                  </NavButton>
                )}
                <NavButton
                  href="/pop-ups"
                  variant="primary"
                  size="small"
                  leadingIcon={RiCalendarEventLine}
                  className="h-11 rounded-full px-4"
                >
                  Details
                </NavButton>
              </div>
            </div>
          </section>

          {/* Editorial Gallery Preview */}
          {galleryItems.length > 0 ? (
            <section aria-label="Editorial gallery" className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-title-3-semibold text-text-primary">Editorial Gallery</h2>
                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-1.5 rounded-lg px-1 py-0.5 text-xs font-semibold text-text-secondary hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  <RiGalleryLine className="size-4" aria-hidden="true" />
                  <span>View all</span>
                </Link>
              </div>
              <GalleryGrid items={galleryItems} />
            </section>
          ) : null}

          {/* Compact Visit & Enquire Studio Card — Option A Circular Hairline Orbs + Cream Book Pill */}
          <motion.section
            key={`studio-${refreshTick}`}
            initial={prefersReducedMotion ? false : { opacity: 0.82, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-[22px] border border-brand-gold/30 bg-brand-forest p-5 text-brand-forest-ink shadow-md sm:p-6"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="space-y-1">
                <span className="text-xs font-medium text-brand-gold-soft">Visit or enquire</span>
                <h2 className="font-serif text-title-1-semibold leading-tight text-white">
                  Shyama Studio
                </h2>
                <p className="text-xs text-white/80">
                  by Krishna Panchal ·{' '}
                  {settings?.studioAddress ?? '14th Road Courtyard Studio, Bandra West, Mumbai'}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2.5 md:shrink-0">
                <Link
                  href="/nail-studio"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-brand-cream px-5 text-xs font-semibold text-brand-cream-ink shadow-xs transition-[filter,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:brightness-95 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-soft md:flex-none"
                >
                  <span>Book Studio</span>
                  <RiArrowRightLine className="size-4" aria-hidden="true" />
                </Link>

                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={`tel:${krishnaPhone}`}
                    aria-label="Call Shyama Studio"
                    className="flex size-11 items-center justify-center rounded-full border border-brand-gold-soft/35 bg-white/10 text-brand-gold-soft transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/20 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-soft"
                  >
                    <RiPhoneLine className="size-4.5" aria-hidden="true" />
                  </a>
                  <a
                    href={`https://wa.me/${krishnaWhatsappDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Chat on WhatsApp"
                    className="flex size-11 items-center justify-center rounded-full border border-brand-gold-soft/35 bg-white/10 text-brand-gold-soft transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/20 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-soft"
                  >
                    <RiWhatsappLine className="size-4.5" aria-hidden="true" />
                  </a>
                  <a
                    href={krishnaInstagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open Shyama on Instagram"
                    className="flex size-11 items-center justify-center rounded-full border border-brand-gold-soft/35 bg-white/10 text-brand-gold-soft transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/20 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-soft"
                  >
                    <RiInstagramLine className="size-4.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </motion.section>

          <p className="pb-2 text-center text-xs text-text-tertiary md:hidden">
            Design &amp; Developed by Priyank Panchal
          </p>
        </div>
      </div>

      {/* Filter Bottom Sheet Drawer */}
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
              description="Narrow down jewellery collections and availability"
            />
            <DrawerBody className="space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-text-secondary">Collection</p>
                <div className="flex flex-wrap gap-2">
                  {(['All', ...JEWELLERY_COLLECTIONS] as const).map((col) => {
                    const active = selectedCollection === col;
                    return (
                      <button
                        key={col}
                        type="button"
                        onClick={() => setSelectedCollection(col)}
                        className={cx(
                          'h-11 cursor-pointer rounded-full border px-4 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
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

              <label className="flex min-h-11 cursor-pointer items-center justify-between rounded-2xl border border-separator-border bg-background-secondary-default px-4 py-3">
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
                className="h-11 cursor-pointer rounded-full border border-border-button-default px-4 text-xs font-medium text-text-primary transition-colors duration-150 hover:bg-background-secondary-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={close}
                className="h-11 cursor-pointer rounded-full bg-brand-forest px-5 text-xs font-semibold text-brand-forest-ink transition-colors duration-150 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                Show {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'}
              </button>
            </DrawerFooter>
          </>
        )}
      </Drawer>

      {/* Nail Studio Quick-Book Drawer */}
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
                  <span className="text-xs font-semibold text-text-secondary">
                    Preferred Date (IST)
                  </span>
                  <input
                    type="date"
                    min={todayIst}
                    value={qbDate}
                    onChange={(e) => setQbDate(e.target.value)}
                    className="h-11 w-full rounded-xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-border-focus-ring/25"
                  />
                </label>

                <div className="space-y-2">
                  <span className="text-xs font-semibold text-text-secondary">
                    Available IST Slots
                  </span>
                  {qbLoadingSlots ? (
                    <p className="text-xs text-text-tertiary">Checking studio calendar</p>
                  ) : qbSlots.length === 0 ? (
                    <p className="text-xs text-text-secondary">
                      No open slots for this date. Try another date or view the full Nail Studio page.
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
                              'h-11 cursor-pointer rounded-xl border text-xs font-medium tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                              selected
                                ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                                : 'border-separator-border bg-background-secondary-default text-text-primary'
                            )}
                          >
                            {formatTime12Hour(slot.startTime)}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-text-secondary">
                    Optional Notes
                  </span>
                  <input
                    type="text"
                    value={qbNotes}
                    onChange={(e) => setQbNotes(e.target.value)}
                    placeholder="Shape, length, or design preference"
                    className="h-11 w-full rounded-xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary placeholder:text-text-tertiary focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-border-focus-ring/25"
                  />
                </label>

                {qbError ? (
                  <p role="alert" className="text-xs font-medium text-text-error-primary">
                    {qbError}
                  </p>
                ) : null}
              </DrawerBody>
              <DrawerFooter className="grid grid-cols-2 gap-2.5 sm:flex sm:justify-end">
                <button
                  type="button"
                  onClick={close}
                  className="h-11 cursor-pointer rounded-full border border-border-button-default px-4 text-xs font-medium text-text-primary transition-colors duration-150 hover:bg-background-secondary-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!qbSelectedSlot || qbSubmitting || !isOnline}
                  onClick={() => void handleQuickBookSubmit()}
                  className="h-11 cursor-pointer rounded-full bg-brand-forest px-5 text-xs font-semibold text-brand-forest-ink transition-colors duration-150 hover:brightness-110 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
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
