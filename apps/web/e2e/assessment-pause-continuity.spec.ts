import {expect,test} from '@playwright/test';
const PLAYER='[data-lesson-player][data-hydrated="true"]';
test.beforeEach(async ({context}) => {
  await context.route('**/*',route=>{
    const u=new URL(route.request().url());
    if(!['127.0.0.1','localhost','[::1]'].includes(u.hostname))return route.abort();
    if(u.pathname.startsWith('/_vercel/insights/'))return route.fulfill({status:204});
    if(u.pathname==='/api/learning-events')return route.fulfill({status:429,headers:{'Retry-After':'60'},body:'{"ok":false}'});
    return route.continue();
  });
});
async function selectPractice(page: import('@playwright/test').Page,id:string) {
  const [,grade,lesson]=id.match(/course-g0(\d)-l(\d+)-/) ?? [];
  await page.goto(`/courses/${grade}/${Number(lesson)}`);
  const player=page.locator(PLAYER);await expect(player).toBeVisible();
  const target=player.locator(`button[data-animation-id="${id}"]`).first();
  if(!await target.isVisible())await page.getByRole('button',{name:'All pages',exact:true}).first().click();
  await target.click();
  await expect(player).toHaveAttribute('data-current-animation-id',id);
  // Responsive quizzes retain a ready donor canvas while presenting their
  // visible native controls in the companion. Each case checks those controls.
  await expect(page.locator('[data-canvas-status="ready"]')).toBeAttached();
  return page.locator('[data-practice-phase]');
}
const cases=[
  {id:'course-g04-l10-in-008',wrong:'AnsBtn1',correct:'AnsBtn2'},
  {id:'course-g04-l10-in-016',wrong:'AnsBtn2',correct:'AnsBtn1'},
  {id:'course-g04-l10-vb-006',wrong:'AnsBtn2',correct:'AnsBtn1'},
  {id:'course-g04-l10-vb-007',wrong:'AnsBtn1',correct:'AnsBtn2'},
];
for(const {id,wrong,correct} of cases) {
  test(`Pause holds both feedback branches and Replay cancels them: ${id}`,async ({page})=>{
    test.setTimeout(45_000);
    const practice=await selectPractice(page,id);
    const answers=page.locator('[aria-label="Source answer handlers"]');
    await answers.locator(`[data-source-instance="${wrong}"]`).click();
    await expect(practice).toHaveAttribute('data-practice-phase','wrong-playing');
    await page.getByRole('button',{name:'Pause animation',exact:true}).click();
    await expect(page.locator('[data-runtime-paused]')).toHaveAttribute('data-runtime-paused','true');
    await page.waitForTimeout(2100);
    await expect(practice).toHaveAttribute('data-practice-phase','wrong-playing');
    await page.getByRole('button',{name:'Play animation',exact:true}).click();
    await expect(practice).toHaveAttribute('data-practice-phase','wrong-awaiting-close');
    const close=page.locator('[data-source-instance="BtnClose"]');
    await page.getByRole('button',{name:'Pause animation',exact:true}).click();
    await expect(close).toBeDisabled();
    await page.getByRole('button',{name:'Play animation',exact:true}).click();
    await close.click();
    await expect(practice).toHaveAttribute('data-practice-phase','idle');
    await answers.locator(`[data-source-instance="${correct}"]`).click();
    await expect(practice).toHaveAttribute('data-practice-phase','right-playing');
    await page.getByRole('button',{name:'Pause animation',exact:true}).click();
    await page.waitForTimeout(3100);
    await expect(practice).toHaveAttribute('data-practice-phase','right-playing');
    await expect(page.locator('[data-runtime-playback-complete]')).toHaveAttribute('data-runtime-playback-complete','false');
    await page.getByRole('button',{name:'Replay',exact:true}).click();
    await expect(practice).toHaveAttribute('data-practice-phase','idle');
    await page.waitForTimeout(3100);
    await expect(practice).toHaveAttribute('data-practice-phase','idle');
    await expect(page.locator('[data-runtime-playback-complete]')).toHaveAttribute('data-runtime-playback-complete','false');
  });
}
test('IN016 answer and glossary handlers are disabled while shell playback is paused',async ({page})=>{
  await selectPractice(page,'course-g04-l10-in-016');
  await page.getByRole('button',{name:'Pause animation',exact:true}).click();
  await expect(page.locator('[aria-label="Source answer handlers"] button')).toHaveCount(2);
  for(const button of await page.locator('[aria-label="Source answer handlers"] button').all())await expect(button).toBeDisabled();
  for(const button of await page.locator('[data-practice-phase] button[data-source-key-attribute]').all())await expect(button).toBeDisabled();
});

