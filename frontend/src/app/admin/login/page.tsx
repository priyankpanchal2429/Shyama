import { ThemeToggle } from '@/components/application/theme/theme-toggle';
import { Chip } from '@/components/base/badges/chip';
import { Divider } from '@/components/base/divider/divider';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { NavButton } from '@/components/ui/NavButton';

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background-full px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-border-button-default bg-background-primary-default p-8 shadow-card">
        <div className="flex items-center justify-between">
          <BrandLogo href="/admin" src="/brand/admin-logo-placeholder.svg" alt="Shyama Admin" />
          <ThemeToggle appearance="segmented" size="small" />
        </div>

        <Divider className="my-6" />

        <div className="space-y-2 text-center">
          <Chip variant="caption" color="soft">
            Authorized staff only
          </Chip>
          <h1 className="font-serif text-display-4 font-medium text-text-primary">
            Admin Sign-In
          </h1>
          <p className="text-body-regular text-text-secondary">
            Owner, Administrator, and Staff accounts authenticate via{' '}
            <code className="rounded-md bg-background-secondary-default px-1.5 py-0.5 font-mono text-caption-1-regular text-text-primary">
              /api/admin/v1/admin/auth
            </code>{' '}
            in Phases 2 &amp; 5.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-2.5">
          <NavButton href="/admin" variant="primary" size="medium" className="w-full">
            Open admin shell
          </NavButton>
          <NavButton href="/" variant="ghost" size="small" className="w-full">
            Return to customer storefront
          </NavButton>
        </div>
      </div>
    </div>
  );
}
