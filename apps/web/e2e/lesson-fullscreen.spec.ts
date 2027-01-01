import {expect, test, type Locator, type Page} from '@playwright/test';

function fullscreenControls(page: Page, host: Locator, touch: boolean) {
  const key = (name: string) => host.locator(`[data-responsive-focus-key="${name}"]`);
  const press = async (button: Locator) => {
    // A page can take longer to load than the toolbar's idle timeout.
    if (await host.getAttribute('data-controls-visible') === 'false') {
      if (touch) await page.touchscreen.tap(8, 8);
      else await page.mouse.move(8, 8);
      await expect(host).toHaveAttribute('data-controls-visible', 'true');
    }
    if (touch) await button.tap();
    else await button.click();
  };
  return {key, press};
}

// G4 L3 uses the cropped teaching band. G5 L4 registers the full 4:3 plane.
async function expectTeachingArea(plane: Locator, height: number) {
  await expect(plane).toBeInViewport({ratio: 0.99});
  await expect.poll(() => plane.evaluate((element, authoredHeight) => {
    const rect = element.getBoundingClientRect();
    const maxWidth = Math.min(innerWidth, innerHeight * 800 / authoredHeight);
    const drawing = element.querySelector('canvas[data-render-state="ready"]')?.getBoundingClientRect();
    return !!drawing && Math.abs(drawing.width - rect.width) < 2 &&
      Math.abs(drawing.left - rect.left) < 2 && rect.width >= maxWidth - 2 &&
      Math.abs(rect.height - rect.width * authoredHeight / 800) < 2 &&
      rect.left >= -1 && rect.top >= -1 &&
      rect.right <= innerWidth + 1 && rect.bottom <= innerHeight + 1;
  }, height)).toBe(true);
}

const languages = {
  'en-US': {prefix: '', enter: 'Full screen', exit: 'Exit full screen'},
  'zh-CN': {prefix: '', enter: '全屏教学', exit: '退出全屏'},
  'es-ES': {prefix: '/es', enter: 'Pantalla completa', exit: 'Salir de pantalla completa'},
};

