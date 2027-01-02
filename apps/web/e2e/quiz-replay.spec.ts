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

for (const {id, answer, expectQuestion} of quizzes) {
  test(`Replay in a teacher preview keeps the student's saved answers: ${id}`, async ({page}) => {
    test.setTimeout(60_000);
    const [, grade, lesson] = id.match(/course-g0(\d)-l(\d+)-/)!;
    const course = `/courses/${grade}/${Number(lesson)}`;
    const player = page.locator('[data-lesson-player][data-hydrated="true"]');
    const openQuiz = async (address: string) => {
      await page.goto(address);
      await expect(player).toBeVisible();
      if (await player.getAttribute('data-current-animation-id') === id) return;
      const target = player.locator(`button[data-animation-id="${id}"]`).first();
      if (!await target.isVisible()) await page.getByRole('button', {name: 'All pages', exact: true}).first().click();
      await target.click();
      await expect(player).toHaveAttribute('data-current-animation-id', id);
    };
    const saved = () => page.evaluate((key) => localStorage.getItem(key), `helpmath:quiz:v1:${id}`);

    await openQuiz(course);
    await expectQuestion(page, 1);
    await answer(page, 1);
    await expectQuestion(page, 2);
    await expect.poll(saved).not.toBeNull();
    const answers = await saved();

    await openQuiz(`${course}?preview=FQ`);
    await page.getByRole('button', {name: 'Replay', exact: true}).click();
    await page.waitForTimeout(500);
    expect(await saved()).toBe(answers);
  });
}

// The two upper-grade source players are served by the compiled loopback build.
if (process.env.HELP_MATH_G678_COMPILED_LOCAL_QA === '1') {
  for (const [course, quiz, other] of [
    ['nms002/1', 'shared-nms002-l01-p047', 'shared-alg001-l06-p060'],
    ['alg001/6', 'shared-alg001-l06-p060', 'shared-nms002-l01-p047'],
  ] as const) {
    test(`Restart tour clears only the confirmed lesson's quiz: ${course}`, async ({page}) => {
      await page.goto(`/courses/shared/${course}?mode=focus`);
      const player = page.locator('[data-lesson-player][data-hydrated="true"]');
      await expect(player).toBeVisible();
      const keys = [quiz, other].map(id => `helpmath:quiz:v1:${id}`);
      const score = JSON.stringify({version: 1, at: 1, finished: {correct: 7, total: 10}});
      await page.evaluate(({keys, score}) => {
        for (const key of keys) localStorage.setItem(key, score);
      }, {keys, score});
      const records = () => page.evaluate(names => names.map(name => localStorage.getItem(name)), keys);
      const restart = player.getByRole('button', {name: 'Restart tour', exact: true});
      page.once('dialog', dialog => dialog.dismiss());
      await restart.press('Enter');
      expect(await records()).toEqual([score, score]);
      page.once('dialog', dialog => dialog.accept());
      await restart.press('Enter');
      expect(await records()).toEqual([null, score]);
    });
  }
}
