import type { NextRequest } from 'next/server';
import { forwardToBackendApi } from '@shyama/shared';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function handleProxy(request: NextRequest, context: RouteContext): Promise<Response> {
  const { path } = await context.params;
  return forwardToBackendApi({
    request,
    pathSegments: path,
    backendBaseUrl: process.env.BACKEND_API_URL ?? '',
    sessionCookieName: process.env.CUSTOMER_SESSION_COOKIE_NAME ?? 'shyama_customer_sid',
  });
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
