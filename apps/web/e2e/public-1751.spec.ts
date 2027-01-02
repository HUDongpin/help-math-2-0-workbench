import {createHash} from 'node:crypto';

import AxeBuilder from '@axe-core/playwright';
import {expect, test, type Locator} from '@playwright/test';
import rendererVariants from '../../../packages/demos/src/lesson-renderers.json' with {type: 'json'};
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
  await expect(host.getByRole('heading').first()).toHaveJSProperty('tagName', 'H1');
  await expect(host.getByRole('button', {name: /^$/u})).toHaveCount(0);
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
      const map = toolbar.locator('[data-responsive-focus-key="map"]');
      await map.click();
      const dialog = host.getByRole('dialog', {name: locale === 'es' ? 'Todas las páginas' : 'All pages'});
      await expect(dialog.getByRole('heading', {level: 2})).toBeVisible();
      await expect(dialog.getByRole('button', {name: locale === 'es' ? 'Cerrar la lista de páginas' : 'Close page list'})).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(map).toBeFocused();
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

  test(`${locale} opening Practice leaves the legal links idle until selected`, async ({page}) => {
    await page.setViewportSize({width: 1280, height: 900});
    const requests: string[] = [];
    page.on('request', request => {
      const path = new URL(request.url()).pathname;
      if (path === prefix + '/privacy' || path === prefix + '/terms') requests.push(path);
    });
    await page.goto((prefix || '/') + '?screen=practice');
    await expect(page.locator('[data-practice-story]')).toBeVisible();
    const footer = page.locator('[data-learning-platform-home] footer');
    await footer.scrollIntoViewIfNeeded();
    await page.waitForLoadState('networkidle', {timeout: 10_000});
    expect(requests).toEqual([]);
    await expect(footer.locator('a')).toHaveCount(2);
    await expect(footer.locator('a').first()).toHaveAttribute('href', prefix + '/privacy');
    await footer.locator('a').last().click();
    await expect(page).toHaveURL(url => url.pathname === prefix + '/terms');
  });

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
    await expect(lessons.locator('a[href*="/courses/"]:not([data-current-lesson])')).toHaveCount(29 + shared);
    // The lesson that Continue opens is also first on this page.
    const current = lessons.locator('[data-current-lesson]');
    await expect(current).toHaveAttribute('href', `${prefix}/courses/4/3?mode=focus`);
    await expect(current).toContainText(es ? 'Comenzar' : 'Start');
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
      locale === 'es' ? ['Hoy', 'Continuar', 'Practicar', 'Mis palabras', 'Lecciones'] : ['Today', 'Continue', 'Practice', 'My words', 'Lessons'],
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
    test(`IN006 keeps recovery actions reachable on a rotating phone in ${locale}`, async ({page}, testInfo) => {
      const es = locale === 'es';
      await page.emulateMedia({reducedMotion: 'reduce'});
      await page.setViewportSize({width: 320, height: 568});
      await page.goto(`${es ? '/es' : ''}/courses/4/3?mode=focus`);
      const host = page.locator('main.lesson-shell2');
      await expect(page.locator('[data-lesson-player][data-hydrated="true"]')).toBeVisible();
      await expect(host).toHaveAttribute('data-host-presentation', 'modern-wide');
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
    });

    test(`IN006 keeps live jumps and the next question on the drawing in ${locale}`, async ({page}, testInfo) => {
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
      const es = locale === 'es';
      const firstQuestion = es ? '-11 a -8' : '-11 to -8';
      const nextQuestion = es ? '-8 a -15' : '-8 to -15';
      const button = (key: string) => controls.locator(`[data-in006-focus-control="${key}"]`);
      const tap = (key: string) => button(key).tap();
      const summary = controls.locator('.course-g04-l03-in-006-mobile-summary');
      const fields = summary.locator('strong');
      const question = stage.locator('[data-dynamic-question-overlay]');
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
      await expect(controls).toHaveAccessibleName(es ? 'Saltos en la recta numérica' : 'Number-line jump controls');
      await expect(controls.locator('.course-g04-l03-in-006-mobile-summary span')).toHaveText(
        es ? ['Recorrido', 'Posición actual', 'Ecuación'] : ['Question', 'Current position', 'Equation'],
      );
      await expect(fields).toHaveText([firstQuestion, '-11', '—']);
      await expect(button('jump-2')).toHaveAccessibleName(es ? 'Elige un salto de 2 hacia la derecha' : 'Select jump 2 to the right');
      await expect(button('reverse')).toHaveText(es ? 'Invertir salto' : 'Reverse last jump');
      await expect(button('new-number')).toHaveText(es ? 'Otro número' : 'New Number');
      await expect(button('clear')).toHaveText(es ? 'Borrar' : 'Clear');
      if (es) {
        await expect(question).toHaveText(firstQuestion);
        await expect(host.locator('.lesson-shell2__page-heading h1')).toHaveText('Los números en la recta numérica');
      }
      await tap('jump-1');
      await tap('place');
      await expect(fields.nth(1)).toHaveText('-10');
      await expect(arc).toBeVisible();
      // Native 800 x 600 coordinates, bound to the horizontal stroke of shape 16.
      const endpoints = () => arc.evaluate(path => {
        if (!(path instanceof SVGPathElement)) throw new Error('Missing number-line arc');
        const start = path.getPointAtLength(0);
        const end = path.getPointAtLength(path.getTotalLength());
        return [start.x, start.y, end.x, end.y].map(n => Number(n.toFixed(1)));
      });
      expect(await endpoints()).toEqual([154, 324.1, 176.5, 324.1]);
      await expect(equation).toBeVisible();
      await expectFeedback('-11 + 1 = -10', 'portrait-first-jump');
      await tap('jump-2');
      await expect(button('place')).toHaveText(es ? 'Salta +2' : 'Place +2 jump');
      await tap('place');
      await expect(controls.locator('.course-g04-l03-in-006-mobile-correct')).toHaveText(es ? '¡Correcto!' : 'Correct!!!');
      await expect(touchArcs).toHaveCount(2);
      await expectFeedback('-11 + 3 = -8', 'portrait-correct');
      await tap('new-number');
      await expect(fields).toHaveText([nextQuestion, '-8', '—']);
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
      await expect(arc).toBeVisible();
      expect(await endpoints()).toEqual([221.5, 324.1, 266.5, 324.1]);
      await expect(equation).toBeVisible();
      await expect(stage.locator('[data-in006-focus-control]:visible')).toHaveCount(0);
      await expect(button('jump-1')).toBeEnabled();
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
      await tap('clear');
      await expect(fields).toHaveText([nextQuestion, '-8', '—']);
      await expect(touchArcs).toHaveCount(0);
      await tap('jump-4');
      await tap('place');
      await expectFeedback('-8 + 4 = -4', 'landscape-place');
      // The source permits one step beyond the end before asking for recovery.
      await tap('reverse');
      await tap('place');
      await tap('reverse');
      await expect(fields.nth(1)).toHaveText('-16');
      await expect(controls.locator('.course-g04-l03-in-006-mobile-instruction')).toContainText(
        es ? 'El punto está fuera de la recta.' : 'The current position is outside the source number line.',
      );
      await tap('place');
      const alert = controls.getByRole('alertdialog');
      await expect(alert).toContainText(es ? 'El punto está fuera de la recta.' : 'The current point is outside the number line.');
      await expect(button('close-wrong')).toHaveAccessibleName(
        es ? 'Cerrar y volver a la recta numérica' : 'Close feedback and return to the number line',
      );
      await tap('close-wrong');
      await expect(alert).toHaveCount(0);
      await expect(button('jump-4')).toBeFocused();
      await expect(button('jump-4')).toHaveAttribute('aria-pressed', 'true');
      await expect(controls).toHaveAttribute('data-test-touch-key', 'close-wrong');
      const closedPanel = await samplePanel();
      expect(closedPanel.scrollDelta, 'closing feedback moved the page').toBe(0);
      await tap('reverse');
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
      await expect(host).toHaveAttribute('data-current-animation-id', id);
      await expect(page.locator('html')).toHaveJSProperty('lang', locale);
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

// Exercise the same map and loader used by students, including the digest
// check performed by the browser before executing the derived script.
for (const {id, sha256} of rendererVariants) {
  test(`optimized Canvas delivery for ${id}`, async ({page}, testInfo) => {
    const [, grade, lesson] = id.match(/^course-g(\d+)-l(\d+)-/u)!;
    const url = `/lesson-renderers/${sha256}.js?sha256=${sha256}`;
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    const worstCase = id === 'course-g04-l10-rw-002';
    for (const prefix of worstCase ? ['', '/es'] : ['']) {
      if (prefix) await page.setViewportSize({width: 390, height: 844});
      const response = await page.goto(`${prefix}/courses/${Number(grade)}/${Number(lesson)}?mode=focus`);
      const csp = response!.headers()['content-security-policy'];
      const scriptPolicy = csp.match(/script-src [^;]+/u)?.[0] ?? '';
      expect(scriptPolicy).toContain("'nonce-");
      expect(scriptPolicy).not.toContain("'unsafe-inline'");
      const host = page.locator('main.lesson-shell2');
      await expect(host.locator('.runtime-stage')).toHaveAttribute('data-runtime-first-paint', 'ready');
      await host.locator('.lesson-shell2__modern-toolbar [data-responsive-focus-key="map"]').click();
      await host.locator(`.lesson-shell2__side-panel--map button[data-animation-id="${id}"]`).click();
      const stage = host.locator(`.runtime-stage[data-animation-id="${id}"]`);
      await expect(stage).toHaveAttribute('data-runtime-first-paint', 'ready', {timeout: 20000});
      await expect(stage.locator('canvas[data-render-state="ready"]').first()).toBeVisible();
      await expect(page.locator(`script[src="${url}"]`)).toHaveAttribute('integrity',
        'sha256-' + Buffer.from(sha256, 'hex').toString('base64'));
      const sizes = await page.evaluate(path => {
        const items = performance.getEntriesByName(new URL(path, location.href).href) as PerformanceResourceTiming[];
        return items.map(({transferSize, decodedBodySize}) => ({transferSize, decodedBodySize}));
      }, url);
      expect(sizes).toHaveLength(1);
      expect(sizes[0].decodedBodySize).toBeGreaterThan(0);
      await testInfo.attach(prefix ? 'revisit' : 'first-load', {body: JSON.stringify(sizes), contentType: 'application/json'});
      if (worstCase) {
        const play = host.getByRole('button', {name: prefix ? 'Reproducir esta página' : 'Play this page', exact: true});
        if (await play.isVisible()) await play.click();
        await expect.poll(async () => Number(await stage.getAttribute('data-flash-frame'))).toBeGreaterThan(12);
        await page.screenshot({path: testInfo.outputPath(prefix ? 'es.png' : 'en.png')});
        if (prefix) expect(sizes[0].transferSize).toBe(0);
      }
    }
    expect(errors).toEqual([]);
  });
}
