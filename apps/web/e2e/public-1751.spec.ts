import {createHash} from 'node:crypto';

import AxeBuilder from '@axe-core/playwright';
import {expect, test, type Locator} from '@playwright/test';
import program from '../config/current-js-controlled-preview.v1.json' with {type: 'json'};

// This suite verifies the explicitly selected 1751-page serving profile.
// It does not grant strict migration, audio-listening, or lesson publication acceptance.
test('release scope remains 29 courses and 1751 active page occurrences', () => {
  expect(program.courses).toHaveLength(29);
  expect(program.courses.reduce((n, course) => n + course.pageCount, 0)).toBe(1751);
  expect(Object.values(program.authority).every((value) => value === false)).toBe(true);
});

// Public 2.0 courses use the modern page-only host even when a classroom
// station, demo account, or explicit presentation flag is absent.
async function expectModernHost(host: Locator, locale: 'en' | 'es') {
  await expect(host).toHaveCount(1);
  await expect(host).toBeVisible();
  await expect(host).toHaveAttribute('data-host-presentation', 'modern-wide');
  await expect(host).toHaveAttribute('data-modern-control-presentation', 'true');
  await expect(host).toHaveAttribute('data-legacy-hit-control-mode', 'inert-modern-surface');
  await expect(host).toHaveAttribute('data-map-open', 'false');
  await expect(host.locator([
    '.lesson-shell2__source-chrome', '.lesson-shell2__legacy-header-hits',
    '.lesson-shell2__legacy-tools', '.lesson-shell2__legacy-hit',
    '[data-responsive-focus-surface="legacy"]',
  ].join(', '))).toHaveCount(0);
  const spine = host.locator('.lesson-shell2__spine');
  await expect(spine).toBeVisible();
  const title = spine.locator('.lesson-shell2__spine-mark > span');
  await expect(title).toHaveAttribute('lang', locale);
  await expect(title).toHaveText(/\S/u);
  await expect(spine.locator('[data-spine-english-fallback="course-title"]')).toHaveCount(0);
  await expect(spine.locator('.lesson-shell2__spine-name').first()).toBeVisible();
  const names = await spine.locator('.lesson-shell2__spine-name')
    .evaluateAll(nodes => nodes.map(n => ({lang: n.getAttribute('lang'), name: n.textContent?.trim()})));
  expect(names.length).toBeGreaterThan(0);
  for (const label of names) {
    expect(label.lang, label.name).toBe(locale);
    expect(label.name).toBeTruthy();
  }
  const clipped = await spine.evaluate(async node => {
    await document.fonts.ready;
    if (innerWidth <= 680) return []; // The phone directory has a separate wrapping check.
    const labels = node.querySelectorAll<HTMLElement>('.lesson-shell2__spine-mark, .lesson-shell2__spine-name');
    if (!labels.length) return ['missing labels'];
    return Array.from(labels).filter(label =>
      label.scrollWidth > label.clientWidth + 1 || label.scrollHeight > label.clientHeight + 1,
    ).map(label => label.textContent);
  });
  expect(clipped).toEqual([]);
  const toolbar = host.locator('.lesson-shell2__modern-toolbar');
  await expect(toolbar).toBeVisible();
  await expect(toolbar.locator('[data-responsive-focus-key="replay"]')).toBeVisible();
}

