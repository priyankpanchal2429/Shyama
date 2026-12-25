import Link from 'next/link';
import { BrandLogo } from '@/components/brand/BrandLogo';

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-hairline bg-white p-8 shadow-sm">
        <div className="flex justify-center">
          <BrandLogo href="/admin" src="/brand/admin-logo-placeholder.svg" alt="Shyama Admin" />
        </div>
        <div className="mt-6 text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-ink">
            Restricted Access
          </p>
          <h1 className="mt-2 font-serif text-3xl text-forest">Admin Sign-In</h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Authorized Owner, Administrator, and Staff accounts only. Authentication connects via
            <code className="mx-1 rounded bg-cream px-1.5 py-0.5 text-xs">/api/admin/v1/admin/auth</code>
            in Phases 2 &amp; 5.
          </p>
        </div>
        <div className="mt-8 flex flex-col gap-3 border-t border-hairline pt-6 text-center">
          <Link
            href="/admin"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-forest px-6 text-xs font-medium uppercase tracking-[0.16em] text-cream hover:bg-forest-hover"
          >
            Open Admin Shell
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center text-xs font-medium uppercase tracking-[0.14em] text-ink-secondary hover:text-forest"
          >
            Return to Customer Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
