import {expect, test, type Page} from '@playwright/test';

const PLAYER = '[data-lesson-player][data-hydrated="true"]';
test.beforeEach(async ({context}) => {
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) return route.abort();
    if (url.pathname.startsWith('/_vercel/insights/')) return route.fulfill({status: 204});
    if (url.pathname === '/api/learning-events') return route.fulfill({status: 429,
      headers: {'Retry-After': '60'}, body: '{"ok":false}'});
    return route.continue();
  });
});

async function openActivity(page: Page, id: string, selector: string) {
  await page.goto('/courses/4/11');
  const player = page.locator(PLAYER);
  await expect(player).toBeVisible();
  const target = player.locator(`button[data-animation-id="course-g04-l11-${id}"]`).first();
  if (!await target.isVisible()) await page.getByRole('button', {name: 'All pages', exact: true}).first().click();
  await target.click();
  const activity = page.locator(selector);
  await expect(activity).toBeAttached();
  return activity;
}

test('equation rejects unsupported text without crashing during normal playback', async ({page}) => {
  test.setTimeout(65_000);
  await page.emulateMedia({reducedMotion: 'no-preference'});
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  const a = await openActivity(page, 'ti-005', '.course-g04-l11-ti005-plot');
  const input = a.getByRole('textbox', {name: 'y-value for x equals 1', exact: true});
  await expect(input).toBeEnabled({timeout: 45_000});
  await input.fill('x');
  await expect(input).toHaveValue('');
  await input.fill('4');
  await input.pressSequentially('x');
  await expect(input).toHaveValue('4');
  for (const invalid of ['11', '-1', '4.5', 'a']) {
    await input.fill(invalid);
    await expect(input).toHaveValue('4');
  }
  await input.fill('');
  await expect(input).toHaveValue('');
  await input.fill('10');
  await expect(input).toHaveValue('10');
  expect(errors).toEqual([]);
});

test('equation rejects noncanonical leading zeros before Plot Point', async ({page}) => {
  test.setTimeout(65_000);
  await page.emulateMedia({reducedMotion: 'no-preference'});
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  const a = await openActivity(page, 'ti-005', '.course-g04-l11-ti005-plot');
  const input = a.getByRole('textbox', {name: 'y-value for x equals 1', exact: true});
  await expect(input).toBeEnabled({timeout: 45_000});
  await input.fill('04');
  const plot = a.getByRole('button', {name: 'Plot Point', exact: true}).first();
  await expect(plot).toBeDisabled();
  expect(errors).toEqual([]);
});

for (const [id, selector] of [['ti-006', '.course-g04-l11-ti006-practice'],
  ['ti-007', '.course-g04-l11-ti007-practice']] as const) {
  test(`${id} ignores premature answers during instruction`, async ({page}) => {
    await page.emulateMedia({reducedMotion: 'no-preference'});
    const a = await openActivity(page, id, selector);
    await expect(a.locator('[data-source-answer-control]').first()).toBeDisabled();
    await expect(a.getByRole('button', {name: 'Need More Help', exact: true})).toBeDisabled();
  });
  test(`${id} reduced-motion practice waits for feedback Continue before completion and Replay`, async ({page}) => {
    const a = await openActivity(page, id, selector);
    const complete = page.locator('[data-runtime-playback-complete]');
    await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'false');
    const correct = a.getByRole('button', {name: id === 'ti-006' ? '3 units' : '5 units', exact: true});
    await correct.press('Enter');
    await expect(a.getByRole('alert')).toContainText('Correct!');
    await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'false');
    await a.getByRole('button', {name: 'Continue', exact: true}).press('Enter');
    await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'true');
    await page.getByRole('button', {name: 'Replay', exact: true}).first().click();
    await expect(correct).toBeEnabled();
    await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'false');
  });
}

test('ordered-pair practice holds answer and feedback controls during Pause', async ({page}) => {
  const a = await openActivity(page, 'vb-007', '.course-g04-l11-vb007-controls');
  await page.getByRole('button', {name: 'Pause animation', exact: true}).click();
  await expect(a.getByRole('button', {name: '(2,4)', exact: true})).toBeDisabled();
  await page.getByRole('button', {name: 'Play animation', exact: true}).click();
  await a.getByRole('button', {name: '(4,2)', exact: true}).click();
  await page.getByRole('button', {name: 'Pause animation', exact: true}).click();
  await expect(a.getByRole('button', {name: 'Try Again', exact: true})).toBeDisabled();
  await expect(a).toHaveAttribute('data-incorrect-attempt-count', '1');
  await page.getByRole('button', {name: 'Play animation', exact: true}).click();
  await a.getByRole('button', {name: 'Try Again', exact: true}).click();
  await expect(a).toHaveAttribute('data-interaction-phase', 'prompt');
});