for (const locale of ['en', 'es'] as const) {
  const prefix = locale === 'es' ? '/es' : '';
  for (const course of program.courses) {
    test(`${locale} G${course.grade} L${course.lesson} renders its registered lesson host`, async ({page}) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      const response = await page.goto(`${prefix}/courses/${course.grade}/${course.lesson}?mode=focus`);
      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      const host = page.locator('.lesson-shell2');
      await expect(host).toBeVisible();
      await expect(host).toHaveAttribute('data-current-js-pages', String(course.pageCount));
      await expect(host).toHaveAttribute('data-release-id', course.releaseId);
      await expect(host).toHaveAttribute('data-runtime-available', 'true');
      await expect(page.locator('.runtime-stage')).toHaveAttribute('data-runtime-first-paint', 'ready', {timeout: 45000});
      await expect(host).toHaveAttribute('data-current-animation-id', /.+/);
      await expectModernHost(host, locale);
      await expect(page.locator('object, embed, [src$=".swf"], [data$=".swf"]')).toHaveCount(0);
      expect(errors).toEqual([]);
    });
  }

  for (const width of [1280, 390]) {
    test(`${locale} learning home and lesson navigation at ${width}px`, async ({page}) => {
      await page.setViewportSize({width, height: 900});
      expect((await page.goto(prefix || '/'))?.status()).toBe(200);
      await expect(page.locator('main h1')).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      const start = page.getByRole('link', {
        name: locale === 'es' ? 'Comenzar mi lección' : 'Start my lesson', exact: true,
      });
      const expectedPath = `${prefix}/courses/4/3?mode=focus`;
      await expect(start).toHaveAttribute('href', expectedPath);
      await start.click();
      await expect(page).toHaveURL(new URL(expectedPath, page.url()).href);
      const host = page.locator('.lesson-shell2');
      const stage = host.locator('.runtime-stage');
      await expect(host).toHaveAttribute('data-runtime-available', 'true');
      await expect(stage).toHaveAttribute('data-runtime-first-paint', 'ready', {timeout: 45000});
      await expectModernHost(host, locale);
      const first = 'course-g04-l03-ir-001-341242cc';
      const second = 'course-g04-l03-rw-002';
      await expect(host).toHaveAttribute('data-current-animation-id', first);
      await expect(stage).toHaveAttribute('data-loaded-swf-host-composite', 'true');
      await expect(host.locator('.lesson-shell2__stage')).toHaveAttribute('data-loaded-swf-host-composite', 'true');
      await expect(host.locator('.lesson-shell2__legacy-stage')).toHaveAttribute('data-source-background-companion-status', 'ready');
      const toolbar = host.locator('.lesson-shell2__modern-toolbar');
      const next = toolbar.locator('button[data-lesson-nav="action-next"]');
      const previous = toolbar.locator('button[data-lesson-nav="action-previous"]');
      await expect(next).toHaveAccessibleName(locale === 'es' ? 'Página siguiente' : 'Next page');
      await expect(previous).toBeDisabled();
      await next.click();
      await expect(host).toHaveAttribute('data-current-animation-id', second);
      await expect(host).toHaveAttribute('data-runtime-available', 'true');
      await expect(stage).toHaveAttribute('data-animation-id', second);
      await expect(stage).toHaveAttribute('data-runtime-first-paint', 'ready', {timeout: 45000});
      await expect(previous).toHaveAccessibleName(locale === 'es' ? /Anterior/u : /Previous/u);
      await previous.click();
      await expect(host).toHaveAttribute('data-current-animation-id', first);
      await expect(host).toHaveAttribute('data-runtime-available', 'true');
      await expect(stage).toHaveAttribute('data-animation-id', first);
      await expect(stage).toHaveAttribute('data-runtime-first-paint', 'ready', {timeout: 45000});
      await expectModernHost(host, locale);
      if (width === 390) {
        await toolbar.locator('[data-exit-trigger="modern-accessible-control"]').click();
        const dialog = host.locator('.lesson-shell2__exit-prompt--modern');
        await expect(dialog).toBeVisible();
        await expect(host.locator('.lesson-shell2__exit-source-image, .lesson-shell2__exit-source-hit')).toHaveCount(0);
        await dialog.locator('[data-exit-choice="stay"]').click();
        await expect(dialog).toHaveCount(0);
        await expect(host).toHaveAttribute('data-current-animation-id', first);
      }
    });
  }

  test(`${locale} student console offers the lesson path, daily math and every served lesson`, async ({page}) => {
    const es = locale === 'es';
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(prefix || '/');
    const home = page.locator('[data-workspace-screen="today"]');
    await expect(home.getByRole('heading', {level: 1})).toHaveText(es ? 'Números negativos' : 'Negative Numbers');
    await expect(home.getByRole('listitem')).toHaveCount(8);
    await expect(home.getByRole('link', {name: es ? 'Comenzar mi lección' : 'Start my lesson'}))
      .toHaveAttribute('href', `${prefix}/courses/4/3?mode=focus`);
    // Trying each choice always finishes today's problem, whichever scene the date selects.
    await home.getByRole('button', {name: es ? /^Reto diario .+/ : /^Daily challenge /}).last().click();
    const choices = page.locator('[data-practice-story] [role="group"] button');
    await expect(choices).toHaveCount(3);
    for (let index = 0; index < 3; index += 1) {
      await choices.nth(index).click();
      if (await choices.nth(index).getAttribute('data-state') === 'correct') break;
    }
    await expect(page.locator('#story-response')).toContainText(es ? '¡Exacto!' : 'Exactly!');
    await page.goto(`${prefix}/?screen=lessons`);
    const lessons = page.locator('[data-workspace-screen="lessons"]');
    // The 44 shared Grades 6-8 lessons need their separate release pack; the 29 elementary ones do not.
    const shared = process.env.HELP_MATH_G678_RELEASE_RUNTIME_ROOT ? 44 : 0;
    await expect(lessons.locator('a[href*="/courses/"]')).toHaveCount(29 + shared);
    await expect(lessons.locator('[data-shared-lessons]')).toHaveCount(shared ? 1 : 0);
    expect(errors).toEqual([]);
  });

  test(`${locale} 390px phone keeps learning-home nav and lesson section labels unclipped (port of #19)`, async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
    expect((await page.goto(prefix || '/'))?.status()).toBe(200);
    const scroller = page.locator('[data-learning-platform-home] [class*="studentLinks"]');
    await expect(scroller).toBeVisible();
    const navFit = await scroller.evaluate((element) => {
      const scrollerBox = element.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      // Phones keep the five student destinations in a fixed bar along the bottom edge.
      const labels = [...element.children].filter((item): item is HTMLElement => item instanceof HTMLElement).map((item) => {
        const box = item.getBoundingClientRect();
        return {
          text: item.textContent?.trim() ?? '',
          clipped: item.scrollWidth > item.clientWidth + 1,
          insideScroller: box.left >= scrollerBox.left - 1 && box.right <= scrollerBox.right + 1,
          insideViewport: box.width > 0 && box.left >= -1 && box.right <= viewportWidth + 1,
        };
      });
      return {
        labels,
        scrollable: element.scrollWidth > element.clientWidth + 1,
        reachesBottomEdge: Math.abs(scrollerBox.bottom - window.innerHeight) <= 2,
      };
    });
    expect(navFit.scrollable).toBe(false);
    expect(navFit.reachesBottomEdge).toBe(true);
    expect(navFit.labels.map((label) => label.text)).toEqual(expect.arrayContaining(
      locale === 'es' ? ['Hoy', 'Mi lección', 'Practicar', 'Mis palabras', 'Todas las lecciones'] : ['Today', 'My lesson', 'Practice', 'My words', 'All lessons'],
    ));
    for (const label of navFit.labels) {
      expect(label.clipped, label.text).toBe(false);
      expect(label.insideScroller, label.text).toBe(true);
      expect(label.insideViewport, label.text).toBe(true);
    }

    expect((await page.goto(`${prefix}/courses/4/3?mode=focus`))?.status()).toBe(200);
    const shell = page.locator('.lesson-shell2');
    await expect(shell).toHaveAttribute('data-runtime-available', 'true');
    await expectModernHost(shell, locale);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const layout = await page.evaluate(() => {
      const list = document.querySelector<HTMLElement>('.lesson-shell2__spine ol')!;
      const viewportWidth = document.documentElement.clientWidth;
      const labels = [...list.querySelectorAll<HTMLElement>('.lesson-shell2__spine-name')]
        .filter((name) => name.getClientRects().length > 0 && getComputedStyle(name).visibility !== 'hidden')
        .map((name) => {
          const box = name.getBoundingClientRect();
          return {
            text: name.textContent ?? '',
            clipped: name.scrollWidth > name.clientWidth + 1 || name.scrollHeight > name.clientHeight + 1,
            insideViewport: box.left >= -1 && box.right <= viewportWidth + 1,
          };
        });
      return {
        documentWidth: document.documentElement.scrollWidth,
        labels,
        listWrap: getComputedStyle(list).flexWrap,
        listOverflow: getComputedStyle(list).overflowX,
        listScrolls: list.scrollWidth > list.clientWidth + 1,
        viewportWidth,
      };
    });
    expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth + 1);
    expect(layout.labels).toHaveLength(8);
    expect(layout.listWrap).toBe('wrap');
    expect(layout.listOverflow).toBe('visible');
    expect(layout.listScrolls).toBe(false);
    for (const label of layout.labels) {
      expect(label.clipped, label.text).toBe(false);
      expect(label.insideViewport, label.text).toBe(true);
    }
  });

  test(`${locale} lesson title and section names carry their source language (#75)`, async ({page}) => {
    expect((await page.goto(`${prefix}/courses/4/3?mode=focus`))?.status()).toBe(200);
    await expect(page).toHaveTitle(locale === 'es'
      ? 'HELP Math · El lenguaje matemático, a la vista'
      : 'HELP Math · Math language made visible');
    const host = page.locator('.lesson-shell2');
    await expectModernHost(host, locale);
    const title = host.locator('.lesson-shell2__spine-mark > span');
    await expect(title).toHaveText(locale === 'es' ? 'Números negativos' : 'Negative Numbers');
    await expect(host.locator('.lesson-shell2__spine-name')).toHaveText(locale === 'es'
      ? ['Introducción', 'Tu mundo', 'Palabras importantes', 'Apréndelo', '¡Inténtalo!', 'Juégalo', 'Plan de los cuatro pasos', 'Examen Final']
      : ['Introduction', 'Your World', 'Important Words', 'Learn It', 'Try It', 'Play It', 'Practice Test', 'Final Quiz']);
  });

  for (const route of ['', '/courses/4/3?mode=focus']) {
    test(`${locale} ${route || 'home'} has no serious or critical accessibility violations`, async ({page}) => {
      expect((await page.goto(`${prefix}${route}` || '/'))?.status()).toBe(200);
      if (route) await expect(page.locator('.lesson-shell2')).toHaveAttribute('data-runtime-available', 'true');
      const report = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(report.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
    });
  }
}

