import {expect, test as base} from '@playwright/test';
import {startPageCompanionFixture} from './fixtures/page-companion-binding-server';

const test = base.extend<{fixtureOrigin: string}>({fixtureOrigin: async ({}, provide) => {
  const fixture = await startPageCompanionFixture(process.env.HELP_MATH_REVIEW_PORTAL_BEFORE_ROOT);
  try {await provide(fixture.origin);} finally {await fixture.close();}
}});
for (const family of ['vb-006', 'vb-007']) {
  const controls = `.course-g04-l11-${family.replace('-', '')}-controls`;
  test(`${family} binds a companion host mounted after its standalone fallback`, async ({page, fixtureOrigin}) => {
    await page.goto(`${fixtureOrigin}/?family=${family}`);
    await expect(page.locator(controls)).toBeVisible();
    await page.evaluate(() => {const host = document.createElement('div');host.id = 'fixture-companion';document.body.prepend(host);});
    await expect(page.locator('#fixture-companion').locator(controls)).toBeVisible();
    await expect(page.locator(controls)).toHaveCount(1);
  });
  test(`${family} host replacement retains the unfinished pedagogical selection`, async ({page, fixtureOrigin}) => {
    await page.goto(`${fixtureOrigin}/?family=${family}&host=1`);
    const host = page.locator('#fixture-companion');
    await expect(host.locator(controls)).toBeVisible();
    const term = host.getByRole('button', {name: 'Point', exact: true});
    await term.click();await expect(term).toHaveAttribute('aria-pressed', 'true');
    await page.evaluate(() => {const host = document.getElementById('fixture-companion')!;
      const replacement = document.createElement('div');replacement.id = host.id;host.replaceWith(replacement);});
    await expect(host.locator(controls)).toBeVisible();
    await expect(term).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator(controls)).toHaveCount(1);
  });
  test(`${family} unmount retires its DOM subscription`, async ({page, fixtureOrigin}) => {
    await page.addInitScript(() => {
      const Original = window.MutationObserver;let active = 0;
      class CountedObserver extends Original {
        subscribed = false;
        override observe(...args: Parameters<MutationObserver['observe']>) {super.observe(...args);if (!this.subscribed) {this.subscribed = true;active += 1;}}
        override disconnect() {super.disconnect();if (this.subscribed) {this.subscribed = false;active -= 1;}}
      }
      window.MutationObserver = CountedObserver;
      Object.defineProperty(window, '__fixtureObserverCount', {get: () => active});
    });
    const errors: string[] = [];page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${fixtureOrigin}/?family=${family}&host=1`);
    await expect(page.locator(controls)).toBeVisible();
    await page.getByRole('button', {name: 'Unmount fixture', exact: true}).click();
    await expect(page.locator(controls)).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => (window as typeof window & {__fixtureObserverCount: number}).__fixtureObserverCount)).toBe(0);
    expect(errors).toEqual([]);
  });
}
