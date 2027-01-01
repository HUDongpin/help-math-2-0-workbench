import {expect, test} from '@playwright/test';

test('production denies auth and forensic routes even with synthetic session credentials', async ({request}) => {
  const headers = {Cookie: '__session=synthetic-review-invalid', Authorization: 'Bearer synthetic-review-invalid'};
  for (const path of ['/account', '/es/account', '/sign-in', '/es/sign-in', '/sign-up', '/es/sign-up',
    '/sign-in/continue', '/es/sign-up/continue', '/api/auth/session', '/api/auth/session/extra',
    '/api/reference/course-g04-l03-ir-001', '/api/ruffle/ruffle.js']) {
    const response = await request.get(path, {headers, maxRedirects: 0});
    expect(response.status(), path).toBe(404);
    expect(await response.text(), path).not.toContain('synthetic-review-invalid');
    if (path === '/api/auth/session') {
      expect(response.headers()['cache-control']).toContain('no-store');
      expect(response.headers()['x-robots-tag']).toContain('noindex');
    }
  }
});
