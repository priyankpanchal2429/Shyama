import type { MetadataRoute } from 'next';
import { BRAND_COLORS, BRAND_METADATA } from '@shyama/shared';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND_METADATA.customerAppName,
    short_name: BRAND_METADATA.customerAppShortName,
    description:
      'Private nail art studio by appointment, anti-tarnish & 18K gold-plated jewellery, and weekend pop-up showcases.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: BRAND_COLORS.deepForestGreen,
    theme_color: BRAND_COLORS.deepForestGreen,
    categories: ['lifestyle', 'shopping', 'beauty'],
    icons: [
      {
        src: '/brand/customer/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/brand/customer/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/brand/customer/icon-512-maskable.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
