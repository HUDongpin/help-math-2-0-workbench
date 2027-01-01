import {expect, test} from '@playwright/test';

// The local Texas pilot changes screens by route, which remounts the workspace.
test.skip(process.env.HELP_MATH_TEXAS_PILOT !== '1', 'Needs a server with the local Texas pilot on.');

for (const locale of ['en', 'es'] as const) {
  test(`Texas pilot ${locale} moves keyboard focus to each newly chosen screen and keeps flipped words`, async ({page}) => {
    const es = locale === 'es';
    await page.goto(es ? '/es' : '/');
    const main = page.locator('#main-content');
    await expect(main).not.toBeFocused();

    await page.getByRole('button', {name: es ? /Mis palabras/ : /My words/}).first().press('Enter');
    await expect(page).toHaveURL(/screen=words/);
    await expect(page.locator('[data-workspace-screen="words"]')).toBeVisible();
    await expect(main).toBeFocused();
    const cards = page.locator('[data-workspace-screen="words"] button[aria-pressed]');
    await expect(cards.first()).toHaveAttribute('aria-pressed', 'false');
    await cards.first().press('Enter');
    await expect(cards.first()).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('button', {name: es ? /Todas las lecciones/ : /All lessons/}).first().press('Enter');
    await expect(page).toHaveURL(/screen=lessons/);
    await expect(main).toBeFocused();

    // Choosing the same screen again does not remount it.
    await page.getByRole('button', {name: es ? /Todas las lecciones/ : /All lessons/}).first().press('Enter');
    await expect(main).toBeFocused();

    await page.getByRole('button', {name: es ? /Mis palabras/ : /My words/}).first().press('Enter');
    await expect(page).toHaveURL(/screen=words/);
    await expect(cards.first()).toHaveAttribute('aria-pressed', 'true');
    await expect(cards.nth(1)).toHaveAttribute('aria-pressed', 'false');
    await cards.first().press('Enter');
    await expect(cards.first()).toHaveAttribute('aria-pressed', 'false');

    await page.getByRole('group', {name: es ? 'Rol del espacio de aprendizaje' : 'Learning workspace role'})
      .getByRole('button', {name: es ? 'Docente' : 'Teacher', exact: true}).press('Enter');
    await expect(page.locator('[data-workspace-screen="studio"]')).toBeVisible();
    await expect(main).toBeFocused();

    // A page load the learner did not ask for through a screen button keeps browser focus.
    await page.reload();
    await expect(page.locator('[data-workspace-screen="studio"]')).toBeVisible();
    await expect(main).not.toBeFocused();
  });
}
