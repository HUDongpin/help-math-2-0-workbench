import {expect, test, type Page} from '@playwright/test';

test.beforeEach(async ({context, page}) => {
  await page.setViewportSize({width: 390, height: 844});
  return context.route('**/*', route => {
  const url = new URL(route.request().url());
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) return route.abort();
  if (url.pathname.startsWith('/_vercel/insights/')) return route.fulfill({status: 204});
  if (url.pathname === '/api/learning-events') return route.fulfill({status: 429,
    headers: {'Retry-After': '60'}, body: '{"ok":false}'});
  return route.continue();
  });
});

async function activity(page: Page, id: string, selector: string, locale = 'en') {
  await page.goto(`${locale === 'es' ? '/es' : ''}/courses/4/11`);
  const player = page.locator('[data-lesson-player][data-hydrated="true"]');
  await expect(player).toBeVisible();
  const target = player.locator(`button[data-animation-id="course-g04-l11-${id}"]`).first();
  if (!await target.isVisible()) {
    await page.getByRole('button', {name: locale === 'es' ? 'Todas las páginas':'All pages', exact: true}).first().click();
  }
  await target.click();
  const controls = page.locator(selector);
  await expect(controls).toBeVisible();
  return controls;
}

for (const locale of ['en', 'es']) {
  test(`TI002 ${locale} picture owns keyboard focus and preserves selection across dismissal`, async ({page}) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const a = await activity(page, 'ti-002', '.course-g04-l11-ti002-matching', locale);
    const selected = a.locator('.course-g04-l11-ti002-terms button').first();
    await selected.press('Enter');
    const opener = a.getByRole('button', {name: locale === 'es'
      ? 'Ver la imagen ampliada de la definición 1' : 'View enlarged picture for definition 1', exact: true});
    await page.getByRole('button', {name: locale === 'es' ? 'Pausar animación' : 'Pause animation', exact: true}).click();
    await expect(opener).toBeDisabled();
    await expect(a.getByRole('dialog')).toHaveCount(0);
    await page.getByRole('button', {name: locale === 'es' ? 'Reproducir animación' : 'Play animation', exact: true}).click();
    await opener.focus();
    await page.keyboard.press('Enter');
    const dialog = a.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(selected).toBeDisabled();
    const close = dialog.getByRole('button', {name: locale === 'es' ? 'Cerrar imagen' : 'Close picture', exact: true});
    await expect(close).toBeFocused();
    for (const key of ['Tab', 'Shift+Tab']) {
      await page.keyboard.press(key);
      await expect(close).toBeFocused();
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
    const lastOpener = a.getByRole('button', {name: locale === 'es'
      ? 'Ver la imagen ampliada de la definición 5' : 'View enlarged picture for definition 5', exact: true});
    await lastOpener.press('Enter');
    await expect(close).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(lastOpener).toBeFocused();
    await expect(selected).toHaveAttribute('aria-pressed', 'true');
    await opener.press('Enter');
    await expect(close).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
    await opener.click();
    await expect(dialog).toBeVisible();
    await page.goto('/robots.txt');
    await activity(page, 'ti-002', '.course-g04-l11-ti002-matching', locale);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(selected).toHaveAttribute('aria-pressed', 'false');
    expect(errors).toEqual([]);
  });
}

test('VB007 glossary returns to each feedback state without accepting another answer', async ({page}) => {
  const a = await activity(page, 'vb-007', '.course-g04-l11-vb007-controls');
  const wrong = a.getByRole('button', {name: '(4,2)', exact: true});
  const right = a.getByRole('button', {name: '(2,4)', exact: true});
  const term = a.locator('.vb007-terms button').first();
  const completion = page.locator('[data-runtime-playback-complete]');
  for (const [phase, dismiss] of [['feedback-incorrect', 'Try Again'], ['remediation', 'Review and answer']] as const) {
    await wrong.press('Enter');
    await expect(a).toHaveAttribute('data-interaction-phase', phase);
    await term.press('Enter');
    await expect(a).toHaveAttribute('data-interaction-phase', 'glossary');
    await expect(right).toBeDisabled();
    await a.locator('.vb007-glossary').getByRole('button', {name: 'Close', exact: true}).press('Enter');
    await expect(a).toHaveAttribute('data-interaction-phase', phase);
    await expect(completion).toHaveAttribute('data-runtime-playback-complete', 'false');
    await a.getByRole('button', {name: dismiss, exact: true}).press('Enter');
  }
  await right.press('Enter');
  await term.press('Enter');
  await a.locator('.vb007-glossary').getByRole('button', {name: 'Close', exact: true}).press('Enter');
  await expect(a).toHaveAttribute('data-interaction-phase', 'feedback-correct');
  await expect(completion).toHaveAttribute('data-runtime-playback-complete', 'false');
  await a.getByRole('button', {name: 'Continue', exact: true}).press('Enter');
  await expect(completion).toHaveAttribute('data-runtime-playback-complete', 'true');
  await a.getByRole('button', {name: 'Replay', exact: true}).click();
  await expect(a).toHaveAttribute('data-interaction-phase', 'prompt');
  await expect(a).toHaveAttribute('data-incorrect-attempt-count', '0');
  await expect(completion).toHaveAttribute('data-runtime-playback-complete', 'false');
});