for (const [lesson, locale, width, height, api] of [
  ['4/3', 'en-US', 1440, 900, 'native'],
  ['4/3', 'zh-CN', 390, 844, 'denied'],
  ['4/3', 'es-ES', 320, 568, 'missing'],
  ['5/4', 'en-US', 390, 844, 'missing'],
  ['5/4', 'zh-CN', 1280, 720, 'native'],
  ['5/4', 'es-ES', 820, 1180, 'denied'],
] as const) {
  test.describe(`Fullscreen ${lesson} ${locale} ${width}×${height} ${api}`, () => {
    const touch = width <= 820;
    test.use({locale, viewport: {width, height}, hasTouch: touch, isMobile: touch});

    test('keeps the teaching plane, playback and navigation intact', async ({page}) => {
      test.setTimeout(90_000);
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/api/learning-events', route => route.fulfill({status: 204}));
      await page.emulateMedia({reducedMotion: 'no-preference'});
      if (api !== 'native') {
        await page.addInitScript(mode => {
          Object.defineProperty(Element.prototype, 'requestFullscreen', {
            value: mode === 'missing' ? undefined : async () => {
              throw new DOMException('Fullscreen denied', 'NotAllowedError');
            },
          });
        }, api);
      }

      const labels = languages[locale];
      const response = await page.goto(`${labels.prefix}/courses/${lesson}?mode=focus`, {
        waitUntil: 'domcontentloaded',
      });
      expect(response?.status()).toBe(200);
      const player = page.locator('[data-lesson-player][data-hydrated="true"]');
      const host = player.locator('main.lesson-shell2');
      const stage = host.locator('.runtime-stage');
      const plane = host.locator('.lesson-shell2__legacy-stage');
      const spine = host.locator('.lesson-shell2__spine');
      const {key, press} = fullscreenControls(page, host, touch);
      const toggle = key('fullscreen');
      const nativeActive = () => page.evaluate(() => document.fullscreenElement !== null);
      await expect(host).toHaveAttribute('data-host-presentation', 'modern-wide');
      await expect(host).toHaveAttribute('lang', labels.prefix ? 'es' : 'en');
      await expect(spine).toBeVisible();
      await expect(toggle).toHaveAccessibleName(labels.enter);
      await expect(stage).toHaveAttribute('data-runtime-first-paint', 'ready', {timeout: 45_000});
      await expect(stage.locator('canvas').first()).toHaveAttribute('data-render-state', 'ready');
      const frame = async () => Number(await stage.getAttribute('data-flash-frame'));
      const first = await frame();
      await expect.poll(frame).toBeGreaterThan(first);
      await press(key('pause'));
      await expect(host.locator('.runtime-shell')).toHaveAttribute('data-runtime-paused', 'true');
      const held = await frame();
      const original = await stage.elementHandle();
      const checkContinuity = async () => {
        expect(await stage.evaluate((node, before) => node === before, original)).toBe(true);
        await expect(key('pause')).toHaveAttribute('data-playback-action', 'play');
        expect(await frame()).toBe(held);
      };

      await press(toggle);
      await expect(host).toHaveAttribute('data-teaching-fullscreen', 'true');
      await expect.poll(nativeActive).toBe(api === 'native');
      await expect(toggle).toHaveAccessibleName(labels.exit);
      await expect(spine).toBeHidden();
      await expect(host.locator('[data-lesson-platform-header]')).toBeHidden();
      await expectTeachingArea(plane, lesson === '4/3' ? 415 : 600);
      if (touch) {
        await page.setViewportSize({width: height, height: width});
        await expectTeachingArea(plane, lesson === '4/3' ? 415 : 600);
      }
      await checkContinuity();
      if (api === 'denied') await page.keyboard.press('Escape');
      else await press(toggle);
      await expect(host).not.toHaveAttribute('data-teaching-fullscreen', 'true');
      await expect.poll(nativeActive).toBe(false);
      await expect(toggle).toHaveAccessibleName(labels.enter);
      await expect(spine).toBeVisible();
      await checkContinuity();

      await press(toggle);
      await expect(host).toHaveAttribute('data-teaching-fullscreen', 'true');
      await press(key('pause'));
      await expect.poll(frame).toBeGreaterThan(held);
      for (const [direction, ordinal] of [['next', '2'], ['previous', '1']] as const) {
        await press(key(direction));
        await expect(player).toHaveAttribute('data-current-page', ordinal);
        await expect(stage).toHaveAttribute('data-animation-id', (await player.getAttribute('data-current-animation-id'))!);
        await expect(stage).toHaveAttribute('data-runtime-first-paint', 'ready', {timeout: 30_000});
        await expect(host).toHaveAttribute('data-teaching-fullscreen', 'true');
      }
      // A browser or operating-system exit must update the same control.
      if (api === 'native') await page.evaluate(() => document.exitFullscreen());
      else await press(toggle);
      await expect(toggle).toHaveAccessibleName(labels.enter);
      await expect(spine).toBeVisible();
      expect(errors).toEqual([]);
    });
  });
}

