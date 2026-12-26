import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { BRAND_COLORS, BRAND_METADATA } from '@shyama/shared';

export const dynamic = 'force-dynamic';

export function GET(request: NextRequest) {
  const host = (request.headers.get('host') ?? '').toLowerCase();
  const isSubdomainAdmin =
    request.headers.get('x-shyama-host-mode') === 'admin' || host.startsWith('admin.');
  const baseScope = isSubdomainAdmin ? '/' : '/admin';

  return NextResponse.json(
    {
      id: baseScope,
      name: BRAND_METADATA.adminAppName,
      short_name: BRAND_METADATA.adminAppShortName,
      description:
        'Private operational console for Shyama Nails & Jewels appointments, inventory, pop-up events, and settings.',
      start_url: baseScope,
      scope: baseScope,
      display: 'standalone',
      orientation: 'any',
      background_color: BRAND_COLORS.softCream,
      theme_color: BRAND_COLORS.deepForestGreen,
      categories: ['business', 'productivity'],
      icons: [
        {
          src: '/brand/admin/icon-192.png',
          sizes: '192x192',
          type: 'image/png',
        },
        {
          src: '/brand/admin/icon-512.png',
          sizes: '512x512',
          type: 'image/png',
        },
        {
          src: '/brand/admin/icon-512-maskable.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
    {
      headers: {
        'content-type': 'application/manifest+json; charset=utf-8',
        'cache-control': 'no-store',
      },
    }
  );
}
