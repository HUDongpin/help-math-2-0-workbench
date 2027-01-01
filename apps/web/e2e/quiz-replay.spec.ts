import {expect, test, type Page} from '@playwright/test';

/** One quiz in each lesson player that keeps unfinished answers. */
const quizzes = [
  {
    id: 'course-g04-l03-fq-003',
    answer: async (page: Page, number: number) => {
      const answer = page.locator(`[data-source-option-instance^="A${number}Opt"]:visible`).first();
      await expect(answer).toBeEnabled();
      await answer.click();
    },
    expectQuestion: (page: Page, number: number) =>
      expect(page.locator('[data-final-quiz-animation-id="course-g04-l03-fq-003"]'))
        .toHaveAttribute('data-current-js-sequence-number', String(number)),
  },
  {
    id: 'course-g05-l04-fq-002',
    answer: async (page: Page) => {
      await page.locator('input[type="radio"]:not([disabled])').first().check({force: true});
      await page.getByRole('button', {name: 'Submit answer and continue', exact: true}).click();
    },
    expectQuestion: (page: Page, number: number) =>
      expect(page.getByText(new RegExp(`\\b${number} of 10\\b`)).first()).toBeVisible(),
  },
];

for (const {id, answer, expectQuestion} of quizzes) {
  test(`A quiz keeps its answers between visits until Replay: ${id}`, async ({page}) => {
    test.setTimeout(60_000);
    const [, grade, lesson] = id.match(/course-g0(\d)-l(\d+)-/)!;
    await page.goto(`/courses/${grade}/${Number(lesson)}`);
    const player = page.locator('[data-lesson-player][data-hydrated="true"]');
    await expect(player).toBeVisible();
    const target = player.locator(`button[data-animation-id="${id}"]`).first();
    if (!await target.isVisible()) await page.getByRole('button', {name: 'All pages', exact: true}).first().click();
    await target.click();

    for (const number of [1, 2, 3]) {
      await expectQuestion(page, number);
      await answer(page, number);
    }
    await expectQuestion(page, 4);

    await page.getByRole('button', {name: '← Previous', exact: true}).click();
    await expect(player).not.toHaveAttribute('data-current-animation-id', id);
    await page.getByRole('button', {name: 'Next page', exact: true}).click();
    await expect(player).toHaveAttribute('data-current-animation-id', id);
    await expectQuestion(page, 4);

    await page.getByRole('button', {name: 'Replay', exact: true}).click();
    await expectQuestion(page, 1);
  });
}
