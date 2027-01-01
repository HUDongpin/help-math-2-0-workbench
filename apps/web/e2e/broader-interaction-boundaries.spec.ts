import {expect, test, type Locator, type Page} from '@playwright/test';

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

async function sorting(page: Page, mobile: boolean) {
  await page.goto('/courses/5/4');
  const player = page.locator('[data-lesson-player][data-hydrated="true"]');
  await expect(player).toBeVisible();
  const target = player.locator('button[data-animation-id="course-g05-l04-vb-004"]').first();
  if (!await target.isVisible()) await page.getByRole('button', {name: 'All pages', exact: true}).first().click();
  await target.click();
  const a = page.locator(mobile ? '.course-g05-l04-vb004-mobile-surface' : '.course-g05-l04-vb004-stage-surface');
  await expect(a).toBeVisible();
  await expect(a).toHaveAttribute('data-current-js-controls-ready', 'true');
  // SVG/container readiness can precede the card's visibility update. Native
  // keyboard activation requires the actual card to be visible and enabled.
  const firstCard = a.locator(mobile ? '[data-mobile-source-card="Src_1"]' : '[data-source-card="Src_1"]');
  await expect(firstCard).toBeVisible();
  await expect(firstCard).toBeEnabled();
  return {a, card: a.locator(mobile ? '[data-mobile-source-card="Src_1"]' : '[data-source-card="Src_1"]'),
    correct: a.locator(mobile ? '[data-mobile-source-target="Mc_Tar_1"]' : '[data-source-target="Mc_Tar_1"]'),
    wrong: a.locator(mobile ? '[data-mobile-source-target="Mc_Tar_2"]' : '[data-source-target="Mc_Tar_2"]')};
}

for (const mobile of [false, true]) {
  test(`G5 L4 VB004 ${mobile ? 'mobile' : 'stage'} Pause preserves selection, rejects input and resumes the attempt`, async ({page}) => {
    await page.setViewportSize(mobile ? {width:390,height:844} : {width:1280,height:900});
    const {a, card, correct, wrong} = await sorting(page, mobile);
    // Locator.press does not wait for actionability. Source drawing/replay
    // handoffs can briefly hide controls; establish native focus before input.
    const pressEnter = async (control: Locator) => {
      await expect(control).toBeVisible();
      await expect(control).toBeEnabled();
      await expect.poll(async () => {
        await control.focus();
        return control.evaluate(element => document.activeElement === element);
      }).toBe(true);
      await page.keyboard.press('Enter');
    };
    await expect(correct).toBeDisabled();
    await pressEnter(card);
    await expect(card).toHaveAttribute('aria-pressed', 'true');
    await expect(correct).toBeEnabled();
    await pressEnter(wrong);
    await expect(a.locator('[data-feedback-sequence]')).toHaveAttribute('data-feedback-sequence', '1');
    await expect(card).toBeEnabled();
    await pressEnter(card);
    await page.getByRole('button', {name:'Pause animation',exact:true}).click();
    await expect(a).toBeVisible();
    await expect(a).toHaveAttribute('data-current-js-controls-ready','true');
    await expect(card).toHaveAttribute('aria-pressed','true');
    await expect(card).toBeDisabled();
    await expect(correct).toBeDisabled();
    await page.getByRole('button', {name:'Play animation',exact:true}).click();
    await expect(card).toBeEnabled();
    await expect(correct).toBeEnabled();
    await pressEnter(correct);
    await expect(a.locator('[data-feedback-sequence]')).toHaveAttribute('data-feedback-sequence','2');
    await page.getByRole('button', {name:'Replay',exact:true}).click();
    await expect(card).toBeEnabled();
    await expect(card).toHaveAttribute('aria-pressed','false');
    await expect(correct).toBeDisabled();
    await expect(a.locator('[data-feedback-sequence]')).toHaveAttribute('data-feedback-sequence','0');
    const targets = ['Mc_Tar_1','Mc_Tar_1','Mc_Tar_2','Mc_Tar_1','Mc_Tar_2','Mc_Tar_2','Mc_Tar_2','Mc_Tar_1'];
    for (let index = 0; index < targets.length; index += 1) {
      await pressEnter(a.locator(`[${mobile ? 'data-mobile-source-card' : 'data-source-card'}="Src_${index + 1}"]`));
      await pressEnter(a.locator(`[${mobile ? 'data-mobile-source-target' : 'data-source-target'}="${targets[index]}"]`));
      await expect(a.locator('[data-feedback-sequence]')).toHaveAttribute('data-feedback-sequence',String(index + 1));
    }
    await expect(a.locator('[data-interaction-status]')).toHaveAttribute('data-interaction-status','complete');
    await expect(correct).toBeDisabled();
    await page.getByRole('button', {name:'Replay',exact:true}).click();
    await expect(card).toBeEnabled();
    await expect(a.locator('[data-interaction-status]')).toHaveAttribute('data-interaction-status','ready');
    await expect(a.locator('[data-feedback-sequence]')).toHaveAttribute('data-feedback-sequence','0');
  });
}

