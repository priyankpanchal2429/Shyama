import type { Metadata } from 'next';
import { BRAND_METADATA } from '@shyama/shared';
import { AdminShell } from '@/components/layout/AdminShell';
import { ServiceWorkerRegistrar } from '@/components/pwa/ServiceWorkerRegistrar';

export const metadata: Metadata = {
  title: {
    default: BRAND_METADATA.adminAppName,
    template: `%s | ${BRAND_METADATA.adminAppName}`,
  },
  description: 'Private operational console for Shyama Nails & Jewels.',
  applicationName: BRAND_METADATA.adminAppName,
  manifest: '/admin/manifest.webmanifest',
  robots: {
    index: false,
    follow: false,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: BRAND_METADATA.adminAppShortName,
  },
  icons: {
    icon: [
      { url: '/brand/admin/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/brand/admin/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/brand/admin/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ServiceWorkerRegistrar swUrl="/admin/sw.js" scope="/admin" useRootScopeOnAdminSubdomain />
      <AdminShell>{children}</AdminShell>
    </>
  );
}
