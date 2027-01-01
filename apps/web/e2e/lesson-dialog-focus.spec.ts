import {test as base, expect} from '@playwright/test';
import {startLessonDialogFocusFixture} from './fixtures/lesson-dialog-focus-server';

const test = base.extend<{fixtureOrigin: string}>({fixtureOrigin: async ({}, provideOrigin) => {
  const fixture = await startLessonDialogFocusFixture();
  try {await provideOrigin(fixture.origin);} finally {await fixture.close();}
}});
test.beforeEach(async ({context}) => context.route('**/*', route => {
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(new URL(route.request().url()).hostname)) return route.abort();
  return route.continue();
}));

test('exit Escape invokes the host callback and document Tab continues after its trigger', async ({page, fixtureOrigin}) => {
  await page.goto(fixtureOrigin);
  const opener = page.getByRole('button', {name: 'Open exit', exact: true});
  await opener.focus();await page.keyboard.press('Enter');
  await expect(page.locator('[data-exit-choice="stay"]')).toBeFocused();
  await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(opener).toBeFocused();await page.keyboard.press('Tab');
  await expect(page.getByRole('button', {name: 'Open resume', exact: true})).toBeFocused();
  await expect(page.getByLabel('Decisions')).toHaveText('stay');
});

test('resume traps document Tab, requires a choice and lets its host focus the lesson heading', async ({page, fixtureOrigin}) => {
  await page.goto(fixtureOrigin);
  const opener = page.getByRole('button', {name: 'Open resume', exact: true});
  await opener.focus();await page.keyboard.press('Enter');
  const first = page.locator('[data-resume-choice="continue"]');
  const last = page.locator('[data-resume-choice="beginning"]');
  await expect(first).toBeFocused();await page.keyboard.press('Shift+Tab');await expect(last).toBeFocused();
  await page.keyboard.press('Tab');await expect(first).toBeFocused();
  await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(1);
  await expect(first).toBeFocused();await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('heading', {name: 'Synthetic lesson keyboard fixtures'})).toBeFocused();
  await expect(page.getByLabel('Decisions')).toHaveText('continue');
});

test('available lesson controls keep externally selected focus when the resume prompt closes', async ({page, fixtureOrigin}) => {
  await page.goto(fixtureOrigin);
  await page.getByRole('button', {name: 'Open available resume', exact: true}).click();
  await expect(page.locator('[data-resume-choice="continue"]')).toBeFocused();
  const outside = page.getByRole('button', {name: 'Outside decision', exact: true});
  await outside.focus();await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toHaveCount(0);await expect(outside).toBeFocused();
});

test('closing a resume prompt whose opener was removed leaves the active replacement control focused', async ({page, fixtureOrigin}) => {
  await page.goto(fixtureOrigin);
  await page.getByRole('button', {name: 'Open available resume', exact: true}).click();
  await expect(page.locator('[data-resume-choice="continue"]')).toBeFocused();
  const replacement = page.getByRole('button', {name: 'Remove opener and close', exact: true});
  await replacement.focus();await page.keyboard.press('Enter');
  await expect(page.getByRole('button', {name: 'Open available resume', exact: true})).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);await expect(replacement).toBeFocused();
});
