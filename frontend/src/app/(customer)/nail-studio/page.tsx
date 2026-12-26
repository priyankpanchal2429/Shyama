'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  RiCalendarCheckLine,
  RiEqualizerLine,
  RiGalleryLine,
  RiSearchLine,
  RiSparklingLine,
  RiTimeLine,
} from '@remixicon/react';
import {
  fetchCustomerSession,
  fetchNailPortfolio,
  fetchNailServices,
} from '@/lib/public-api';
import {
  formatCurrency,
  type NailPortfolioItemDto,
  type NailServiceDto,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

export default function NailStudioPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [services, setServices] = useState<NailServiceDto[]>([]);
  const [portfolio, setPortfolio] = useState<NailPortfolioItemDto[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(false);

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
      if (svcRes.items[0]) {
        setSelectedServiceId(svcRes.items[0].id);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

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

  const handleBookAppointment = async (serviceId?: string) => {
    setCheckingAuth(true);
    const session = await fetchCustomerSession();
    setCheckingAuth(false);
    const targetSvc = serviceId ?? activeService?.id;
    const bookingQuery = targetSvc ? `?service=${encodeURIComponent(targetSvc)}` : '';

    if (!session) {
      const nextTarget = `/nail-studio${bookingQuery}`;
      router.push(`/account?next=${encodeURIComponent(nextTarget)}`);
      return;
    }

    router.push(`/account${bookingQuery}`);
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
                            disabled={!svc.isAvailable || checkingAuth}
                            onClick={() => {
                              setSelectedServiceId(svc.id);
                              void handleBookAppointment(svc.id);
                            }}
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-brand-forest px-3.5 text-caption-1-medium text-brand-forest-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            <RiCalendarCheckLine className="size-3.5" aria-hidden="true" />
                            <span>{svc.isAvailable ? 'Book' : 'Unavailable'}</span>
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

          {/* Right Appointment Request Detail Sheet */}
          <aside className="lg:col-span-4">
            <div className="rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between">
                <span className="text-caption-1-semibold text-brand-gold-ink">
                  Appointment Request
                </span>
                <span className="rounded-full bg-background-secondary-default px-2.5 py-1 text-caption-1-medium text-text-secondary">
                  IST
                </span>
              </div>

              <div className="mt-4 space-y-1.5">
                <h2 className="text-title-3-semibold text-text-primary">
                  {activeService ? activeService.name : 'Book Your Session'}
                </h2>
                {activeService ? (
                  <p className="text-caption-1-medium text-text-primary tabular-nums">
                    {formatCurrency(activeService.priceInr)} · {activeService.durationMinutes} mins
                  </p>
                ) : null}
                <p className="text-caption-1-regular text-text-secondary">
                  Every booking request begins as Pending until confirmed by the studio to avoid
                  overlapping slots.
                </p>
              </div>

              <div className="mt-6 border-t border-separator-border pt-4">
                <button
                  type="button"
                  disabled={checkingAuth}
                  onClick={() => void handleBookAppointment()}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-forest px-5 text-body-medium text-brand-forest-ink transition-opacity hover:opacity-95 disabled:opacity-60"
                >
                  <RiCalendarCheckLine className="size-4" aria-hidden="true" />
                  <span>{checkingAuth ? 'Checking session...' : 'Book Appointment'}</span>
                </button>
                <p className="mt-2.5 text-center text-caption-1-regular text-text-tertiary">
                  Sign in with your phone number to select date &amp; time slots
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
