import assert from 'node:assert/strict';
import test from 'node:test';
import { forwardToBackendApi, verifySameOriginCsrf } from './bff-proxy';

test('verifySameOriginCsrf allows GET and same-origin POST, rejects cross-origin POST', () => {
  const getReq = new Request('https://www.shyamanailsandjewels.com/api/v1/products', {
    method: 'GET',
  });
  assert.equal(verifySameOriginCsrf(getReq), true);

  const sameOriginPost = new Request('https://www.shyamanailsandjewels.com/api/v1/auth/login', {
    method: 'POST',
    headers: {
      host: 'www.shyamanailsandjewels.com',
      'x-forwarded-proto': 'https',
      origin: 'https://www.shyamanailsandjewels.com',
    },
  });
  assert.equal(verifySameOriginCsrf(sameOriginPost), true);

  const crossOriginPost = new Request('https://www.shyamanailsandjewels.com/api/v1/auth/login', {
    method: 'POST',
    headers: {
      host: 'www.shyamanailsandjewels.com',
      'x-forwarded-proto': 'https',
      origin: 'https://evil.example.com',
    },
  });
  assert.equal(verifySameOriginCsrf(crossOriginPost), false);
});

test('forwardToBackendApi returns 403 CSRF_REJECTED on cross-origin mutation', async () => {
  const req = new Request('https://admin.shyamanailsandjewels.com/api/v1/inventory', {
    method: 'POST',
    headers: {
      host: 'admin.shyamanailsandjewels.com',
      'x-forwarded-proto': 'https',
      origin: 'https://attacker.example',
    },
  });

  const res = await forwardToBackendApi({
    request: req,
    pathSegments: ['inventory'],
    backendBaseUrl: 'http://localhost:4000',
    sessionCookieName: 'shyama_admin_sid',
  });

  assert.equal(res.status, 403);
  const body = (await res.json()) as { success: boolean; error: { code: string } };
  assert.equal(body.success, false);
  assert.equal(body.error.code, 'CSRF_REJECTED');
});
