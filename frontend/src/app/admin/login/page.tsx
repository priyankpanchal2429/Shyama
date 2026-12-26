'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { RiEyeLine, RiEyeOffLine, RiLockPasswordLine, RiMailLine } from '@remixicon/react';
import { ThemeToggle } from '@/components/application/theme/theme-toggle';
import { Divider } from '@/components/base/divider/divider';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { fetchAdminMe, loginAdmin } from '@/lib/admin-api';

export default function AdminLoginPage() {
  const router = useRouter();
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
    setErrorMsg(null);
    setSubmitting(true);
    const res = await loginAdmin({ email, password });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.details?.[0]?.message ?? res.message);
      return;
    }
    router.replace('/admin');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background-full px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-separator-border bg-background-secondary-default p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <BrandLogo href="/admin" src="/brand/admin-logo-placeholder.svg" alt="Shyama Admin" />
          <ThemeToggle appearance="segmented" size="small" />
        </div>

        <Divider className="my-6" />

        <div className="space-y-1 text-center">
          <h1 className="text-title-1-semibold text-text-primary">Admin Sign-In</h1>
          <p className="text-body-regular text-text-secondary">
            Owner, Administrator &amp; Staff private access.
          </p>
        </div>

        {errorMsg ? (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-caption-1-medium text-red-700 dark:text-red-300"
          >
            {errorMsg}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="block text-caption-1-medium text-text-primary">
              Admin Email
            </label>
            <div className="flex h-11 items-center gap-2.5 rounded-2xl border border-separator-border bg-background-primary-default px-3.5">
              <RiMailLine className="size-4 shrink-0 text-text-tertiary" aria-hidden="true" />
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@shyamanailsandjewels.com"
                className="w-full bg-transparent text-body-regular text-text-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block text-caption-1-medium text-text-primary"
            >
              Password
            </label>
            <div className="flex h-11 items-center gap-2.5 rounded-2xl border border-separator-border bg-background-primary-default px-3.5">
              <RiLockPasswordLine className="size-4 shrink-0 text-text-tertiary" aria-hidden="true" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-transparent text-body-regular text-text-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="cursor-pointer text-text-tertiary hover:text-text-primary"
              >
                {showPassword ? <RiEyeOffLine className="size-4" /> : <RiEyeLine className="size-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-brand-forest text-body-medium text-brand-forest-ink transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-caption-1-medium text-text-secondary hover:text-text-primary"
          >
            Back to storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
