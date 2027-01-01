import {expect, test, type Page} from '@playwright/test';
import {createInitialG4L3WholeLessonProgress, G4_L3_WHOLE_LESSON_STORAGE_KEY} from '../lib/g4-l3-whole-lesson';
import type {HelpMathLearningEvent} from '../lib/learning-event-schema';

test.use({viewport: {width: 1024, height: 900}});

const PLAYER = '[data-learning-event-status][data-hydrated="true"]';
const SAVED = 'course-g04-l03-rw-003';
const HISTORY = 'course-g04-l03-ir-001-341242cc';
const OUTBOX = 'helpmath:learning-event-outbox:v1';
const progress = {schemaVersion: 1, currentAnimationId: SAVED, language: 'en',
  visitedAnimationIds: [SAVED, HISTORY], completedAnimationIds: [HISTORY], replayCounts: {[HISTORY]: 2}};

test.beforeEach(async ({context, page}) => {
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) return route.abort();
    if (url.pathname.startsWith('/_vercel/insights/')) return route.fulfill({status: 204});
    return route.continue();
  });
  await page.addInitScript(({key, value}) => {
    if (window.top !== window || sessionStorage.getItem('review:pending-locale:seeded')) return;
    sessionStorage.setItem('review:pending-locale:seeded', '1');
    localStorage.setItem(key, JSON.stringify(value));
  }, {key: G4_L3_WHOLE_LESSON_STORAGE_KEY, value: progress});
  await page.route('**/api/learning-events', route => route.fulfill({status: 429,
    headers: {'Retry-After': '60'}, contentType: 'application/json', body: '{"ok":false}'}));
});

async function events(page: Page): Promise<HelpMathLearningEvent[]> {
  return page.evaluate(key => Object.keys(localStorage).filter(slot => slot.startsWith(`${key}:event:`))
    .map(slot => JSON.parse(localStorage.getItem(slot)!).event as HelpMathLearningEvent)
    .sort((a, b) => a.sequence - b.sequence), OUTBOX);
}

async function pending(page: Page) {
  await expect(page.locator(PLAYER)).toHaveAttribute('data-resume-decision', 'prompt');
  await expect(page.locator(PLAYER)).toHaveAttribute('data-current-animation-id', SAVED);
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  expect(await events(page)).toEqual([]);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), G4_L3_WHOLE_LESSON_STORAGE_KEY)).toEqual(progress);
}

async function decide(page: Page, locale: 'en' | 'es', choice: 'continue' | 'beginning') {
  await page.locator(`[data-resume-choice="${choice}"]:visible`).click();
  await expect(page.locator(PLAYER)).toHaveAttribute('data-resume-decision', 'resolved');
  const expected = choice === 'continue' ? ['lesson.initialized', 'lesson.resumed', 'page.viewed', 'page.completed'] : ['lesson.initialized', 'page.viewed'];
  await expect.poll(async () => (await events(page)).map(event => event.type)).toEqual(expected);
  const queued = await events(page);
  expect(queued.map(event => event.locale)).toEqual(expected.map(() => locale));
  expect(queued.map(event => event.sequence)).toEqual(expected.map((_, index) => index));
  const stored = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), G4_L3_WHOLE_LESSON_STORAGE_KEY);
  expect(stored).toMatchObject({language: locale, completedAnimationIds: choice === 'continue' ? [HISTORY, SAVED] : [HISTORY], replayCounts: {[HISTORY]: 2}});
  expect(stored.visitedAnimationIds).toEqual(expect.arrayContaining([SAVED, HISTORY]));
  const animationId = choice === 'continue' ? SAVED : createInitialG4L3WholeLessonProgress(locale).currentAnimationId;
  await expect(page.locator(PLAYER)).toHaveAttribute('data-current-animation-id', animationId);
  expect(queued.at(-1)?.page?.animationId).toBe(animationId);
}

test('keyboard locale switch while resume is pending preserves saved placement and defers lifecycle until Continue', async ({page}) => {
  await page.goto('/courses/4/3');
  await pending(page);
  const switcher = page.locator('[data-modern-language-switch="true"]');
  await switcher.focus();
  await expect(switcher).toBeVisible();
  await expect(switcher).toBeFocused();
  await switcher.press('Enter');
  await expect(page).toHaveURL(/\/es\/courses\/4\/3/u);
  await pending(page);
  await decide(page, 'es', 'continue');
});

test('Spanish pending resume can switch to English and start at the beginning without erasing review history', async ({page}) => {
  await page.goto('/es/courses/4/3');
  await pending(page);
  await page.locator('[data-modern-language-switch="true"]').click();
  await expect.poll(() => new URL(page.url()).pathname).toBe('/courses/4/3');
  await pending(page);
  await decide(page, 'en', 'beginning');
});

test('locale Back and Forward before the resume decision preserve progress without phantom lifecycle events', async ({page}) => {
  await page.goto('/courses/4/3');
  await pending(page);
  await page.locator('[data-modern-language-switch="true"]').click();
  await expect(page).toHaveURL(/\/es\/courses\/4\/3/u);
  await pending(page);
  await page.goBack();
  await expect.poll(() => new URL(page.url()).pathname).toBe('/courses/4/3');
  await pending(page);
  await page.goForward();
  await expect(page).toHaveURL(/\/es\/courses\/4\/3/u);
  await pending(page);
  await decide(page, 'es', 'continue');
});

test('native locale navigation before hydration offers saved resume in the destination locale', async ({page}) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => {release = resolve;});
  await page.route('**/_next/static/**/*.js*', async route => {
    await gate;
    await route.continue().catch(error => {
      if (!/Target.*closed|Route.*handled|navigation.*cancel|ERR_ABORTED/u.test(String(error))) throw error;
    });
  });
  try {
    await page.goto('/courses/4/3', {waitUntil: 'commit'});
    await expect(page.locator('[data-learning-event-status]')).toHaveAttribute('data-hydrated', 'false');
    await page.locator('[data-modern-language-switch="true"]').click({noWaitAfter: true});
    await expect(page).toHaveURL(/\/es\/courses\/4\/3/u);
    await expect(page.locator('[data-learning-event-status]')).toHaveAttribute('data-hydrated', 'false');
  } finally {
    release();
  }
  await pending(page);
  await decide(page, 'es', 'continue');
});
