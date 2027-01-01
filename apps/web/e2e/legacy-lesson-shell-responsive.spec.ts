import {expect, test, type Locator, type Page} from '@playwright/test';

type Box = {height: number; width: number; x: number; y: number};
type RuntimeIssue = {
  kind: 'console' | 'page' | 'request' | 'response';
  message: string;
};

const PLAYER = [
  '[data-lesson-player="g4-l3-whole-lesson-mvp"]',
  '[data-hydrated="true"]',
  '[data-resume-decision="resolved"]',
].join('');
const G5_PLAYER = [
  '[data-lesson-player="descriptor-driven-page-only-product-bridge"]',
  '[data-hydrated="true"]',
].join('');
const ROOT = 'main.lesson-shell2';
const STAGE = [
  '.lesson-shell2__legacy-stage',
  '[data-native-composite-stage="800x600"]',
].join('');
const INNER_STAGE = [
  '.lesson-shell2__stage',
  '[data-authored-stage="800x600"]',
].join('');

test.beforeEach(async ({page}) => {
  await page.route('**/api/learning-events', async (route) => {
    await route.fulfill({status: 204});
  });
});

function collectRuntimeIssues(page: Page, origin: string) {
  const issues: RuntimeIssue[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error') {
      issues.push({kind: 'console', message: message.text()});
    }
  });
  page.on('pageerror', (error) => {
    issues.push({kind: 'page', message: error.message});
  });
  page.on('requestfailed', (request) => {
    const headers = request.headers();
    const speculativePrefetch = headers['next-router-prefetch'] === '1'
      || headers.purpose === 'prefetch';
    const requestUrl = new URL(request.url());
    const canceledNextRoute = request.resourceType() === 'fetch' &&
      requestUrl.searchParams.has('_rsc') &&
      request.failure()?.errorText === 'net::ERR_ABORTED';
    const canceledLocaleKeyTerms = request.resourceType() === 'fetch' &&
      /^\/generated\/g4-grade-wide-keyterms-(?:en|es)\.json$/u.test(
        requestUrl.pathname,
      ) && request.failure()?.errorText === 'net::ERR_ABORTED';
    if (
      requestUrl.origin === origin &&
      !speculativePrefetch &&
      !canceledNextRoute &&
      !canceledLocaleKeyTerms
    ) {
      issues.push({
        kind: 'request',
        message: [
          request.method(),
          request.resourceType(),
          request.url(),
          request.failure()?.errorText ?? 'failed',
        ].join(' · '),
      });
    }
  });
  page.on('response', (response) => {
    if (new URL(response.url()).origin === origin && response.status() >= 400) {
      issues.push({
        kind: 'response',
        message: `${response.status()} · ${response.url()}`,
      });
    }
  });

  return issues;
}

async function doubleRafBox(locator: Locator): Promise<Box> {
  return locator.evaluate((element) => new Promise<Box>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const rect = element.getBoundingClientRect();
      resolve({height: rect.height, width: rect.width, x: rect.x, y: rect.y});
    }));
  }));
}

async function stableBox(locator: Locator): Promise<Box> {
  let previous: Box | null = null;
  let stableSamples = 0;

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const current = await doubleRafBox(locator);
    if (previous && Object.keys(current).every((key) =>
      Math.abs(current[key as keyof Box] - previous![key as keyof Box]) <= .5)) {
      stableSamples += 1;
      if (stableSamples >= 3) return current;
    } else {
      stableSamples = 0;
    }
    previous = current;
  }

  throw new Error('Lesson geometry did not settle after 12 double-RAF samples.');
}

function expectBoxUnchanged(before: Box, after: Box) {
  for (const key of ['height', 'width', 'x', 'y'] as const) {
    expect(Math.abs(before[key] - after[key]), key).toBeLessThanOrEqual(1);
  }
}

async function openLesson(
  page: Page,
  baseURL: string,
  path = '/courses/4/3',
) {
  const response = await page.goto(path, {waitUntil: 'domcontentloaded'});

  expect(response?.status()).toBe(200);
  // Whole lessons now live on the platform route. G4 L3 is the explicit
  // current-JavaScript showcase boundary; the retired controlled-review
  // middleware header must not reappear or imply a private-preview gate.
  expect(response?.headers()['x-helpmath-controlled-preview']).toBeUndefined();
  await expect(page.locator(PLAYER)).toBeVisible();
  await expect(page.locator(ROOT)).toHaveAttribute(
    'data-release-id',
    'lesson-g04-l03-negative-numbers',
  );
  await expect(page.locator(ROOT)).toHaveAttribute('data-current-js-pages', '39');
  await expect(page.locator(ROOT)).toHaveAttribute('data-public-release', 'false');
  await expect(page.locator(ROOT)).not.toHaveAttribute('data-stage-render-mode', 'measuring');
  await expectSingleLiveControlSurface(page);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');

  const origin = new URL(baseURL).origin;
  expect(new URL(page.url()).origin).toBe(origin);
}

async function openG5Lesson(page: Page, baseURL: string) {
  await page.addInitScript(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
  const response = await page.goto('/courses/5/4', {
    waitUntil: 'domcontentloaded',
  });

  expect(response?.status()).toBe(200);
  expect(response?.headers()['x-helpmath-controlled-preview']).toBeUndefined();
  await expect(page.locator(G5_PLAYER)).toBeVisible();
  await expect(page.locator(ROOT)).toHaveAttribute(
    'data-release-id',
    'lesson-g05-l04-number-lines',
  );
  await expect(page.locator(ROOT)).toHaveAttribute('data-current-js-pages', '54');
  await expect(page.locator(ROOT)).toHaveAttribute('data-public-release', 'false');
  await expect(page.locator(ROOT)).not.toHaveAttribute(
    'data-stage-render-mode',
    'measuring',
  );
  await expectSingleLiveControlSurface(page);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');

  expect(new URL(page.url()).origin).toBe(new URL(baseURL).origin);
}

/**
 * The course map is the only on-demand page navigation: the authoring-style
 * page dropdown is gone, so jumping to a page means opening the map and
 * picking the page, exactly as a learner would.
 */
async function selectPageFromCourseMap(
  page: Page,
  playerSelector: string,
  animationId: string,
) {
  const root = page.locator(ROOT);
  if (await root.getAttribute('data-map-open') !== 'true') {
    await liveControl(page, 'map').click();
    await expect(root).toHaveAttribute('data-map-open', 'true');
  }
  await page.locator(
    `.lesson-shell2__side-panel--map button[data-animation-id="${animationId}"]`,
  ).click();
  await expect(page.locator(playerSelector)).toHaveAttribute(
    'data-current-animation-id',
    animationId,
  );
}

async function selectG5Page(page: Page, animationId: string) {
  await selectPageFromCourseMap(page, G5_PLAYER, animationId);
}

async function expectNoHorizontalOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    clientWidth: window.innerWidth,
    scrollWidth: Math.max(
      document.documentElement.scrollWidth,
      document.body.scrollWidth,
    ),
  }));

  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);
}

