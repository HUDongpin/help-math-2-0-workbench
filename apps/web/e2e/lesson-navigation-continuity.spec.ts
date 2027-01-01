import {expect, test, type Page, type Route} from '@playwright/test';

const PLAYER = '[data-lesson-player="descriptor-driven-page-only-product-bridge"][data-hydrated="true"]';

function replayCount(page: Page, placementId: string) {
  return page.evaluate(id => JSON.parse(localStorage.getItem('helpmath:g5-l4:whole-lesson-audit:v1') ?? '{}')
    .replayCounts?.[id] ?? 0, placementId);
}

test.beforeEach(async ({page}) => {
  await page.addInitScript(() => {localStorage.clear(); sessionStorage.clear();});
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) return route.abort();
    if (url.pathname.startsWith('/_vercel/insights/')) return route.fulfill({status: 204});
    return route.continue();
  });
});

test('returning while a module loads preserves the current page through late resolution and Replay', async ({page}) => {
  await page.goto('/courses/5/4');
  const player = page.locator(PLAYER);
  await expect(player).toHaveAttribute('data-current-page', '1');
  const initialId = (await player.getAttribute('data-current-animation-id'))!;
  const initialPlacement = (await player.getAttribute('data-current-placement-id'))!;
  const currentRuntime = page.locator('.runtime-stage[data-animation-module]');
  await expect(currentRuntime).toHaveAttribute('data-animation-module', initialId);
  let held: Route | undefined;
  await page.route('**/_next/static/chunks/*.js', async route => {
    if (!held) {held = route; return;}
    await route.continue();
  });
  await page.getByRole('button', {name: 'Learn It', exact: true}).click();
  await expect(player).not.toHaveAttribute('data-current-animation-id', initialId);
  await expect.poll(() => Boolean(held)).toBe(true);
  await page.getByRole('button', {name: 'Introduction', exact: true}).click();
  await expect(player).toHaveAttribute('data-current-animation-id', initialId);
  await expect(currentRuntime).toHaveAttribute('data-animation-module', initialId);
  const response = page.waitForResponse(held!.request().url());
  await held!.continue();
  await (await response).finished();
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await expect(player).toHaveAttribute('data-current-page', '1');
  await expect(currentRuntime).toHaveAttribute('data-animation-module', initialId);
  await page.getByRole('button', {name: 'Replay', exact: true}).click();
  await expect.poll(() => replayCount(page, initialPlacement)).toBe(1);
  await expect(currentRuntime).toHaveAttribute('data-animation-module', initialId);
  await page.getByRole('button', {name: 'Next page', exact: true}).click();
  await expect(player).toHaveAttribute('data-current-page', '2');
  await page.getByRole('button', {name: '← Previous', exact: true}).click();
  await expect(player).toHaveAttribute('data-current-animation-id', initialId);
  await expect(player).toHaveAttribute('data-current-placement-id', initialPlacement);
  expect(await replayCount(page, initialPlacement)).toBe(1);
  await expect(currentRuntime).toHaveAttribute('data-animation-module', initialId);
});
