import {expect, test} from '@playwright/test';
const PLAYER = '[data-lesson-player][data-hydrated="true"]';
test.beforeEach(async ({context,page}) => {
  await page.addInitScript(() => {localStorage.clear(); sessionStorage.clear();});
  await context.route('**/*', route => {
    const u=new URL(route.request().url());
    if(!['127.0.0.1','localhost','[::1]'].includes(u.hostname)) return route.abort();
    if(u.pathname.startsWith('/_vercel/insights/')) return route.fulfill({status:204});
    if(u.pathname==='/api/learning-events') return route.fulfill({status:429,headers:{'Retry-After':'60'},body:'{"ok":false}'});
    return route.continue();
  });
});
const cases = [
  {id:'course-g04-l10-in-008',correct:'AnsBtn2',wrong:'AnsBtn1'},
  {id:'course-g04-l10-in-016',correct:'AnsBtn1',wrong:'AnsBtn2'},
  {id:'course-g04-l10-vb-006',correct:'AnsBtn1',wrong:'AnsBtn2'},
  {id:'course-g04-l10-vb-007',correct:'AnsBtn2',wrong:'AnsBtn1'},
];
for(const {id,correct,wrong} of cases) {
  test(`practice waits for a correct terminal outcome: ${id}`,async ({page}) => {
    await page.goto('/courses/4/10');
    const player=page.locator(PLAYER);await expect(player).toBeVisible();
    const target=player.locator(`button[data-animation-id="${id}"]`).first();
    if (!await target.isVisible()) await page.getByRole('button', {name:'All pages',exact:true}).first().click();
    await target.click();
    await expect(player).toHaveAttribute('data-current-animation-id',id);
    await expect(page.locator('[data-canvas-status="ready"]')).toBeVisible();
    const completion = page.locator('[data-runtime-playback-complete]');
    await expect(completion).toHaveAttribute('data-runtime-playback-complete','false');
    // Some source companions use a labeled div instead of role=group.
    const companion = page.locator('[aria-label="Source answer handlers"]');
    const wrongButton = companion.locator(`[data-source-instance="${wrong}"]`);
    const correctButton = companion.locator(`[data-source-instance="${correct}"]`);
    await expect(wrongButton).toBeEnabled();
    await wrongButton.click();
    await expect(page.locator('[data-source-instance="BtnClose"]')).toBeEnabled();
    await expect(completion).toHaveAttribute('data-runtime-playback-complete','false');
    await page.locator('[data-source-instance="BtnClose"]').click();
    await expect(correctButton).toBeEnabled();
    await correctButton.click();
    await expect(page.locator('[data-practice-phase="complete"]')).toBeVisible();
    await expect(completion).toHaveAttribute('data-runtime-playback-complete','true');
    await page.getByRole('button',{name:'Replay',exact:true}).click();
    await expect(completion).toHaveAttribute('data-runtime-playback-complete','false');
    await expect(correctButton).toBeEnabled();
  });
}

test('coordinate final quiz waits for all answers and preserves results through review',async ({page}) => {
  test.setTimeout(60_000);
  await page.goto('/courses/4/11');
  const player=page.locator(PLAYER);await expect(player).toBeVisible();
  const id='course-g04-l11-fq-003';
  const target=player.locator(`button[data-animation-id="${id}"]`).first();
  if (!await target.isVisible()) await page.getByRole('button',{name:'All pages',exact:true}).first().click();
  await target.click();
  await expect(player).toHaveAttribute('data-current-animation-id',id);
  const quiz=page.locator('[data-final-quiz-question-count="26"]').first();
  await expect(quiz).toHaveAttribute('data-interaction-phase','question');
  const completion=page.locator('[data-runtime-playback-complete]');
  await expect(completion).toHaveAttribute('data-runtime-playback-complete','false');
  const answerNumbers=[1,2,3,1,2,4,3,1,2,4,2,3,3,2,1,1,2,1,3,4,3,4,3,4,1,2];
  for(let i=0;i<26;i++) {
    const option=i<8?answerNumbers[i]!:answerNumbers[i]!%4+1;
    const answer=page.locator(`[data-source-option-instance="A${i+1}Opt${option}"]:visible`).first();
    await expect(answer).toBeEnabled();
    await expect(completion).toHaveAttribute('data-runtime-playback-complete','false');
    await answer.click();
  }
  await expect(quiz).toHaveAttribute('data-interaction-phase','results');
  await expect(page.locator('.course-g04-l03-fq-002-score:visible').first()).toContainText('8');
  await expect(page.locator('.course-g04-l03-fq-002-results:visible').first()).toContainText('of 26 correct');
  await expect(page.locator('.course-g04-l03-fq-002-results:visible').first()).toContainText('18 incorrect answers');
  await expect(completion).toHaveAttribute('data-runtime-playback-complete','true');
  await page.getByRole('button',{name:'Review answers',exact:true}).click();
  await expect(quiz).toHaveAttribute('data-interaction-phase','review');
  for(let i=1;i<26;i++) await page.getByRole('button',{name:'Next answer',exact:true}).click();
  await page.getByRole('button',{name:'Return to results',exact:true}).click();
  await expect(page.locator('.course-g04-l03-fq-002-score:visible').first()).toContainText('8');
  await page.getByRole('button',{name:'Replay',exact:true}).first().click();
  await expect(quiz).toHaveAttribute('data-interaction-phase','question');
  await expect(completion).toHaveAttribute('data-runtime-playback-complete','false');
});
