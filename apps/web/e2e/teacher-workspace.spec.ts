import {expect, test} from '@playwright/test';

const classBoard = '/?role=teacher&screen=class';

test('class board fits five skills and lets the teacher review a sorted check-in', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto(classBoard, {waitUntil: 'networkidle'});

  const table = page.locator('table[data-teacher-mastery]');
  const headers = table.getByRole('columnheader');
  await expect(headers).toContainText([
    'Student', 'Number line', 'Negative numbers', 'Zero', 'Patterns', 'Word problems',
  ]);
  for (const header of await headers.all()) {
    await expect(header).toBeInViewport({ratio: 0.99});
  }

  const students = table.getByRole('rowheader');
  await expect(students).toHaveCount(24);
  const filter = page.getByRole('button', {name: 'Check-ins only'});
  await filter.click();
  await expect(filter).toHaveAttribute('aria-pressed', 'true');
  await expect(students).toHaveCount(4);

  const negatives = table.getByRole('columnheader', {name: /Negative numbers/});
  await negatives.getByRole('button').click();
  await expect(negatives).toHaveAttribute('aria-sort', 'ascending');
  await expect(students).toContainText(['Hugo S.', 'Diego M.', 'Farah K.', 'Grace W.']);

  await table.getByRole('button', {name: /Hugo S\./}).click();
  const detail = page.getByRole('dialog');
  await expect(detail).toContainText('Hugo S.');
  await detail.getByRole('button', {name: 'Mark reviewed'}).click();
  await expect(detail).toBeHidden();
  await expect(page.locator('[data-workspace-screen="class"]')).toContainText('1 of 4 reviewed');
});

test('mobile class board shows one selected skill and switches to check-ins', async ({page}) => {
  await page.setViewportSize({width: 375, height: 812});
  await page.goto(classBoard, {waitUntil: 'networkidle'});

  const table = page.locator('table[data-teacher-mastery]');
  const skill = page.getByRole('combobox', {name: 'Skill', exact: true});
  const scores = table.getByRole('row', {name: /Ana R\./}).getByRole('cell');
  await skill.selectOption({label: 'Number line'});
  await expect(scores).toHaveCount(1);
  await expect(scores).toContainText('94%');
  await skill.selectOption({label: 'Patterns'});
  await expect(scores).toContainText('55%');

  const checkIns = page.locator('[data-teacher-attention]');
  await expect(checkIns).toBeHidden();
  await page.getByRole('button', {name: 'Check-ins (4)'}).click();
  await expect(table).toBeHidden();
  await expect(checkIns).toBeVisible();
  await expect(checkIns).toContainText('Hugo S.');
});

test('Teaching Studio Blue is the default, with shared check-ins and a retained lesson plan', async ({page}) => {
  await page.goto('/?role=teacher', {waitUntil: 'networkidle'});
  const home = page.locator('[data-workspace-screen="studio"]');
  const nav = page.getByRole('navigation', {name: 'Learning workspace'});
  await expect(home.getByRole('heading', {level: 1})).toHaveText('Negative Numbers');
  await expect(nav.getByRole('link', {name: 'ES'})).toHaveAttribute('href', '/es?role=teacher&screen=studio');
  await expect(home.getByRole('img', {name: /Thermometer/})).toBeVisible();
  await home.getByRole('button', {name: 'Next student'}).click();
  await expect(home.getByText(/Señala un número bajo cero/)).toBeVisible();
  await home.getByRole('button', {name: 'Mark reviewed'}).click();
  await home.getByRole('button', {name: 'Student details'}).click();
  const dialog = page.getByRole('dialog', {name: /Diego M\./});
  await expect(dialog).toContainText('28%');
  await page.keyboard.press('Escape');
  await home.getByRole('button', {name: 'View skill mastery'}).click();
  const board = page.locator('[data-workspace-screen="class"]');
  await expect(board.getByRole('status')).toContainText('1 of 4 reviewed');
  await nav.getByRole('button', {name: 'Today'}).click();
  await expect(home.getByRole('button', {name: /Diego M\./})).toHaveAttribute('aria-pressed', 'true');
  await home.getByRole('button', {name: 'Plan tomorrow'}).click();
  const prep = page.locator('[data-workspace-screen="prep"]');
  await prep.getByRole('button', {name: /Introduction/}).click();
  await nav.getByRole('button', {name: 'Today'}).click();
  await nav.getByRole('button', {name: 'Lesson prep'}).click();
  await expect(prep.getByText('25 pages', {exact: true})).toBeVisible();
});

test('teacher choices survive a language change and a reload', async ({page}) => {
  await page.goto('/?role=teacher', {waitUntil: 'networkidle'});
  const home = page.locator('[data-workspace-screen="studio"]');
  await home.getByRole('button', {name: 'Mark reviewed'}).click();
  await page.getByRole('button', {name: 'Nova Tutor controls'}).click();
  await page.getByRole('button', {name: /Nova Tutor available/}).click();
  await page.keyboard.press('Escape');
  await page.getByRole('navigation', {name: 'Learning workspace'}).getByRole('button', {name: 'Lesson prep'}).click();
  await page.locator('[data-workspace-screen="prep"]').getByRole('button', {name: /Introduction/}).click();

  await page.goto('/es?role=teacher');
  await expect(home.getByText('1 de 4 revisados')).toBeVisible();
  await page.goto('/?role=teacher&screen=prep');
  await expect(page.locator('[data-workspace-screen="prep"]').getByText('25 pages', {exact: true})).toBeVisible();
  await page.getByRole('button', {name: 'Nova Tutor controls'}).click();
  await expect(page.getByRole('button', {name: /Nova Tutor available/})).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('dialog').getByText('Preview', {exact: true})).toHaveCount(4);
});

test('a check-in picture hides its answer until the teacher asks', async ({page}) => {
  await page.goto('/?role=teacher', {waitUntil: 'networkidle'});
  const home = page.locator('[data-workspace-screen="studio"]');
  await expect(home.getByRole('img', {name: 'Thermometer at zero degrees'})).toBeVisible();
  await home.getByRole('button', {name: 'Show answer'}).click();
  await expect(home.getByRole('img', {name: 'Thermometer at three degrees below zero'})).toBeVisible();
  await home.getByRole('button', {name: 'Next student'}).click();
  await expect(home.getByText('bajo', {exact: true})).toHaveCount(0);
  await expect(home.getByRole('button', {name: 'Show answer'})).toBeVisible();
});