test.describe('Touch input in teaching mode', () => {
  test.use({isMobile: true, hasTouch: true, viewport: {width: 390, height: 844}});
  test('keeps the selected jump and point when entering, rotating and leaving', async ({page, browserName}) => {
    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.goto('/courses/4/3?mode=focus');
    const host = page.locator('main.lesson-shell2');
    const toggle = host.locator('[data-responsive-focus-key="fullscreen"]');
    await page.locator('[data-lesson-player][data-hydrated="true"]').waitFor();
    await host.locator('[data-responsive-focus-key="map"]').tap();
    await host.locator('button[data-animation-id="course-g04-l03-in-006"]').tap();
    const form = host.locator('.course-g04-l03-in-006-mobile-controls:visible');
    const jump = form.locator('[data-in006-focus-control="jump-5"]');
    const point = form.locator('.course-g04-l03-in-006-mobile-summary strong').nth(1);
    await expect(point).toHaveText('-11');
    await jump.tap();
    await toggle.tap();
    await expect(host).toHaveAttribute('data-teaching-fullscreen', 'true');
    await expect(jump).toHaveAttribute('aria-pressed', 'true');
    await form.locator('[data-in006-focus-control="place"]').tap();
    await expect(point).toHaveText('-6');
    // Rotate the emulated device. Chromium disallows resizing a native
    // fullscreen OS window via Browser.setWindowBounds.
    if (browserName === 'chromium') {
      const device = await page.context().newCDPSession(page);
      await device.send('Emulation.setDeviceMetricsOverride', {
        mobile: true, width: 844, height: 390, deviceScaleFactor: 1,
        screenOrientation: {type: 'landscapePrimary', angle: 90},
      });
    } else {
      await page.setViewportSize({width: 844, height: 390});
    }
    await expect.poll(() => page.evaluate(() => [innerWidth, innerHeight])).toEqual([844, 390]);
    await expect(point).toHaveText('-6');
    await expect(host).toHaveAttribute('data-controls-visible', 'false', {timeout: 6000});
    await page.touchscreen.tap(8, 8);
    await expect(host).toHaveAttribute('data-controls-visible', 'true');
    await toggle.tap();
    await expect(host).toHaveAttribute('data-teaching-fullscreen', 'false');
    await expect(point).toHaveText('-6');
  });
});

