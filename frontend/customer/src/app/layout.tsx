import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import { BRAND_COLORS, BRAND_METADATA } from '@shyama/shared';
import { CustomerShell } from '@/components/layout/CustomerShell';
import { ServiceWorkerRegistrar } from '@/components/pwa/ServiceWorkerRegistrar';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-serif',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: BRAND_METADATA.customerAppName,
    template: `%s | ${BRAND_METADATA.customerAppName}`,
  },
  description:
    'Private nail art studio exclusively by appointment, curated anti-tarnish and 18K gold-plated jewellery, and weekend pop-up showcases.',
  applicationName: BRAND_METADATA.customerAppName,
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: BRAND_METADATA.customerAppShortName,
  },
  icons: {
    icon: [
      { url: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/brand/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  themeColor: BRAND_COLORS.deepForestGreen,
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body>
        <ServiceWorkerRegistrar />
        <CustomerShell>{children}</CustomerShell>
      </body>
    </html>
  );
}