test('name-points SVG cannot select another point during feedback', async ({page}) => {
  test.setTimeout(55_000);
  await page.emulateMedia({reducedMotion: 'no-preference'});
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await openActivity(page, 'in-006', '.course-g04-l11-in006-controls');
  const a = page.locator('.course-g04-l11-in006-practice');
  await expect(a).toBeAttached({timeout: 35_000});
  await a.locator('[data-table-point="A"]').press('Enter');
  await a.getByRole('textbox', {name: 'Point A x-coordinate', exact: true}).fill('0');
  await a.getByRole('textbox', {name: 'Point A y-coordinate', exact: true}).fill('0');
  await a.getByRole('button', {name: 'Done', exact: true}).press('Enter');
  await expect(a.getByRole('alert')).toContainText('Oops!');
  // Direct keyboard delivery proves the SVG handler itself respects feedback ownership.
  await a.locator('[data-point-label="B"]').press('Enter');
  await expect(a.getByRole('alert')).toContainText('Oops!');
  expect(errors).toEqual([]);
});

test('coordinate-plot reduced motion exposes its question and retains the source pool limit', async ({page}) => {
  const a = await openActivity(page, 'ti-003', '.course-g04-l11-ti003-plot');
  await expect(a.locator('#ti003-x')).toBeEnabled();
  await expect(a.getByRole('button', {name: 'Next Ordered Pair', exact: true})).toBeDisabled();
});

for (const [id, selector, target] of [
  ['ti-003', '.course-g04-l11-ti003-plot', 'button.primary'],
  ['ti-005', '.course-g04-l11-ti005-plot', 'button.draw'],
  ['ti-006', '.course-g04-l11-ti006-practice', '[data-source-answer-control]'],
  ['ti-007', '.course-g04-l11-ti007-practice', '[data-source-answer-control]'],
  ['vb-007', '.course-g04-l11-vb007-controls', '.vb007-answers button'],
] as const) {
  test(`${id} responsive companion keeps its math controls inside pointer hit geometry`, async ({page}) => {
    const a = await openActivity(page, id, selector);
    const control = a.locator(target).first();
    await control.scrollIntoViewIfNeeded();
    const geometry = await control.evaluate(el => {
      const rect = el.getBoundingClientRect();
      const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
      const hit = document.elementFromPoint(x, y);
      return {x, y, viewport: {width: innerWidth, height: innerHeight},
        hitsControl: !!hit && el.contains(hit), hit: hit?.tagName ?? null,
        inCompanion: !!el.closest('[data-page-interaction-companion]')};
    });
    expect(geometry.hitsControl, JSON.stringify(geometry)).toBe(true);
  });
}

test('equation preserves two-attempt reveal, help interruption, draw-line completion and Replay', async ({page}) => {
  const a = await openActivity(page, 'ti-005', '.course-g04-l11-ti005-plot');
  const complete = page.locator('[data-runtime-playback-complete]');
  await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'false');
  const first = a.getByRole('textbox', {name: 'y-value for x equals 1', exact: true});
  const plot = a.getByRole('button', {name: 'Plot Point', exact: true}).first();
  await first.fill('0'); await plot.click();
  await expect(a.getByRole('alert')).toContainText('Try again');
  await page.getByRole('button', {name: 'Pause animation', exact: true}).click();
  await expect(a.getByRole('button', {name: 'Continue', exact: true})).toBeDisabled();
  await page.getByRole('button', {name: 'Play animation', exact: true}).click();
  await a.getByRole('button', {name: 'Continue', exact: true}).click();
  await first.fill('0'); await plot.click();
  await expect(a.getByRole('alert')).toContainText('When x = 1, y = 4');
  await a.getByRole('button', {name: 'Continue', exact: true}).click();
  await expect(first).toHaveValue('4'); await expect(first).toBeDisabled();
  const second = a.getByRole('textbox', {name: 'y-value for x equals 2', exact: true});
  await second.fill('5');
  await a.getByRole('button', {name: 'Need More Help', exact: true}).click();
  await expect(second).toBeDisabled();
  await a.getByRole('button', {name: 'Close help', exact: true}).click();
  await expect(second).toHaveValue('5');
  for (const x of [2, 3, 4, 5]) {
    await a.getByRole('textbox', {name: `y-value for x equals ${x}`, exact: true}).fill(String(x + 3));
    await a.locator('tbody tr').nth(x - 1).getByRole('button', {name: 'Plot Point', exact: true}).click();
    await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'false');
  }
  await expect(a.locator('.progress')).toHaveText('5 of 5 points plotted');
  await a.getByRole('button', {name: 'Draw Line', exact: true}).click();
  await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'true');
  await expect(a.locator('polyline')).toHaveCount(1);
  await a.getByRole('button', {name: 'Replay activity', exact: true}).click();
  await expect(first).toHaveValue(''); await expect(first).toBeEnabled();
  await expect(a.locator('polyline')).toHaveCount(0);
  await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'false');
});