for (const route of ['/courses/6/1', '/courses/3/999', '/es/courses/6/1', '/reference/not-authorized', '/migration-status', '/flash-assets/not-authorized.mp3', '/login', '/contact', '/demos', '/demos/conversion-1-2', '/demos/conversion-1-4', '/library', '/api/ruffle/ruffle.js']) {
  test(`production denies ${route}`, async ({request}) => {
    const response = await request.get(route, {maxRedirects: 0});
    expect(response.status()).toBe(404);
    expect(response.headers()['x-robots-tag']).toContain('noindex');
  });
}

test('branded 404 answers HEAD and non-GET requests and keeps the request locale', async ({request}) => {
  const head = await request.head('/login', {maxRedirects: 0});
  expect(head.status()).toBe(404);
  expect(head.headers()['x-robots-tag']).toContain('noindex');
  const post = await request.post('/contact', {maxRedirects: 0, data: {}});
  expect(post.status()).toBe(404);
  for (const [route, lang] of [['/library', 'en'], ['/es/courses/6/1', 'es']] as const) {
    const response = await request.get(route, {maxRedirects: 0});
    expect(response.status()).toBe(404);
    expect(response.headers()['cache-control']).toContain('no-store');
    expect(await response.text()).toContain(`<html lang="${lang}">`);
  }
});

