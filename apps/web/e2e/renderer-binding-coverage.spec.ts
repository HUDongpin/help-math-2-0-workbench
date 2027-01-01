import {expect, test} from '@playwright/test';

// Actual supported lesson navigation for every repaired renderer binding.
// Source pixels, Flash fidelity and listening acceptance remain separate gates.
const repaired = [
  [4, 5, "course-g04-l05-fq-001"],
  [4, 5, "course-g04-l05-fq-003"],
  [4, 5, "course-g04-l05-gs-002"],
  [4, 5, "course-g04-l05-in-002"],
  [4, 5, "course-g04-l05-in-003"],
  [4, 5, "course-g04-l05-in-004"],
  [4, 5, "course-g04-l05-in-005"],
  [4, 5, "course-g04-l05-in-006"],
  [4, 5, "course-g04-l05-in-007"],
  [4, 5, "course-g04-l05-in-008"],
  [4, 5, "course-g04-l05-in-009"],
  [4, 5, "course-g04-l05-in-010"],
  [4, 5, "course-g04-l05-in-011"],
  [4, 5, "course-g04-l05-in-012"],
  [4, 5, "course-g04-l05-in-014"],
  [4, 5, "course-g04-l05-in-015"],
  [4, 5, "course-g04-l05-in-016"],
  [4, 5, "course-g04-l05-in-017"],
  [4, 5, "course-g04-l05-in-018"],
  [4, 5, "course-g04-l05-in-019"],
  [4, 5, "course-g04-l05-ir-001"],
  [4, 5, "course-g04-l05-rw-003"],
  [4, 5, "course-g04-l05-rw-004"],
  [4, 5, "course-g04-l05-ti-003"],
  [4, 5, "course-g04-l05-ti-004"],
  [4, 5, "course-g04-l05-ti-005"],
  [4, 5, "course-g04-l05-ti-006"],
  [4, 5, "course-g04-l05-ts-002"],
  [4, 5, "course-g04-l05-ts-003"],
  [4, 5, "course-g04-l05-ts-004"],
  [4, 5, "course-g04-l05-ts-005"],
  [4, 5, "course-g04-l05-ts-006"],
  [4, 5, "course-g04-l05-ts-007"],
  [4, 5, "course-g04-l05-ts-008"],
  [4, 5, "course-g04-l05-vb-002"],
  [4, 5, "course-g04-l05-vb-003"],
  [4, 5, "course-g04-l05-vb-004"],
  [4, 5, "course-g04-l05-vb-005"],
  [4, 5, "course-g04-l05-vb-006"],
  [4, 5, "course-g04-l05-vb-007"],
  [4, 5, "course-g04-l05-vb-009"],
  [4, 5, "course-g04-l05-vb-010"],
  [4, 5, "course-g04-l05-vb-011"],
  [4, 5, "course-g04-l05-vb-012"],
  [4, 5, "course-g04-l05-vb-013"],
  [4, 5, "course-g04-l05-vb-014"],
  [4, 5, "course-g04-l05-vb-015"],
  [4, 11, 'course-g04-l11-ts-002'],
  [5, 4, 'course-g05-l04-fq-001'],
] as const;

for (const [grade, lesson, animationId] of repaired) {
  test(`${animationId} evaluates through its supported lesson host`, async ({page}) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) return route.abort();
      if (url.pathname === '/api/learning-events') return route.fulfill({status: 204});
      if (url.pathname.startsWith('/_vercel/insights/')) return route.fulfill({status: 204});
      return route.continue();
    });
    const response = await page.goto(`/courses/${grade}/${lesson}?mode=focus`);
    expect(response?.status()).toBe(200);
    const player = page.locator('[data-lesson-player][data-hydrated="true"]');
    await expect(player).toBeVisible();
    await page.locator('[data-course-map-trigger]:visible').click();
    const target = page.locator(`.lesson-shell2__side-panel--map button[data-animation-id="${animationId}"]`).first();
    await expect(target).toBeVisible();
    await target.click();
    await expect(player).toHaveAttribute('data-current-animation-id', animationId);
    const runtime = page.locator(`.runtime-stage[data-animation-module="${animationId}"]`);
    await expect(runtime).toBeVisible();
    await expect(page.getByText('This lesson module is unavailable.', {exact: true})).toHaveCount(0);
    if (lesson === 5) {
      await expect(runtime.locator('[data-canvas-status="ready"]')).toBeVisible();
      await expect(runtime.locator('canvas')).toBeVisible();
    } else {
      await expect(runtime.locator(`[data-animation-id="${animationId}"]`)).toBeVisible();
    }
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    expect(errors).toEqual([]);
  });
}
