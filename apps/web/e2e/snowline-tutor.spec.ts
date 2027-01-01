import {expect, test, type Locator, type Page} from '@playwright/test';

import {isModernWideShellEnabled} from '../lib/whole-lesson-host-presentation';

const novaFixture = process.env.NOVA_CLIENT_RENDER_MOCK_ENABLED === 'true' ||
  process.env.NOVA_TUTOR_ENABLED === 'true' ||
  process.env.NOVA_LOCAL_OPENAI_ENABLED === 'true' ||
  Boolean(process.env.NOVA_FULL_STACK_SCENARIO);
test.skip(!isModernWideShellEnabled() || novaFixture,
  'Local Snowline lesson with Nova disabled only');
test.use({serviceWorkers: 'block'});

// Playwright creates a fresh context for each visit. Never seed the lesson,
// send a learner record or allow a real provider request through the browser.
let novaAttempts = 0;
test.beforeEach(async ({baseURL, context}) => {
  if (!baseURL) throw new Error('The local lesson server URL is required.');
  const server = new URL(baseURL);
  expect(['127.0.0.1', 'localhost', '[::1]']).toContain(server.hostname);
  novaAttempts = 0;
  // Observe unexpected Nova sockets without replacing the Next dev client.
  context.on('page', tab => tab.on('websocket', socket => {
    if (new URL(socket.url()).pathname.includes('/api/nova')) novaAttempts++;
  }));
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname.includes('/api/nova')) {
      novaAttempts++;
      return route.abort('blockedbyclient');
    }
    if (url.origin !== server.origin) return route.abort('blockedbyclient');
    if (url.pathname === '/api/learning-events') return route.fulfill({status: 204});
    if (!['GET', 'HEAD'].includes(request.method())) return route.abort('blockedbyclient');
    return route.continue();
  });
});
test.afterEach(async ({page}) => {
  await page.close();
  expect(novaAttempts, 'Prepared hints must never contact /api/nova').toBe(0);
});

async function visit(page: Page, locale: 'en' | 'es') {
  const es = locale === 'es';
  await page.goto(es ? '/es/courses/4/3?mode=focus' : '/courses/4/3?mode=focus',
    {waitUntil: 'domcontentloaded'});
  const player = page.locator('[data-lesson-player="g4-l3-whole-lesson-mvp"]');
  const root = player.locator('main.lesson-shell2');
  const entry = root.locator('.lesson-shell2__modern-toolbar .lesson-shell2__nova-help-trigger');
  const panel = root.locator('.lesson-shell2__nova-info');
  const close = panel.getByRole('button', {name: es ? 'Cerrar Nova Tutor' : 'Close Nova Tutor', exact: true});
  const next = root.getByRole('button', {name: es ? 'Página siguiente' : 'Next page', exact: true});
  await expect(player).toHaveAttribute('data-hydrated', 'true');
  await expect(player).toHaveAttribute('data-resume-decision', 'resolved');
  await expect(player).toHaveAttribute('data-current-page', '1');
  await expect(root).toHaveAttribute('lang', locale);
  await expect(root).toHaveAttribute('data-host-presentation', 'modern-wide');
  await expect(root.locator('[data-lesson-platform-header]')).toHaveAttribute('data-auth-status', 'disabled');
  await expect(root.locator('[data-trial-account="student"], [data-trial-account="teacher"]')).toHaveCount(0);
  await expect(entry).toHaveAccessibleName(es
    ? 'Nova Tutor · Ver pistas. Chat de IA inactivo'
    : 'Nova Tutor · Lesson hints. AI chat is off');
  await expect(entry.getByText('Nova Tutor', {exact: true})).toBeVisible();
  await expect(entry.getByText(es ? 'Ver pistas' : 'Lesson hints', {exact: true})).toBeVisible();

  async function checkState(open: boolean) {
    await expect(root).toHaveAttribute('data-nova-help-open', String(open));
    await expect(root).toHaveAttribute('data-tutor-open', 'false');
    await expect(root).toHaveAttribute('data-tutor-provider', 'unavailable');
    await expect(root.locator('.lesson-shell2__ask-nova')).toHaveCount(0);
    await expect(entry).toBeVisible();
    await expect(entry).toHaveAttribute('aria-expanded', String(open));
    if (!open) {
      await expect(panel).toHaveCount(0);
      return;
    }
    await expect(panel).toBeVisible();
    await expect(panel).toHaveAccessibleName(es ? 'Nova Tutor · Ayuda de la lección' : 'Nova Tutor · Lesson help');
    await expect(panel).toHaveAttribute('data-tutor-provider', 'unavailable');
    await expect(panel.locator('form, input, textarea, [role="textbox"], [contenteditable="true"]')).toHaveCount(0);
    await expect(panel.getByRole('heading', {level: 2, name: 'Nova Tutor'})).toBeVisible();
    await expect(panel.locator('.lesson-shell2__nova-info-note')).toContainText(es
      ? 'Pistas integradas · Chat de IA inactivo'
      : 'Built-in hints · AI chat is off');
    await expect(panel.locator('.lesson-shell2__nova-info-note')).toContainText(es
      ? 'No se envía nada a la IA.'
      : 'Nothing is sent to an AI service.');
    await expect(panel.locator('details[open]')).toHaveCount(1);
    await expect(panel.locator('details').first()).toHaveAttribute('open', '');
    await expect(close).toBeVisible();
  }
  await checkState(false);
  return {player, root, entry, panel, close, next, checkState};
}

