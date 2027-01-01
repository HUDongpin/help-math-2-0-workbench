import {test as base,expect,type Page} from '@playwright/test';

import {startG4L11StandaloneFixture} from './fixtures/g4-l11-standalone-server';
const test=base.extend<{standaloneOrigin:string}>({standaloneOrigin:async({},provideOrigin)=>{
 const fixture=await startG4L11StandaloneFixture();
 try{await provideOrigin(fixture.origin);}finally{await fixture.close();}
}});

test.beforeEach(async({context})=>context.route('**/*',route=>{
  const u=new URL(route.request().url());
  if(!['127.0.0.1','localhost','[::1]'].includes(u.hostname))return route.abort();
  if(u.pathname.startsWith('/_vercel/insights/'))return route.fulfill({status:204});
  if(u.pathname==='/api/learning-events')return route.fulfill({status:429,headers:{'Retry-After':'60'},body:'{"ok":false}'});
  return route.continue();
}));
const families=[
 ['vb-004','.course-g04-l11-vb004-vocabulary-controls'],
 ['vb-008','.course-g04-l11-vb008-plot-controls'],
 ['vb-009','.course-g04-l11-vb009-point-controls'],
 ['vb-010','.course-g04-l11-vb010-line-segment-controls'],
 ['in-002','.course-g04-l11-in002-coordinate-grid-controls'],
 ['in-003','.course-g04-l11-in003-ordered-pair-controls'],
 ['in-005','.course-g04-l11-in005-controls'],
 ['in-007','.course-g04-l11-in007-controls'],
 ['in-008','.course-g04-l11-in008-companion'],
 ['in-010','.course-g04-l11-in010-controls'],
 ['in-011','.course-g04-l11-in011-controls'],
 ['in-012','.course-g04-l11-in012-controls'],
 ['in-013','.course-g04-l11-in013-practice'],
] as const;
async function activity(page:Page,id:string,selector:string,locale='en'){
 await page.goto(`${locale==='es'?'/es':''}/courses/4/11`);
 const player=page.locator('[data-lesson-player][data-hydrated="true"]');await expect(player).toBeVisible();
 const target=player.locator(`button[data-animation-id="course-g04-l11-${id}"]`).first();
 if(!await target.isVisible())await page.getByRole('button',{name:locale==='es'?'Todas las páginas':'All pages',exact:true}).first().click();
 await target.click();const a=page.locator(selector);await expect(a).toBeAttached();return a;
}
for(const [id,selector] of families){
 test(`${id} host Pause holds its native pedagogical controls`,async({page})=>{
  const a=await activity(page,id,selector);await page.getByRole('button',{name:'Pause animation',exact:true}).click();
  await expect(a.getByRole('button').first()).toBeDisabled();
 });
 test(`${id} registered companion controls are pointer reachable`,async({page})=>{
  const a=await activity(page,id,selector);
  expect(await a.evaluate(e=>Boolean(e.closest('[data-page-interaction-companion-host]')))).toBe(true);
  expect(await a.evaluate(e=>Boolean(e.closest('.runtime-stage')))).toBe(false);
  await a.getByRole('button').first().click({timeout:5000});
 });
}
for(const [id,selector] of [['in-005','.course-g04-l11-in005-practice'],['in-007','.course-g04-l11-in007-question']] as const){
 test(`${id} reduced motion exposes its supported source interaction`,async({page})=>{
  await activity(page,id,selector);await expect(page.locator(selector)).toBeVisible();
 });
}
test('IN013 instruction disables premature answer activation',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});const a=await activity(page,'in-013','.course-g04-l11-in013-practice');
 await expect(a.locator('.course-g04-l11-in013-choices button').first()).toBeDisabled();
});

for (const id of ['in-005','in-007']) test(`${id} early glossary Close returns to instruction playback`,async({page,standaloneOrigin})=>{
 await page.goto(`${standaloneOrigin}/family/${id}`);const a=page.locator(`.course-g04-l11-${id.replace('-','')}-controls`);
 await a.getByRole('button').first().click();await a.getByRole('button',{name:'Close',exact:true}).click();
 await page.getByRole('button',{name:'Advance host fixture',exact:true}).click();
 await expect(a).toHaveAttribute('data-local-visual-frame','40');
});

