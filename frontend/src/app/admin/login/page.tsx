'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  RiArrowRightUpLine,
  RiEyeLine,
  RiEyeOffLine,
  RiLockPasswordLine,
  RiMailLine,
  RiShieldCheckLine,
} from '@remixicon/react';
import { ThemeToggle } from '@/components/application/theme/theme-toggle';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { OfflineBanner } from '@/components/pwa/OfflineBanner';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { fetchAdminMe, loginAdmin } from '@/lib/admin-api';

export default function AdminLoginPage() {
  const router = useRouter();
  const isOnline = useOnlineStatus();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void fetchAdminMe().then((res) => {
      if (active && res.ok) {
        router.replace('/admin');
      }
    });
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isOnline) {
      setErrorMsg('You are offline. Reconnect before signing in to Admin');
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    const res = await loginAdmin({ email: email.trim(), password });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.details?.[0]?.message ?? res.message);
      return;
    }
    router.replace('/admin');
  };

  return (
    <div className="flex min-h-screen flex-col bg-brand-cream text-text-primary dark:bg-background-full">
      <OfflineBanner scope="admin" />

      <div className="grid flex-1 lg:grid-cols-12">
        {/* Left Operational Brand Panel (Desktop) */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-brand-forest p-8 text-white lg:col-span-5 lg:flex xl:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full border border-brand-gold-soft/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-20 size-80 rounded-full border border-brand-gold-soft/10"
          />

          <div className="relative z-10 flex items-center justify-between gap-3">
            <Image
              src="/brand/shyama-logo-light.png"
              alt="Shyama Nails & Jewels"
              width={168}
              height={48}
              priority
              className="h-10 w-auto object-contain"
            />
            <span className="rounded-full border border-brand-gold-soft/35 px-3 py-1 text-xs font-medium text-brand-gold-soft">
              Admin Console
            </span>
          </div>

          <div className="relative z-10 my-8 space-y-6">
            <div className="relative h-52 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
              <Image
                src="/images/offers/popup-offer.jpg"
                alt="Shyama studio showcase display"
                fill
                priority
                sizes="(max-width: 1024px) 0px, 40vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-brand-forest/90 via-brand-forest/25 to-transparent"
              />
              <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between text-xs">
                <span className="font-medium text-brand-gold-soft">Shyama Operations</span>
                <span className="text-white/80">IST Live Sync</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <h1 className="font-serif text-display-4-semibold leading-tight text-white">
                Run studio bookings and boutique stock in one place
              </h1>
              <p className="max-w-md text-body-regular leading-relaxed text-white/75">
                Review appointment slots, manage SKU inventory, track WhatsApp enquiries, and
                schedule weekend pop-up allocations.
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-4 text-xs text-white/70">
            <span className="inline-flex items-center gap-1.5">
              <RiShieldCheckLine className="size-4 text-brand-gold-soft" aria-hidden="true" />
              <span>Protected RBAC Session</span>
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded font-medium text-brand-gold-soft transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-soft"
            >
              <span>Customer Storefront</span>
              <RiArrowRightUpLine className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </aside>

        {/* Right Sign-In Workspace */}
        <main className="flex flex-col justify-between px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] sm:px-8 sm:py-8 lg:col-span-7 lg:px-12">
          {/* Top Utility Row */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 lg:hidden">
              <div className="size-10 overflow-hidden rounded-xl border border-separator-border bg-background-primary-default shadow-xs">
                <Image
                  src="/brand/admin/icon-192.png"
                  alt="Shyama Admin Crest"
                  width={40}
                  height={40}
                  className="size-full object-cover"
                />
              </div>
              <div className="leading-none">
                <p className="font-serif text-lg font-semibold text-text-primary">Shyama</p>
                <p className="mt-0.5 text-xs font-medium text-brand-gold-ink">Admin Console</p>
              </div>
            </div>

            <span className="hidden text-xs font-medium text-brand-gold-ink lg:inline-block">
              Private Staff Portal
            </span>

            <ThemeToggle appearance="segmented" size="small" />
          </div>

          {/* Focused Form Card */}
          <div className="mx-auto my-auto w-full max-w-[400px] py-8">
            <div className="space-y-6 rounded-3xl border border-separator-border bg-background-primary-default p-6 shadow-sm sm:p-8">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-brand-gold-ink">Studio Access</p>
                <h2 className="font-serif text-title-1-semibold leading-tight text-text-primary sm:text-display-4-semibold">
                  Sign in to Admin
                </h2>
                <p className="text-caption-1-regular text-text-secondary">
                  Enter your assigned owner or staff credentials
                </p>
              </div>

              {errorMsg ? (
                <div
                  role="alert"
                  className="rounded-xl border border-border-error-default/35 bg-background-tertiary-error/25 px-3.5 py-2.5 text-caption-1-medium text-text-error-primary"
                >
                  {errorMsg}
                </div>
              ) : null}

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  id="admin-email"
                  label="Admin Email"
                  type="email"
                  isRequired
                  autoComplete="email"
                  value={email}
                  onChange={(val) => {
                    setEmail(val);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="owner@shyamanailsandjewels.com"
                  leadingIcon={RiMailLine}
                  fieldClassName="h-11 rounded-xl"
                />

                <Input
                  id="admin-password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  isRequired
                  autoComplete="current-password"
                  value={password}
                  onChange={(val) => {
                    setPassword(val);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="Enter your password"
                  leadingIcon={RiLockPasswordLine}
                  fieldClassName="h-11 rounded-xl"
                  trailingAddon={
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-tertiary transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                    >
                      {showPassword ? (
                        <RiEyeOffLine className="size-4" aria-hidden="true" />
                      ) : (
                        <RiEyeLine className="size-4" aria-hidden="true" />
                      )}
                    </button>
                  }
                />

                <div className="pt-1">
                  <Button
                    type="submit"
                    variant="primary"
                    size="medium"
                    disabled={submitting || !isOnline}
                    className="h-11 w-full rounded-xl"
                  >
                    {!isOnline
                      ? 'Offline — Reconnect to Sign In'
                      : submitting
                        ? 'Signing in...'
                        : 'Sign in to Console'}
                  </Button>
                </div>
              </form>

              <div className="flex items-center justify-between border-t border-separator-border pt-4 text-xs text-text-tertiary">
                <span>Role-based session</span>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 rounded font-medium text-brand-gold-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  <span>Storefront</span>
                  <RiArrowRightUpLine className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Quiet Footer */}
          <div className="flex items-center justify-between text-xs text-text-tertiary">
            <span>Shyama Nails &amp; Jewels</span>
            <span>Private Admin PWA</span>
          </div>
        </main>
      </div>
    </div>
  );
}
