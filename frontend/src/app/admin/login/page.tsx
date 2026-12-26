'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  RiEyeLine,
  RiEyeOffLine,
  RiLockPasswordLine,
  RiUser3Line,
} from '@remixicon/react';
import { AuthCard, AuthMediaCarousel, type AuthMediaSlide } from '@/components/application/auth/auth-card';
import { ThemeToggle } from '@/components/application/theme/theme-toggle';
import { OfflineBanner } from '@/components/pwa/OfflineBanner';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { fetchAdminMe, loginAdmin } from '@/lib/admin-api';

const STUDIO_SLIDES: AuthMediaSlide[] = [
  { src: '/images/showcase/aura-hoops.jpg', alt: '' },
  { src: '/images/showcase/gold-french-nails.jpg', alt: '' },
  { src: '/images/showcase/kashi-chain.jpg', alt: '' },
  { src: '/images/offers/popup-offer.jpg', alt: '' },
];

/**
 * Private Staff & Owner Sign-In using BoardUI AuthCard + AuthMediaCarousel
 * paired with Shyama Warm Cream & Deep Forest tokens.
 */
export default function AdminLoginPage() {
  const router = useRouter();
  const isOnline = useOnlineStatus();

  const [userId, setUserId] = useState('');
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

  const handleSubmit = async (formData: FormData) => {
    if (!isOnline) {
      setErrorMsg('You are offline. Reconnect before signing in to Admin');
      return;
    }

    const submittedUserId = String(formData.get('userId') ?? userId).trim().toLowerCase();
    const submittedPassword = String(formData.get('password') ?? password);

    if (!submittedUserId || !submittedPassword) {
      setErrorMsg('Enter both your User ID and password');
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    const res = await loginAdmin({
      userId: submittedUserId,
      password: submittedPassword,
    });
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

      <header className="flex items-center justify-end px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8 sm:pt-6">
        <ThemeToggle appearance="segmented" size="small" />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-6 sm:px-8">
        <AuthCard
          mode="signin"
          providers={[]}
          showForgot={false}
          showModeSwitch={false}
          rememberLabel="Keep session active on this device"
          logo={
            <div className="flex items-center gap-3">
              <div className="size-10 overflow-hidden rounded-xl border border-separator-border bg-background-primary-default shadow-xs">
                <Image
                  src="/brand/admin/icon-192.png"
                  alt="Shyama Admin Crest"
                  width={40}
                  height={40}
                  priority
                  className="size-full object-cover"
                />
              </div>
              <div className="leading-none">
                <p className="font-serif text-title-3-semibold text-text-primary">Shyama</p>
                <p className="mt-0.5 text-caption-2-medium text-brand-gold-ink">
                  by Krishna Panchal
                </p>
              </div>
            </div>
          }
          title="Welcome back"
          description="Sign in with your assigned User ID and password"
          emailProps={{
            name: 'userId',
            type: 'text',
            label: 'User ID',
            placeholder: 'e.g. krishna',
            autoComplete: 'username',
            leadingIcon: RiUser3Line,
            fieldClassName: 'h-12 rounded-xl px-3',
            value: userId,
            onChange: (val) => {
              setUserId(val);
              if (errorMsg) setErrorMsg(null);
            },
          }}
          passwordProps={{
            name: 'password',
            type: showPassword ? 'text' : 'password',
            label: 'Password',
            placeholder: 'Enter your password',
            autoComplete: 'current-password',
            leadingIcon: RiLockPasswordLine,
            fieldClassName: 'h-12 rounded-xl px-3',
            value: password,
            onChange: (val) => {
              setPassword(val);
              if (errorMsg) setErrorMsg(null);
            },
            trailingAddon: (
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
            ),
          }}
          submitLabel={
            !isOnline
              ? 'Offline — Reconnect to Sign In'
              : submitting
                ? 'Signing in...'
                : 'Sign in'
          }
          submitting={submitting || !isOnline}
          status={
            errorMsg ? (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-border-error-default/35 bg-background-tertiary-error/25 px-3.5 py-2.5 text-caption-1-medium text-text-error-primary"
              >
                {errorMsg}
              </div>
            ) : null
          }
          media={<AuthMediaCarousel slides={STUDIO_SLIDES} />}
          footnote="Shyama Nails & Jewels · Admin App"
          onSubmit={(data) => void handleSubmit(data)}
        />
      </main>

      <footer className="flex items-center justify-center gap-2 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 text-caption-1-medium text-text-secondary">
        <span>Develop &amp; Design by Priyank Panchal</span>
        <svg
          className="size-4 shrink-0 text-brand-gold-ink"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9.5" />
          <path d="M8.5 14.5c1 1.5 2.3 2.2 3.5 2.2s2.5-.7 3.5-2.2" />
          <circle cx="9" cy="9.75" r="0.85" fill="currentColor" stroke="none" />
          <circle cx="15" cy="9.75" r="0.85" fill="currentColor" stroke="none" />
        </svg>
      </footer>
    </div>
  );
}
