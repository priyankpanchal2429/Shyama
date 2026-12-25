import type { ApiErrorResponse } from '../types/api';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function buildProxyError(
  status: number,
  code: ApiErrorResponse['error']['code'],
  message: string
): Response {
  const body: ApiErrorResponse = {
    success: false,
    error: { code, message },
  };
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

function getExpectedOrigin(request: Request): string | null {
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!host) return null;
  const proto = request.headers.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

/**
 * Validates same-origin CSRF guarantees on state-changing requests.
 */
export function verifySameOriginCsrf(request: Request): boolean {
  if (!MUTATING_METHODS.has(request.method.toUpperCase())) {
    return true;
  }

  const expectedOrigin = getExpectedOrigin(request);
  if (!expectedOrigin) return false;

  const originHeader = request.headers.get('origin');
  if (originHeader) {
    return originHeader === expectedOrigin;
  }

  const refererHeader = request.headers.get('referer');
  if (refererHeader) {
    try {
      return new URL(refererHeader).origin === expectedOrigin;
    } catch {
      return false;
    }
  }

  return false;
}

/**
 * Extracts only the scoped session cookie for this application so customer
 * and admin sessions remain strictly isolated even on shared root domains.
 */
function filterIncomingCookies(cookieHeader: string | null, allowedCookieName: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .filter((part) => part.startsWith(`${allowedCookieName}=`));
  return parts.length > 0 ? parts.join('; ') : null;
}

/**
 * Rewrites backend Set-Cookie headers into first-party HttpOnly, SameSite=Lax cookies
 * bound to the current Next.js origin (works across Vercel previews & custom domains).
 */
function rewriteSetCookieForFirstParty(
  setCookieValue: string,
  allowedCookieName: string,
  isHttps: boolean
): string | null {
  const segments = setCookieValue.split(';').map((s) => s.trim());
  const firstSegment = segments[0];
  if (!firstSegment || !firstSegment.startsWith(`${allowedCookieName}=`)) {
    return null;
  }

  const filteredAttributes = segments
    .slice(1)
    .filter((attr) => {
      const lower = attr.toLowerCase();
      return (
        !lower.startsWith('domain=') &&
        !lower.startsWith('samesite=') &&
        lower !== 'secure' &&
        lower !== 'httponly' &&
        !lower.startsWith('path=')
      );
    });

  const enforced = [
    firstSegment,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    ...(isHttps ? ['Secure'] : []),
    ...filteredAttributes,
  ];

  return enforced.join('; ');
}

export interface BffProxyOptions {
  request: Request;
  pathSegments: string[];
  backendBaseUrl: string;
  sessionCookieName: string;
}

/**
 * Shared Next.js Route Handler BFF proxy bridging frontend requests to Fastify.
 * Enforces CSRF protection, isolates session cookies, and strips hop-by-hop headers.
 */
export async function forwardToBackendApi(options: BffProxyOptions): Promise<Response> {
  const { request, pathSegments, backendBaseUrl, sessionCookieName } = options;

  if (!verifySameOriginCsrf(request)) {
    return buildProxyError(403, 'CSRF_REJECTED', 'Cross-origin state-changing request rejected');
  }

  if (!backendBaseUrl) {
    return buildProxyError(503, 'SERVICE_UNAVAILABLE', 'Backend API URL is not configured');
  }

  const incomingUrl = new URL(request.url);
  const sanitizedBase = backendBaseUrl.replace(/\/+$/, '');
  const encodedPath = pathSegments.map((seg) => encodeURIComponent(seg)).join('/');
  const targetUrl = `${sanitizedBase}/api/v1/${encodedPath}${incomingUrl.search}`;

  const headers = new Headers();
  const contentType = request.headers.get('content-type');
  if (contentType) headers.set('content-type', contentType);
  const accept = request.headers.get('accept');
  if (accept) headers.set('accept', accept);

  const scopedCookie = filterIncomingCookies(request.headers.get('cookie'), sessionCookieName);
  if (scopedCookie) {
    headers.set('cookie', scopedCookie);
  }

  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) headers.set('x-forwarded-for', forwardedFor);

  const method = request.method.toUpperCase();
  const hasBody = method !== 'GET' && method !== 'HEAD';
  const body = hasBody ? await request.arrayBuffer() : undefined;

  let backendResponse: Response;
  try {
    backendResponse = await fetch(targetUrl, {
      method,
      headers,
      body,
      redirect: 'manual',
    });
  } catch {
    return buildProxyError(503, 'SERVICE_UNAVAILABLE', 'Unable to reach backend API service');
  }

  const responseHeaders = new Headers();
  const backendContentType = backendResponse.headers.get('content-type');
  if (backendContentType) {
    responseHeaders.set('content-type', backendContentType);
  }
  responseHeaders.set('cache-control', 'no-store');

  const isHttps =
    (request.headers.get('x-forwarded-proto') ?? incomingUrl.protocol.replace(':', '')) === 'https';

  const getSetCookie = (backendResponse.headers as Headers & { getSetCookie?: () => string[] })
    .getSetCookie;
  const rawSetCookies = typeof getSetCookie === 'function' ? getSetCookie.call(backendResponse.headers) : [];
  for (const cookieStr of rawSetCookies) {
    const rewritten = rewriteSetCookieForFirstParty(cookieStr, sessionCookieName, isHttps);
    if (rewritten) {
      responseHeaders.append('set-cookie', rewritten);
    }
  }

  const responseBody = await backendResponse.arrayBuffer();
  return new Response(responseBody, {
    status: backendResponse.status,
    headers: responseHeaders,
  });
}
