import { expect, test, type Page } from '@playwright/test';
const PLAYER = '[data-learning-event-status][data-hydrated="true"]';
const PREFIX = 'helpmath:learning-event-outbox:v1:event:';
test.beforeEach(async ({ context }) => { await context.route('**/*', r => { const u = new URL(r.request().url()); if (!['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname))
    return r.abort(); if (u.pathname.startsWith('/_vercel/insights/'))
    return r.fulfill({ status: 204 }); if (u.pathname === '/api/learning-events')
    return r.fulfill({ status: 429, headers: { 'Retry-After': '60' }, body: '{"ok":false}' }); return r.continue(); }); });
async function slots(page: Page) { return page.evaluate(prefix => Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith(prefix)).map(k => [k, localStorage.getItem(k)])), PREFIX); }
test('native storage quota retains queued UUIDs and recorder recovers after isolated padding removal', async ({ page }) => {
    await page.goto('/courses/4/3');
    await expect(page.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'queued');
    const before = await slots(page);
    expect(Object.keys(before).length).toBeGreaterThanOrEqual(2);
    const full = await page.evaluate(() => { let n = 0, lastName = ''; for (const size of [250000, 1024, 64, 1]) {
        const value = 'x'.repeat(size);
        for (let i = 0; i < 30000; i++) {
            try {
                localStorage.setItem(`review:quota:${n++}`, value);
            }
            catch (error) {
                lastName = (error as DOMException).name;
                break;
            }
        }
    } return { lastName, n }; });
    expect(full.lastName).toBe('QuotaExceededError');
    await page.getByRole('button', { name: 'Next page', exact: true }).click();
    await expect(page.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'error');
    const retained = await slots(page);
    for (const [key, value] of Object.entries(before))
        expect(retained[key]).toBe(value);
    await page.evaluate(() => { for (const key of Object.keys(localStorage))
        if (key.startsWith('review:quota:'))
            localStorage.removeItem(key); });
    await page.getByRole('button', { name: 'Next page', exact: true }).click();
    await expect(page.locator(PLAYER)).toHaveAttribute('data-learning-event-status', 'queued');
    const after = await slots(page);
    expect(Object.keys(after).length).toBeGreaterThan(Object.keys(before).length);
    for (const [key, value] of Object.entries(before))
        expect(after[key]).toBe(value);
});