async function checkLayout(root: Locator, view: 'closed' | 'column' | 'sheet') {
  // Read all boxes in one frame. Opening the panel changes the stage and the
  // grid tracks together, and resizing can briefly expose the previous layout.
  await expect.poll(() => root.evaluate((shell, layout) => {
    const issues: string[] = [];
    const width = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > width + 1) issues.push('document overflow');
    for (const selector of ['.lesson-shell2__modern-toolbar', '.lesson-shell2__nova-info-content']) {
      const element = shell.querySelector(selector);
      if (element && element.scrollWidth > element.clientWidth + 1) issues.push(selector);
    }
    const box = (name: string) => shell.querySelector(name)?.getBoundingClientRect();
    const launch = box('.lesson-shell2__nova-help-trigger');
    if (!launch || launch.left < -1 || launch.right > width + 1 || launch.height < 44) issues.push('entry');
    if (layout === 'closed') return issues;
    const panel = box('.lesson-shell2__nova-info');
    if (!panel || panel.width <= 0 || panel.height <= 0 || panel.left < -1 || panel.right > width + 1) {
      return [...issues, 'panel outside viewport'];
    }
    for (const row of shell.querySelectorAll('.lesson-shell2__nova-info summary, .lesson-shell2__nova-close')) {
      const target = row.getBoundingClientRect();
      if (target.height < 44 || target.width < 44 || target.left < panel.left || target.right > panel.right ||
          row.scrollWidth > row.clientWidth + 1) issues.push('hint target');
    }
    if (layout === 'column') {
      for (const selector of ['.lesson-shell2__legacy-stage', '.lesson-shell2__modern-toolbar']) {
        const rect = box(selector);
        if (!rect || rect.width <= 0 || rect.right > panel.left + 1 ||
            rect.top >= panel.bottom || rect.bottom <= panel.top) issues.push(selector);
      }
    } else if (panel.top < -1 || panel.bottom > innerHeight + 1) issues.push('sheet clipped');
    return issues;
  }, view)).toEqual([]);
}

