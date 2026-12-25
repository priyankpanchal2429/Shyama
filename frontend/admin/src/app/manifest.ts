import type { MetadataRoute } from 'next';
import { BRAND_COLORS, BRAND_METADATA } from '@shyama/shared';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND_METADATA.adminAppName,
    short_name: BRAND_METADATA.adminAppShortName,
    description:
      'Private business management application for Shyama Nails & Jewels appointments, jewellery inventory, pop-up events, and settings.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: BRAND_COLORS.softCream,
    theme_color: BRAND_COLORS.deepForestGreen,
    categories: ['business', 'productivity'],
    icons: [
      {
        src: '/brand/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/brand/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/brand/icon-512-maskable.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
