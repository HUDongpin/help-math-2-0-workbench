import {expect, test} from '@playwright/test';

import {G4_L3_WHOLE_LESSON_STORAGE_KEY} from '../lib/g4-l3-whole-lesson';
import {G4_L3_LESSON} from '../lib/g4-l3-lesson-navigation';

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
  await home.getByRole('button', {name: 'Plan next school day'}).click();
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

test('one class picker changes Today, Skill mastery and Lesson prep', async ({page}) => {
  await page.goto('/?role=teacher');
  const home = page.locator('[data-workspace-screen="studio"]');
  const nav = page.getByRole('navigation', {name: 'Learning workspace'});
  await home.getByRole('button', {name: 'Mark reviewed'}).click();
  await page.getByRole('combobox', {name: 'Class', exact: true}).selectOption({label: 'Grade 5 Math, Period 4'});
  await expect(home.getByRole('heading', {level: 1})).toHaveText('Add & Subtract Negative Numbers');
  await expect(home.getByText('0 of 3 reviewed')).toBeVisible();
  await home.getByRole('button', {name: 'Show answer'}).click();
  await expect(home.getByText('−4 + (−3) = −7')).toBeVisible();

  await nav.getByRole('button', {name: 'Skill mastery'}).click();
  const board = page.locator('[data-workspace-screen="class"]');
  await expect(board.getByText(/Grade 5.*Period 4.*18 students/)).toBeVisible();
  await expect(board.locator('table[data-teacher-mastery]').getByRole('rowheader')).toHaveCount(18);

  await nav.getByRole('button', {name: 'Lesson prep'}).click();
  const prep = page.locator('[data-workspace-screen="prep"]');
  await expect(prep.getByRole('button', {name: 'Assign to Period 4'})).toBeVisible();
  await page.reload();
  await page.getByRole('combobox', {name: 'Class', exact: true}).selectOption({label: 'Grade 4 Math, Period 2'});
  await nav.getByRole('button', {name: 'Today'}).click();
  await expect(home.getByText('1 of 4 reviewed')).toBeVisible();
});

test('a teacher chooses the lesson and date, and each lesson keeps its own plan', async ({page}) => {
  await page.goto('/?role=teacher&screen=prep');
  const prep = page.locator('[data-workspace-screen="prep"]');
  const lesson = prep.getByRole('combobox', {name: 'Lesson', exact: true});
  await prep.getByRole('button', {name: /Introduction/}).click();
  await lesson.selectOption({label: '5. Multiplication'});
  await expect(prep.getByRole('heading', {level: 1})).toHaveText('Multiplication');
  await expect(prep.getByText('No objectives have been written for this lesson yet.')).toBeVisible();
  await expect(prep.getByText('This class has no results for this lesson yet.')).toBeVisible();
  await prep.getByLabel('Date').fill('2030-03-06');
  await expect(prep.getByText(/Wednesday, March 6/)).toBeVisible();
  await page.goto('/es?role=teacher&screen=prep');
  await expect(prep.getByText(/miércoles, 6 de marzo/)).toBeVisible();
  await prep.getByRole('combobox', {name: 'Lección', exact: true}).selectOption('4-3');
  await expect(prep.getByText('25 páginas', {exact: true})).toBeVisible();
});

test('a teacher opens one step without changing the saved place', async ({page}) => {
  const saved = JSON.stringify({
    schemaVersion: 1,
    currentAnimationId: G4_L3_LESSON.pages[5]!.animationId,
    language: 'en',
    visitedAnimationIds: [G4_L3_LESSON.pages[5]!.animationId],
    completedAnimationIds: [],
  });
  await page.goto('/?role=teacher&screen=prep');
  await page.evaluate(([key, value]) => localStorage.setItem(key!, value!), [G4_L3_WHOLE_LESSON_STORAGE_KEY, saved]);
  const practice = G4_L3_LESSON.pages.find(({sectionCode}) => sectionCode === 'TI')!;
  await page.locator('[data-workspace-screen="prep"]').getByRole('link', {name: 'Open Try It'}).click();
  await expect(page).toHaveURL(/\/courses\/4\/3\?.*preview=TI/);
  await expect(page.locator(`[data-flash-animation-id="${practice.animationId}"], [data-animation-id="${practice.animationId}"]`).first()).toBeAttached();
  await expect(page.getByRole('link', {name: 'Switch lesson language to Spanish'})).toHaveAttribute('href', /preview=TI/);
  await page.waitForTimeout(500);
  expect(await page.evaluate((key) => localStorage.getItem(key), G4_L3_WHOLE_LESSON_STORAGE_KEY)).toBe(saved);
  await page.getByRole('link', {name: 'Back to lesson prep'}).first().click();
  await expect(page.locator('[data-workspace-screen="prep"]')).toBeVisible();
});

test('a teacher can open All lessons by its address', async ({page}) => {
  await page.goto('/?role=teacher&screen=lessons');
  await expect(page.locator('[data-workspace-screen="lessons"]')).toBeVisible();
  await expect(page.getByRole('navigation', {name: 'Learning workspace'}).getByRole('button', {name: 'All lessons'}))
    .toHaveAttribute('aria-current', 'page');
});
