import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

const SKIP_PREFIXES = ['/api/', '/_next/', '/brand/', '/images/', '/admin'];

/**
 * Supports running both Customer and Admin PWAs from one unified Next.js deployment:
 * - On single-domain previews (e.g. *.vercel.app), Customer is at / and Admin is at /admin.
 * - On admin.* custom subdomains (e.g. admin.shyamanailsandjewels.com), requests rewrite seamlessly to /admin/*.
 */
export function middleware(request: NextRequest) {
  const host = (request.headers.get('host') ?? '').toLowerCase();
  if (!host.startsWith('admin.')) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;

  if (pathname === '/manifest.webmanifest') {
    const url = request.nextUrl.clone();
    url.pathname = '/admin/manifest.webmanifest';
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-shyama-host-mode', 'admin');
    return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
  }

  if (pathname === '/sw.js') {
    const url = request.nextUrl.clone();
    url.pathname = '/admin/sw.js';
    return NextResponse.rewrite(url);
  }

  if (SKIP_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = pathname === '/' ? '/admin' : `/admin${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
