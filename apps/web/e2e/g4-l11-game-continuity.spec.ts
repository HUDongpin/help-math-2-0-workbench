import { expect, test, type Page } from '@playwright/test';
const PLAYER = '[data-lesson-player][data-hydrated="true"]';
test.beforeEach(async ({ context }) => { await context.route('**/*', r => { const u = new URL(r.request().url()); if (!['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname))
    return r.abort(); if (u.pathname.startsWith('/_vercel/insights/'))
    return r.fulfill({ status: 204 }); if (u.pathname === '/api/learning-events')
    return r.fulfill({ status: 429, headers: { 'Retry-After': '60' }, body: '{"ok":false}' }); return r.continue(); }); });
async function game(page: Page) { await page.goto('/courses/4/11'); const p = page.locator(PLAYER); await expect(p).toBeVisible(); const target = p.locator('button[data-animation-id="course-g04-l11-gs-003"]').first(); if (!await target.isVisible())
    await page.getByRole('button', { name: 'All pages', exact: true }).first().click(); await target.click(); const g = page.locator('.course-g04-l11-gs003-activity'); await expect(g).toBeVisible(); return g; }
test('matching game waits for six pairs before lesson completion', async ({ page }) => { const g = await game(page); const complete = page.locator('[data-runtime-playback-complete]'); await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'false'); await g.getByRole('button', { name: 'Choose a level', exact: true }).click(); await g.getByRole('button', { name: 'Start', exact: true }).click(); const ids = await g.locator('[data-pair-id]').evaluateAll(nodes => [...new Set(nodes.map(n => n.getAttribute('data-pair-id')))]); for (const id of ids) {
    for (const card of await g.locator(`[data-pair-id="${id}"]`).all())
        await card.click();
} await expect(g.getByRole('status')).toContainText('Level complete'); await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'true'); await page.getByRole('button', { name: 'Replay', exact: true }).first().click(); await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'false'); });
test('matching game controls cannot change an unfinished attempt while paused', async ({ page }) => { const g = await game(page); await g.getByRole('button', { name: 'Choose a level', exact: true }).click(); await g.getByRole('button', { name: 'Start', exact: true }).click(); await g.locator('.gs003-card').first().press('Enter'); await expect(g.locator('.gs003-card').first()).toHaveAttribute('aria-pressed', 'true'); await page.getByRole('button', { name: 'Pause animation', exact: true }).click(); await expect(g.locator('.gs003-card').first()).toBeDisabled(); await expect(g.getByRole('button', { name: 'Change level', exact: true })).toBeDisabled(); await page.getByRole('button', { name: 'Play animation', exact: true }).click(); await expect(g.locator('.gs003-card').first()).toHaveAttribute('aria-pressed', 'true'); await expect(g.locator('.gs003-card').first()).toBeEnabled(); });
test('repeat directions owns keyboard focus and prevents background card input', async ({ page }) => { const g = await game(page); await g.getByRole('button', { name: 'Choose a level', exact: true }).click(); await g.getByRole('button', { name: 'Start', exact: true }).click(); const repeat = g.getByRole('button', { name: 'Repeat Directions', exact: true }); await repeat.press('Enter'); const dialog = g.getByRole('dialog'); await expect(dialog).toBeVisible(); await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toBeFocused(); await page.keyboard.press('Tab'); await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toBeFocused(); await expect(g.locator('.gs003-card').first()).toBeDisabled(); await page.keyboard.press('Escape'); await expect(dialog).toHaveCount(0); await expect(repeat).toBeFocused(); });
test('point-entry controls preserve unfinished coordinates while paused', async ({ page }) => {
    await page.goto('/courses/4/11');
    const p = page.locator(PLAYER);
    await expect(p).toBeVisible();
    const t = p.locator('button[data-animation-id="course-g04-l11-ti-004"]').first();
    if (!await t.isVisible())
        await page.getByRole('button', { name: 'All pages', exact: true }).first().click();
    await t.click();
    const entry = page.locator('.course-g04-l11-ti004-entry');
    await expect(entry).toBeVisible();
    await entry.getByRole('button', { name: 'Select point A', exact: true }).click();
    await entry.locator('#ti004-x').fill('3');
    await page.getByRole('button', { name: 'Pause animation', exact: true }).click();
    await expect(entry.locator('#ti004-x')).toBeDisabled();
    await expect(entry.locator('#ti004-y')).toBeDisabled();
    await expect(entry.locator('.course-g04-l11-ti004-grid-wrap>button').first()).toBeDisabled();
    await page.getByRole('button', { name: 'Play animation', exact: true }).click();
    await expect(entry.locator('#ti004-x')).toHaveValue('3');
    await expect(entry.locator('#ti004-x')).toBeEnabled();
});
async function pointEntry(page: Page) {
    await page.goto('/courses/4/11');
    const p = page.locator(PLAYER);
    await expect(p).toBeVisible();
    const t = p.locator('button[data-animation-id="course-g04-l11-ti-004"]').first();
    if (!await t.isVisible())
        await page.getByRole('button', { name: 'All pages', exact: true }).first().click();
    await t.click();
    const entry = page.locator('.course-g04-l11-ti004-entry');
    await expect(entry).toBeVisible();
    return entry;
}
test('point-entry rejects unsupported typing and paste without crashing the lesson', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    const entry = await pointEntry(page);
    await entry.getByRole('button', { name: 'Select point A', exact: true }).click();
    const x = entry.locator('#ti004-x');
    await x.fill('3');
    await x.pressSequentially('x');
    await expect(x).toHaveValue('3');
    await x.fill('x');
    await expect(x).toHaveValue('3');
    await x.fill('11');
    await expect(x).toHaveValue('3');
    await x.fill('');
    await expect(x).toHaveValue('');
    await x.fill('10');
    await expect(x).toHaveValue('10');
    expect(errors).toEqual([]);
    await expect(page.locator(PLAYER)).toBeVisible();
});
test('point-entry help owns keyboard focus and Escape returns to the interrupted input', async ({ page }) => {
    const entry = await pointEntry(page);
    await entry.getByRole('button', { name: 'Select point A', exact: true }).click();
    await entry.locator('#ti004-x').fill('3');
    const help = entry.getByRole('button', { name: 'Need More Help', exact: true });
    await help.press('Enter');
    const dialog = entry.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const close = dialog.getByRole('button', { name: 'Close help', exact: true });
    await expect(close).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(close).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(help).toBeFocused();
    await expect(entry.locator('#ti004-x')).toHaveValue('3');
});
test('term-matching accepts keyboard selection under reduced motion and holds it during Pause', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('/courses/4/11');
    const p = page.locator(PLAYER);
    await expect(p).toBeVisible();
    const t = p.locator('button[data-animation-id="course-g04-l11-ti-002"]').first();
    if (!await t.isVisible())
        await page.getByRole('button', { name: 'All pages', exact: true }).first().click();
    await t.click();
    const matching = page.locator('.course-g04-l11-ti002-matching');
    const term = matching.locator('.course-g04-l11-ti002-terms button').first();
    await expect(term).toBeEnabled();
    await term.press('Enter');
    await expect(term).toHaveAttribute('aria-pressed', 'true');
    expect(errors).toEqual([]);
    await page.getByRole('button', { name: 'Pause animation', exact: true }).click();
    await expect(term).toBeDisabled();
    await page.getByRole('button', { name: 'Play animation', exact: true }).click();
    await expect(term).toHaveAttribute('aria-pressed', 'true');
});
test('term-matching waits for feedback Finish before lesson completion', async ({ page }) => {
    await page.goto('/courses/4/11');
    const p = page.locator(PLAYER);
    await expect(p).toBeVisible();
    const t = p.locator('button[data-animation-id="course-g04-l11-ti-002"]').first();
    if (!await t.isVisible())
        await page.getByRole('button', { name: 'All pages', exact: true }).first().click();
    await t.click();
    const m = page.locator('.course-g04-l11-ti002-matching');
    const complete = page.locator('[data-runtime-playback-complete]');
    await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'false');
    for (const [term, row] of [['coordinate grid', 3], ['coordinates', 1], ['plot', 2], ['x-axis', 5], ['y-axis', 4]] as const) {
        await m.locator('.course-g04-l11-ti002-terms').getByRole('button', { name: term, exact: true }).press('Enter');
        await m.locator('.course-g04-l11-ti002-targets article').nth(row - 1).getByRole('button', { name: 'Choose this definition', exact: true }).press('Enter');
        await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'false');
        await m.locator('[role="alert"] button').press('Enter');
    }
    await expect(m.locator('.course-g04-l11-ti002-complete')).toBeVisible();
    await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'true');
    await page.getByRole('button', { name: 'Replay', exact: true }).first().click();
    await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'false');
    await expect(m.locator('.course-g04-l11-ti002-terms button').first()).toBeEnabled();
});
test('mobile matching game supports keyboard feedback at both source levels without horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const g = await game(page);
    await g.getByRole('button', { name: 'Choose a level', exact: true }).press('Enter');
    await g.getByRole('button', { name: 'Level 2', exact: true }).press('Enter');
    await g.getByRole('button', { name: 'Start', exact: true }).press('Enter');
    const cards = g.locator('.gs003-card');
    await cards.nth(0).press('Enter');
    await cards.nth(2).press('Enter');
    await expect(g.locator('.gs003-feedback')).toHaveAttribute('data-feedback', 'incorrect');
    await expect(g.locator('.gs003-score strong')).toHaveText('-2');
    await cards.nth(0).press('Enter');
    await cards.nth(1).press('Enter');
    await expect(g.locator('.gs003-feedback')).toHaveAttribute('data-feedback', 'correct');
    await expect(g.locator('.gs003-score strong')).toHaveText('8');
    await expect(g.locator('.gs003-progress strong')).toHaveText('1/6');
    const dimensions = await g.evaluate(el => ({ width: el.getBoundingClientRect().width, scrollWidth: el.scrollWidth, viewport: innerWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(Math.ceil(dimensions.width));
    expect(dimensions.width).toBeLessThanOrEqual(dimensions.viewport);
    await g.getByRole('button', { name: 'Repeat Directions', exact: true }).press('Enter');
    const dialog = g.getByRole('dialog');
    await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(g.locator('.gs003-score strong')).toHaveText('8');
});
test('point-entry Replay returns to an enabled reduced-motion question and mobile wrong-answer feedback', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const entry = await pointEntry(page);
    await entry.getByRole('button', { name: 'Select point A', exact: true }).press('Enter');
    await entry.locator('#ti004-x').fill('0');
    await entry.locator('#ti004-y').fill('0');
    await entry.getByRole('button', { name: 'Done — check answer', exact: true }).press('Enter');
    await expect(entry.getByRole('alert')).toContainText('Try again');
    await entry.getByRole('button', { name: 'Continue', exact: true }).press('Enter');
    await expect(entry.locator('#ti004-x')).toBeEnabled();
    await page.getByRole('button', { name: 'Replay', exact: true }).first().click();
    await expect(entry.getByRole('button', { name: 'Select point A', exact: true })).toBeEnabled();
    await expect(entry.locator('#ti004-x')).toHaveValue('');
    const dimensions = await entry.evaluate(el => ({ width: el.getBoundingClientRect().width, scrollWidth: el.scrollWidth, viewport: innerWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(Math.ceil(dimensions.width));
    expect(dimensions.width).toBeLessThanOrEqual(dimensions.viewport);
});
test('locale route change during an unfinished game follows the existing page-position contract', async ({ page }) => {
    const g = await game(page);
    await g.getByRole('button', { name: 'Choose a level', exact: true }).click();
    await g.getByRole('button', { name: 'Start', exact: true }).click();
    await g.locator('.gs003-card').first().press('Enter');
    const placement = await page.locator(PLAYER).getAttribute('data-current-placement-id');
    await page.goto('/es/courses/4/11?mode=focus');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.locator(PLAYER)).toHaveAttribute('data-current-placement-id', placement!);
    await expect(g.getByRole('button', { name: 'Elegir nivel', exact: true })).toBeVisible();
    await expect(g.locator('.gs003-score strong')).toHaveText('0');
    await expect(page.locator('[data-runtime-playback-complete]')).toHaveAttribute('data-runtime-playback-complete', 'false');
});
test('locale route change cancels unfinished practice feedback without completing the new attempt', async ({ page }) => {
    await page.goto('/courses/4/10');
    const p = page.locator(PLAYER);
    await expect(p).toBeVisible();
    const t = p.locator('button[data-animation-id="course-g04-l10-in-008"]').first();
    if (!await t.isVisible())
        await page.getByRole('button', { name: 'All pages', exact: true }).first().click();
    await t.click();
    await expect(page.locator('[data-canvas-status="ready"]')).toBeVisible();
    await page.locator('[aria-label="Source answer handlers"] [data-source-instance="AnsBtn1"]').click();
    await expect(page.locator('[data-practice-phase]')).toHaveAttribute('data-practice-phase', 'wrong-playing');
    const placement = await p.getAttribute('data-current-placement-id');
    await page.goto('/es/courses/4/10?mode=focus');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(p).toHaveAttribute('data-current-placement-id', placement!);
    await expect(page.locator('[data-practice-phase]')).toHaveAttribute('data-practice-phase', 'idle');
    await page.waitForTimeout(2100);
    await expect(page.locator('[data-practice-phase]')).toHaveAttribute('data-practice-phase', 'idle');
    await expect(page.locator('[data-runtime-playback-complete]')).toHaveAttribute('data-runtime-playback-complete', 'false');
});
test('normal motion reaches point-entry question and Pause holds an unfinished field', async ({ page }) => {
    test.setTimeout(60000);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const entry = await pointEntry(page);
    const point = entry.getByRole('button', { name: 'Select point A', exact: true });
    await expect(point).toBeDisabled();
    await expect(point).toBeEnabled({ timeout: 30000 });
    await point.click();
    await entry.locator('#ti004-x').fill('3');
    await page.getByRole('button', { name: 'Pause animation', exact: true }).click();
    await expect(entry.locator('#ti004-x')).toBeDisabled();
    await page.getByRole('button', { name: 'Play animation', exact: true }).click();
    await expect(entry.locator('#ti004-x')).toHaveValue('3');
});
test('normal motion blocks premature term input and reaches the matching question before completion', async ({ page }) => {
    test.setTimeout(60000);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/courses/4/11');
    const p = page.locator(PLAYER);
    await expect(p).toBeVisible();
    const t = p.locator('button[data-animation-id="course-g04-l11-ti-002"]').first();
    if (!await t.isVisible())
        await page.getByRole('button', { name: 'All pages', exact: true }).first().click();
    await t.click();
    const m = page.locator('.course-g04-l11-ti002-matching');
    const term = m.locator('.course-g04-l11-ti002-terms button').first();
    await expect(term).toBeDisabled();
    await expect(term).toBeEnabled({ timeout: 30000 });
    await term.press('Enter');
    await page.getByRole('button', { name: 'Pause animation', exact: true }).click();
    await expect(term).toBeDisabled();
    await page.getByRole('button', { name: 'Play animation', exact: true }).click();
    await expect(term).toHaveAttribute('aria-pressed', 'true');
    await page.waitForTimeout(2100);
    await expect(page.locator('[data-runtime-playback-complete]')).toHaveAttribute('data-runtime-playback-complete', 'false');
});
