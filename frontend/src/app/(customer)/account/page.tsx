'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CustomerAuthPanel } from '@/components/customer/CustomerAuthPanel';
import { CustomerPortal } from '@/components/customer/CustomerPortal';
import { fetchCustomerSession } from '@/lib/public-api';
import type { UserDto } from '@shyama/shared';

function resolveSafeNextPath(rawNext: string | null): string | null {
  if (!rawNext || !rawNext.startsWith('/') || rawNext.startsWith('//')) {
    return null;
  }
  return rawNext;
}

function AccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = resolveSafeNextPath(searchParams.get('next'));

  const [user, setUser] = useState<UserDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void fetchCustomerSession().then((sessionUser) => {
      if (!active) return;
      setUser(sessionUser);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleAuthenticated = (authenticatedUser: UserDto) => {
    setUser(authenticatedUser);
    if (nextPath) {
      router.push(nextPath);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 pb-10 md:px-6 md:py-6 lg:px-8">
      <section className="rounded-b-[30px] bg-brand-forest px-5 pb-6 pt-5 text-brand-forest-ink shadow-md md:rounded-3xl md:px-8 md:py-7">
        <p className="text-caption-1-medium text-brand-forest-ink/75">Client Portal</p>
        <h1 className="mt-1 text-title-1-semibold text-brand-forest-ink sm:text-display-4">
          My Account
        </h1>
        <p className="mt-1 text-body-regular text-brand-forest-ink/80">
          {user
            ? 'Manage appointments, saved jewellery, WhatsApp enquiries & profile details'
            : 'Sign in or verify your mobile number via OTP to book appointments'}
        </p>
      </section>

      <div className="px-4 md:px-0">
        {loading ? (
          <div className="mx-auto h-72 max-w-lg animate-pulse rounded-3xl border border-separator-border bg-background-secondary-default" />
        ) : user ? (
          <CustomerPortal
            user={user}
            onUserUpdated={setUser}
            onLoggedOut={() => setUser(null)}
          />
        ) : (
          <CustomerAuthPanel onAuthenticated={handleAuthenticated} />
        )}
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-72 animate-pulse rounded-3xl bg-background-secondary-default" />
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