for (const [lesson, id, domain, recording] of [
  [3, 'course-g04-l03-rw-003', 'sprite-49', 'spanish-host-narration.mp3'],
  [10, 'course-g04-l10-ts-006', 'sprite-13', 'spanish-host-narration.mp3'],
  [11, 'course-g04-l11-in-010', 'sprite-246', 'source-spanish.mp3'],
] as const) {
  test(`Spanish G4 L${lesson} draws ${id} and starts and stops its Spanish recording`, async ({page}) => {
    test.setTimeout(60_000);
    await page.emulateMedia({reducedMotion: 'no-preference'});
    await page.goto(`/es/courses/4/${lesson}?mode=focus`);
    const host = page.locator('main.lesson-shell2');
    await expectModernHost(host, 'es');
    const toolbar = host.locator('.lesson-shell2__modern-toolbar');
    await toolbar.locator('[data-responsive-focus-key="map"]').click();
    await host.locator(`.lesson-shell2__side-panel--map button[data-animation-id="${id}"]`).click();
    const stage = host.locator(`.runtime-stage[data-animation-id="${id}"]`);
    await expect(stage).toHaveAttribute('data-runtime-first-paint', 'ready', {timeout: 20_000});
    await expect(stage).toHaveAttribute('data-flash-lang', 'en');
    await expect(stage).toHaveAttribute('data-flash-frame-domain', domain);
    await expect(stage.locator('canvas[data-render-state="ready"]')).toBeVisible();
    await expect(stage.locator('[data-fail-closed-reason]')).toHaveCount(0);
    if (lesson === 11) {
      await expect(host.getByText('¿Qué punto está en la línea?', {exact: true})).toBeVisible();
    }
    const runtime = host.locator('.runtime-shell');
    await expect(runtime).toHaveAttribute('data-runtime-audio-language', 'es');
    const narration = toolbar.locator('button[data-responsive-focus-key="narration"]');
    await expect(narration).toHaveAttribute('data-narration-status', 'idle');
    const sound = page.waitForResponse(r => {
      const path = new URL(r.url()).pathname;
      return path === '/flash-assets/courses/' + id + '/audio/' + recording;
    });
    await narration.click();
    const audio = await sound;
    expect([200, 206]).toContain(audio.status());
    expect(audio.headers()['cache-control']).toContain('no-store');
    await expect(narration).toHaveAttribute('data-narration-status', 'playing');
    await expect(runtime).toHaveAttribute('data-host-audio-timeline-paused', 'true');
    const heldFrame = Number(await stage.getAttribute('data-flash-frame'));
    // Stop must release the classroom clock well before the shortest clip ends.
    await narration.click();
    await expect(narration).toHaveAttribute('data-narration-status', 'idle', {timeout: 2_000});
    await expect(narration).toHaveAttribute('aria-pressed', 'false');
    await expect(runtime).toHaveAttribute('data-host-audio-timeline-paused', 'false');
    await expect.poll(async () => Number(await stage.getAttribute('data-flash-frame')))
      .toBeGreaterThan(heldFrame);
  });
}