// The public 1,751-page fixture does not serve upper grades. Run this case
// against the combined localhost build from scripts/g678-release-local.mjs.
if (process.env.HELP_MATH_G678_COMPILED_LOCAL_QA === '1') {
  for (const [width, height] of [[1920, 1080], [820, 1180], [390, 844]] as const) {
    test.describe(`G6–G8 native fullscreen ${width}×${height}`, () => {
      const touch = width <= 820;
      test.use({viewport: {width, height}, hasTouch: touch, isMobile: touch});

      test('fits pages 1–5 and opens the Vocabulary glossary', async ({page}) => {
        test.setTimeout(90_000);
        const errors: string[] = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', message => {
          if (message.type() === 'error') errors.push(message.text());
        });
        await page.emulateMedia({reducedMotion: 'reduce'});
        await page.goto('/courses/shared/nms002/3?mode=focus');
        const host = page.locator('main.lesson-shell2');
        const {key, press} = fullscreenControls(page, host, touch);
        const stage = (ordinal: number) => host.locator(`[data-hfr-page="shared-nms002-l03-p00${ordinal}"]`);
        const canvas = (ordinal: number) => stage(ordinal).locator('canvas[data-canvas-status="ready"]');

        await expect(canvas(1)).toBeVisible({timeout: 30_000});
        await press(key('fullscreen'));
        await expect.poll(() => host.evaluate(node => document.fullscreenElement === node)).toBe(true);
        await expect(host).toHaveAttribute('data-teaching-fullscreen', 'true');
        await expect.poll(() => page.evaluate(() => [innerWidth, innerHeight])).toEqual([width, height]);

        for (const ordinal of [1, 2, 3, 4, 5]) {
          await test.step(`Page ${ordinal}`, async () => {
            if (ordinal > 1) await press(key('next'));
            const drawing = canvas(ordinal);
            await expect(drawing).toBeVisible();
            if (ordinal === 1 || ordinal === 5) {
              await expect(stage(ordinal)).toHaveAttribute('data-hfr-native-text-status', 'ready');
            }
            await page.evaluate(async () => { await document.fonts.ready; });
            const rect = await drawing.evaluate(node => {
              const {left, top, right, bottom, width, height} = node.getBoundingClientRect();
              return {left, top, right, bottom, width, height};
            });
            expect(rect.left).toBeGreaterThanOrEqual(0);
            expect(rect.top).toBeGreaterThanOrEqual(0);
            expect(rect.right).toBeLessThanOrEqual(width);
            expect(rect.bottom).toBeLessThanOrEqual(height);
            expect(rect.width).toBeGreaterThan(0);
            expect(rect.width / rect.height).toBeCloseTo(4 / 3, 3);
            // The Vocabulary scrollport can clip a canvas even inside the window.
            await expect(drawing).toBeInViewport({ratio: 1});
            if (ordinal === 5) {
              const labels = stage(5).locator('.hfr-native-text-label-plane');
              await expect.poll(() => labels.evaluate(node => Number(getComputedStyle(node).zoom)))
                .toBeCloseTo(Math.min(1, rect.width / 800), 4);
            }
            if (ordinal === 1) await expect(host).toHaveAttribute('data-controls-visible', 'false');
          });
        }

        await press(stage(5).locator('[data-hfr-glossary-entry="fraction"]'));
        const dialog = host.locator(':scope > [role="dialog"][data-glossary-entry-id="fraction"]');
        await expect(dialog).toBeVisible();
        await expect(dialog.getByRole('heading')).toBeInViewport({ratio: 1});
        await press(dialog.getByRole('button'));
        await expect(dialog).toHaveCount(0);
        await press(key('previous'));
        await expect(canvas(4)).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(host).toHaveAttribute('data-teaching-fullscreen', 'false');
        await expect.poll(() => page.evaluate(() => document.fullscreenElement === null)).toBe(true);
        expect(errors).toEqual([]);
      });
    });
  }

  test.describe('G6–G8 fullscreen with enlarged text in landscape', () => {
    test.use({viewport: {width: 844, height: 390}, hasTouch: true, isMobile: true});

    test('lets learners scroll the entire opening canvas into view', async ({page}) => {
      await page.addInitScript(() => {
        Object.defineProperty(Element.prototype, 'requestFullscreen', {value: undefined});
      });
      await page.emulateMedia({reducedMotion: 'reduce'});
      await page.goto('/es/courses/shared/nms002/3?mode=focus');
      await page.addStyleTag({content: 'html { font-size: 32px; }'});

      const host = page.locator('main.lesson-shell2');
      const {key, press} = fullscreenControls(page, host, true);
      const column = host.locator('.lesson-shell2__learning-column');
      const opening = host.locator('[data-hfr-page="shared-nms002-l03-p001"]');
      const drawing = opening.locator('canvas[data-canvas-status="ready"]');
      await expect(opening).toHaveAttribute('data-hfr-native-text-status', 'ready');
      await press(key('fullscreen'));
      await expect(host).toHaveAttribute('data-teaching-fullscreen', 'true');
      expect(await page.evaluate(() => document.fullscreenElement)).toBeNull();

      await page.evaluate(async () => { await document.fonts.ready; });
      const {width, height} = await drawing.evaluate(node => {
        const rect = node.getBoundingClientRect();
        return {width: rect.width, height: rect.height};
      });
      expect(height).toBeGreaterThanOrEqual(240);
      expect(width / height).toBeCloseTo(4 / 3, 3);
      expect(await column.evaluate(node => node.scrollWidth - node.clientWidth)).toBe(0);

      await drawing.scrollIntoViewIfNeeded();
      await expect(drawing).toBeInViewport({ratio: 1});
      expect(await column.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
      await column.evaluate(node => { node.scrollTop = 0; });
      await expect(host.locator('.lesson-text-language-note')).toBeInViewport({ratio: 1});
      await page.keyboard.press('Escape');
      await expect(host).toHaveAttribute('data-teaching-fullscreen', 'false');
    });
  });

  for (const mode of ['native', 'viewport'] as const) {
    test(`G6–G8 keeps the open glossary visible across ${mode} fullscreen`, async ({page}) => {
      await page.emulateMedia({reducedMotion: 'reduce'});
      if (mode === 'viewport') {
        await page.addInitScript(() => {
          Object.defineProperty(Element.prototype, 'requestFullscreen', {value: undefined});
        });
      }
      await page.goto('/courses/shared/nms002/3?mode=focus');
      const host = page.locator('main.lesson-shell2');
      const toggle = host.locator('[data-responsive-focus-key="fullscreen"]');
      await host.locator('[data-hfr-page="shared-nms002-l03-p001"]').waitFor();
      await host.locator('[data-responsive-focus-key="map"]').click();
      await host.locator('.lesson-shell2__side-panel--map button[data-animation-id="shared-nms002-l03-p005"]').click();
      const stage = host.locator('[data-hfr-page="shared-nms002-l03-p005"]');
      await expect(stage.locator('canvas[data-canvas-status="ready"]').first()).toBeVisible();
      await stage.locator('[data-hfr-glossary-entry="fraction"]').click();

      const selector = '[role="dialog"][data-glossary-entry-id="fraction"]';
      const dialog = page.locator(selector);
      const expectHost = async (fullscreen: boolean) => {
        await expect(host).toHaveAttribute('data-teaching-fullscreen', String(fullscreen));
        await expect.poll(() => host.evaluate(node => document.fullscreenElement === node))
          .toBe(fullscreen && mode === 'native');
        await expect(dialog).toHaveCount(1);
        const parent = fullscreen ? 'main.lesson-shell2' : 'body';
        await expect(page.locator(`${parent} > ${selector}`)).toBeVisible();
        await expect(dialog.getByRole('button')).toBeFocused();
      };
      await expectHost(false);
      // The open dialog covers the toggle. Use the keyboard to activate it.
      await toggle.press('Enter');
      await expectHost(true);
      if (mode === 'native') await page.evaluate(() => document.exitFullscreen());
      else await toggle.press('Enter');
      await expectHost(false);
      await dialog.getByRole('button').click();
      await expect(dialog).toHaveCount(0);
    });
  }

  test('G6–G8 retains the running renderer and paused tick across fullscreen', async ({page}) => {
    await page.emulateMedia({reducedMotion: 'no-preference'});
    await page.goto('/courses/shared/nms002/1?mode=focus');
    const host = page.locator('main.lesson-shell2');
    const stage = host.locator('[data-hfr-page="shared-nms002-l01-p001"]');
    const toggle = host.locator('[data-responsive-focus-key="fullscreen"]');
    const ticks = async () => Number(await stage.getAttribute('data-hfr-tick-count'));
    await expect(stage.locator('canvas[data-canvas-status="ready"]').first()).toBeVisible();
    await expect.poll(ticks).toBeGreaterThan(1);
    const original = await stage.elementHandle();
    const start = await ticks();
    await toggle.click();
    await expect(host).toHaveAttribute('data-teaching-fullscreen', 'true');
    await expect.poll(ticks).toBeGreaterThan(start);
    await host.locator('[data-responsive-focus-key="pause"]').click();
    await expect(stage).toHaveAttribute('data-hfr-running', 'false');
    const held = await ticks();
    await toggle.click();
    await expect(host).toHaveAttribute('data-teaching-fullscreen', 'false');
    expect(await stage.evaluate((node, old) => old === node, original)).toBe(true);
    expect(await ticks()).toBe(held);
    await toggle.click();
    await expect(host).toHaveAttribute('data-teaching-fullscreen', 'true');
    await host.locator('[data-responsive-focus-key="pause"]').click();
    await expect.poll(ticks).toBeGreaterThan(held);
    await toggle.click();
    await expect(host).toHaveAttribute('data-teaching-fullscreen', 'false');
  });
}
