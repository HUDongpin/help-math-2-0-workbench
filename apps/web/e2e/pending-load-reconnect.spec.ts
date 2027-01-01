import { expect, test, type Route } from '@playwright/test';
const PLAYER = '[data-lesson-player][data-hydrated="true"]';
test.beforeEach(async ({ context, page }) => {
    await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); (window as unknown as {
        reviewOnlineEvents: number;
    }).reviewOnlineEvents = 0; window.addEventListener('online', () => { (window as unknown as {
        reviewOnlineEvents: number;
    }).reviewOnlineEvents++; }); });
    await context.route('**/*', r => { const u = new URL(r.request().url()); if (!['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname))
        return r.abort(); if (u.pathname.startsWith('/_vercel/insights/'))
        return r.fulfill({ status: 204 }); if (u.pathname === '/api/learning-events')
        return r.fulfill({ status: 429, headers: { 'Retry-After': '60' }, body: '{"ok":false}' }); return r.continue(); });
});
for (const { path, asset, ready } of [
    { path: '/courses/5/4', asset: '**/_next/static/chunks/**', ready: '.runtime-stage[data-animation-module]' },
    { path: '/courses/3/2', asset: '**/flash-assets/**', ready: '[data-canvas-status="ready"]' },
])
    test(`online before a pending asset fails recovers without another event: ${path}`, async ({ page, context }) => {
        await page.goto(path);
        await expect(page.locator(PLAYER)).toBeVisible();
        await expect(page.locator(ready)).toBeVisible();
        let holding = true;
        const held: Route[] = [];
        await context.route(asset, async (r) => { if (holding) {
            held.push(r);
            return;
        } return r.continue(); });
        await page.getByRole('button', { name: 'Learn It', exact: true }).click();
        await expect.poll(() => held.length).toBeGreaterThan(0);
        const placement = await page.locator(PLAYER).getAttribute('data-current-placement-id');
        await context.setOffline(true);
        await context.setOffline(false);
        await expect.poll(() => page.evaluate(() => (window as unknown as {
            reviewOnlineEvents: number;
        }).reviewOnlineEvents)).toBe(1);
        holding = false;
        await Promise.all(held.map(r => r.abort('failed')));
        await expect(page.locator(ready)).toBeVisible();
        await expect(page.locator(PLAYER)).toHaveAttribute('data-current-placement-id', placement!);
    });
test('a pending drawing failure consumes reconnect once without an automatic retry loop', async ({ page, context }) => {
    await page.goto('/courses/3/2');
    await expect(page.locator('[data-canvas-status="ready"]')).toBeVisible();
    let first: Route | undefined;
    let attempts = 0;
    await context.route('**/flash-assets/**', async (r) => { attempts++; if (!first) {
        first = r;
        return;
    } await r.abort('failed'); });
    await page.getByRole('button', { name: 'Learn It', exact: true }).click();
    await expect.poll(() => attempts).toBe(1);
    await context.setOffline(true);
    await context.setOffline(false);
    await expect.poll(() => page.evaluate(() => (window as unknown as {
        reviewOnlineEvents: number;
    }).reviewOnlineEvents)).toBe(1);
    await first!.abort('failed');
    await expect(page.locator('[data-canvas-status="error"]')).toBeVisible();
    await expect.poll(() => attempts).toBe(2);
    await page.waitForTimeout(500);
    expect(attempts).toBe(2);
});
test('leaving a pending module before its late failure preserves the replacement runtime', async ({ page, context }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('/courses/5/4');
    await expect(page.locator('.runtime-stage[data-animation-module]')).toBeVisible();
    const initial = await page.locator(PLAYER).getAttribute('data-current-animation-id');
    let holding = true;
    const held: Route[] = [];
    await context.route('**/_next/static/chunks/**', async (r) => { if (holding) {
        held.push(r);
        return;
    } return r.continue(); });
    await page.getByRole('button', { name: 'Learn It', exact: true }).click();
    await expect.poll(() => held.length).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Introduction', exact: true }).click();
    await expect(page.locator('.runtime-stage[data-animation-module]')).toHaveAttribute('data-animation-module', initial!);
    await context.setOffline(true);
    await context.setOffline(false);
    await expect.poll(() => page.evaluate(() => (window as unknown as {
        reviewOnlineEvents: number;
    }).reviewOnlineEvents)).toBe(1);
    holding = false;
    await Promise.all(held.map(r => r.abort('failed')));
    await page.waitForTimeout(300);
    await expect(page.locator('.runtime-stage[data-animation-module]')).toHaveAttribute('data-animation-module', initial!);
    await expect(page.locator(PLAYER)).toHaveAttribute('data-current-page', '1');
    expect(errors).toEqual([]);
});
