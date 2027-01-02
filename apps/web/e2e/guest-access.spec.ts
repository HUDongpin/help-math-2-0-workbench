import {createHash} from 'node:crypto';
import {expect, test} from '@playwright/test';

import {TRIAL_TIME_KEY} from '../lib/trial-clock';

// Run against a loopback public build using only the synthetic unit-test guest.
const name = 'guest-1';
const password = 'abcde-fghij-kmnpq-23456';
const invite = name + '.' + password;
const fixture = name + ':' + createHash('sha256').update(invite).digest('hex');
const guest = '[data-trial-account="invited"]';
const ordinary = '[data-trial-account="guest"]';

if (!process.env.HELP_MATH_GUEST_ACCESS) {
  test('without guest configuration the preview stays timed and invitation fragments are removed', async ({page}) => {
    const calls: string[] = [];
    page.on('request', r => { if (r.url().endsWith('/api/guest-access')) calls.push(r.method()); });
    await page.goto('/#invite=invalid');
    await expect(page.locator(ordinary).getByRole('timer')).toBeVisible();
    await expect(page).toHaveURL(url => !url.hash);
    await page.locator(ordinary).getByRole('button').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText('Have an invitation?')).toHaveCount(0);
    expect(calls).toEqual([]);
  });
}

if (process.env.HELP_MATH_GUEST_ACCESS === fixture) {
  for (const prefix of ['', '/es']) {
    test(`expired visitor can recover from a broken invite and sign out again (${prefix || 'en'})`, async ({page}) => {
      await page.setViewportSize({width: 390, height: 844});
      await page.addInitScript(key => sessionStorage.setItem(key, '0'), TRIAL_TIME_KEY);
      await page.goto(prefix + '/courses/4/3?mode=focus');
      await expect(page.locator('[data-trial-dialog="login"]')).toBeVisible();
      await page.evaluate(() => { location.hash = 'invite=invalid.link'; });
      const dialog = page.locator('[data-trial-dialog="invitation"]');
      await expect(dialog.getByRole('alert')).toContainText(prefix ? 'El enlace no funcionó' : 'That link did not work');
      await expect(page).toHaveURL(url => !url.hash && url.search === '?mode=focus');
      await dialog.getByRole('button', {name: prefix ? 'Volver al inicio de sesión' : 'Back to Sign In'}).click();
      await expect(page.getByRole('dialog')).toContainText(prefix ? 'Tu prueba de 5 minutos terminó' : 'Your 5-minute preview has ended');
      await page.getByRole('button', {name: prefix ? '¿Tienes una invitación?' : 'Have an invitation?'}).click();
      await dialog.locator('[name=username]').fill(name);
      await dialog.locator('[name=password]').fill(password);
      await dialog.locator('[type=submit]').click();
      await expect(page.locator(guest)).toBeVisible();
      await expect(page.locator('.runtime-stage[data-runtime-first-paint="ready"]')).toBeVisible();
      await page.reload();
      await expect(page.locator(guest)).toBeVisible();
      await page.locator(guest).getByRole('button').click();
      await expect(page.locator('[data-trial-dialog="login"]')).toBeVisible();
    });
  }

  test('a link on an information page admits a guest and preserves the teacher directory in Spanish', async ({page}) => {
    await page.goto('/privacy#invite=' + invite);
    await expect(page).toHaveURL(url => url.pathname === '/privacy' && !url.hash);
    await expect.poll(async () => (await page.request.get('/api/guest-access')).json()).toEqual({invited: true});
    await page.goto('/');
    await expect(page.locator(guest)).toBeVisible();
    await page.getByRole('button', {name: 'Teacher', exact: true}).click();
    await page.getByRole('button', {name: 'All lessons', exact: true}).click();
    await page.getByRole('link', {name: 'ES', exact: true}).click();
    await expect(page.locator('[data-role-preview="teacher"] [data-workspace-screen="lessons"]')).toBeVisible();
    await expect(page.locator(guest)).toBeVisible();
  });

  test('a delayed status check does not replace the ordinary lesson player', async ({page}) => {
    let release!: () => void;
    const checking = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/api/guest-access', async route => {
      await checking;
      await route.continue();
    });
    const requested = page.waitForRequest('**/api/guest-access');
    await page.goto('/courses/5/4?mode=focus', {waitUntil: 'domcontentloaded'});
    await requested;
    const player = page.locator('[data-lesson-player][data-hydrated="true"]');
    await expect(player).toBeVisible();
    const before = await player.elementHandle();
    release();
    await expect(page.locator(ordinary)).toBeVisible();
    expect(await player.evaluate((node, original) => node === original, before)).toBe(true);
  });

  test('a valid deep link survives expiry and a restored tab checks the current session', async ({page, context}) => {
    await page.addInitScript(key => sessionStorage.setItem(key, '0'), TRIAL_TIME_KEY);
    await page.goto('/es/courses/4/3?mode=focus#invite=' + invite);
    await expect(page.locator(guest)).toBeVisible();
    await expect(page).toHaveURL(url => !url.hash && url.search === '?mode=focus');
    await expect(page.getByRole('timer')).toHaveCount(0);
    await context.clearCookies();
    await page.evaluate(() => dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true})));
    await expect(page.locator('[data-trial-dialog="login"]')).toBeVisible();
    await expect(page.locator(guest)).toHaveCount(0);
  });

  test('failed sign-out leaves the session visible and lets the guest retry', async ({page}) => {
    await page.goto('/#invite=' + invite);
    const button = page.locator(guest).getByRole('button');
    await expect(button).toBeVisible();
    await page.route('**/api/guest-access', route => route.request().method() === 'DELETE'
      ? route.fulfill({status: 503}) : route.continue());
    await button.click();
    await expect(page.getByRole('alert').filter({hasText: 'Sign out failed'})).toBeVisible();
    await expect(button).toBeVisible();
    await page.unroute('**/api/guest-access');
    await button.click();
    await expect(page.locator(ordinary).getByRole('timer')).toBeVisible();
  });
}
