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
    'Student', 'Length and width', 'Area', 'Perimeter', 'Complex shapes', 'Word problems',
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

  const area = table.getByRole('columnheader', {name: /Area/});
  await area.getByRole('button').click();
  await expect(area).toHaveAttribute('aria-sort', 'ascending');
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
  await skill.selectOption({label: 'Length and width'});
  await expect(scores).toHaveCount(1);
  await expect(scores).toContainText('94%');
  await skill.selectOption({label: 'Complex shapes'});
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
  await expect(home.getByRole('heading', {level: 1})).toHaveText('Perimeter & Area');
  await expect(nav.getByRole('link', {name: 'ES'})).toHaveAttribute('href', '/es?role=teacher&screen=studio');
  await expect(home.getByRole('img', {name: /Rectangle/})).toBeVisible();
  await home.getByRole('button', {name: 'Next student'}).click();
  await expect(home.getByText(/Muéstrame el ancho de tu escritorio/)).toBeVisible();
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
  await expect(prep.getByText('31 pages', {exact: true})).toBeVisible();
});

test('teacher choices survive a language change and a reload', async ({page}) => {
  await page.goto('/?role=teacher', {waitUntil: 'networkidle'});
  const home = page.locator('[data-workspace-screen="studio"]');
  await home.getByRole('button', {name: 'Mark reviewed'}).click();
  await page.getByRole('button', {name: 'Nova Tutor controls'}).click();
  await page.getByRole('button', {name: /Nova available in this class/}).click();
  await page.keyboard.press('Escape');
  await page.getByRole('navigation', {name: 'Learning workspace'}).getByRole('button', {name: 'Lesson prep'}).click();
  await page.locator('[data-workspace-screen="prep"]').getByRole('button', {name: /Introduction/}).click();

  await page.goto('/es?role=teacher', {waitUntil: 'networkidle'});
  await expect(home.getByText('1 de 4 revisados')).toBeVisible();
  await page.goto('/?role=teacher&screen=prep', {waitUntil: 'networkidle'});
  await expect(page.locator('[data-workspace-screen="prep"]').getByText('31 pages', {exact: true})).toBeVisible();
  await page.getByRole('button', {name: 'Nova Tutor controls'}).click();
  await expect(page.getByRole('button', {name: /Nova available in this class/})).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('dialog').getByText('Preview', {exact: true})).toHaveCount(4);
});

test('a check-in picture hides its answer until the teacher asks', async ({page}) => {
  await page.goto('/?role=teacher', {waitUntil: 'networkidle'});
  const home = page.locator('[data-workspace-screen="studio"]');
  await expect(home.getByRole('img', {name: 'Rectangle 4 units long and 3 units wide'})).toBeVisible();
  await home.getByRole('button', {name: 'Show answer'}).click();
  await expect(home.getByRole('img', {name: 'Rectangle covered with 12 square units'})).toBeVisible();
  await home.getByRole('button', {name: 'Next student'}).click();
  await expect(home.getByText('ancho', {exact: true})).toHaveCount(0);
  await expect(home.getByRole('button', {name: 'Show answer'})).toBeVisible();
});

test('one class picker changes Today, Skill mastery and Lesson prep', async ({page}) => {
  await page.goto('/?role=teacher', {waitUntil: 'networkidle'});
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
  await page.reload({waitUntil: 'networkidle'});
  await page.getByRole('combobox', {name: 'Class', exact: true}).selectOption({label: 'Grade 4 Math, Period 2'});
  await nav.getByRole('button', {name: 'Today'}).click();
  await expect(home.getByText('1 of 4 reviewed')).toBeVisible();
});

test('a teacher chooses the lesson and date, and each lesson keeps its own plan', async ({page}) => {
  await page.goto('/?role=teacher&screen=prep', {waitUntil: 'networkidle'});
  const prep = page.locator('[data-workspace-screen="prep"]');
  const lesson = prep.getByRole('combobox', {name: 'Lesson', exact: true});
  await prep.getByRole('button', {name: /Introduction/}).click();
  await lesson.selectOption({label: '5. Multiplication'});
  await expect(prep.getByRole('heading', {level: 1})).toHaveText('Multiplication');
  await expect(prep.getByText('No objectives have been written for this lesson yet.')).toBeVisible();
  await expect(prep.getByText('This class has no results for this lesson yet.')).toBeVisible();
  await prep.getByLabel('Date').fill('2030-03-06');
  await expect(prep.getByText(/Wednesday, March 6/)).toBeVisible();
  await page.goto('/es?role=teacher&screen=prep', {waitUntil: 'networkidle'});
  await expect(prep.getByText(/miércoles, 6 de marzo/)).toBeVisible();
  await prep.getByRole('combobox', {name: 'Lección', exact: true}).selectOption('4-10');
  await expect(prep.getByText('31 páginas', {exact: true})).toBeVisible();
});