for (const locale of ['en', 'es'] as const) {
  const es = locale === 'es';
  test('Snowline ' + locale + ' keeps prepared hints beside the lesson across Map, Next and collapse', async ({page}) => {
    test.setTimeout(90_000);
    await page.setViewportSize({width: 1440, height: 900});
    const {player, root, entry, panel, close, next, checkState} = await visit(page, locale);
    await checkLayout(root, 'closed');
    await entry.press('Enter');
    await checkState(true);
    await expect(panel).not.toHaveAttribute('aria-modal', 'true');
    await checkLayout(root, 'column');
    await close.click();
    await checkState(false);
    await expect(entry).toBeFocused();

    await root.locator('[data-course-map-trigger="modern-accessible-control"]').click();
    const map = root.locator('.lesson-shell2__side-panel--map');
    await expect(map).toHaveAccessibleName(es ? 'Todas las páginas' : 'All pages');
    const temperature = map.locator('button[data-global-page-ordinal="21"]');
    await expect(temperature).toHaveAttribute('data-animation-id', 'course-g04-l03-in-010');
    await temperature.click();
    await expect(player).toHaveAttribute('data-current-page', '21');
    await expect(root.locator('.runtime-stage')).toHaveAttribute('data-animation-id', 'course-g04-l03-in-010');
    await entry.click();
    await checkState(true);
    await expect(panel.locator('.lesson-shell2__nova-info-page')).toHaveText(es ? 'Página 21' : 'Page 21');
    await expect(panel.locator('details[open]')).toContainText('0 °F');
    await expect(panel).toHaveAccessibleDescription(/Temperatur/i);
    const rows = panel.locator('summary');
    await expect(rows).toHaveCount(3);
    await expect(rows.nth(1)).toHaveText(es ? '¿Qué significa el signo menos?' : 'What does minus mean?');
    await rows.nth(1).click();
    await expect(panel.locator('details[open]')).toHaveCount(1);
    await expect(panel.locator('details').first().locator('p')).toBeHidden();
    await expect(panel.getByText(/−4\s°F.*−18\s°F/)).toBeVisible();
    await rows.last().press('Enter');
    await expect(panel.locator('details[open]')).toHaveCount(1);
    await expect(panel.locator('details[open]')).toContainText(es ? 'Mira su temperatura' : 'choose a city');
    await expect(rows.last()).toBeFocused();
    await checkLayout(root, 'column');
    if (!es) {
      // This renderer currently offers the placement activity in English.
      // A click on the real map must still work beside the expanded hint.
      const seattle = root.getByRole('button', {name: /^Select Seattle, Washington/});
      await expect(seattle).toBeEnabled({timeout: 45_000});
      await seattle.click();
      await root.getByRole('button', {name: 'Place selected city at thermometer position 2'}).click();
      await expect(root.getByRole('button', {name: /^Seattle, .* placed at thermometer position 2$/})).toBeVisible();
      await expect(panel.locator('details[open]')).toContainText('choose a city');
    }
    await next.click();
    await expect(player).toHaveAttribute('data-current-page', '22');
    await expect(root.locator('.runtime-stage')).toHaveAttribute('data-animation-id', 'course-g04-l03-in-011');
    await checkState(true);
    await expect(panel.locator('.lesson-shell2__nova-info-page')).toHaveText(es ? 'Página 22' : 'Page 22');
    await expect(panel.getByText(es ? '¿Por dónde empiezo?' : 'Where do I start?')).toBeVisible();
    await expect(panel.getByText(/−18\s°F/)).toHaveCount(0);

    await page.setViewportSize({width: 1280, height: 800});
    await checkLayout(root, 'column');
    await root.getByRole('button', {
      name: es ? 'Ocultar nombres de secciones' : 'Hide lesson section names', exact: true,
    }).click();
    await expect(root).toHaveAttribute('data-spine-collapsed', 'true');
    await checkLayout(root, 'column');
    await page.keyboard.press('Escape');
    await checkState(false);
    await expect(entry).toBeFocused();
    await checkLayout(root, 'closed');
  });

  test('Snowline ' + locale + ' keeps lesson hints accessible in portrait and landscape', async ({page}) => {
    await page.setViewportSize({width: 375, height: 812});
    const {player, root, entry, panel, close, next, checkState} = await visit(page, locale);
    await checkLayout(root, 'closed');
    await entry.click();
    await checkState(true);
    await expect(panel).toHaveRole('dialog');
    await expect(panel).toHaveAttribute('aria-modal', 'true');
    await expect(root.locator('.lesson-shell2__learning-column')).toHaveAttribute('inert', '');
    await expect(page.locator('body')).toHaveCSS('overflow-y', 'hidden');
    await checkLayout(root, 'sheet');
    await expect.poll(() => root.locator('.lesson-shell2__spine').evaluate((spine) =>
      spine.getBoundingClientRect().width / document.documentElement.clientWidth,
    )).toBeGreaterThan(.9);
    await expect(close).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(panel.locator('summary').last()).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(close).toBeFocused();
    await page.setViewportSize({width: 844, height: 390});
    await checkLayout(root, 'sheet');
    await page.keyboard.press('Escape');
    await checkState(false);
    await expect(entry).toBeFocused();
    await expect(root.locator('.lesson-shell2__learning-column')).not.toHaveAttribute('inert', '');
    await next.click();
    await expect(player).toHaveAttribute('data-current-page', '2');
    await checkLayout(root, 'closed');
    await entry.click();
    await checkState(true);
    await checkLayout(root, 'sheet');
    await page.setViewportSize({width: 320, height: 640});
    await page.locator('html').evaluate(element => { element.style.fontSize = '200%'; });
    await expect.poll(() => panel.evaluate(element => element.scrollWidth - element.clientWidth))
      .toBeLessThanOrEqual(1);
    await expect(close).toBeInViewport({ratio: 1});
    await panel.locator('summary').last().press('Enter');
    await expect(panel.locator('details[open]')).toHaveCount(1);
    await expect(panel.locator('details').last().locator('p')).toBeVisible();
    await close.click();
    await expect(entry).toBeFocused();
    await checkState(false);
  });
}
