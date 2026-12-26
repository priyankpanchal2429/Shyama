import type { Metadata } from 'next';
import { BRAND_METADATA } from '@shyama/shared';
import { CustomerShell } from '@/components/layout/CustomerShell';
import { ServiceWorkerRegistrar } from '@/components/pwa/ServiceWorkerRegistrar';

export const metadata: Metadata = {
  title: {
    default: BRAND_METADATA.customerAppName,
    template: `%s | ${BRAND_METADATA.customerAppName}`,
  },
  description:
    'Private nail art studio exclusively by appointment, curated anti-tarnish and 18K gold-plated jewellery, and weekend pop-up showcases.',
  applicationName: BRAND_METADATA.customerAppName,
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: BRAND_METADATA.customerAppShortName,
  },
  other: {
    'apple-mobile-web-app-capable': 'yes',
  },
  icons: {
    icon: [
      { url: '/brand/customer/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/brand/customer/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/brand/customer/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ServiceWorkerRegistrar swUrl="/sw.js" scope="/" />
      <CustomerShell>{children}</CustomerShell>
    </>
  );
}