test('a teacher opens one step without changing the saved place', async ({page}) => {
  const saved = JSON.stringify({
    schemaVersion: 1,
    currentAnimationId: G4_L3_LESSON.pages[5]!.animationId,
    language: 'en',
    visitedAnimationIds: [G4_L3_LESSON.pages[5]!.animationId],
    completedAnimationIds: [],
  });
  await page.goto('/?role=teacher&screen=prep', {waitUntil: 'networkidle'});
  await page.evaluate(([key, value]) => localStorage.setItem(key!, value!), [G4_L3_WHOLE_LESSON_STORAGE_KEY, saved]);
  const practice = G4_L3_LESSON.pages.find(({sectionCode}) => sectionCode === 'TI')!;
  const prep = page.locator('[data-workspace-screen="prep"]');
  await prep.getByRole('combobox', {name: 'Lesson', exact: true}).selectOption('4-3');
  await prep.getByRole('link', {name: 'Open Try It'}).click();
  await expect(page).toHaveURL(/\/courses\/4\/3\?.*preview=TI/);
  await expect(page.locator(`[data-flash-animation-id="${practice.animationId}"], [data-animation-id="${practice.animationId}"]`).first()).toBeAttached();
  await expect(page.locator('[data-modern-language-switch]')).toHaveAttribute('href', /preview=TI/);
  await page.waitForTimeout(500);
  expect(await page.evaluate((key) => localStorage.getItem(key), G4_L3_WHOLE_LESSON_STORAGE_KEY)).toBe(saved);
  await page.getByRole('link', {name: 'Back to lesson prep'}).first().click();
  await expect(page.locator('[data-workspace-screen="prep"]')).toBeVisible();
});

test('a teacher can open All lessons by its address', async ({page}) => {
  await page.goto('/?role=teacher&screen=lessons', {waitUntil: 'networkidle'});
  await expect(page.locator('[data-workspace-screen="lessons"]')).toBeVisible();
  await expect(page.getByRole('navigation', {name: 'Learning workspace'}).getByRole('button', {name: 'All lessons'}))
    .toHaveAttribute('aria-current', 'page');
});

test('student details show dated work, and notes stay out of the report until chosen', async ({page}) => {
  await page.goto(classBoard, {waitUntil: 'networkidle'});
  const board = page.locator('[data-workspace-screen="class"]');
  const openStudent = (name: RegExp) => board.locator('table').getByRole('button', {name}).click();
  await openStudent(/Hugo S\./);
  const detail = page.getByRole('dialog', {name: /Hugo S\./});
  await expect(detail.getByRole('heading', {name: 'Progress over three weeks'})).toBeVisible();
  await expect(detail.getByText('A rectangle is 5 cm long and 3 cm wide. What is its area?')).toBeVisible();
  await detail.getByLabel('New note').fill('Counted square units well.');
  await detail.getByRole('button', {name: 'Save note'}).click();
  await expect(detail.getByLabel('New note')).toHaveValue('');

  await page.reload({waitUntil: 'networkidle'});
  await openStudent(/Hugo S\./);
  await expect(detail.getByText('Counted square units well.', {exact: true})).toBeVisible();
  await detail.getByRole('button', {name: 'Progress report'}).click();
  const report = page.locator('[data-workspace-screen="report"]');
  await expect(report.getByRole('heading', {level: 1, name: 'Hugo S.'})).toBeFocused();
  await expect(report.getByText('Counted square units well.')).toHaveCount(0);
  await report.getByLabel('Include my notes').check();
  await expect(report.getByText('Counted square units well.')).toBeVisible();
  await report.getByRole('button', {name: 'Back'}).click();

  await openStudent(/Hugo S\./);
  await detail.getByRole('button', {name: /Delete note/}).click();
  await expect(detail.getByText('Counted square units well.')).toHaveCount(0);
});

test('the class report prints on paper and downloads every student', async ({page}) => {
  await page.goto(classBoard, {waitUntil: 'networkidle'});
  await page.getByRole('button', {name: 'Class report'}).click();
  const report = page.locator('[data-workspace-screen="report"]');
  await expect(report.locator('[data-report-students]').getByRole('rowheader')).toHaveCount(24);
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    report.getByRole('button', {name: /Download spreadsheet/}).click(),
  ]);
  expect(file.suggestedFilename()).toMatch(/^help-math-period-2-\d{4}-\d\d-\d\d\.csv$/);
  await page.emulateMedia({media: 'print'});
  await expect(report.getByRole('button', {name: 'Back'})).toBeHidden();
  await expect(page.getByRole('combobox', {name: 'Class', exact: true})).toBeHidden();
  await expect(report.getByRole('heading', {level: 1})).toBeVisible();
});

test('Texas TEKS follow the class picker and the lesson', async ({page}) => {
  test.skip(process.env.HELP_MATH_TEXAS_PILOT !== '1', 'Needs the local Texas pilot.');
  await page.goto('/?role=teacher&screen=prep', {waitUntil: 'networkidle'});
  const prep = page.locator('[data-prep-teks]');
  await expect(prep.getByRole('link', {name: /4\.5D/})).toBeVisible();
  await expect(prep.getByText('In Texas, these standards are not in Grade 4.')).toHaveCount(0);
  await expect(prep.getByText(/of 24 finished/).first()).toBeVisible();
  await page.getByRole('combobox', {name: 'Lesson', exact: true}).selectOption('4-3');
  await expect(prep.getByText('In Texas, these standards are not in Grade 4.')).toBeVisible();
  await prep.getByRole('combobox', {name: 'TEKS path'}).selectOption('decimals4');
  await expect(prep.getByText('This class has no results for this path yet.')).toBeVisible();
  await prep.getByRole('link', {name: /Open path/}).click();

  const panel = page.locator('[data-class-teks]');
  await expect(panel.getByText('This is the class’s path.')).toBeVisible();
  await expect(panel.getByRole('link', {name: /3-05/})).toBeVisible();
  await page.getByRole('combobox', {name: 'Class', exact: true}).selectOption('period-4');
  await panel.getByRole('button', {name: 'Use for Period 4'}).click();
  await expect(panel.getByRole('button', {name: 'Class path'})).toBeDisabled();
});
