import {expect, test, type Page} from '@playwright/test';

/**
 * Phase 0 measurement spec for the widescreen presentation.
 *
 * Records what the learner actually gets at each breakpoint and pins the
 * invariants the presentation depends on: the authored content band keeps its
 * aspect, the chrome rows are cropped exactly, nothing clips, and the control
 * surface stays single.
 *
 * The registered G4 L3 lesson requires this layout even with a stale flag.
 */

const PLAYER = [
  '[data-lesson-player="g4-l3-whole-lesson-mvp"]',
  '[data-hydrated="true"]',
  '[data-resume-decision="resolved"]',
].join('');
const ROOT = 'main.lesson-shell2';
const PLANE = '.lesson-shell2__legacy-stage';
const INNER = '.lesson-shell2__stage';

// Authored facts, mirrored from the descriptor.
const STAGE = {width: 800, height: 600};
const HEADER = 109;
const FOOTER = 76;
const BAND = STAGE.height - HEADER - FOOTER; // 415
const BAND_ASPECT = STAGE.width / BAND;      // 1.9277…

const BREAKPOINTS = [
  {width: 1920, height: 1080},
  {width: 1600, height: 1000},
  {width: 1440, height: 900},
  {width: 1366, height: 768},
  {width: 1280, height: 800},
];

test.beforeEach(async ({page}) => {
  // Geometry review must never emit learner records or reach an external LRS.
  await page.route('**/api/learning-events', async (route) => {
    await route.fulfill({status: 204});
  });
});

