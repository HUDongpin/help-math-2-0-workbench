import {expect, test} from '@playwright/test';

// This checks actual browser module evaluation and lesson loading. It does
// not claim Flash fidelity, listening acceptance or provider integration.
for (const [grade, lesson, firstAnimation] of [
  [4, 3, 'course-g04-l03-ir-001-341242cc'],
  [4, 5, 'course-g04-l05-ir-001'],
  [4, 11, 'course-g04-l11-ir-001'],
] as const) {
  test(`G${grade} L${lesson} evaluates renderer modules without shadowing webpack runtime globals`, async ({page}) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) return route.abort();
      if (url.pathname === '/api/learning-events') return route.fulfill({status: 204});
      return route.continue();
    });
    const response = await page.goto(`/courses/${grade}/${lesson}?mode=focus`);
    expect(response?.status()).toBe(200);
    const player = page.locator('[data-lesson-player][data-current-animation-id]').first();
    await expect(player).toHaveAttribute('data-hydrated', 'true');
    await expect(player).toHaveAttribute('data-current-animation-id', firstAnimation);
    await expect(page.getByText('This lesson module is unavailable.', {exact: true})).toHaveCount(0);
    if (lesson === 5) {
      await expect(page.locator(`canvas[data-course-canvas="${firstAnimation}"]`)).toBeVisible();
    }
    await page.evaluate(() => new Promise<void>(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    expect(errors).toEqual([]);
  });
}
