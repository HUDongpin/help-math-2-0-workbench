import {expect, test, type Page} from '@playwright/test';
import {COURSE_G05_L04_FQ_001_ASSET} from '../../../packages/demos/src/timelines/course-g05-l04-fq-001';

const SOURCE = '**/flash-assets/courses/course-g05-l04-fq-001/canvas-renderer.js*';
const STATUS = 'section[data-candidate-status="source-static-dual-sprite-composite-engineering-not-strict"]';

test.beforeEach(async ({context}) => context.route('**/*', route => {
  const url = new URL(route.request().url());
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) return route.abort();
  if (url.pathname.startsWith('/_vercel/insights/')) return route.fulfill({status: 204});
  if (url.pathname === '/api/learning-events') return route.fulfill({status: 429,
    headers: {'Retry-After': '60'}, body: '{"ok":false}'});
  return route.continue();
}));

async function select(page: Page, id = 'fq-001') {
  const player = page.locator('[data-lesson-player][data-hydrated="true"]');
  await expect(player).toBeVisible();
  const target = player.locator(`button[data-animation-id="course-g05-l04-${id}"]`).first();
  if (!await target.isVisible()) await page.getByRole('button', {name: 'All pages', exact: true}).first().click();
  await target.click();
}

test('G5 L4 FQ001 Replay retries repeated failed scripts and retains the successful cache', async ({context,page}) => {
  let attempts = 0;
  await context.route(SOURCE, route => {
    attempts += 1;
    return attempts <= 2 ? route.abort('failed') : route.continue();
  });
  await page.goto('/courses/5/4');
  await select(page);
  const canvas = page.locator(STATUS);
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    await expect(canvas).toHaveAttribute('data-canvas-status', 'error');
    expect(attempts).toBe(attempt);
    await page.getByRole('button', {name: 'Replay', exact: true}).click();
  }
  await expect(canvas).toHaveAttribute('data-canvas-status', 'ready');
  expect(attempts).toBe(3);
  await expect(canvas).toHaveAttribute('data-interactive-controls-enabled', 'false');
  await page.getByRole('button', {name: 'Replay', exact: true}).click();
  await expect(canvas).toHaveAttribute('data-canvas-status', 'ready');
  expect(attempts).toBe(3);
  await expect(page.locator('script[data-help-math-canvas-asset="course-g05-l04-fq-001"]')).toHaveCount(1);
});

test('G5 L4 FQ001 leaving a failed introduction and returning retries without a stale error', async ({context,page}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  let attempts = 0;
  await context.route(SOURCE, route => ++attempts === 1 ? route.abort('failed') : route.continue());
  await page.goto('/courses/5/4');
  await select(page);
  await expect(page.locator(STATUS)).toHaveAttribute('data-canvas-status', 'error');
  await select(page, 'vb-004');
  await expect(page.locator('.course-g05-l04-vb004-stage-surface')).toHaveAttribute('data-current-js-controls-ready', 'true');
  await select(page);
  await expect(page.locator(STATUS)).toHaveAttribute('data-canvas-status', 'ready');
  expect(attempts).toBe(2);
  await expect(page.locator(STATUS)).toHaveAttribute('data-interactive-controls-enabled', 'false');
  expect(errors).toEqual([]);
});

test('G5 L4 FQ001 rejects and preserves an existing script with a mismatched source binding', async ({context,page}) => {
  let requests = 0;
  await context.route(SOURCE, route => {requests += 1; return route.continue();});
  await page.goto('/courses/5/4');
  await expect(page.locator('[data-lesson-player][data-hydrated="true"]')).toBeVisible();
  await page.evaluate(asset => {
    const script = document.createElement('script');
    script.type = 'application/x-review-inert';
    script.dataset.helpMathCanvasAsset = 'course-g05-l04-fq-001';
    script.dataset.helpMathCanvasSha256 = asset.sha256;
    script.dataset.reviewForeignBinding = 'true';
    script.src = `${asset.source}?sha256=incorrect`;
    script.crossOrigin = 'anonymous';
    document.head.appendChild(script);
  }, COURSE_G05_L04_FQ_001_ASSET);
  await select(page);
  await expect(page.locator(STATUS)).toHaveAttribute('data-canvas-status', 'error');
  await page.getByRole('button', {name: 'Replay', exact: true}).click();
  await expect(page.locator(STATUS)).toHaveAttribute('data-canvas-status', 'error');
  expect(requests).toBe(0);
  await expect(page.locator('script[data-review-foreign-binding="true"]')).toHaveCount(1);
});