async function openLesson(page: Page) {
  // Progress is stored per device, so a worker that finished the lesson in an
  // earlier test would otherwise reopen straight onto the finished screen.
  await page.addInitScript(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
  const response = await page.goto('/courses/4/3', {waitUntil: 'domcontentloaded'});
  expect(response?.status()).toBe(200);
  await expect(page.locator(PLAYER)).toBeVisible();
  await expect(page.locator(ROOT)).not.toHaveAttribute(
    'data-stage-render-mode',
    'measuring',
  );
  await page.waitForLoadState('networkidle');
}

test.describe('widescreen presentation geometry', () => {
  for (const locale of ['en', 'es'] as const) {
    for (const [lesson, animation] of [
      ['3/2', 'course-g03-l02-ir-001-87689b4b'],
      ['4/3', 'course-g04-l03-ir-001-341242cc'],
      ['4/5', 'course-g04-l05-ir-001'],
      ['4/10', 'course-g04-l10-ir-001'],
      ['4/11', 'course-g04-l11-ir-001'],
      ['5/3', 'course-g05-l03-ir-001-c420d2ff'],
      ['5/4', 'course-g05-l04-ir-001-a662633d'],
      ['5/5', 'course-g05-l05-ir-001-664ab764'],
    ] as const) {
      test(`${locale} ${lesson} uses one modern player on phones and desktops`, async ({page}) => {
        const prefix = locale === 'es' ? '/es' : '';
        for (const viewport of [{width: 1600, height: 900}, {width: 390, height: 844}]) {
          await page.setViewportSize(viewport);
          const response = await page.goto(`${prefix}/courses/${lesson}?mode=focus`);
          expect(response?.status()).toBe(200);
          const host = page.locator(ROOT);
          await expect(host).toHaveCount(1);
          await expect(host).toHaveAttribute('data-host-presentation', 'modern-wide');
          await expect(host).toHaveAttribute('data-modern-control-presentation', 'true');
          const stage = host.locator('.runtime-stage');
          await expect(stage).toHaveAttribute('data-animation-id', animation);
          await expect(host).toHaveAttribute('lang', locale);
          await expect(host.locator('.runtime-shell')).toHaveAttribute('data-runtime-audio-language', locale);
          if (lesson === '4/3' || lesson === '4/5') {
            await expect(stage).toHaveAttribute('data-runtime-language', 'en');
          }
          if (lesson === '4/3') {
            await expect(stage).toHaveAttribute('data-loaded-swf-host-composite', 'true');
            await expect(host.locator('.lesson-shell2__stage')).toHaveAttribute('data-loaded-swf-host-composite', 'true');
            await expect(host.locator('.lesson-shell2__legacy-stage')).toHaveAttribute('data-source-background-companion-status', 'ready');
            await expect(host.locator('.lesson-shell2__page-heading h1')).toHaveText(locale === 'es' ? 'Introducción' : 'Introduction');
          }
          const canvas = stage.locator('canvas[data-render-state="ready"][data-render-visual="true"]');
          await expect(canvas).toBeVisible({timeout: 45000});
          // The English G4 opening binds the animation ID to its canvas wrapper.
          const drawnId = await canvas.evaluate(node => node.getAttribute('data-course-canvas') ??
            node.closest('[data-animation-id]')?.getAttribute('data-animation-id'));
          expect(drawnId).toBe(animation);
          await expect(host).toHaveAttribute('data-map-open', 'false');
          await expect(host.locator('.lesson-shell2__spine')).toBeVisible();
          const toolbar = host.locator('.lesson-shell2__modern-toolbar');
          await expect(toolbar).toBeVisible();
          await expect(toolbar.locator('[data-responsive-focus-key="replay"]')).toBeVisible();
          await expect(host.locator([
            '.lesson-shell2__source-chrome', '.lesson-shell2__legacy-header-hits',
            '.lesson-shell2__legacy-tools', '.lesson-shell2__legacy-hit',
            '.lesson-shell2__media-hits', '[data-responsive-focus-surface="legacy"]',
          ].join(', '))).toHaveCount(0);
          if (viewport.width >= 1280) {
            // Wide layouts put the return link in the course directory.
            const home = host.locator('.lesson-shell2__spine [data-lesson-nav="learning-home"]');
            await expect(home).toBeVisible();
            await expect(home).toHaveAttribute('href', locale === 'es' ? '/es' : '/');
          } else {
            await toolbar.locator('[data-exit-trigger="modern-accessible-control"]').click();
            const prompt = host.locator('.lesson-shell2__exit-prompt--modern');
            await expect(prompt).toBeVisible();
            await expect(prompt).toHaveAttribute('data-source-asset-status', 'not-supplied');
            await prompt.locator('[data-exit-choice="stay"]').click();
            await expect(prompt).toHaveCount(0);
          }
        }
      });
    }
  }

  test('the lesson renders the widescreen presentation', async ({page}) => {
    await openLesson(page);
    await expect(page.locator(ROOT)).toHaveAttribute(
      'data-host-presentation',
      'modern-wide',
    );
  });

  test('the authored band keeps its aspect and grows with the display', async ({page}) => {
    await openLesson(page);
    const measurements: {viewport: string; plane: string; ratio: number; share: number}[] = [];

    for (const viewport of BREAKPOINTS) {
      await page.setViewportSize(viewport);
      await page.waitForTimeout(120);

      const plane = await page.locator(PLANE).boundingBox();
      expect(plane, `${viewport.width}: plane must be laid out`).not.toBeNull();
      const {width, height} = plane!;

      const ratio = width / height;
      expect(
        Math.abs(ratio - BAND_ASPECT),
        `${viewport.width}: aspect ${ratio} should be ${BAND_ASPECT}`,
      ).toBeLessThan(0.01);

      // Every breakpoint must beat the legacy 800 x 415 teaching plane.
      expect(width, `${viewport.width}: plane should exceed the authored width`)
        .toBeGreaterThan(STAGE.width);

      // No horizontal overflow at any width.
      const overflows = await page.evaluate(() =>
        document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
      expect(overflows, `${viewport.width}: page must not scroll sideways`).toBe(false);

      measurements.push({
        viewport: `${viewport.width}x${viewport.height}`,
        plane: `${Math.round(width)}x${Math.round(height)}`,
        ratio: Number(ratio.toFixed(3)),
        share: Number(((width * height) / (viewport.width * viewport.height) * 100).toFixed(1)),
      });
    }

    // The measurement record is the point of this spec, not a side effect.
    test.info().annotations.push({
      type: 'plane-geometry',
      description: JSON.stringify(measurements),
    });

    const areas = measurements.map((m) => {
      const [w, h] = m.plane.split('x').map(Number);
      return w! * h!;
    });
    expect(areas[0], 'the widest display must give the largest plane')
      .toBeGreaterThan(areas.at(-1)!);
  });

  test('the chrome rows are cropped exactly, not merely hidden', async ({page}) => {
    await openLesson(page);
    await page.setViewportSize({width: 1920, height: 1080});
    await page.waitForTimeout(120);

    const plane = (await page.locator(PLANE).boundingBox())!;
    const inner = (await page.locator(INNER).first().boundingBox())!;

    // The authored plane is taller than the window onto it, by exactly the two
    // chrome bands, and is pushed up by exactly the header.
    const scale = plane.width / STAGE.width;
    expect(Math.abs(inner.height - STAGE.height * scale)).toBeLessThan(2);
    expect(Math.abs((plane.y - inner.y) - HEADER * scale)).toBeLessThan(2);
    expect(Math.abs((inner.y + inner.height) - (plane.y + plane.height) - FOOTER * scale))
      .toBeLessThan(2);
  });

  test('no source chrome or hit area is rendered', async ({page}) => {
    await openLesson(page);
    for (const selector of [
      '.lesson-shell2__source-chrome',
      '.lesson-shell2__chrome-lesson-title',
      '.lesson-shell2__legacy-header-hits',
      '.lesson-shell2__legacy-tools',
      '.lesson-shell2__media-hits',
    ]) {
      await expect(page.locator(selector), selector).toHaveCount(0);
    }
  });

  test('exactly one Next and one Previous are reachable', async ({page}) => {
    await openLesson(page);
    await page.setViewportSize({width: 1920, height: 1080});
    await page.waitForTimeout(120);

    const reachable = await page.evaluate(() => {
      const visible = (element: Element) => {
        const style = getComputedStyle(element);
        return style.display !== 'none' &&
          style.visibility !== 'hidden' &&
          !element.closest('[inert],[aria-hidden="true"]') &&
          (element as HTMLElement).getClientRects().length > 0;
      };
      const controls = [...document.querySelectorAll('button, [role="button"]')]
        .filter(visible)
        .map((element) => (element.textContent ?? '').trim().toLowerCase());
      return {
        next: controls.filter((label) => label.includes('next')).length,
        previous: controls.filter((label) => label.includes('previous')).length,
      };
    });

    expect(reachable.next, 'Next must exist once').toBe(1);
    expect(reachable.previous, 'Previous must exist once').toBe(1);
  });

  test('engineering instruments stay out of the learner surface', async ({page}) => {
    await openLesson(page);
    await expect(page.locator(ROOT)).toHaveAttribute('data-reviewer-mode', 'false');
    await expect(page.locator('.lesson-shell2__transport-boundary')).toHaveCount(0);
    await expect(page.locator('.lesson-shell2__modern-timeline')).toHaveCount(0);
    // Narrow deliberately: the page legitimately carries an accessibility
    // boundary sentence mentioning keyboard parity. What must be absent is the
    // transport-parity instrument notice.
    await expect(
      page.getByText('Flash transport parity', {exact: false}),
    ).toHaveCount(0);
    await expect(page.getByText('frames', {exact: false})).toHaveCount(0);
  });
});