async function expectControlsReachableByVerticalScroll(
  page: Page,
  controls: Locator[],
) {
  const viewport = page.viewportSize();
  expect(viewport).not.toBeNull();

  for (const control of controls) {
    await control.scrollIntoViewIfNeeded();
    await expect(control).toBeVisible();
    const box = await stableBox(control);
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(-1);
    expect(box.y).toBeGreaterThanOrEqual(-1);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport!.width + 1);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport!.height + 1);
  }
}

async function expectNoRuntimeIssues(page: Page, issues: RuntimeIssue[]) {
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(50);
  expect(issues).toEqual([]);
}

// Both product routes register only modern-wide. A stale deployment flag must
// leave the same toolbar live on fine and coarse pointers at every breakpoint.
function liveControl(page: Page, key: string) {
  const container = key === 'calculator' ? '.lesson-shell2__spine' : '.lesson-shell2__modern-toolbar';
  return page.locator(`${container} [data-responsive-focus-key="${key}"]`);
}

async function expectSingleLiveControlSurface(page: Page) {
  const root = page.locator(ROOT);
  await expect(root).toHaveAttribute('data-host-presentation', 'modern-wide');
  await expect(root).toHaveAttribute('data-modern-control-presentation', 'true');
  await expect(root).toHaveAttribute('data-legacy-hit-control-mode', 'inert-modern-surface');
  await expect(root).toHaveAttribute('data-map-presentation', 'overlay');
  await expect(root).toHaveAttribute('data-map-open', 'false');
  await expect(root.locator('.lesson-shell2__spine')).toBeVisible();
  await expect(root.locator('.lesson-shell2__modern-toolbar')).toBeVisible();
  await expect(root.locator([
    '[data-responsive-focus-surface="legacy"]', '.lesson-shell2__source-chrome',
    '.lesson-shell2__legacy-header-hits', '.lesson-shell2__legacy-tools',
    '.lesson-shell2__media-hits', '.lesson-shell2__legacy-hit',
    '.lesson-shell2__learning-actions',
  ].join(', '))).toHaveCount(0);
  for (const key of ['previous', 'pause', 'next', 'replay', 'calculator']) {
    await expect(root.locator(`[data-responsive-focus-key="${key}"]`)).toHaveCount(1);
    await expect(liveControl(page, key)).toBeVisible();
    expect(await liveControl(page, key).evaluate(element =>
      element.closest('[inert], [aria-hidden="true"]') === null)).toBe(true);
  }
  await expect(liveControl(page, 'header-back')).toBeHidden();
  await expect(liveControl(page, 'map')).toHaveAttribute('data-course-map-trigger', 'modern-accessible-control');
}

// G4 L3 crops the 109 and 76 unit bands from the authored 800 × 600 stage.
// The inner stage retains its original geometry at the same scale.
async function expectTeachingPlane(page: Page) {
  const stage = await stableBox(page.locator(STAGE));
  const inner = await stableBox(page.locator(INNER_STAGE));
  const scale = stage.width / 800;
  expect(stage.width).toBeGreaterThanOrEqual(280);
  expect(Math.abs(stage.height - 415 * scale)).toBeLessThan(2);
  expect(Math.abs(inner.x - stage.x)).toBeLessThan(2);
  expect(Math.abs(inner.width - stage.width)).toBeLessThan(2);
  expect(Math.abs(inner.height - 600 * scale)).toBeLessThan(2);
  expect(Math.abs(stage.y - inner.y - 109 * scale)).toBeLessThan(2);
  expect(Math.abs(inner.y + inner.height - stage.y - stage.height - 76 * scale)).toBeLessThan(2);
  await expect(page.locator(ROOT)).toHaveAttribute('data-stage-render-mode',
    Math.abs(stage.width - 800) <= .5 ? 'native-pixel-size' : 'proportional-scale');
  return stage;
}

// Focusing a control can scroll a short screen. Compare document positions.
async function stagePosition(page: Page) {
  const box = await stableBox(page.locator(STAGE));
  const scrollY = await page.evaluate(() => window.scrollY);
  return {...box, y: box.y + scrollY};
}

async function exerciseMapOverlay(page: Page) {
  const root = page.locator(ROOT);
  const before = await stagePosition(page);
  await liveControl(page, 'map').click();
  await expect(root).toHaveAttribute('data-map-open', 'true');
  await expect(root).toHaveAttribute('data-support-modal-open', 'true');
  expectBoxUnchanged(before, await stagePosition(page));
  await expectNoHorizontalOverflow(page);
  await page.locator(
    '.lesson-shell2__side-panel--map button[data-course-map-close-control="true"]',
  ).click();
  await expect(root).toHaveAttribute('data-map-open', 'false');
  await expectVisibleResponsiveFocus(page, 'map');
  expectBoxUnchanged(before, await stagePosition(page));
}

async function exerciseSpineCalculator(page: Page) {
  const root = page.locator(ROOT);
  const before = await stagePosition(page);
  await liveControl(page, 'calculator').click();
  await expect(root).toHaveAttribute('data-active-tool', 'calculator');
  await expect(root).toHaveAttribute('data-spine-calculator-open', 'true');
  await expect(root).toHaveAttribute('data-support-modal-open', 'false');
  await expect(root).toHaveAttribute('data-tool-open', 'false');
  await expect(root.locator('.lesson-shell2__spine-directory')).toBeHidden();
  const close = root.locator('.lesson-shell2__spine-calculator-close');
  await expect(close).toBeFocused();
  await expectNoHorizontalOverflow(page);
  await close.click();
  await expect(root).toHaveAttribute('data-active-tool', 'none');
  await expectVisibleResponsiveFocus(page, 'calculator');
  expectBoxUnchanged(before, await stagePosition(page));
}

async function expectVisibleResponsiveFocus(page: Page, key: string) {
  await expect.poll(() => page.evaluate(() => {
    const element = document.activeElement as HTMLElement | null;
    const rect = element?.getBoundingClientRect();
    return {
      key: element?.dataset.responsiveFocusKey ?? null,
      visible: Boolean(
        element &&
        rect &&
        rect.width > 0 &&
        rect.height > 0 &&
        element.getClientRects().length > 0 &&
        getComputedStyle(element).display !== 'none' &&
        getComputedStyle(element).visibility !== 'hidden' &&
        !element.closest('[hidden], [inert], [aria-hidden="true"]'),
      ),
    };
  })).toEqual({key, visible: true});
}

async function dragCenterToCenter(
  page: Page,
  source: Locator,
  target: Locator,
) {
  const sourceBox = await source.boundingBox();
  const targetBox = await target.boundingBox();
  expect(sourceBox).not.toBeNull();
  expect(targetBox).not.toBeNull();

  const sourceCenter = {
    x: sourceBox!.x + sourceBox!.width / 2,
    y: sourceBox!.y + sourceBox!.height / 2,
  };
  const targetCenter = {
    x: targetBox!.x + targetBox!.width / 2,
    y: targetBox!.y + targetBox!.height / 2,
  };
  await page.mouse.move(sourceCenter.x, sourceCenter.y);
  await page.mouse.down();
  await page.mouse.move(targetCenter.x, targetCenter.y, {steps: 12});
  await page.mouse.up();
}

