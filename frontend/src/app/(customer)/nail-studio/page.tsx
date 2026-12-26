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
import { createAppointmentRequest, fetchAvailableSlots } from '@/lib/customer-api';
import {
  fetchCustomerSession,
  fetchNailPortfolio,
  fetchNailServices,
} from '@/lib/public-api';
import { useOnlineStatus } from '@/hooks/use-online-status';
import {
  formatCurrency,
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

  const handleBookAppointment = async () => {
    if (!activeService) return;
    setBookingError(null);
    setBookedConfirmation(null);
    setSubmittingBooking(true);

    const session = await fetchCustomerSession();
    if (!session) {
      setSubmittingBooking(false);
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

    setCustomerNotes('');
    setBookedConfirmation(
      `Request received (${res.data.appointment.status}). Track updates anytime under My Appointments.`
    );
  };

  const showPortfolioOnly = selectedCategory === 'Portfolio';

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 pb-8 md:px-6 md:py-6 lg:px-8">
      {/* Curved Forest Green Header */}
      <section className="rounded-b-[30px] bg-brand-forest px-5 pb-7 pt-5 text-brand-forest-ink shadow-md md:rounded-3xl md:px-8 md:py-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1">
            <p className="text-caption-1-medium text-brand-forest-ink/75">By appointment only</p>
            <h1 className="text-title-1-semibold tracking-tight text-brand-forest-ink sm:text-display-4">
              Private Nail Studio
            </h1>
            <p className="text-body-regular text-brand-forest-ink/80">
              One-on-one artistry, bespoke sets &amp; nail care
            </p>
          </div>

          <div className="flex w-full max-w-md items-center gap-2.5">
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
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-background-primary-default text-text-primary shadow-xs transition-colors duration-150 hover:bg-background-secondary-default"
            >
              <RiEqualizerLine className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <div className="space-y-6 px-4 md:px-0">
        {/* Service Categories Strip */}
        <section aria-label="Service categories" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-title-3-semibold text-text-primary">Studio Menu</h2>
            <span className="text-caption-1-regular text-text-tertiary">INR pricing</span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categoryPills.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={cx(
                    'h-9 shrink-0 cursor-pointer rounded-full border px-4 text-caption-1-medium transition-colors duration-150',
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

        {/* Two-Column Studio Menu + Booking Sheet */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {loading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-64 animate-pulse rounded-3xl border border-separator-border bg-background-secondary-default"
                  />
                ))}
              </div>
            ) : !showPortfolioOnly ? (
              filteredServices.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                  {filteredServices.map((svc) => {
                    const selected = activeService?.id === svc.id;
                    return (
                      <article
                        key={svc.id}
                        className={cx(
                          'flex flex-col justify-between rounded-3xl border bg-background-primary-default p-4 shadow-xs transition-colors duration-150',
                          selected ? 'border-brand-forest' : 'border-separator-border'
                        )}
                      >
                        <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-2xl bg-background-secondary-default">
                          {svc.images[0] ? (
                            <Image
                              src={svc.images[0]}
                              alt={svc.name}
                              fill
                              sizes="(max-width: 640px) 100vw, 45vw"
                              className="object-cover"
                            />
                          ) : (
                            <span className="flex size-12 items-center justify-center rounded-full bg-background-primary-default text-brand-gold-ink shadow-xs">
                              <RiSparklingLine className="size-6" aria-hidden="true" />
                            </span>
                          )}
                          <span className="absolute left-2.5 top-2.5 rounded-full bg-background-primary-default/90 px-2.5 py-1 text-[11px] font-medium text-text-primary shadow-2xs">
                            {svc.category}
                          </span>
                        </div>

                        <div className="mt-3.5 space-y-2 px-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-body-medium font-semibold text-text-primary">
                              {svc.name}
                            </h3>
                            <span className="shrink-0 text-body-medium font-semibold text-text-primary tabular-nums">
                              {formatCurrency(svc.priceInr)}
                            </span>
                          </div>
                          <p className="line-clamp-2 text-caption-1-regular text-text-secondary">
                            {svc.description}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-separator-border pt-3 px-1">
                          <span className="inline-flex items-center gap-1 text-caption-1-medium text-text-secondary">
                            <RiTimeLine className="size-3.5" aria-hidden="true" />
                            <span>{svc.durationMinutes} mins</span>
                          </span>
                          <button
                            type="button"
                            disabled={!svc.isAvailable}
                            onClick={() => {
                              setSelectedServiceId(svc.id);
                              setBookedConfirmation(null);
                            }}
                            className={cx(
                              'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-caption-1-medium transition-opacity',
                              selected
                                ? 'bg-brand-forest text-brand-forest-ink'
                                : 'border border-separator-border bg-background-secondary-default text-text-primary hover:bg-background-primary-default'
                            )}
                          >
                            <RiCalendarCheckLine className="size-3.5" aria-hidden="true" />
                            <span>{svc.isAvailable ? (selected ? 'Selected' : 'Select') : 'Unavailable'}</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
                  <p className="text-body-medium text-text-primary">Studio services menu</p>
                  <p className="mt-1 text-caption-1-regular text-text-secondary">
                    Published nail services, INR pricing, and durations appear here once added by
                    the studio.
                  </p>
                </div>
              )
            ) : null}

            {/* Nail Art Portfolio Section */}
            <section aria-label="Nail art portfolio" className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h2 className="text-title-3-semibold text-text-primary">Nail Art Portfolio</h2>
                <span className="text-caption-1-regular text-text-tertiary">
                  {portfolio.length} sets
                </span>
              </div>

              {portfolio.length > 0 ? (
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                  {portfolio.map((item) => (
                    <figure
                      key={item.id}
                      className="overflow-hidden rounded-3xl border border-separator-border bg-background-primary-default shadow-xs"
                    >
                      <div className="relative h-44 bg-background-secondary-default">
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          fill
                          sizes="(max-width: 640px) 50vw, 33vw"
                          className="object-cover"
                        />
                      </div>
                      <figcaption className="p-3">
                        <span className="text-caption-2-medium text-brand-gold-ink">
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
                  <p className="text-caption-1-medium text-text-primary">Nail Art Portfolio</p>
                  <p className="mt-0.5 text-caption-1-regular text-text-secondary">
                    Portfolio photographs appear here once uploaded in the Admin studio dashboard.
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* Right Live Appointment Booking Sheet */}
          <aside className="lg:col-span-4">
            <div className="rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-caption-1-semibold text-brand-gold-ink">
                  Appointment Request
                </span>
                <span className="rounded-full bg-background-secondary-default px-2.5 py-1 text-caption-1-medium text-text-secondary">
                  IST
                </span>
              </div>

              <div>
                <h2 className="text-title-3-semibold text-text-primary">
                  {activeService ? activeService.name : 'Select a Studio Service'}
                </h2>
                {activeService ? (
                  <p className="mt-1 text-caption-1-medium text-text-primary tabular-nums">
                    {formatCurrency(activeService.priceInr)} · {activeService.durationMinutes} mins
                  </p>
                ) : (
                  <p className="mt-1 text-caption-1-regular text-text-secondary">
                    Choose a treatment from the studio menu to inspect available slots.
                  </p>
                )}
              </div>

              {activeService ? (
                <>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-date"
                      className="block text-caption-1-medium text-text-primary"
                    >
                      Preferred Date
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      min={todayIst}
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-caption-1-medium text-text-primary tabular-nums focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <p className="text-caption-1-medium text-text-primary">Available Time Slots</p>
                    {loadingSlots ? (
                      <div className="h-16 animate-pulse rounded-2xl bg-background-secondary-default" />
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
                                'h-9 cursor-pointer rounded-full border text-caption-1-medium tabular-nums transition-colors',
                                active
                                  ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                                  : 'border-separator-border bg-background-secondary-default text-text-secondary hover:text-text-primary'
                              )}
                            >
                              {slot.startTime}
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
                      htmlFor="booking-notes"
                      className="block text-caption-1-medium text-text-primary"
                    >
                      Optional Notes
                    </label>
                    <textarea
                      id="booking-notes"
                      rows={2}
                      maxLength={500}
                      value={customerNotes}
                      onChange={(e) => setCustomerNotes(e.target.value)}
                      placeholder="Inspiration, length preference, removal needed..."
                      className="w-full rounded-2xl border border-separator-border bg-background-secondary-default p-3 text-caption-1-regular text-text-primary focus:outline-none"
                    />
                  </div>
                </>
              ) : null}

              {bookingError ? (
                <p className="rounded-2xl bg-red-500/10 px-3.5 py-2.5 text-caption-1-medium text-red-700 dark:text-red-300">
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

              <div className="border-t border-separator-border pt-4">
                <button
                  type="button"
                  disabled={!activeService || submittingBooking || !isOnline}
                  onClick={() => void handleBookAppointment()}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-forest px-5 text-body-medium text-brand-forest-ink transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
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
                  Starts as Pending until approved by the studio.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function NailStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-80 animate-pulse rounded-3xl bg-background-secondary-default" />
        </div>
      }
    >
      <NailStudioContent />
    </Suspense>
  );
}