for (const locale of ['en', 'es']) {
  for (const mobile of [false, true]) {
    test(`workspace ${locale} ${mobile ? 'mobile' : 'desktop'} keyboard word flips and teacher previews preserve local state`, async ({page}) => {
      await page.setViewportSize(mobile ? {width:390,height:844} : {width:1280,height:900});
      await page.goto(locale === 'es' ? '/es' : '/');
      const main = page.locator('#main-content');
      await page.getByRole('button', {name:locale === 'es' ? /Mis palabras/ : /My words/}).first().press('Enter');
      await expect(main).toBeFocused();
      const words = page.locator('[data-workspace-screen="words"]');
      const card = words.locator('button[aria-pressed]').first();
      await expect(card).toHaveAttribute('aria-pressed','false');
      await card.press('Enter');
      await expect(card).toHaveAttribute('aria-pressed','true');
      await card.press('Space');
      await expect(card).toHaveAttribute('aria-pressed','false');
      await card.press('Enter');
      await page.getByRole('button',{name:locale === 'es' ? /Todas las lecciones/ : /All lessons/}).first().press('Enter');
      await expect(main).toBeFocused();
      await page.getByRole('button',{name:locale === 'es' ? /Mis palabras/ : /My words/}).first().press('Enter');
      await expect(card).toHaveAttribute('aria-pressed','true');
      const roles = page.getByRole('group',{name:locale === 'es' ? 'Rol del espacio de aprendizaje' : 'Learning workspace role'});
      await roles.getByRole('button',{name:locale === 'es' ? 'Docente' : 'Teacher',exact:true}).press('Enter');
      await expect(main).toBeFocused();
      await expect(page.locator('[data-workspace-screen="studio"]')).toBeVisible();
      const navigation = page.getByRole('navigation',{name:locale === 'es' ? 'Espacio de aprendizaje' : 'Learning workspace'});
      await navigation.getByRole('button',{name:locale === 'es' ? 'Dominio por habilidad' : 'Skill mastery',exact:true}).press('Enter');
      await expect(main).toBeFocused();
      const board = page.locator('[data-workspace-screen="class"]');
      await expect(board).toBeVisible();
      const table = board.getByRole('region',{name:locale === 'es' ? 'Tabla de dominio' : 'Mastery table'});
      await table.focus();
      await expect(table).toBeFocused();
      const toggle = board.locator('button[aria-pressed]').first();
      const original = await toggle.getAttribute('aria-pressed');
      await toggle.press('Space');
      await expect(toggle).toHaveAttribute('aria-pressed',original === 'true' ? 'false' : 'true');
      await toggle.press('Enter');
      await expect(toggle).toHaveAttribute('aria-pressed',original!);
      await page.getByRole('button',{name:locale === 'es' ? /Preparación/ : /Lesson prep/}).first().press('Enter');
      await expect(main).toBeFocused();
      const prep = page.locator('[data-workspace-screen="prep"]');
      await expect(prep).toBeVisible();
      const steps = prep.locator('button[aria-pressed]').filter({has:page.locator('small')});
      const step = steps.first();
      const before = await step.getAttribute('aria-pressed');
      await step.press('Space');
      await expect(step).toHaveAttribute('aria-pressed',before === 'true' ? 'false' : 'true');
      await step.press('Enter');
      await expect(step).toHaveAttribute('aria-pressed',before!);
    });
  }
}

for (const mobile of [false, true]) {
  test(`G5 L4 VB004 ${mobile ? 'mobile' : 'stage'} cancels held drags on Pause and Replay without a deferred drop`, async ({page}) => {
    await page.setViewportSize(mobile ? {width:390,height:844} : {width:1280,height:900});
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const {a, card, correct} = await sorting(page, mobile);
    const feedback = a.locator('[data-feedback-sequence]');
    async function holdOverTarget() {
      // Both real pointer surfaces use card-center hit testing. Scroll the
      // entire interaction into view before measuring the two rectangles.
      await a.scrollIntoViewIfNeeded();
      const from = await card.boundingBox();
      const to = await correct.boundingBox();
      expect(from).not.toBeNull(); expect(to).not.toBeNull();
      await page.mouse.move(from!.x + from!.width / 2, from!.y + from!.height / 2);
      await page.mouse.down();
      await page.mouse.move(to!.x + to!.width / 2, to!.y + to!.height / 2, {steps:5});
    }
    await holdOverTarget();
    await page.getByRole('button',{name:'Pause animation',exact:true}).press('Enter');
    await expect(card).toBeDisabled();
    await page.mouse.up();
    await expect(feedback).toHaveAttribute('data-feedback-sequence','0');
    await page.getByRole('button',{name:'Play animation',exact:true}).press('Enter');
    await expect(card).toBeEnabled();
    await expect(feedback).toHaveAttribute('data-feedback-sequence','0');
    await holdOverTarget();
    await page.getByRole('button',{name:'Replay',exact:true}).press('Enter');
    await page.mouse.up();
    await expect(card).toBeEnabled();
    await expect(feedback).toHaveAttribute('data-feedback-sequence','0');
    await holdOverTarget();
    await page.mouse.up();
    await expect(feedback).toHaveAttribute('data-feedback-sequence','1');
    await expect(a.locator('[data-interaction-status]')).toHaveAttribute('data-interaction-status','ready');
    expect(errors).toEqual([]);
  });
}
