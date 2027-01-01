import {expect, test} from '@playwright/test';

const PLAYER = '[data-lesson-player][data-hydrated="true"]';
const RUNTIME = '.runtime-stage[data-animation-module]';

test.beforeEach(async ({context, page}) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('review:offline:initialized')) return;
    localStorage.clear(); sessionStorage.clear();
    sessionStorage.setItem('review:offline:initialized', 'true');
  });
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) return route.abort();
    if (url.pathname.startsWith('/_vercel/insights/')) return route.fulfill({status: 204});
    if (url.pathname === '/api/learning-events') return route.fulfill({status: 429,
      headers: {'Retry-After': '60'}, contentType: 'application/json', body: '{"ok":false}'});
    return route.continue();
  });
});

for (const path of ['/courses/5/4']) {
  test(`failed chunk prefetch is handled and online restores the active page: ${path}`, async ({page, context}) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(path);
    const player = page.locator(PLAYER);
    await expect(player).toHaveAttribute('data-current-page', '1');
    await expect(page.locator(RUNTIME)).toBeVisible();
    const failed = new Set<string>();
    page.on('requestfailed', request => {
      if (new URL(request.url()).pathname.startsWith('/_next/static/chunks/')) failed.add(request.url());
    });
    await context.setOffline(true);
    await page.getByRole('button', {name: 'Learn It', exact: true}).click();
    await expect.poll(() => failed.size).toBeGreaterThan(0);
    await expect(page.locator(RUNTIME)).toHaveCount(0);
    const animationId = await player.getAttribute('data-current-animation-id');
    const placement = await player.getAttribute('data-current-placement-id');
    await context.setOffline(false);
    await expect(page.locator(RUNTIME)).toHaveAttribute('data-animation-module', animationId!);
    await expect(player).toHaveAttribute('data-current-placement-id', placement!);
    expect(errors).toEqual([]);
  });
}

for (const path of ['/courses/3/2', '/courses/4/5']) {
  test(`online retries the failed source drawing without changing placement or Replay: ${path}`, async ({page, context}) => {
    await page.goto(path);
    const player = page.locator(PLAYER);
    await expect(page.locator('[data-canvas-status="ready"]')).toBeVisible();
    const failed: string[] = [];
    page.on('requestfailed', request => failed.push(request.url()));
    // Warm the renderer's code through the real navigation while holding its
    // drawing script. The separate cold-chunk case covers a missing module;
    // this case must reach the drawing loader before going offline.
    let holdingDrawing = true;
    const heldDrawing: import('@playwright/test').Route[] = [];
    await context.route('**/flash-assets/**', route => {
      if (holdingDrawing && route.request().resourceType() === 'script') {
        heldDrawing.push(route);
        return;
      }
      return route.continue();
    });
    await page.getByRole('button', {name: 'Learn It', exact: true}).click();
    await expect.poll(() => heldDrawing.length).toBeGreaterThan(0);
    await expect(page.locator(RUNTIME)).toBeVisible();
    await expect(page.locator('[data-canvas-status="loading"]')).toBeVisible();
    await context.setOffline(true);
    holdingDrawing = false;
    await Promise.all(heldDrawing.map(route => route.abort('internetdisconnected')));
    await expect(page.locator('[data-canvas-status="error"]')).toBeVisible();
    expect(failed.some(url => url.includes('/flash-assets/'))).toBe(true);
    const placement = await player.getAttribute('data-current-placement-id');
    const replayCounts = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage)
      .filter(([key]) => key.includes('audit:')).map(([key, value]) => [key, JSON.parse(value).replayCounts])));
    await context.setOffline(false);
    await expect(page.locator('[data-canvas-status="ready"]')).toBeVisible();
    await expect(player).toHaveAttribute('data-current-placement-id', placement!);
    expect(await page.evaluate(() => Object.fromEntries(Object.entries(localStorage)
      .filter(([key]) => key.includes('audit:')).map(([key, value]) => [key, JSON.parse(value).replayCounts])))).toEqual(replayCounts);
    await expect(page.locator('canvas[role="img"]')).toBeVisible();
  });
}

test('leaving a failed module before online preserves the returned runtime and progress', async ({page, context}) => {
  await page.goto('/courses/5/4');
  const player = page.locator(PLAYER);
  await expect(page.locator(RUNTIME)).toBeVisible();
  const initialId = await player.getAttribute('data-current-animation-id');
  await context.setOffline(true);
  await page.getByRole('button', {name: 'Learn It', exact: true}).click();
  await expect(page.locator(RUNTIME)).toHaveCount(0);
  await page.getByRole('button', {name: 'Introduction', exact: true}).click();
  await expect(page.locator(RUNTIME)).toHaveAttribute('data-animation-module', initialId!);
  await context.setOffline(false);
  await page.getByRole('button', {name: 'Replay', exact: true}).click();
  await expect(page.locator(RUNTIME)).toHaveAttribute('data-animation-module', initialId!);
  await expect(player).toHaveAttribute('data-current-page', '1');
});

for (const path of ['/courses/3/2', '/courses/4/5']) {
  test(`source-static quiz placement and Replay survive locale return with separate course progress: ${path}`, async ({page}) => {
    await page.goto(path);
    const player = page.locator(PLAYER);
    await expect(player).toHaveAttribute('data-hydrated', 'true');
    await page.getByRole('button', {name: 'Final Quiz', exact: true}).click();
    await expect(page.locator('[data-canvas-status="ready"]')).toBeVisible();
    const placement = await player.getAttribute('data-current-placement-id');
    await page.getByRole('button', {name: 'Replay', exact: true}).click();
    const progress = () => page.evaluate(id => Object.values(localStorage)
      .map(value => {try {return JSON.parse(value);} catch {return null;}})
      .find(value => value?.currentAnimationId === id), placement);
    await expect.poll(async () => (await progress())?.replayCounts?.[placement!]).toBe(1);
    await page.goto(`/es${path}`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(player).toHaveAttribute('data-current-placement-id', placement!);
    expect((await progress()).replayCounts[placement!]).toBe(1);
    const otherPath = path === '/courses/3/2' ? '/courses/4/5' : '/courses/3/2';
    await page.goto(`/es${otherPath}`);
    await expect(player).toHaveAttribute('data-current-page', '1');
    await expect(player).not.toHaveAttribute('data-current-placement-id', placement!);
    await page.goto(path);
    await expect(player).toHaveAttribute('data-current-placement-id', placement!);
    expect((await progress()).replayCounts[placement!]).toBe(1);
  });
}