for(const [id,selector] of families.filter(([id])=>['vb-004','vb-008','vb-009','vb-010','in-002','in-003','in-011','in-012'].includes(id))){
 test(`${id} glossary keyboard, explicit Resume, Replay and return preserve controls`,async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const a=await activity(page,id,selector);const term=a.getByRole('button').first();
  await term.focus();await page.keyboard.press('Enter');const close=a.getByRole('button',{name:'Close',exact:true});await expect(close).toBeVisible();
  await page.getByRole('button',{name:'Pause animation',exact:true}).click();await expect(close).toBeDisabled();
  const replay=a.getByRole('button',{name:'Replay',exact:true});await expect(replay).toBeEnabled();
  await page.getByRole('button',{name:'Play animation',exact:true}).click();await close.click();
  const resume=a.getByRole('button',{name:/^Resume(?: animation)?$/});await expect(resume).toBeVisible();
  await resume.first().focus();await page.keyboard.press('Enter');await expect(close).toHaveCount(0);
  await replay.click();await expect(close).toHaveCount(0);
  // Real host navigation remounts the page with its persisted nonzero Replay count.
  await page.getByRole('button',{name:'Next page',exact:true}).click();
  await page.getByRole('button',{name:'← Previous',exact:true}).click();await expect(a).toBeVisible();
  await term.click();await expect(close).toBeVisible();expect(errors).toEqual([]);
 });
}
for(const [id,selector,wrong,right] of [
 ['in-007','.course-g04-l11-in007-question','(5,7)','(7,5)'],
 ['in-010','.course-g04-l11-in010-controls','(2,3)','(4,8)'],
 ['in-013','.course-g04-l11-in013-practice','3 units','4 units'],
] as const){
 test(`${id} wrong feedback, Pause, Continue completion and repeated Replay remain owned`,async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const a=await activity(page,id,selector),complete=page.locator('[data-runtime-playback-complete]');
  const wrongChoice=a.getByRole('button',{name:wrong,exact:true}),rightChoice=a.getByRole('button',{name:right,exact:true});
  await expect(complete).toHaveAttribute('data-runtime-playback-complete','false');await wrongChoice.click();
  const feedback=a.getByRole('alert');await expect(feedback).toBeVisible();await expect(rightChoice).toBeDisabled();
  await expect(complete).toHaveAttribute('data-runtime-playback-complete','false');
  await page.getByRole('button',{name:'Pause animation',exact:true}).click();const dismiss=feedback.getByRole('button').last();await expect(dismiss).toBeDisabled();
  await page.getByRole('button',{name:'Play animation',exact:true}).click();await dismiss.click();await expect(rightChoice).toBeEnabled();
  if(id==='in-013'){
   await a.locator('.course-g04-l11-in013-terms button').first().click();await expect(rightChoice).toBeDisabled();
   await a.getByRole('status').getByRole('button',{name:'Close',exact:true}).click();await expect(rightChoice).toBeEnabled();
  }
  await rightChoice.focus();await page.keyboard.press('Enter');await expect(feedback).toBeVisible();await expect(rightChoice).toBeDisabled();
  await expect(complete).toHaveAttribute('data-runtime-playback-complete','false');await feedback.getByRole('button',{name:'Continue',exact:true}).click();
  await expect(complete).toHaveAttribute('data-runtime-playback-complete','true');
  const replay=page.getByRole('button',{name:id==='in-007'?'Replay lesson':'Replay practice',exact:true});
  for(let i=0;i<2;i++){await replay.click();await expect(rightChoice).toBeEnabled();await expect(feedback).toHaveCount(0);await expect(complete).toHaveAttribute('data-runtime-playback-complete','false');}
  await page.getByRole('button',{name:'Next page',exact:true}).click();await page.getByRole('button',{name:'← Previous',exact:true}).click();
  await expect(rightChoice).toBeEnabled();await expect(complete).toHaveAttribute('data-runtime-playback-complete','false');expect(errors).toEqual([]);
 });
}
test('IN005 scoped natural Tab reveals exact points and Pause rejects synthetic focus',async({page})=>{
 const a=await activity(page,'in-005','.course-g04-l11-in005-practice');const points=a.locator('[data-point-label]');
 await points.first().focus();await expect(a.locator('tbody tr').first()).toHaveAttribute('data-revealed','true');
 await page.keyboard.press('Tab');await expect(points.nth(1)).toBeFocused();await expect(a.locator('tbody tr').nth(1)).toHaveAttribute('data-revealed','true');
 await page.getByRole('button',{name:'Pause animation',exact:true}).click();await expect(points.nth(2)).toHaveAttribute('aria-disabled','true');
 await points.nth(2).dispatchEvent('focus');await expect(a.locator('tbody tr').nth(2)).toHaveAttribute('data-revealed','false');
 await page.getByRole('button',{name:'Play animation',exact:true}).click();await points.nth(2).click();await expect(a.locator('tbody tr').nth(2)).toHaveAttribute('data-revealed','true');
 await page.getByRole('button',{name:'Replay lesson',exact:true}).click();await expect(a.locator('tbody tr[data-revealed="true"]')).toHaveCount(0);
});
test('IN010 pre-glossary frame stays disabled without a reducer crash',async({page,standaloneOrigin})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(`${standaloneOrigin}/family/in-010`);
 const term=page.locator('.course-g04-l11-in010-terms button').first();await expect(term).toBeDisabled();
 await term.dispatchEvent('click');await expect(term).toBeAttached();expect(errors).toEqual([]);
});