for(const id of ['course-g04-l03-vb-007','course-g04-l11-in-004']) {
  test(`Activity controls hold during Pause: ${id}`,async ({page})=>{
    await selectPractice(page,id);
    if(id.includes('in-004')) await expect(page.locator('.course-g04-l11-in004-controls button[data-source-button-object-id]').first()).toBeEnabled();
    else await expect(page.locator('.course-g04-l03-vb-sign-quiz-stage-choice:visible, .course-g04-l03-vb-sign-quiz-mobile-grid button:visible').first()).toBeEnabled();
    await page.getByRole('button',{name:'Pause animation',exact:true}).click();
    const control=id.includes('in-004')?page.locator('.course-g04-l11-in004-controls button[data-source-button-object-id]').first():page.locator('.course-g04-l03-vb-sign-quiz-stage-choice:visible, .course-g04-l03-vb-sign-quiz-mobile-grid button:visible').first();
    await expect(control).toBeDisabled();
    await page.getByRole('button',{name:'Play animation',exact:true}).click();
    await expect(control).toBeEnabled();
  });
}

for(const id of ['course-g04-l03-fq-003','course-g04-l11-fq-003']) {
  test(`Assessment interruption preserves the current attempt until page exit: ${id}`,async ({page})=>{
    test.setTimeout(60_000);
    await selectPractice(page,id);
    const quiz=page.locator(`[data-final-quiz-animation-id="${id}"]`);
    const completion=page.locator('[data-runtime-playback-complete]');
    for(let i=1;i<=3;i++){
      const answer=page.locator(`[data-source-option-instance^="A${i}Opt"]:visible`).first();
      await expect(answer).toBeEnabled();await answer.click();
    }
    await expect(quiz).toHaveAttribute('data-current-js-sequence-number','4');
    await page.getByRole('button',{name:'Pause animation',exact:true}).click();
    await expect(page.locator('[data-source-option-instance^="A4Opt"]:visible').first()).toBeDisabled();
    await expect(quiz).toHaveAttribute('data-current-js-sequence-number','4');
    await page.getByRole('button',{name:'Play animation',exact:true}).click();
    await page.getByRole('button',{name:'Calculator',exact:true}).first().click();
    await expect(quiz).toHaveAttribute('data-current-js-sequence-number','4');
    await page.getByRole('button',{name:'Close calculator',exact:true}).click();
    await page.getByRole('button',{name:'All pages',exact:true}).first().click();
    await expect(quiz).toHaveAttribute('data-current-js-sequence-number','4');
    await page.getByRole('button',{name:'Close page list',exact:true}).click();
    await expect(completion).toHaveAttribute('data-runtime-playback-complete','false');
    await page.getByRole('button',{name:'← Previous',exact:true}).click();
    await page.getByRole('button',{name:'Next page',exact:true}).click();
    await expect(page.locator(PLAYER)).toHaveAttribute('data-current-animation-id',id);
    // The current persistence contract restores page position, not unfinished answers.
    await expect(quiz).toHaveAttribute('data-current-js-sequence-number','1');
    await expect(completion).toHaveAttribute('data-runtime-playback-complete','false');
    await page.reload();
    if(id.includes('l03')) {
      await expect(page.locator('[data-resume-choice="continue"]')).toBeVisible();
      await page.locator('[data-resume-choice="continue"]').click();
    }
    await expect(page.locator(PLAYER)).toHaveAttribute('data-current-animation-id',id);
    await expect(quiz).toHaveAttribute('data-current-js-sequence-number','1');
    await expect(completion).toHaveAttribute('data-runtime-playback-complete','false');
  });
}