for (const locale of ['en', 'es'] as const) {
  test(`844x390 keeps ${locale} controls reachable by vertical scroll without learner evidence copy`, async ({
    baseURL,
    page,
  }) => {
    await page.setViewportSize({height: 390, width: 844});
    const issues = collectRuntimeIssues(page, new URL(baseURL!).origin);
    await openLesson(page, baseURL!, locale === 'es' ? '/es/courses/4/3' : '/courses/4/3');
    const root = page.locator(ROOT);
    await expect(root).toHaveAttribute('lang', locale);
    await expect(root).toHaveAttribute('data-layout-mode', 'compact');
    await expect(root).toHaveAttribute('data-layout-density', 'compact-height');
    await expect(root).toHaveAttribute('data-tool-presentation', 'overlay');
    await expect(root).toHaveAttribute('data-stage-render-mode', 'proportional-scale');
    const stage = await expectTeachingPlane(page);
    expect(stage.width).toBeLessThan(800);
    await expect(root.locator('.lesson-shell2__status')).toHaveCount(0);
    await expect(root.locator('[data-compact-transport-summary="true"]')).toHaveCount(0);
    const toolbar = root.locator('.lesson-shell2__modern-toolbar');
    await expect(toolbar).not.toHaveAttribute('aria-describedby', /-transport-boundary$/);
    const bar = await stableBox(toolbar);
    expect(stage.y + stage.height).toBeLessThanOrEqual(bar.y + 1);
    expect(bar.x + bar.width).toBeLessThanOrEqual(845);
    await expectControlsReachableByVerticalScroll(page, [
      'map', 'exit', 'key-terms', 'calculator', 'replay', 'pause', 'previous', 'next',
    ].map(key => liveControl(page, key)));
    await expect(toolbar.locator('[data-responsive-focus-key="help"]')).toHaveCount(0);
    await expect(liveControl(page, 'exit')).toHaveAccessibleName(locale === 'es' ? 'Salir' : 'Exit');
    await exerciseMapOverlay(page);
    await exerciseSpineCalculator(page);
    const exit = liveControl(page, 'exit');
    await exit.click();
    const dialog = root.locator('.lesson-shell2__exit-prompt--modern');
    await expect(dialog).toBeVisible();
    await expect(root.locator('.lesson-shell2__exit-source-image, .lesson-shell2__exit-source-hit')).toHaveCount(0);
    await dialog.locator('[data-exit-choice="stay"]').click();
    await expect(dialog).toHaveCount(0);
    await expect(exit).toBeFocused();
    await expectNoHorizontalOverflow(page);
    await expectNoRuntimeIssues(page, issues);
  });
}

for (const viewport of [
  {height: 720, width: 1180},
  {height: 720, width: 1279},
  {height: 720, width: 1280},
  {height: 768, width: 1366},
  {height: 900, width: 1600},
  {height: 1000, width: 1800},
] as const) {
  test(`${viewport.width}x${viewport.height} keeps the teaching plane inside the lesson column and map closed`, async ({
    baseURL,
    page,
  }) => {
    await page.setViewportSize(viewport);
    const issues = collectRuntimeIssues(page, new URL(baseURL!).origin);
    await openLesson(page, baseURL!);
    const root = page.locator(ROOT);
    // The internal width category is independent of the host presentation.
    await expect(root).toHaveAttribute('data-layout-mode', viewport.width >= 1280 ? 'wide-functional' : 'legacy-native');
    await expect(root).toHaveAttribute('data-layout-density', viewport.height <= 880 ? 'compact-height' : 'comfortable');
    await expect(root).toHaveAttribute('data-tool-presentation', viewport.width >= 1800 ? 'rail' : 'overlay');
    await expect(root.locator('.lesson-shell2__status')).toHaveCount(0);
    await expect(page.locator('.controlled-ceo-preview-boundary')).toHaveCount(0);
    const stage = await expectTeachingPlane(page);
    const learningColumn = await stableBox(root.locator('.lesson-shell2__learning-column'));
    expect(stage.x).toBeGreaterThanOrEqual(learningColumn.x - 1);
    expect(stage.x + stage.width).toBeLessThanOrEqual(
      learningColumn.x + learningColumn.width + 1,
    );
    expect(stage.y).toBeGreaterThanOrEqual(learningColumn.y - 1);
    expect(stage.y + stage.height).toBeLessThanOrEqual(
      learningColumn.y + learningColumn.height + 1,
    );
    await exerciseMapOverlay(page);
    await exerciseSpineCalculator(page);
    await expectNoHorizontalOverflow(page);
    await expectNoRuntimeIssues(page, issues);
  });
}

test('support overlays lock page scroll and Escape restores the visible trigger', async ({
  baseURL,
  page,
}) => {
  await page.setViewportSize({height: 720, width: 1280});
  const issues = collectRuntimeIssues(page, new URL(baseURL!).origin);
  await openLesson(page, baseURL!);
  const root = page.locator(ROOT);
  const stageBefore = await stagePosition(page);

  await page.evaluate(() => {
    const spacer = document.createElement('div');
    spacer.dataset.e2eScrollSpacer = 'true';
    spacer.style.height = '720px';
    document.body.append(spacer);
  });
  const mapTrigger = liveControl(page, 'map');
  await mapTrigger.click();
  await expect(root).toHaveAttribute('data-support-modal-open', 'true');
  expect(await page.evaluate(() => ({
    bodyOverflow: getComputedStyle(document.body).overflowY,
    htmlOverflow: getComputedStyle(document.documentElement).overflowY,
    scrollbarGutter: getComputedStyle(document.documentElement).scrollbarGutter,
  }))).toEqual({
    bodyOverflow: 'hidden',
    htmlOverflow: 'hidden',
    scrollbarGutter: 'stable',
  });

  const lockedScrollY = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 640);
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => window.scrollY)).toBe(lockedScrollY);
  expectBoxUnchanged(stageBefore, await stagePosition(page));

  await page.keyboard.press('Escape');
  await expect(root).toHaveAttribute('data-support-modal-open', 'false');
  await expectVisibleResponsiveFocus(page, 'map');
  await page.mouse.move(1000, 680);
  await page.mouse.wheel(0, 640);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(
    lockedScrollY,
  );
  await expectNoRuntimeIssues(page, issues);
});