for (const [id, selector] of [['ti-006', '.course-g04-l11-ti006-practice'],
  ['ti-007', '.course-g04-l11-ti007-practice']] as const) {
  test(`${id} wrong feedback retains retry ownership through Pause and support interruption`, async ({page}) => {
    const a = await openActivity(page, id, selector);
    const correct = a.getByRole('button', {name: id === 'ti-006' ? '3 units' : '5 units', exact: true});
    const wrong = a.getByRole('button', {name: id === 'ti-006' ? '2 units' : '4 units', exact: true});
    await wrong.click(); await expect(a.getByRole('alert')).toContainText('Try again');
    const feedback = await a.getByRole('alert').textContent();
    await page.getByRole('button', {name: 'Pause animation', exact: true}).click();
    await expect(a.getByRole('button', {name: 'Close and try again', exact: true})).toBeDisabled();
    await expect(correct).toBeDisabled();
    await page.getByRole('button', {name: 'Play animation', exact: true}).click();
    await expect(a.getByRole('alert')).toHaveText(feedback!);
    await a.getByRole('button', {name: 'Close and try again', exact: true}).click();
    await a.getByRole('button', {name: 'Need More Help', exact: true}).click();
    await expect(correct).toBeDisabled();
    await a.getByRole('button', {name: 'Close help', exact: true}).click();
    await a.locator('[data-source-key-attribute]').first().click();
    await expect(correct).toBeDisabled();
    await a.getByRole('button', {name: 'Close', exact: true}).click();
    await correct.click();
    await expect(a.getByRole('alert')).toContainText('Correct!');
    await a.getByRole('button', {name: 'Replay practice', exact: true}).click();
    await expect(a.getByRole('alert')).toHaveCount(0); await expect(correct).toBeEnabled();
  });
}

test('ordered-pair second error, glossary return, feedback completion and Replay retain source semantics', async ({page}) => {
  const a = await openActivity(page, 'vb-007', '.course-g04-l11-vb007-controls');
  const complete = page.locator('[data-runtime-playback-complete]');
  await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'false');
  await a.getByRole('button', {name: '(4,2)', exact: true}).click();
  await a.getByRole('button', {name: 'Try Again', exact: true}).click();
  await a.getByRole('button', {name: '(4,2)', exact: true}).click();
  await expect(a).toHaveAttribute('data-interaction-phase', 'remediation');
  await a.getByRole('button', {name: 'Point', exact: true}).click();
  await expect(a).toHaveAttribute('data-interaction-phase', 'glossary');
  await a.getByRole('button', {name: 'Close', exact: true}).click();
  await expect(a).toHaveAttribute('data-interaction-phase', 'remediation');
  await a.getByRole('button', {name: 'Review and answer', exact: true}).click();
  await a.getByRole('button', {name: '(2,4)', exact: true}).click();
  await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'false');
  await a.getByRole('button', {name: 'Continue', exact: true}).click();
  await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'true');
  await a.getByRole('button', {name: 'Replay', exact: true}).click();
  await expect(a).toHaveAttribute('data-incorrect-attempt-count', '0');
  await expect(a).toHaveAttribute('data-interaction-phase', 'prompt');
  await expect(complete).toHaveAttribute('data-runtime-playback-complete', 'false');
});

test('name-points reduced motion preserves parseInt, retry reveal, partial fields and Replay', async ({page}) => {
  await openActivity(page, 'in-006', '.course-g04-l11-in006-controls');
  const a = page.locator('.course-g04-l11-in006-practice');
  await expect(a).toBeVisible();
  await a.locator('[data-table-point="A"]').click();
  const x = a.getByRole('textbox', {name: 'Point A x-coordinate', exact: true});
  const y = a.getByRole('textbox', {name: 'Point A y-coordinate', exact: true});
  await x.fill('6 apples'); await y.fill('08');
  await page.getByRole('button', {name: 'Pause animation', exact: true}).click();
  await expect(x).toBeDisabled();
  await expect(a.locator('[data-point-label="B"]')).toHaveAttribute('aria-disabled', 'true');
  await page.getByRole('button', {name: 'Play animation', exact: true}).click();
  await expect(x).toHaveValue('6 apples');
  await a.getByRole('button', {name: 'Done', exact: true}).click();
  await expect(a.getByRole('alert')).toContainText('Correct!!!');
  await a.getByRole('alert').getByRole('button', {name: 'Close', exact: true}).click();
  await a.locator('[data-table-point="B"]').click();
  await a.getByRole('textbox', {name: 'Point B x-coordinate', exact: true}).fill('word');
  await a.getByRole('textbox', {name: 'Point B y-coordinate', exact: true}).fill('');
  await a.getByRole('button', {name: 'Done', exact: true}).click();
  await expect(a.getByRole('alert')).toContainText('Oops!');
  await a.getByRole('alert').getByRole('button', {name: 'Close', exact: true}).click();
  await a.locator('[data-table-point="B"]').click();
  await a.getByRole('button', {name: 'Done', exact: true}).click();
  await expect(a.getByRole('alert')).toContainText('now shown');
  await expect(a.getByRole('textbox', {name: 'Point B x-coordinate', exact: true})).toHaveValue('4');
  await expect(a.getByRole('textbox', {name: 'Point B y-coordinate', exact: true})).toHaveValue('2');
  await page.locator('.course-g04-l11-in006-controls').getByRole('button', {name: 'Replay lesson', exact: true}).click();
  await expect(x).toHaveValue(''); await expect(a.getByRole('alert')).toHaveCount(0);
  await expect(a.locator('[data-table-point="A"]')).toBeEnabled();
});

