'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  RiCalendarCheckLine,
  RiEqualizerLine,
  RiGalleryLine,
  RiSearchLine,
  RiSparklingLine,
  RiTimeLine,
} from '@remixicon/react';
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from '@/components/base/drawer/drawer';
import { toast } from '@/components/base/toast/toast';
import { CustomerHeroHeader } from '@/components/customer/CustomerHeroHeader';
import { createAppointmentRequest, fetchAvailableSlots } from '@/lib/customer-api';
import {
  fetchCustomerSession,
  fetchNailPortfolio,
  fetchNailServices,
} from '@/lib/public-api';
import { useOnlineStatus } from '@/hooks/use-online-status';
import {
  formatCurrency,
  formatTime12Hour,
  type AvailableTimeSlotDto,
  type NailPortfolioItemDto,
  type NailServiceDto,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

function getTodayIstYyyyMmDd(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

function NailStudioContent() {
  const router = useRouter();
  const isOnline = useOnlineStatus();
  const searchParams = useSearchParams();
  const preselectedServiceId = searchParams.get('service');

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [services, setServices] = useState<NailServiceDto[]>([]);
  const [portfolio, setPortfolio] = useState<NailPortfolioItemDto[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Interactive appointment booking state
  const todayIst = useMemo(() => getTodayIstYyyyMmDd(), []);
  const [selectedDate, setSelectedDate] = useState<string>(todayIst);
  const [slots, setSlots] = useState<AvailableTimeSlotDto[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlotTime, setSelectedSlotTime] = useState<string>('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookedConfirmation, setBookedConfirmation] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void Promise.all([
      fetchNailServices({ limit: 50 }),
      fetchNailPortfolio({ limit: 24 }),
    ]).then(([svcRes, portRes]) => {
      if (!active) return;
      setServices(svcRes.items);
      setPortfolio(portRes.items);
      const matched = svcRes.items.find((s) => s.id === preselectedServiceId);
      if (matched) {
        setSelectedServiceId(matched.id);
      } else if (svcRes.items[0]) {
        setSelectedServiceId(svcRes.items[0].id);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [preselectedServiceId]);

  const categoryPills = useMemo(() => {
    const dynamicCats = Array.from(new Set(services.map((s) => s.category)));
    return ['All', ...dynamicCats, 'Portfolio'];
  }, [services]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((svc) => {
      const catMatch = selectedCategory === 'All' || svc.category === selectedCategory;
      const qMatch =
        !q ||
        svc.name.toLowerCase().includes(q) ||
        svc.description.toLowerCase().includes(q) ||
        svc.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [services, selectedCategory, searchQuery]);

  const activeService =
    services.find((s) => s.id === selectedServiceId) ?? filteredServices[0] ?? null;

  useEffect(() => {
    if (!activeService || !selectedDate) {
      setSlots([]);
      return;
    }
    let active = true;
    setLoadingSlots(true);
    setSelectedSlotTime('');
    setBookingError(null);
    void fetchAvailableSlots(selectedDate, activeService.id).then((res) => {
      if (!active) return;
      if (res.ok) {
        setSlots(res.data);
        if (res.data[0]) {
          setSelectedSlotTime(res.data[0].startTime);
        }
      } else {
        setSlots([]);
      }
      setLoadingSlots(false);
    });
    return () => {
      active = false;
    };
  }, [activeService, selectedDate]);

  const handleSelectOrBook = (svc: NailServiceDto, openDrawerOnMobile: boolean) => {
    setSelectedServiceId(svc.id);
    setBookedConfirmation(null);
    setBookingError(null);
    if (
      openDrawerOnMobile &&
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 1023px)').matches
    ) {
      setMobileDrawerOpen(true);
    }
  };

  const handleBookAppointment = async () => {
    if (!activeService) return;
    setBookingError(null);
    setBookedConfirmation(null);
    setSubmittingBooking(true);

    const session = await fetchCustomerSession();
    if (!session) {
      setSubmittingBooking(false);
      setMobileDrawerOpen(false);
      const returnUrl = `/nail-studio?service=${encodeURIComponent(activeService.id)}`;
      router.push(`/account?next=${encodeURIComponent(returnUrl)}`);
      return;
    }

    if (!selectedSlotTime) {
      setSubmittingBooking(false);
      setBookingError('Please select an available time slot.');
      return;
    }

    const res = await createAppointmentRequest({
      serviceId: activeService.id,
      date: selectedDate,
      slotStartTime: selectedSlotTime,
      customerNotes: customerNotes.trim() || undefined,
    });

    setSubmittingBooking(false);
    if (!res.ok) {
      setBookingError(res.message);
      return;
    }

    const confirmationText = `Request received (${res.data.appointment.status}). Track updates anytime under My Appointments.`;
    setCustomerNotes('');
    setBookedConfirmation(confirmationText);
    toast.success(`Pending slot requested · ${formatTime12Hour(selectedSlotTime)}`);
  };

  const showPortfolioOnly = selectedCategory === 'Portfolio';

  const renderBookingFormBody = (compactSlots = false) => (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor={compactSlots ? 'booking-date-mobile' : 'booking-date'}
          className="block text-caption-1-medium text-text-primary"
        >
          Preferred Date (IST)
        </label>
        <input
          id={compactSlots ? 'booking-date-mobile' : 'booking-date'}
          type="date"
          min={todayIst}
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="h-11 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-caption-1-medium text-text-primary tabular-nums focus:outline-none"
        />
      </div>

      <div className="space-y-2">
        <p className="text-caption-1-medium text-text-primary">Available Time Slots</p>
        {loadingSlots ? (
          <div className="h-16 motion-safe:animate-pulse rounded-2xl bg-background-secondary-default" />
        ) : slots.length > 0 ? (
          <div className="grid grid-cols-3 gap-2">
            {slots.map((slot) => {
              const active = selectedSlotTime === slot.startTime;
              return (
                <button
                  key={slot.startTime}
                  type="button"
                  onClick={() => setSelectedSlotTime(slot.startTime)}
                  className={cx(
                    'h-11 cursor-pointer rounded-xl border text-caption-1-medium tabular-nums transition-colors duration-150 active:brightness-95',
                    active
                      ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                      : 'border-separator-border bg-background-secondary-default text-text-secondary hover:text-text-primary'
                  )}
                >
                  {formatTime12Hour(slot.startTime)}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="rounded-2xl bg-background-secondary-default px-3.5 py-2.5 text-caption-1-regular text-text-secondary">
            No open slots on this date (studio closed, holiday, or fully booked).
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={compactSlots ? 'booking-notes-mobile' : 'booking-notes'}
          className="block text-caption-1-medium text-text-primary"
        >
          Optional Notes
        </label>
        <textarea
          id={compactSlots ? 'booking-notes-mobile' : 'booking-notes'}
          rows={2}
          maxLength={500}
          value={customerNotes}
          onChange={(e) => setCustomerNotes(e.target.value)}
          placeholder="Inspiration, length preference, or removal needed"
          className="w-full rounded-2xl border border-separator-border bg-background-secondary-default p-3 text-caption-1-regular text-text-primary focus:outline-none"
        />
      </div>

      {bookingError ? (
        <p
          role="alert"
          className="rounded-2xl bg-red-500/10 px-3.5 py-2.5 text-caption-1-medium text-red-700 dark:text-red-300"
        >
          {bookingError}
        </p>
      ) : null}

      {bookedConfirmation ? (
        <div className="space-y-2 rounded-2xl border border-brand-gold/45 bg-background-secondary-default p-3.5 text-caption-1-regular text-text-primary">
          <p>{bookedConfirmation}</p>
          <Link href="/account" className="inline-block font-semibold text-brand-gold-ink underline">
            View My Appointments
          </Link>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 pb-8 md:px-6 md:py-6 lg:px-8">
      <CustomerHeroHeader
        eyebrow="By appointment only"
        title="Private Nail Studio"
        subtitle="One-on-one artistry, bespoke sets & nail care"
        rightSlot={
          <div className="flex w-full items-center gap-2.5">
            <label className="flex h-11 flex-1 items-center gap-2.5 rounded-2xl bg-white/15 px-3.5 text-brand-forest-ink focus-within:bg-white/20">
              <RiSearchLine className="size-4 shrink-0 text-brand-forest-ink/80" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search nail services or art"
                aria-label="Search nail services or art"
                className="w-full bg-transparent text-body-regular text-brand-forest-ink placeholder:text-brand-forest-ink/65 focus:outline-none"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              aria-label="Reset service filters"
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-background-primary-default text-text-primary shadow-xs transition-colors duration-150 hover:bg-background-secondary-default active:brightness-95"
            >
              <RiEqualizerLine className="size-5" aria-hidden="true" />
            </button>
          </div>
        }
      />

      <div className="space-y-6 px-4 md:px-0">
        {/* Service Categories Strip */}
        <section aria-label="Service categories" className="min-w-0 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-title-3-semibold text-text-primary">Studio Menu</h2>
            <span className="text-caption-1-regular text-text-tertiary tabular-nums">
              {filteredServices.length} {filteredServices.length === 1 ? 'treatment' : 'treatments'}
            </span>
          </div>

          <div className="no-scrollbar flex min-w-0 items-center gap-2 overflow-x-auto pb-1">
            {categoryPills.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={cx(
                    'h-10 shrink-0 cursor-pointer rounded-full border px-4 text-caption-1-medium transition-colors duration-150',
                    active
                      ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                      : 'border-separator-border bg-background-primary-default text-text-secondary hover:border-border-button-hover hover:text-text-primary'
                  )}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </section>

        {/* Editorial Salon Menu + Sticky Desktop Booking Sheet */}
        <div className="grid min-w-0 items-start gap-6 lg:grid-cols-12">
          <div className={cx('min-w-0 space-y-6', showPortfolioOnly ? 'lg:col-span-12' : 'lg:col-span-7')}>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-24 motion-safe:animate-pulse rounded-3xl border border-separator-border bg-background-secondary-default"
                  />
                ))}
              </div>
            ) : !showPortfolioOnly ? (
              filteredServices.length > 0 ? (
                <div className="divide-y divide-separator-border overflow-hidden rounded-3xl border border-separator-border bg-background-primary-default shadow-xs">
                  {filteredServices.map((svc) => {
                    const selected = activeService?.id === svc.id;
                    return (
                      <article
                        key={svc.id}
                        onClick={() => {
                          if (svc.isAvailable) handleSelectOrBook(svc, true);
                        }}
                        className={cx(
                          'flex min-w-0 items-center gap-3.5 p-3.5 transition-colors duration-150 sm:p-4',
                          svc.isAvailable ? 'cursor-pointer' : 'opacity-65',
                          selected
                            ? 'bg-background-secondary-default/80'
                            : 'hover:bg-background-secondary-default/40'
                        )}
                      >
                        <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-background-secondary-default sm:size-20">
                          {svc.images[0] ? (
                            <Image
                              src={svc.images[0]}
                              alt={svc.name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          ) : (
                            <RiSparklingLine
                              className="size-6 text-brand-gold-ink"
                              aria-hidden="true"
                            />
                          )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="truncate text-body-medium font-semibold text-text-primary">
                              {svc.name}
                            </h3>
                            <span className="shrink-0 text-body-medium font-semibold text-text-primary tabular-nums">
                              {formatCurrency(svc.priceInr)}
                            </span>
                          </div>
                          <p className="line-clamp-1 text-caption-1-regular text-text-secondary">
                            {svc.description}
                          </p>
                          <div className="flex items-center gap-2 pt-0.5 text-xs text-text-tertiary tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <RiTimeLine className="size-3.5 shrink-0" aria-hidden="true" />
                              <span>{svc.durationMinutes} min</span>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate font-medium text-brand-gold-ink">
                              {svc.category}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={!svc.isAvailable}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectOrBook(svc, true);
                          }}
                          className={cx(
                            'inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-full px-4 text-caption-1-semibold transition-colors duration-150 active:brightness-95',
                            selected
                              ? 'bg-brand-forest text-brand-forest-ink'
                              : 'border border-border-button-default bg-background-secondary-default text-text-primary hover:bg-background-primary-default'
                          )}
                        >
                          {svc.isAvailable ? 'Book' : 'Closed'}
                        </button>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
                  <p className="text-body-medium text-text-primary">Studio services menu</p>
                  <p className="mt-1 text-caption-1-regular text-text-secondary">
                    Published nail services, INR pricing, and durations appear here once added by
                    the studio
                  </p>
                </div>
              )
            ) : null}

            {/* Nail Art Portfolio Lookbook */}
            <section aria-label="Nail art portfolio" className="min-w-0 space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <h2 className="text-title-3-semibold text-text-primary">Studio Lookbook</h2>
                <span className="text-caption-1-regular text-text-tertiary tabular-nums">
                  {portfolio.length} {portfolio.length === 1 ? 'set' : 'sets'}
                </span>
              </div>

              {portfolio.length > 0 ? (
                <div
                  className={cx(
                    showPortfolioOnly
                      ? 'grid grid-cols-2 gap-3.5 sm:grid-cols-3'
                      : 'no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:gap-3.5 sm:overflow-visible sm:pb-0'
                  )}
                >
                  {portfolio.map((item) => (
                    <figure
                      key={item.id}
                      className={cx(
                        'overflow-hidden rounded-2xl border border-separator-border bg-background-primary-default shadow-xs',
                        !showPortfolioOnly && 'w-40 shrink-0 snap-start sm:w-auto'
                      )}
                    >
                      <div className="relative h-36 bg-background-secondary-default sm:h-44">
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          fill
                          sizes="(max-width: 640px) 160px, 33vw"
                          className="object-cover"
                        />
                      </div>
                      <figcaption className="p-2.5 sm:p-3">
                        <span className="block truncate text-caption-2-medium text-brand-gold-ink">
                          {item.category}
                        </span>
                        <p className="truncate text-caption-1-semibold text-text-primary">
                          {item.title}
                        </p>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-6 text-center">
                  <div className="mx-auto mb-2 flex size-10 items-center justify-center rounded-full bg-background-primary-default text-brand-gold-ink">
                    <RiGalleryLine className="size-5" aria-hidden="true" />
                  </div>
                  <p className="text-caption-1-medium text-text-primary">Studio Lookbook</p>
                  <p className="mt-0.5 text-caption-1-regular text-text-secondary">
                    Portfolio photographs appear here once uploaded in the Admin studio dashboard
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* Desktop (>= lg) Sticky Appointment Booking Sheet */}
          {!showPortfolioOnly ? (
            <aside className="hidden min-w-0 lg:sticky lg:top-24 lg:col-span-5 lg:block">
              <div className="space-y-4 rounded-3xl border border-separator-border bg-background-primary-default p-6 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-caption-1-semibold text-brand-gold-ink">
                    Appointment Request
                  </span>
                  <span className="rounded-full bg-background-secondary-default px-2.5 py-0.5 text-xs font-medium text-text-secondary">
                    IST
                  </span>
                </div>

                <div>
                  <h2 className="text-title-3-semibold text-text-primary">
                    {activeService ? activeService.name : 'Select a Studio Service'}
                  </h2>
                  {activeService ? (
                    <p className="mt-1 text-caption-1-medium text-text-secondary tabular-nums">
                      {formatCurrency(activeService.priceInr)} · {activeService.durationMinutes} min
                    </p>
                  ) : (
                    <p className="mt-1 text-caption-1-regular text-text-secondary">
                      Choose a treatment from the studio menu to inspect available slots
                    </p>
                  )}
                </div>

                {activeService ? renderBookingFormBody(false) : null}

                <div className="border-t border-separator-border pt-4">
                  <button
                    type="button"
                    disabled={!activeService || submittingBooking || !isOnline}
                    onClick={() => void handleBookAppointment()}
                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-forest px-5 text-body-medium font-semibold text-brand-forest-ink transition-colors duration-150 hover:brightness-110 active:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RiCalendarCheckLine className="size-4" aria-hidden="true" />
                    <span>
                      {!isOnline
                        ? 'Reconnect to Book'
                        : submittingBooking
                          ? 'Submitting...'
                          : 'Book Appointment'}
                    </span>
                  </button>
                  <p className="mt-2.5 text-center text-caption-1-regular text-text-tertiary">
                    Starts as Pending until approved by the studio
                  </p>
                </div>
              </div>
            </aside>
          ) : null}
        </div>
      </div>

      {/* Mobile (< lg) Bottom Sheet Booking Drawer */}
      <Drawer
        placement="bottom"
        isOpen={mobileDrawerOpen && Boolean(activeService)}
        onOpenChange={setMobileDrawerOpen}
        aria-label="Book nail studio appointment"
      >
        {({ close }) =>
          activeService ? (
            <>
              <DrawerHeader
                title={activeService.name}
                description={`${formatCurrency(activeService.priceInr)} · ${activeService.durationMinutes} min · Starts as Pending`}
              />
              <DrawerBody>{renderBookingFormBody(true)}</DrawerBody>
              <DrawerFooter className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={close}
                  className="h-11 cursor-pointer rounded-full border border-border-button-default px-4 text-caption-1-medium text-text-primary transition-colors duration-150 hover:bg-background-secondary-default active:brightness-95"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={!selectedSlotTime || submittingBooking || !isOnline}
                  onClick={() => void handleBookAppointment()}
                  className="h-11 cursor-pointer rounded-full bg-brand-forest px-4 text-caption-1-semibold text-brand-forest-ink transition-colors duration-150 active:brightness-95 disabled:opacity-50"
                >
                  {submittingBooking ? 'Submitting...' : 'Request Slot'}
                </button>
              </DrawerFooter>
            </>
          ) : null
        }
      </Drawer>
    </div>
  );
}

export default function NailStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-80 motion-safe:animate-pulse rounded-3xl bg-background-secondary-default" />
        </div>
      }
    >
      <NailStudioContent />
    </Suspense>
  );
}
