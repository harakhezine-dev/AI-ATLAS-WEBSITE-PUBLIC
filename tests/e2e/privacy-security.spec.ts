import { test, expect } from '@playwright/test';

const KEY_ROUTES = ['/', '/my/', '/tools/', '/compare/', '/pricing/'];

test('Key routes make no third-party network requests', async ({ page }) => {
  for (const route of KEY_ROUTES) {
    const externalRequests = new Set<string>();
    let allowedOrigin = '';

    page.on('request', (request) => {
      const requestUrl = request.url();
      if (!/^https?:\/\//i.test(requestUrl) || !allowedOrigin) return;
      const origin = new URL(requestUrl).origin;
      if (origin !== allowedOrigin) externalRequests.add(origin);
    });

    const response = await page.goto(route, { waitUntil: 'networkidle' });
    expect(response?.status(), route + ' HTTP status').toBe(200);
    allowedOrigin = new URL(page.url()).origin;
    await page.reload({ waitUntil: 'networkidle' });

    expect(
      [...externalRequests],
      'Unexpected third-party requests on ' + route
    ).toEqual([]);

    page.removeAllListeners('request');
  }
});