test('coordinate-plot validates all fourteen pairs and preserves the unresolved replacement branch', async ({page}) => {
  test.setTimeout(90_000);
  const a = await openActivity(page, 'ti-003', '.course-g04-l11-ti003-plot');
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  const x = a.locator('#ti003-x'), y = a.locator('#ti003-y');
  const plot = a.getByRole('button', {name: 'Plot this point', exact: true});
  for (let index = 0; index < 14; index++) {
    const pair = (await a.locator('.course-g04-l11-ti003-pair b').innerText()).match(/\((\d+),\s*(\d+)\)/)!;
    await x.press('Home'); await y.press('Home');
    for (let n = 0; n < Number(pair[1]); n++) await x.press('ArrowRight');
    for (let n = 0; n < Number(pair[2]); n++) await y.press('ArrowRight');
    if (index === 0) {
      await page.getByRole('button', {name: 'Pause animation', exact: true}).click();
      await expect(x).toBeDisabled(); await expect(plot).toBeDisabled();
      await page.getByRole('button', {name: 'Play animation', exact: true}).click();
      await expect(x).toHaveValue(pair[1]); await expect(y).toHaveValue(pair[2]);
    }
    await plot.click(); await expect(a.getByRole('alert')).toContainText('Correct!');
    await expect(a.getByRole('button', {name: 'Next Ordered Pair', exact: true})).toBeDisabled();
    await a.getByRole('button', {name: 'Continue', exact: true}).click();
    await a.getByRole('button', {name: 'Next Ordered Pair', exact: true}).click();
  }
  await expect(a.locator('.course-g04-l11-ti003-source-defect')).toContainText('arr.lenght');
  await expect(plot).toBeDisabled();
  await a.getByRole('button', {name: 'Replay activity', exact: true}).click();
  await expect(plot).toBeEnabled();
  await expect(a.locator('.course-g04-l11-ti003-source-defect')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('name-points resumes normal instruction after closing an early glossary interruption', async ({page}) => {
  test.setTimeout(50_000);
  await page.emulateMedia({reducedMotion: 'no-preference'});
  const controls = await openActivity(page, 'in-006', '.course-g04-l11-in006-controls');
  await controls.getByRole('button', {name: 'Point', exact: true}).press('Enter');
  await controls.getByRole('button', {name: 'Close', exact: true}).press('Enter');
  await expect(page.locator('.course-g04-l11-in006-practice')).toBeAttached({timeout: 35_000});
});

for (const [id, selector, target] of [
  ['ti-003', '.course-g04-l11-ti003-plot', 'button.primary'],
  ['ti-005', '.course-g04-l11-ti005-plot', 'button.draw'],
  ['ti-006', '.course-g04-l11-ti006-practice', '[data-source-answer-control]'],
  ['ti-007', '.course-g04-l11-ti007-practice', '[data-source-answer-control]'],
  ['vb-007', '.course-g04-l11-vb007-controls', '.vb007-answers button'],
  ['in-006', '.course-g04-l11-in006-practice', '[data-table-point="D"]'],
] as const) {
  test(`${id} narrow companion has reachable controls and no horizontal overflow`, async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
    const a = await openActivity(page, id, selector);
    const control = a.locator(target).first();
    await control.scrollIntoViewIfNeeded();
    const geometry = await a.evaluate((el, targetSelector) => {
      const control = el.querySelector(targetSelector)!;
      const rect = control.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      return {width: el.getBoundingClientRect().width, scrollWidth: el.scrollWidth,
        viewport: innerWidth, hitsControl: !!hit && control.contains(hit)};
    }, target);
    expect(geometry.scrollWidth).toBeLessThanOrEqual(Math.ceil(geometry.width));
    expect(geometry.width).toBeLessThanOrEqual(geometry.viewport);
    expect(geometry.hitsControl).toBe(true);
  });
}