test('IN008 local Pause and Resume follow host Pause and Replay during normal playback',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});const a=await activity(page,'in-008','.course-g04-l11-in008-companion');
 const progress=a.locator('progress'),frame=()=>progress.getAttribute('value');
 await a.getByRole('button',{name:'Pause',exact:true}).click();const held=await frame();
 await expect(a.getByRole('button',{name:'Resume',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Pause animation',exact:true}).click();await expect(a.getByRole('button',{name:'Resume',exact:true})).toBeDisabled();await expect(progress).toHaveAttribute('value',held!);
 await page.getByRole('button',{name:'Play animation',exact:true}).click();await a.getByRole('button',{name:'Resume',exact:true}).click();
 await expect.poll(frame).not.toBe(held);await a.getByRole('button',{name:'Replay',exact:true}).click();await expect(a.getByRole('button',{name:'Pause',exact:true})).toBeVisible();
});
for(const [id,selector,right] of [
 ['in-007','.course-g04-l11-in007-question','(7,5)'],
 ['in-010','.course-g04-l11-in010-controls','(4,8)'],
 ['in-013','.course-g04-l11-in013-practice','4 units'],
] as const) test(`${id} normal instruction reaches the quiz without automatic completion`,async({page})=>{
 test.setTimeout(55_000);await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/courses/4/11');const p=page.locator('[data-lesson-player][data-hydrated="true"]');await expect(p).toBeVisible();await page.getByRole('button',{name:'All pages',exact:true}).first().click();
 await p.locator(`button[data-animation-id="course-g04-l11-${id}"]`).first().click();
 const a=page.locator(selector),complete=page.locator('[data-runtime-playback-complete]');
 await expect(complete).toHaveAttribute('data-runtime-playback-complete','false');
 const rightChoice=a.getByRole('button',{name:right,exact:true});await expect(rightChoice).toBeEnabled({timeout:40_000});
 await expect(complete).toHaveAttribute('data-runtime-playback-complete','false');await rightChoice.click();
 await expect(complete).toHaveAttribute('data-runtime-playback-complete','false');await a.getByRole('alert').getByRole('button',{name:'Continue',exact:true}).click();await expect(complete).toHaveAttribute('data-runtime-playback-complete','true');
});