test('tool focus remains visible across overlay, rail, language, and resize changes', async ({
  baseURL,
  page,
}) => {
  // The compact toolbar exposes Key Terms. A wide viewport moves the same
  // panel to a rail. Resize back before returning focus to its visible trigger.
  await page.setViewportSize({height: 900, width: 1200});
  const issues = collectRuntimeIssues(page, new URL(baseURL!).origin);
  await openLesson(page, baseURL!);
  const root = page.locator(ROOT);
  const closeTool = root.locator('.lesson-shell2__side-panel--tool > header button');
  const termCount = root.locator('.lesson-shell2__side-panel--tool .lesson-shell2__key-terms-count');
  await liveControl(page, 'key-terms').click();
  await expect(root).toHaveAttribute('data-active-tool', 'key-terms');
  await expect(root).toHaveAttribute('data-support-modal-open', 'true');
  await expect(closeTool).toBeFocused();
  await expect(termCount).toHaveText(/^[1-9]\d*\b/u);
  await expect(root.getByRole('searchbox', {name: /^Search definitions/u})).toBeVisible();
  await page.setViewportSize({height: 1000, width: 1800});
  await expect(root).toHaveAttribute('data-tool-presentation', 'rail');
  await expect(root).toHaveAttribute('data-support-modal-open', 'false');
  await expect(closeTool).toBeFocused();
  await page.setViewportSize({height: 1000, width: 1799});
  await expect(root).toHaveAttribute('data-tool-presentation', 'overlay');
  await expect(root).toHaveAttribute('data-support-modal-open', 'true');
  await expect(closeTool).toBeFocused();
  await page.setViewportSize({height: 900, width: 1200});
  await closeTool.click();
  await expectVisibleResponsiveFocus(page, 'key-terms');

  // The calculator remains in the spine, so switching language can restore
  // the same non-modal tool and focus its translated Close button.
  await liveControl(page, 'calculator').click();
  const closeCalculator = root.locator('.lesson-shell2__spine-calculator-close');
  await expect(closeCalculator).toBeFocused();
  await Promise.all([
    page.waitForURL(/\/es\/courses\/4\/3\?mode=focus$/),
    liveControl(page, 'language-es').click(),
  ]);
  await expect(root).toHaveAttribute('lang', 'es');
  await expect(root).toHaveAttribute('data-active-tool', 'calculator');
  await expect(closeCalculator).toHaveAccessibleName('Cerrar calculadora');
  await expect(closeCalculator).toBeFocused();
  await page.setViewportSize({height: 700, width: 1000});
  await page.keyboard.press('Escape');
  await expectVisibleResponsiveFocus(page, 'calculator');
  await liveControl(page, 'key-terms').click();
  await expect(closeTool).toBeFocused();
  await expect(termCount).toHaveText(/^[1-9]\d*\b/u);
  await expect(root.getByRole('searchbox', {name: /^Buscar (?:en )?definiciones/u})).toBeVisible();
  await page.keyboard.press('Escape');
  await expectVisibleResponsiveFocus(page, 'key-terms');
  await expectNoHorizontalOverflow(page);
  await expectNoRuntimeIssues(page, issues);
});

test('candidate evidence is hidden from learners and retained in explicit designer view', async ({
  baseURL,
  page,
}) => {
  const issues = collectRuntimeIssues(page, new URL(baseURL!).origin);
  await openLesson(page, baseURL!, '/courses/4/3?mode=focus');
  await expect(page.locator('.lesson-shell2__status')).toHaveCount(0);
  await expectNoRuntimeIssues(page, issues);

  // Reuse the same tab and request observer for the designer route.
  await openLesson(
    page,
    baseURL!,
    '/courses/4/3?mode=focus&view=designer',
  );
  const disclosure = page.locator('.lesson-shell2__status');
  await expect(disclosure).toBeVisible();
  await expect(disclosure).toContainText(
    'Current JavaScript MVP; this is not a strict-fidelity or public-release claim.',
  );
  await expect(disclosure).toContainText(
    'Pseudonymous learning events sync to the LRS',
  );
  await expectNoRuntimeIssues(page, issues);
});

test('G5 VB004 supports real mouse drops to the left-hand integer target', async ({
  baseURL,
  page,
}) => {
  await page.setViewportSize({height: 720, width: 1280});
  const issues = collectRuntimeIssues(page, new URL(baseURL!).origin);
  await openG5Lesson(page, baseURL!);
  await selectG5Page(page, 'course-g05-l04-vb-004');

  const surface = page.locator(
    '.course-g05-l04-vb004-stage-surface[data-current-js-controls-ready="true"]',
  );
  await expect(surface).toBeVisible();
  const negativeFive = surface.locator('button[data-source-card="Src_1"]');
  const integers = surface.locator('button[data-source-target="Mc_Tar_1"]');
  const nonIntegers = surface.locator('button[data-source-target="Mc_Tar_2"]');
  await expect(negativeFive).toBeVisible();
  await expect(integers).toHaveAttribute(
    'aria-label',
    'Integers drop area; 0 of 4 placed',
  );

  await dragCenterToCenter(page, negativeFive, nonIntegers);
  const wrongFeedback = surface.locator('[data-feedback-sequence="1"]');
  await expect(wrongFeedback).toContainText('(0/8)');
  await expect(negativeFive).toBeVisible();
  await expect(integers).toHaveAttribute(
    'aria-label',
    'Integers drop area; 0 of 4 placed',
  );

  await dragCenterToCenter(page, negativeFive, integers);
  const correctFeedback = surface.locator('[data-feedback-sequence="2"]');
  await expect(correctFeedback).toContainText('(1/8)');
  await expect(surface.locator('[data-card-placed="Src_1"]')).toBeVisible();
  await expect(negativeFive).toHaveCount(0);
  await expect(integers).toHaveAttribute(
    'aria-label',
    'Integers drop area; 1 of 4 placed',
  );
  await expectNoRuntimeIssues(page, issues);
});

test('G5 FQ002 and FQ003 advance and Replay to a clean first question', async ({
  baseURL,
  page,
}) => {
  await page.setViewportSize({height: 720, width: 1280});
  const issues = collectRuntimeIssues(page, new URL(baseURL!).origin);
  await openG5Lesson(page, baseURL!);

  for (const {animationId, questionCount} of [
    {animationId: 'course-g05-l04-fq-002', questionCount: 10},
    {animationId: 'course-g05-l04-fq-003', questionCount: 18},
  ] as const) {
    await selectG5Page(page, animationId);
    const controls = page.locator(
      '[data-current-javascript-question-controls="true"]:visible',
    );
    await expect(controls.locator('legend')).toContainText(
      `Question 1 of ${questionCount}`,
    );
    await controls.locator('input[value="A"]').check();
    await controls.locator('button[type="submit"]').click();
    await expect(controls.locator('legend')).toContainText(
      `Question 2 of ${questionCount}`,
    );
    await controls.getByRole('button', {name: 'Replay quiz'}).click();
    await expect(controls.locator('legend')).toContainText(
      `Question 1 of ${questionCount}`,
    );
    await expect(controls.locator('input:checked')).toHaveCount(0);
  }
  await expectNoRuntimeIssues(page, issues);
});

