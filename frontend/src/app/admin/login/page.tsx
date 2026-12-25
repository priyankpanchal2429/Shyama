import { ThemeToggle } from '@/components/application/theme/theme-toggle';
import { Divider } from '@/components/base/divider/divider';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { NavButton } from '@/components/ui/NavButton';

export default function AdminLoginPage() {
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
            Owner, Administrator, and Staff.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-2.5">
          <NavButton href="/admin" variant="primary" size="medium" className="w-full rounded-full">
            Open dashboard
          </NavButton>
          <NavButton href="/" variant="ghost" size="small" className="w-full rounded-full">
            Back to storefront
          </NavButton>
        </div>
      </div>
    </div>
  );
}