test.describe('wide touch layouts', () => {
  // GS002 exposes its input panel at frame 427 after the narrated lead-in.
  // The page's reduced-motion state opens directly at this interactive frame.
  test.use({hasTouch: true, viewport: {width: 1280, height: 720}});

  test('G4 L3 touch controls stay below the modern player without squeezing its teaching area', async ({page}) => {
    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.goto('/courses/4/3?mode=focus');
    const host = page.locator('.lesson-shell2');
    await expect(host).toHaveAttribute('data-coarse-pointer', 'true');
    await expectModernHost(host, 'en');
    const toolbar = host.locator('.lesson-shell2__modern-toolbar');
    await toolbar.locator('[data-responsive-focus-key="map"]').click();
    const id = 'course-g04-l03-gs-002';
    await host.locator(`.lesson-shell2__side-panel--map button[data-animation-id="${id}"]`).click();
    await expect(host.locator('.runtime-stage')).toHaveAttribute('data-animation-id', id);
    await expect(host.locator('.runtime-stage')).toHaveAttribute('data-runtime-first-paint', 'ready');
    const touch = host.locator('[data-page-interaction-companion-surface="gs002-mobile"]');
    await expect(touch).toBeVisible();
    await expectModernHost(host, 'en');
    const column = host.locator('.lesson-shell2__learning-column');
    await expect.poll(() => column.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(1);
    const plane = await host.locator('.lesson-shell2__legacy-stage').boundingBox();
    const bar = await toolbar.boundingBox();
    const controls = await touch.boundingBox();
    expect(plane!.width).toBeGreaterThan(600);
    expect(plane!.y + plane!.height).toBeLessThanOrEqual(bar!.y + 1);
    expect(bar!.y + bar!.height).toBeLessThanOrEqual(controls!.y + 1);
    const submit = touch.locator('button[type="submit"]');
    await submit.scrollIntoViewIfNeeded();
    await expect(submit).toBeInViewport();
  });
});

test.describe('G4 L3 touch number line', () => {
  test.use({hasTouch: true, isMobile: true, viewport: {width: 390, height: 844}});

  for (const locale of ['en', 'es'] as const) {
    test(`IN006 keeps live jumps and the next question on the drawing in ${locale}`, async ({page}) => {
      // The narrated introduction runs for about 88 seconds at its source rate.
      test.setTimeout(155000);
      await page.emulateMedia({reducedMotion: 'no-preference'});
      await page.goto(`${locale === 'es' ? '/es' : ''}/courses/4/3?mode=focus`);
      const host = page.locator('main.lesson-shell2');
      await expect(page.locator('[data-lesson-player][data-hydrated="true"]')).toBeVisible();
      await expectModernHost(host, locale);
      await host.locator('.lesson-shell2__modern-toolbar [data-responsive-focus-key="map"]').tap();
      const id = 'course-g04-l03-in-006';
      await host.locator(`.lesson-shell2__side-panel--map button[data-animation-id="${id}"]`).tap();
      const stage = host.locator('.runtime-stage');
      await expect(stage).toHaveAttribute('data-animation-id', id);
      await expect(stage).toHaveAttribute('data-runtime-first-paint', 'ready');
      await expect(stage.locator('[data-current-js-functional-scope="in006-number-line-jumps-source-script-bound"]'))
        .toHaveAttribute('data-current-js-controls-ready', 'true', {timeout: 120000});
      await expect(host.locator('.lesson-shell2__motion-prompt')).toHaveCount(0);
      const controls = host.locator('.course-g04-l03-in-006-mobile-controls:visible');
      const tap = (key: string) => controls.locator(`[data-in006-focus-control="${key}"]`).tap();
      const fields = controls.locator('.course-g04-l03-in-006-mobile-summary strong');
      await expect(fields).toHaveText(['-11 to -8', '-11', '—']);
      await tap('jump-1');
      await tap('place');
      await expect(fields.nth(1)).toHaveText('-10');
      const arc = stage.locator('g[data-jump-id] path');
      await expect(arc).toBeVisible();
      // Native 800 x 600 coordinates, bound to the horizontal stroke of shape 16.
      const endpoints = () => arc.evaluate(path => {
        if (!(path instanceof SVGPathElement)) throw new Error('Missing number-line arc');
        const start = path.getPointAtLength(0);
        const end = path.getPointAtLength(path.getTotalLength());
        return [start.x, start.y, end.x, end.y].map(n => Number(n.toFixed(1)));
      });
      expect(await endpoints()).toEqual([154, 324.1, 176.5, 324.1]);
      await expect(stage.locator('[data-dynamic-equation-overlay]')).toBeVisible();
      await expect(stage.locator('[data-dynamic-equation-overlay]')).toHaveText('-11 + 1 = -10');
      await tap('jump-2');
      await tap('place');
      await tap('new-number');
      const question = stage.locator('[data-dynamic-question-overlay]');
      await expect(fields.first()).toHaveText('-8 to -15');
      await expect(question).toHaveText('-8 to -15');
      await expect(question).toBeVisible();
      await expect(stage.locator('g[data-jump-id]')).toHaveCount(0);
      await tap('jump-2');
      await tap('place');
      await expect(fields.nth(1)).toHaveText('-6');
      await expect(stage.locator('[data-dynamic-equation-overlay]')).toHaveText('-8 + 2 = -6');
      await page.setViewportSize({width: 844, height: 390});
      await expect(question).toBeVisible();
      await expect(arc).toBeVisible();
      expect(await endpoints()).toEqual([221.5, 324.1, 266.5, 324.1]);
      await expect(stage.locator('[data-dynamic-equation-overlay]')).toBeVisible();
      await expect(stage.locator('[data-in006-focus-control]:visible')).toHaveCount(0);
      await expect(controls.locator('[data-in006-focus-control="jump-1"]')).toBeEnabled();
    });
  }
});

test.describe('lesson playback waits for rendering and recovers failed assets', () => {
  test.use({contextOptions: {reducedMotion: 'no-preference'}, viewport: {width: 1440, height: 1000}});

  test('EN G3 L1 holds the clock while its Canvas script is delayed', async ({page}) => {
    const assetPath = '/flash-assets/courses/course-g03-l01-ir-001-f1ec7620/canvas-renderer.js';
    let releaseAsset!: () => void;
    const assetGate = new Promise<void>((resolve) => {releaseAsset = resolve;});
    let requested = false;
    await page.route('**/*', async (route) => {
      if (!['GET', 'HEAD', 'OPTIONS'].includes(route.request().method())) {
        await route.abort('blockedbyclient');
        return;
      }
      if (new URL(route.request().url()).pathname === assetPath) {
        requested = true;
        await assetGate;
      }
      await route.continue();
    });
    try {
      await page.goto('/courses/3/1?mode=focus', {waitUntil: 'domcontentloaded'});
      const stage = page.locator('.runtime-stage');
      await expect.poll(() => requested).toBe(true);
      await expect(stage).toHaveAttribute('data-runtime-first-paint', 'waiting');
      const initialFrame = await stage.getAttribute('data-flash-frame');
      await page.waitForTimeout(3500);
      await expect(stage).toHaveAttribute('data-flash-frame', initialFrame!);
      await expect(page.locator('.runtime-shell')).toHaveAttribute('data-runtime-playback-complete', 'false');
      releaseAsset();
      await expect(stage).toHaveAttribute('data-runtime-first-paint', 'ready');
      await expect(stage.locator('canvas')).toHaveAttribute('data-render-state', 'ready');
      await expect.poll(async () => Number(await stage.getAttribute('data-flash-frame'))).toBeGreaterThan(Number(initialFrame));
    } finally {
      releaseAsset();
    }
  });

  for (const sample of [
    {name: 'EN G3 source Canvas', route: '/courses/3/1', assetPath: '/flash-assets/courses/course-g03-l01-ir-001-f1ec7620/canvas-renderer.js'},
    {name: 'EN G4 loaded-SWF host', route: '/courses/4/3', assetPath: '/flash-assets/courses/shell-course-g04-l03-index-local/host-composite-assets/course-g04-l03-ir-001-loaded-swf-canvas-renderer.js'},
    {name: 'ES G5 source Canvas', route: '/es/courses/5/4', assetPath: '/flash-assets/courses/course-g05-l04-ir-001-a662633d/canvas-renderer.js'},
  ]) {
    test(`${sample.name} retries a failed script when the learner presses Replay`, async ({page}) => {
      let attempts = 0;
      await page.route('**/*', async (route) => {
        if (!['GET', 'HEAD', 'OPTIONS'].includes(route.request().method())) {
          await route.abort('blockedbyclient');
          return;
        }
        if (new URL(route.request().url()).pathname === sample.assetPath && ++attempts === 1) {
          await route.abort('failed');
          return;
        }
        await route.continue();
      });
      // The old renderer's error state lasts only one clock tick. The failed
      // request is the stable evidence that the intended fault was injected.
      const failedRequest = page.waitForEvent('requestfailed', {
        predicate: (request) => new URL(request.url()).pathname === sample.assetPath,
      });
      await page.goto(`${sample.route}?mode=focus`, {waitUntil: 'domcontentloaded'});
      await failedRequest;
      const stage = page.locator('.runtime-stage');
      await expect(stage).toBeVisible();
      const host = page.locator('.lesson-shell2');
      await expect(host).toHaveAttribute('data-host-presentation', 'modern-wide');
      await host.locator('.lesson-shell2__modern-toolbar [data-responsive-focus-key="replay"]').click();
      await expect.poll(() => attempts, {timeout: 15000}).toBeGreaterThan(1);
      await expect(stage).toHaveAttribute('data-runtime-first-paint', 'ready', {timeout: 15000});
      const canvas = stage.locator('canvas').first();
      await expect(canvas).toHaveAttribute('data-render-state', 'ready');
      // These source introductions deliberately open on a blank first frame.
      // Wait for their natural reveal; never seek or synthesize a visible frame.
      await expect.poll(async () => canvas.evaluate((element) => {
        const probe = document.createElement('canvas');
        probe.width = 80;
        probe.height = 60;
        const context = probe.getContext('2d')!;
        context.drawImage(element as HTMLCanvasElement, 0, 0, 80, 60);
        const pixels = context.getImageData(0, 0, 80, 60).data;
        const colors = new Set<string>();
        for (let index = 0; index < pixels.length; index += 4) {
          if (pixels[index + 3] > 0) colors.add(`${pixels[index]},${pixels[index + 1]},${pixels[index + 2]}`);
        }
        return colors.size;
      }), {timeout: 8000}).toBeGreaterThan(3);
      const frame = Number(await stage.getAttribute('data-flash-frame'));
      await expect.poll(async () => Number(await stage.getAttribute('data-flash-frame'))).toBeGreaterThan(frame);
    });
  }
});

test.describe('source-bound lesson background is server-rendered from its hashed path', () => {
  const hashedPath = '/lesson-backgrounds/lesson-shell-mc-back-text.102f0ddeec5ede88.svg';
  const sha256 = '102f0ddeec5ede8843149c3c5621fb5a6632a5edc191b768823fbce691740355';
  const legacyPath = `/flash-assets/courses/shell-course-g04-l03-index-local/host-composite-assets/lesson-shell-mc-back-text.svg?sha256=${sha256}`;
  const digest = async (body: Buffer) => createHash('sha256').update(body).digest('hex');

  for (const prefix of ['', '/es']) {
    test(`${prefix || '/'} initial HTML contains the background img with explicit size`, async ({request}) => {
      const response = await request.get(`${prefix}/courses/4/3?mode=focus`);
      expect(response.status()).toBe(200);
      const img = /<img[^>]*class="lesson-shell2__source-background-text-image"[^>]*>/u.exec(await response.text())?.[0];
      expect(img).toBeDefined();
      expect(img).toContain(`src="${hashedPath}"`);
      expect(img).toMatch(/ width="\d+"/u);
      expect(img).toMatch(/ height="\d+"/u);
    });
  }

  test('hashed path serves the verified bytes as immutable', async ({request}) => {
    const response = await request.get(hashedPath);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/svg+xml');
    expect(response.headers()['cache-control']).toBe('public, max-age=31536000, immutable');
    expect(await digest(await response.body())).toBe(sha256);
  });

  test('legacy digest path still serves the same bytes uncached', async ({request}) => {
    const response = await request.get(legacyPath);
    expect(response.status()).toBe(200);
    expect(response.headers()['cache-control']).toContain('no-store');
    expect(await digest(await response.body())).toBe(sha256);
  });
});