test.describe('coarse-pointer companion layout', () => {
  test.use({
    hasTouch: true,
    viewport: {height: 720, width: 1280},
  });

  test('touch controls stay reachable without covering the teaching plane or toolbar', async ({
    baseURL,
    page,
  }) => {
    const issues = collectRuntimeIssues(page, new URL(baseURL!).origin);
    await openLesson(page, baseURL!);
    const root = page.locator(ROOT);
    await expect(root).toHaveAttribute('data-coarse-pointer', 'true');
    await expectTeachingPlane(page);
    await selectPageFromCourseMap(page, PLAYER, 'course-g04-l03-gs-002');
    const companionSurface = page.locator(
      '[data-page-interaction-companion-surface="gs002-mobile"]',
    );
    await expect(companionSurface).toHaveCount(1);

    const companionHost = page.locator(
      '[data-page-interaction-companion-host="true"]',
    );
    const toolbar = root.locator('.lesson-shell2__modern-toolbar');
    await expect(companionHost).toHaveCount(1);
    await expect(companionHost.locator('[data-page-interaction-companion-surface="gs002-mobile"]')).toBeVisible();
    await expectSingleLiveControlSurface(page);
    const stage = await expectTeachingPlane(page);
    const bar = await stableBox(toolbar);
    const companion = await stableBox(companionSurface);
    expect(stage.y + stage.height).toBeLessThanOrEqual(bar.y + 1);
    // The touch form may sit below or beside the lesson, clear of the transport and stage.
    for (const box of [bar, stage]) {
      const across = Math.min(box.x + box.width, companion.x + companion.width) - Math.max(box.x, companion.x);
      const down = Math.min(box.y + box.height, companion.y + companion.height) - Math.max(box.y, companion.y);
      expect(Math.min(across, down)).toBeLessThanOrEqual(1);
    }
    expect(await companionSurface.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    const go = companionSurface.getByRole('button', {name: 'Go', exact: true});
    await expectControlsReachableByVerticalScroll(page, [go]);
    await expectNoHorizontalOverflow(page);
    await expectNoRuntimeIssues(page, issues);
  });
});

test.describe('G4 L3 touch number line', () => {
  test.use({hasTouch: true, isMobile: true, viewport: {width: 390, height: 844}});

  for (const locale of ['en', 'es'] as const) {
    test(`IN006 keeps recovery actions reachable on a rotating phone in ${locale}`, async ({page}, testInfo) => {
      const es = locale === 'es';
      await page.emulateMedia({reducedMotion: 'reduce'});
      await page.setViewportSize({width: 320, height: 568});
      await page.goto(`${es ? '/es' : ''}/courses/4/3?mode=focus`);
      const host = page.locator('main.lesson-shell2');
      await expect(page.locator('[data-lesson-player][data-hydrated="true"]')).toBeVisible();
      await expect(host).toHaveAttribute('data-host-presentation', 'modern-wide');
      const header = host.locator('[data-lesson-platform-header]');
      const theme = header.locator('[data-responsive-focus-key="theme"]');
      const headerColors = [];
      for (const appearance of ['light', 'dark']) {
        if (await host.getAttribute('data-theme') !== appearance) await theme.tap();
        await expect(host).toHaveAttribute('data-theme', appearance);
        const swatch = await header.evaluate(async node => {
          // The theme attribute updates before the browser paints its color.
          await new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done())));
          await Promise.all(node.getAnimations()
            .filter(animation => animation instanceof CSSTransition)
            .map(animation => animation.finished));
          const ctx = document.createElement('canvas').getContext('2d')!;
          ctx.fillStyle = getComputedStyle(node).backgroundColor;
          ctx.fillRect(0, 0, 1, 1);
          return [...ctx.getImageData(0, 0, 1, 1).data];
        });
        expect(swatch[3], 'Scrolling controls must not show through the header').toBe(255);
        headerColors.push(swatch);
      }
      expect(headerColors[0]).not.toEqual(headerColors[1]);
      await testInfo.attach('header-colors', {body: JSON.stringify(headerColors), contentType: 'application/json'});
      await theme.tap();
      await expect(host).toHaveAttribute('data-theme', 'light');
      await host.locator('.lesson-shell2__modern-toolbar [data-responsive-focus-key="map"]').tap();
      const id = 'course-g04-l03-in-006';
      await host.locator(`.lesson-shell2__side-panel--map button[data-animation-id="${id}"]`).tap();
      await expect(host.locator('.runtime-stage')).toHaveAttribute('data-animation-id', id);
      const form = host.locator('.course-g04-l03-in-006-mobile-controls:visible');
      const fields = form.locator('.course-g04-l03-in-006-mobile-summary strong');
      const button = (key: string) => form.locator(`[data-in006-focus-control="${key}"]`);
      const tap = (key: string) => button(key).tap();
      await expect(form).toHaveAttribute('lang', locale);
      await expect(button('jump-5')).toBeEnabled();
      const alert = form.getByRole('alertdialog');

      // Measure before a locator action can scroll the document or the inner history.
      // Hit-test the rendered text line by line, including clipping by scroll containers.
      const inspect = async (state: 'wrong' | 'complete') => {
        const sample = await form.evaluate(async (panel, phase) => {
          await document.fonts.ready;
          await new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done())));
          const header = document.querySelector('[data-lesson-platform-header]')!.getBoundingClientRect();
          const inView = (node: Element, box: DOMRect) => {
            if (!node.checkVisibility({opacityProperty: true, visibilityProperty: true})) return false;
            if (box.width <= 0 || box.height <= 0 || box.top < header.bottom - .5 ||
              box.left < -.5 || box.bottom > innerHeight + .5 || box.right > innerWidth + .5) return false;
            for (let p: Element | null = node; p; p = p.parentElement) {
              const css = getComputedStyle(p);
              const clip = p.getBoundingClientRect();
              if (css.overflowY !== 'visible' && (box.top < clip.top - .5 || box.bottom > clip.bottom + .5)) return false;
              if (css.overflowX !== 'visible' && (box.left < clip.left - .5 || box.right > clip.right + .5)) return false;
            }
            const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
            return !!hit && node.contains(hit);
          };
          const target = (key: string) => {
            const el = panel.querySelector<HTMLButtonElement>(`[data-in006-focus-control="${key}"]`)!;
            const box = el.getBoundingClientRect();
            return {key, x: box.x + box.width / 2, y: box.y + box.height / 2,
              width: box.width, height: box.height, visible: inView(el, box), enabled: !el.disabled};
          };
          const actions = phase === 'wrong' ? [target('close-wrong')] : [target('clear'), target('new-number')];
          const lines = [...panel.querySelectorAll('[role="alertdialog"] p, [role="alertdialog"] small')].flatMap(node => {
            const range = document.createRange();
            range.selectNodeContents(node);
            return [...range.getClientRects()].map(box => ({top: box.top, bottom: box.bottom, visible: inView(node, box)}));
          });
          return {actions, lines, width: innerWidth, height: innerHeight, scrollY,
            headerBottom: header.bottom, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
            coarse: matchMedia('(any-pointer: coarse)').matches};
        }, state);
        await testInfo.attach(`${sample.width}-${state}-bounds`, {body: JSON.stringify(sample), contentType: 'application/json'});
        expect(sample.reduced && sample.coarse).toBe(true);
        for (const action of sample.actions) {
          expect(action, action.key).toMatchObject({visible: true, enabled: true});
          expect(Math.min(action.width, action.height), action.key).toBeGreaterThanOrEqual(48);
        }
        if (state === 'wrong') {
          expect(sample.lines.length).toBeGreaterThan(0);
          for (const line of sample.lines) expect(line.visible, 'complete alert text').toBe(true);
        }
        return sample;
      };

      for (const landscape of [false, true]) {
        if (landscape) await page.setViewportSize({width: 568, height: 320});
        await expect(fields.nth(1)).toHaveText('-11');
        await tap('jump-5');
        await tap('place');
        await tap('reverse');
        await expect(fields.nth(1)).toHaveText('-16');
        // An overshoot is allowed. The next placement opens the recovery panel.
        await tap('place');
        await expect(alert.locator('p')).toHaveText(es
          ? 'El punto está fuera de la recta. Invierte el último salto e inténtalo de nuevo.'
          : 'The current point is outside the number line. Reverse the last jump, then try again.');
        await expect(button('close-wrong')).toBeFocused();
        await expect(button('close-wrong')).toHaveAccessibleName(
          es ? 'Cerrar y volver a la recta numérica' : 'Close feedback and return to the number line',
        );
        const warning = await inspect('wrong');
        expect([warning.width, warning.height]).toEqual(landscape ? [568, 320] : [320, 568]);
        const close = warning.actions[0]!;
        await page.touchscreen.tap(close.x, close.y);
        await expect(alert).toHaveCount(0);
        await expect(button('jump-5')).toBeFocused();
        await expect(button('jump-5')).toHaveAttribute('aria-pressed', 'true');
        expect(await page.evaluate(() => scrollY)).toBe(warning.scrollY);
        await expect(fields.nth(1)).toHaveText('-16');
        await tap('reverse');
        await expect(fields.nth(1)).toHaveText('-6');
        await tap('place');
        await expect(fields.nth(1)).toHaveText('-1');
        await expect(alert).toHaveCount(0);
        await tap('clear');
        await expect(fields.nth(1)).toHaveText('-11');
        await tap('jump-1');
        await tap('place');
        await tap('jump-2');
        await tap('place');
        await expect(form).toHaveAttribute('data-interaction-outcome', 'complete');
        await expect(button('new-number')).toBeFocused();
        const solved = await inspect('complete');
        await expect(fields.last()).toHaveText('-11 + 3 = -8');
        const action = solved.actions.find(a => a.key === (landscape ? 'new-number' : 'clear'))!;
        await page.touchscreen.tap(action.x, action.y);
        const question = landscape ? (es ? '-8 a -15' : '-8 to -15') : (es ? '-11 a -8' : '-11 to -8');
        await expect(fields.first()).toHaveText(question);
        await expect(fields.nth(1)).toHaveText(landscape ? '-8' : '-11');
        await expect(fields.last()).toHaveText('—');
        await expect(form.locator('[data-in006-touch-line] [data-jump-id]')).toHaveCount(0);
      }

      // A focused button may remain in the DOM while the entire question
      // moves behind the fixed header when the toolbar changes position.
      await expect(button('jump-1')).toBeFocused();
      await page.setViewportSize({width: 320, height: 568});
      await expect.poll(() => form.evaluate(panel => {
        const top = document.querySelector('[data-lesson-platform-header]')!.getBoundingClientRect().bottom;
        const rect = panel.getBoundingClientRect();
        return rect.top >= top - .5 && rect.bottom <= innerHeight + .5 &&
          panel.contains(document.activeElement);
      })).toBe(true);
      await expect(fields.first()).toHaveText(es ? '-8 a -15' : '-8 to -15');

      // On a long exercise the document may be scrolled well past the drawing.
      // The confirmation and both choices must be usable without another scroll.
      const exit = host.locator('[data-exit-trigger="modern-accessible-control"]:visible');
      await exit.tap();
      const dialog = host.locator('.lesson-shell2__exit-prompt--modern');
      const stay = dialog.locator('[data-exit-choice="stay"]');
      await expect(stay).toBeFocused();
      await expect(host.locator('.lesson-shell2__exit-source-image, .lesson-shell2__exit-source-hit')).toHaveCount(0);
      const decision = await dialog.evaluate(node => {
        const box = node.getBoundingClientRect();
        const choices = Array.from(node.querySelectorAll('button'), button => {
          const rect = button.getBoundingClientRect();
          const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
          return {key: button.dataset.exitChoice, x, y, hit: button.contains(document.elementFromPoint(x, y)),
            visible: rect.top >= 0 && rect.bottom <= innerHeight && rect.left >= 0 &&
              rect.right <= innerWidth && rect.height >= 44 && rect.width >= 44};
        });
        return {covers: box.top === 0 && box.left === 0 && box.bottom >= innerHeight &&
          box.right >= document.documentElement.clientWidth, choices};
      });
      await testInfo.attach('phone-exit', {body: JSON.stringify(decision), contentType: 'application/json'});
      expect(decision.covers).toBe(true);
      expect(decision.choices.map(item => item.key)).toEqual(['exit', 'stay']);
      expect(decision.choices.every(item => item.visible && item.hit)).toBe(true);
      const cancel = decision.choices[1]!;
      await page.touchscreen.tap(cancel.x, cancel.y);
      await expect(dialog).toHaveCount(0);
      await expect(exit).toBeFocused();
      await expect(host).toHaveAttribute('data-current-animation-id', id);
      await expect(fields.first()).toHaveText(es ? '-8 a -15' : '-8 to -15');

      // Stay must restore a usable trigger even when the toolbar moves during rotation.
      // Check the actual hit targets before any locator can scroll them back into view.
      const rotatedExit = async (width: 320 | 568, open: boolean) => {
        if (open) await expect(stay).toBeFocused();
        else {
          await expect(dialog).toHaveCount(0);
          await expect(exit).toBeFocused();
        }
        const sample = await host.evaluate(async (root, opened) => {
          await document.fonts.ready;
          for (let i = 0; i < 3; i++) await new Promise<void>(done => requestAnimationFrame(() => done()));
          const header = root.querySelector('[data-lesson-platform-header]')!.getBoundingClientRect();
          const selector = opened ? '.lesson-shell2__exit-prompt--modern [data-exit-choice]'
            : '[data-exit-trigger="modern-accessible-control"]';
          const targets = [...root.querySelectorAll<HTMLButtonElement>(selector)]
            .filter(button => button.getClientRects().length).map(button => {
              const r = button.getBoundingClientRect();
              const points = [[.5, .5], [.2, .2], [.8, .2], [.2, .8], [.8, .8]] as const;
              const hit = points.every(([u, v]) => button.contains(
                document.elementFromPoint(r.left + u * r.width, r.top + v * r.height),
              ));
              return {key: button.dataset.exitChoice ?? button.dataset.exitTrigger,
                x: r.left + r.width / 2, y: r.top + r.height / 2, top: r.top, bottom: r.bottom,
                focused: button === document.activeElement, hit,
                visible: !button.disabled && r.width >= 44 && r.height >= 44 &&
                  r.top >= (opened ? 0 : header.bottom) && r.bottom <= innerHeight &&
                  r.left >= 0 && r.right <= innerWidth};
            });
          return {viewport: [innerWidth, innerHeight], headerBottom: header.bottom, scrollY, targets};
        }, open);
        await testInfo.attach('exit-' + width + (open ? '-open' : '-return'),
          {body: JSON.stringify(sample), contentType: 'application/json'});
        expect(sample.viewport).toEqual(width === 320 ? [320, 568] : [568, 320]);
        expect(sample.targets.map(t => t.key)).toEqual(open ? ['exit', 'stay'] : ['modern-accessible-control']);
        expect(sample.targets.every(t => t.visible && t.hit), JSON.stringify(sample)).toBe(true);
        const focused = sample.targets[open ? 1 : 0]!;
        expect(focused.focused).toBe(true);
        await expect(host).toHaveAttribute('data-current-animation-id', id);
        await expect(fields).toHaveText([es ? '-8 a -15' : '-8 to -15', '-8', '—']);
        return focused;
      };

      await exit.tap();
      await expect(stay).toBeFocused();
      await page.setViewportSize({width: 568, height: 320});
      const landscapeStay = await rotatedExit(568, true);
      await page.touchscreen.tap(landscapeStay.x, landscapeStay.y);
      const returned = await rotatedExit(568, false);
      await page.touchscreen.tap(returned.x, returned.y);
      await expect(stay).toBeFocused();
      await page.setViewportSize({width: 320, height: 568});
      await rotatedExit(320, true);
      await page.keyboard.press('Escape');
      await rotatedExit(320, false);
    });

    test(`IN006 keeps live jumps and the next question on the drawing in ${locale}`, async ({baseURL, page}, testInfo) => {
      await page.emulateMedia({reducedMotion: 'reduce'});
      await openLesson(page, baseURL!, `${locale === 'es' ? '/es' : ''}/courses/4/3?mode=focus`);
      await selectPageFromCourseMap(page, PLAYER, 'course-g04-l03-in-006');
      const host = page.locator(ROOT);
      const stage = host.locator('.runtime-stage');
      await expect(stage).toHaveAttribute('data-animation-id', 'course-g04-l03-in-006');
      await expect(stage.locator('[data-current-js-controls-ready="true"]')).toBeVisible();
      const controls = host.locator('.course-g04-l03-in-006-mobile-controls:visible');
      const es = locale === 'es';
      const firstQuestion = es ? '-11 a -8' : '-11 to -8';
      const nextQuestion = es ? '-8 a -15' : '-8 to -15';
      const question = stage.locator('[data-dynamic-question-overlay]');
      const control = (key: string) => controls.locator(`[data-in006-focus-control="${key}"]`);
      const tap = (key: string) => control(key).tap();
      const expectButton = async (key: string, text: string, name = text) => {
        const button = control(key);
        await expect(button).toBeVisible();
        await expect(button).toHaveText(text);
        await expect(button).toHaveAccessibleName(name);
      };
      await expect(controls).toHaveAccessibleName(es ? 'Saltos en la recta numérica' : 'Number-line jump controls');
      const summary = controls.locator('.course-g04-l03-in-006-mobile-summary');
      const fields = summary.locator('strong');
      const equation = stage.locator('[data-dynamic-equation-overlay]');
      const arc = stage.locator('g[data-jump-id] path');
      const touchArcs = controls.locator('[data-in006-touch-line] g[data-jump-id] path');
      // A locator can scroll a button into view before the touch. Measure from
      // the actual touch event so the check includes focus and feedback changes.
      await controls.evaluate(panel => {
        panel.addEventListener('touchstart', event => {
          const target = event.target;
          if (target instanceof Element && target.closest('[data-in006-focus-control]')) {
            panel.setAttribute('data-test-touch-y', String(window.scrollY));
            panel.setAttribute('data-test-touch-key', target.closest('[data-in006-focus-control]')!
              .getAttribute('data-in006-focus-control')!);
            panel.setAttribute('data-test-document-height', String(document.documentElement.scrollHeight));
          }
        }, {capture: true, passive: true});
      });
      // Compare actual hit testing and bounds in the same frame as the fixed header.
      const samplePanel = () => summary.evaluate(async el => {
        await document.fonts.ready;
        await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
        const header = document.querySelector('[data-lesson-platform-header]')!.getBoundingClientRect();
        const panel = el.closest('[data-interaction-companion-surface]')!;
        const touchY = panel.getAttribute('data-test-touch-y');
        const elements = [...el.querySelectorAll('p, [data-in006-touch-line]')];
        const bounds = (item: Element | null) => {
          if (!item) throw new Error('Missing IN006 feedback or jump prompt');
          const rect = item.getBoundingClientRect();
          const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
          return {
            name: item.textContent?.trim(),
            top: rect.top,
            bottom: rect.bottom,
            visible: rect.width > 0 && rect.height > 0 && rect.left >= -0.5 &&
              rect.right <= innerWidth + 0.5 && rect.top >= header.bottom - 0.5 &&
              rect.bottom <= innerHeight + 0.5 && hit !== null && item.contains(hit),
          };
        };
        return {
          viewport: [innerWidth, innerHeight],
          headerBottom: header.bottom,
          touchPoints: navigator.maxTouchPoints,
          coarse: matchMedia('(any-pointer: coarse)').matches,
          documentHeightAtTouch: Number(panel.getAttribute('data-test-document-height')),
          documentHeight: document.documentElement.scrollHeight,
          scrollY: window.scrollY,
          scrollDelta: touchY === null ? null : window.scrollY - Number(touchY),
          prompt: bounds(panel.querySelector('legend')),
          items: elements.map(bounds),
        };
      });
      const expectFeedback = async (value: string, label: string) => {
        await expect(equation).toHaveText(value);
        await expect(fields.last()).toHaveText(value);
        await expect(touchArcs.last()).toHaveAttribute('d', (await arc.last().getAttribute('d'))!);
        const sample = await samplePanel();
        await testInfo.attach(label + '-bounds', {body: JSON.stringify(sample), contentType: 'application/json'});
        expect(sample.touchPoints).toBeGreaterThan(0);
        expect(sample.coarse).toBe(true);
        expect(sample.scrollDelta, label + ' scrolled after the touch').toBe(0);
        expect(sample.prompt.visible, label + ' jump selection prompt').toBe(true);
        expect(sample.items, label).toHaveLength(4);
        for (const item of sample.items) expect(item.visible, label + ' ' + item.name).toBe(true);
        await testInfo.attach(label, {body: await page.screenshot(), contentType: 'image/png'});
      };
      await expect(controls).toHaveAttribute('lang', locale);
      await expect(stage).toHaveAttribute('data-runtime-language', 'en');
      await expect(host.locator('.runtime-shell')).toHaveAttribute('data-runtime-audio-language', locale);
      await expect(host.locator('.lesson-shell2__page-heading h1')).toHaveText(
        es ? 'Los números en la recta numérica' : 'Numbers on the Number Line',
      );
      await expect(summary.locator('span').nth(1)).toBeVisible();
      await expect(summary.locator('span').nth(1)).toHaveText(es ? 'Posición actual' : 'Current position');
      await expect(fields).toHaveText([firstQuestion, '-11', '—']);
      if (es) {
        await expect(question).toBeVisible();
        await expect(question).toHaveText(firstQuestion);
      }
      await expectButton('jump-2', '+2', es ? 'Elige un salto de 2 hacia la derecha' : 'Select jump 2 to the right');
      await expectButton('reverse', es ? 'Invertir salto' : 'Reverse last jump');
      await expectButton('new-number', es ? 'Otro número' : 'New Number');
      await expectButton('clear', es ? 'Borrar' : 'Clear');
      await tap('jump-1');
      await tap('place');
      await expect(fields.nth(1)).toHaveText('-10');
      const jump = stage.locator('g[data-jump-id]');
      await expect(jump.locator('path')).toBeVisible();
      await expect(jump.locator('circle')).toHaveAttribute('cy', '324.1');
      await expect(stage.locator('[data-dynamic-equation-overlay]')).toBeVisible();
      await expect(stage.locator('[data-dynamic-equation-overlay]')).toHaveText('-11 + 1 = -10');
      await expectFeedback('-11 + 1 = -10', 'portrait-first-jump');
      await tap('jump-2');
      await expect(control('jump-2')).toHaveAttribute('aria-pressed', 'true');
      await expectButton('place', es ? 'Salta +2' : 'Place +2 jump');
      await tap('place');
      await expect(fields.nth(1)).toHaveText('-8');
      await expect(touchArcs).toHaveCount(2);
      await expectFeedback('-11 + 3 = -8', 'portrait-correct');
      await tap('new-number');
      await expect(fields.first()).toHaveText(nextQuestion);
      await expect(question).toHaveText(nextQuestion);
      await expect(question).toBeVisible();
      await expect(stage.locator('g[data-jump-id]')).toHaveCount(0);
      await expect(touchArcs).toHaveCount(0);
      await expect(equation).toHaveCount(0);
      await tap('jump-2');
      await tap('place');
      await expect(fields.nth(1)).toHaveText('-6');
      await expectFeedback('-8 + 2 = -6', 'portrait-next-question');
      await page.setViewportSize({width: 844, height: 390});
      await expect(question).toBeVisible();
      await expect(question).toHaveText(nextQuestion);
      await expect(stage.locator('[data-in006-focus-control]:visible')).toHaveCount(0);
      await expect(controls.locator('[data-in006-focus-control="jump-1"]')).toBeEnabled();

      await expect(controls.locator('legend')).toHaveText(es ? 'Elige un salto. Puedes usarlo varias veces.' : 'Select a reusable jump');
      // Scroll past the drawing before using any locator that can reposition
      // the viewport. The prompt must be readable even at the page bottom.
      await page.evaluate(() => window.scrollTo({top: document.documentElement.scrollHeight, behavior: 'instant'}));
      const scrolledPanel = await samplePanel();
      await testInfo.attach('landscape-scrolled-bounds', {body: JSON.stringify(scrolledPanel), contentType: 'application/json'});
      expect(scrolledPanel.scrollY).toBeGreaterThan(0);
      expect(scrolledPanel.scrollY).toBe(scrolledPanel.documentHeight - scrolledPanel.viewport[1]);
      expect(scrolledPanel.prompt.visible, 'jump selection prompt after scrolling').toBe(true);
      expect(scrolledPanel.items.every(item => item.visible), 'feedback after scrolling').toBe(true);
      await testInfo.attach('landscape-scrolled', {body: await page.screenshot(), contentType: 'image/png'});
      await tap('reverse');
      await expectFeedback('-8 + -2 = -10', 'landscape-reverse');

      // Two leftward jumps land outside the line. The next placement
      // should offer recovery in the UI language without discarding work.
      await tap('clear');
      await tap('jump-4');
      for (let i = 0; i < 2; i++) {
        await tap('place');
        if (i === 0) await expectFeedback('-8 + 4 = -4', 'landscape-place');
        await tap('reverse');
      }
      await expect(fields.nth(1)).toHaveText('-16');
      await expect(controls.locator('.course-g04-l03-in-006-mobile-instruction')).toContainText(
        es ? 'El punto está fuera de la recta.' : 'The current position is outside the',
      );
      await tap('place');
      const alert = controls.getByRole('alertdialog');
      await expect(alert).toHaveAccessibleName(es ? 'Pista para corregir el salto' : 'Invalid jump placement feedback');
      await expect(alert).toContainText(es ? 'El punto está fuera de la recta.' : 'The current point is outside the number line.');
      await expectButton('close-wrong', es ? 'Cerrar' : 'Close',
        es ? 'Cerrar y volver a la recta numérica' : 'Close feedback and return to the number line');
      await tap('close-wrong');
      await expect(alert).toHaveCount(0);
      await expect(control('jump-4')).toBeFocused();
      await expect(control('jump-4')).toHaveAttribute('aria-pressed', 'true');
      await expect(controls).toHaveAttribute('data-test-touch-key', 'close-wrong');
      const closedPanel = await samplePanel();
      expect(closedPanel.scrollDelta, 'closing feedback moved the page').toBe(0);
      await expect(fields.nth(1)).toHaveText('-16');
      await tap('reverse');
      await expect(fields.nth(1)).toHaveText('-8');
      await expectFeedback('-8 + 0 = -8', 'landscape-recovery');

      // A larger root size makes the translated directory taller. Exercise the
      // bottom edge without a locator action that scrolls the prompt back.
      await page.evaluate(async () => {
        const root = document.documentElement;
        root.style.fontSize = (parseFloat(getComputedStyle(root).fontSize) * 1.25) + 'px';
        await document.fonts.ready;
        await new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done())));
      });
      // Let the resized stage settle, then deliberately scroll to the true
      // bottom. Take the visibility sample separately without another action.
      await expect.poll(async () => {
        await page.evaluate(() => window.scrollTo({top: document.documentElement.scrollHeight, behavior: 'instant'}));
        const reading = await samplePanel();
        return reading.documentHeight - reading.viewport[1] - reading.scrollY;
      }).toBe(0);
      const enlarged = await samplePanel();
      await testInfo.attach('landscape-enlarged-bounds', {body: JSON.stringify(enlarged), contentType: 'application/json'});
      expect(enlarged.scrollY).toBe(enlarged.documentHeight - enlarged.viewport[1]);
      expect(enlarged.prompt.visible).toBe(true);
      expect(enlarged.items.every(item => item.visible)).toBe(true);
      await expectNoHorizontalOverflow(page);
      await expectSingleLiveControlSurface(page);
    });
  }
});
