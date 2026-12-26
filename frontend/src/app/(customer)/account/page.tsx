'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CustomerHeroHeader } from '@/components/customer/CustomerHeroHeader';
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
      <CustomerHeroHeader
        eyebrow="Client Portal"
        title="My Account"
        subtitle={
          user
            ? 'Manage appointments, saved jewellery, WhatsApp enquiries & profile details'
            : 'Sign in or verify your mobile number via OTP to book appointments'
        }
      />

      <div className="px-4 md:px-0">
        {loading ? (
          <div className="mx-auto h-72 max-w-lg motion-safe:animate-pulse rounded-3xl border border-separator-border bg-background-secondary-default" />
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
          <div className="h-72 motion-safe:animate-pulse rounded-3xl bg-background-secondary-default" />
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