for (const [id, wrong, right] of [['ti-006', '2 units', '3 units'], ['ti-007', '4 units', '5 units']] as const) {
  test(`${id} wrong feedback and help reject premature answers through Pause and Replay`, async ({page}) => {
    const a = await activity(page, id, `.course-g04-l11-${id.replace('-', '')}-practice`);
    const completion = page.locator('[data-runtime-playback-complete]');
    const correct = a.getByRole('button', {name: right, exact: true});
    await a.getByRole('button', {name: wrong, exact: true}).press('Enter');
    const feedback = a.getByRole('alert');
    await expect(feedback).toBeVisible();
    await expect(correct).toBeDisabled();
    await expect(completion).toHaveAttribute('data-runtime-playback-complete', 'false');
    await page.getByRole('button', {name: 'Pause animation', exact: true}).click();
    await expect(feedback.getByRole('button')).toBeDisabled();
    await page.getByRole('button', {name: 'Play animation', exact: true}).click();
    await feedback.getByRole('button').press('Enter');
    await a.getByRole('button', {name: 'Need More Help', exact: true}).press('Enter');
    await expect(correct).toBeDisabled();
    await a.getByRole('button', {name: 'Close help', exact: true}).press('Enter');
    await correct.press('Enter');
    await expect(completion).toHaveAttribute('data-runtime-playback-complete', 'false');
    await a.getByRole('button', {name: 'Continue', exact: true}).press('Enter');
    await expect(completion).toHaveAttribute('data-runtime-playback-complete', 'true');
    await page.getByRole('button', {name: 'Replay', exact: true}).first().click();
    await expect(correct).toBeEnabled();
    await expect(feedback).toHaveCount(0);
    await expect(completion).toHaveAttribute('data-runtime-playback-complete', 'false');
  });
}

test('FQ003 mobile companion exposes all 26 answers and retains Pause, results and Replay', async ({page}) => {
  test.setTimeout(60_000);
  const mobile = await activity(page, 'fq-003', '.course-g04-l03-fq-002-mobile-controls--portal');
  expect(await mobile.evaluate(element => Boolean(element.closest('[data-page-interaction-companion-host]')))).toBe(true);
  await expect(mobile).toHaveAttribute('data-source-canvas-status', 'ready');
  const completion = page.locator('[data-runtime-playback-complete]');
  const answers = [1, 2, 3, 1, 2, 4, 3, 1, 2, 4, 2, 3, 3, 2, 1, 1, 2, 1, 3, 4, 3, 4, 3, 4, 1, 2];
  for (let i = 0; i < 26; i++) {
    const option = i < 8 ? answers[i]! : answers[i]! % 4 + 1;
    const answer = mobile.locator(`[data-source-option-instance="A${i + 1}Opt${option}"]`);
    await expect(answer).toBeEnabled();
    await expect(completion).toHaveAttribute('data-runtime-playback-complete', 'false');
    if (i === 3) {
      await page.getByRole('button', {name: 'Pause animation', exact: true}).click();
      await expect(answer).toBeDisabled();
      await page.getByRole('button', {name: 'Play animation', exact: true}).click();
      await expect(answer).toBeEnabled();
    }
    await answer.press('Enter');
  }
  await expect(mobile).toHaveAttribute('data-interaction-phase', 'results');
  await expect(mobile.locator('.course-g04-l03-fq-002-score')).toContainText('8');
  await expect(mobile).toContainText('18 incorrect answers');
  await expect(completion).toHaveAttribute('data-runtime-playback-complete', 'true');
  await mobile.getByRole('button', {name: 'Review answers', exact: true}).click();
  await expect(mobile).toHaveAttribute('data-interaction-phase', 'review');
  for (let i = 1; i < 26; i++) {
    await mobile.getByRole('button', {name: 'Next answer', exact: true}).click();
  }
  await mobile.getByRole('button', {name: 'Return to results', exact: true}).click();
  await expect(mobile.locator('.course-g04-l03-fq-002-score')).toContainText('8');
  await page.getByRole('button', {name: 'Replay', exact: true}).first().click();
  await expect(mobile).toHaveAttribute('data-interaction-phase', 'question');
  await expect(mobile.locator('[data-source-option-instance="A1Opt1"]')).toBeEnabled();
  await expect(completion).toHaveAttribute('data-runtime-playback-complete', 'false');
});
