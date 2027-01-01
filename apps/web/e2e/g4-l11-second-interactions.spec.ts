import {test as base,expect,type Page} from '@playwright/test';
import {startG4L11StandaloneFixture} from './fixtures/g4-l11-standalone-server';

const test=base.extend<{standaloneOrigin:string}>({
 standaloneOrigin:async({},provideOrigin)=>{
  const fixture=await startG4L11StandaloneFixture();
  try{await provideOrigin(fixture.origin);}finally{await fixture.close();}
 },
});
test.beforeEach(async ({context})=>{await context.route('**/*',r=>{
  const u=new URL(r.request().url());
  if(!['127.0.0.1','localhost','[::1]'].includes(u.hostname))return r.abort();
  if(u.pathname.startsWith('/_vercel/insights/'))return r.fulfill({status:204});
  if(u.pathname==='/api/learning-events')return r.fulfill({status:429,headers:{'Retry-After':'60'},body:'{"ok":false}'});
  return r.continue();
});});
async function activity(page:Page,id:string,selector:string,locale='en'){
  await page.goto(`${locale==='es'?'/es':''}/courses/4/11`);const p=page.locator('[data-lesson-player][data-hydrated="true"]');
  await expect(p).toBeVisible();const t=p.locator(`button[data-animation-id="course-g04-l11-${id}"]`).first();
  if(!await t.isVisible())await page.getByRole('button',{name:locale==='es'?'Todas las páginas':'All pages',exact:true}).first().click();
  await t.click();const a=page.locator(selector);await expect(a).toBeAttached();return a;
}
test('VB005 registered course page remains a source-canvas preview',async({page})=>{
  await page.goto('/courses/4/11');const p=page.locator('[data-lesson-player][data-hydrated="true"]');
  await expect(p).toBeVisible();await page.getByRole('button',{name:'All pages',exact:true}).first().click();
  await p.locator('button[data-animation-id="course-g04-l11-vb-005"]').first().click();
  await expect(page.locator('.runtime-stage[data-animation-id="course-g04-l11-vb-005"]')).toBeVisible();
  await expect(page.locator('.course-g04-l11-vb005-axis-practice')).toHaveCount(0);
});
test('VB005 standalone candidate freezes token selection and drop during Pause',async({page,standaloneOrigin})=>{
  await page.goto(standaloneOrigin);const a=page.locator('.course-g04-l11-vb005-axis-practice');
  await a.getByRole('button',{name:'x-axis',exact:true}).click();
  await page.getByRole('button',{name:'Pause fixture',exact:true}).click();
  await expect(a.getByRole('button',{name:'x-axis',exact:true})).toBeDisabled();
});
test('VB005 standalone candidate rejects a stale drop after Replay',async({page,standaloneOrigin})=>{
  await page.goto(standaloneOrigin);const a=page.locator('.course-g04-l11-vb005-axis-practice');
  const transfer=await page.evaluateHandle(()=>new DataTransfer());
  await a.getByRole('button',{name:'x-axis',exact:true}).dispatchEvent('dragstart',{dataTransfer:transfer});
  await page.getByRole('button',{name:'Replay fixture',exact:true}).click();
  await a.getByRole('button',{name:'Horizontal axis target',exact:true}).dispatchEvent('drop',{dataTransfer:transfer});
  await expect(a.locator('[data-placed-axis="x-axis"]')).toHaveCount(0);
  await transfer.dispose();
});
for(const [id,selector] of [['ti-003','.course-g04-l11-ti003-plot'],['ti-005','.course-g04-l11-ti005-plot']] as const){
 for (const locale of ['en','es']) test(`${id} ${locale} help owns scoped natural Tab and Escape then returns focus`,async({page})=>{
    const a=await activity(page,id,selector,locale);const opener=a.getByRole('button',{name:locale==='es'?'Necesito más ayuda':'Need More Help',exact:true});
    const firstInput=a.locator('input').first();await firstInput.focus();
    if(id==='ti-003')await page.keyboard.press('ArrowRight');else await firstInput.fill('4');
    const before=await firstInput.inputValue();
    // Start within the activity and walk the actual document Tab order to help.
    for(let i=0;i<12 && !await opener.evaluate(e=>e===document.activeElement);i++)await page.keyboard.press('Tab');
    await expect(opener).toBeFocused();await page.keyboard.press('Enter');
    const d=a.getByRole('dialog');await expect(d).toBeVisible();
    const close=d.getByRole('button',{name:locale==='es'?'Cerrar ayuda':'Close help',exact:true});
    await expect(close).toBeFocused();
    for(const key of ['Tab','Shift+Tab']){await page.keyboard.press(key);await expect(close).toBeFocused();}
    await page.keyboard.press('Escape');await expect(d).toHaveCount(0);await expect(opener).toBeFocused();
    await expect(firstInput).toHaveValue(before);
    await page.keyboard.press('Enter');await expect(close).toBeFocused();await page.keyboard.press('Enter');
    await expect(d).toHaveCount(0);await expect(opener).toBeFocused();
    await a.getByRole('button',{name:locale==='es'?'Repetir la actividad':'Replay activity',exact:true}).click();
    await expect(d).toHaveCount(0);await expect(firstInput).toHaveValue(id==='ti-003'?'0':'');
    await opener.click();await expect(d).toBeVisible();await page.goto('/robots.txt');
    await activity(page,id,selector,locale);await expect(page.getByRole('dialog')).toHaveCount(0);
 });
}
test('IN009 bounded text entry survives an overlong paste under normal playback',async({page})=>{
  test.setTimeout(65_000);await page.emulateMedia({reducedMotion:'no-preference'});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const a=await activity(page,'in-009','.course-g04-l11-in009-controls');const input=a.getByRole('textbox').first();
  await expect(input).toBeEnabled({timeout:45_000});await input.fill('x'.repeat(65));
  expect((await input.inputValue()).length).toBeLessThanOrEqual(64);expect(errors).toEqual([]);
});
test('VB006 normal term entry holds glossary controls while paused',async({page})=>{
  test.setTimeout(45_000);await page.emulateMedia({reducedMotion:'no-preference'});
  const a=await activity(page,'vb-006','.course-g04-l11-vb006-controls');const term=a.getByRole('button',{name:'Point',exact:true});
  await expect(term).toBeEnabled({timeout:20_000});await page.getByRole('button',{name:'Pause animation',exact:true}).click();
  await expect(term).toBeDisabled();
});

test('IN009 standalone input limit isolates native overflow',async({page,standaloneOrigin})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`${standaloneOrigin}/in009`);const input=page.getByRole('textbox').first();
 await expect(input).toBeEnabled();await input.fill('x'.repeat(65));
 await expect(input).toBeAttached();expect((await input.inputValue()).length).toBeLessThanOrEqual(64);expect(errors).toEqual([]);
});
test('VB006 registered controls are reachable outside the source plane',async({page})=>{
 const a=await activity(page,'vb-006','.course-g04-l11-vb006-controls');
 await a.getByRole('button',{name:'Point',exact:true}).click({timeout:5000});
 await expect(a.locator('.course-g04-l11-vb006-panel')).toBeVisible();
});

test('VB005 native dragging and keyboard placement retain wrong/correct feedback',async({page,standaloneOrigin})=>{
 await page.goto(standaloneOrigin);const a=page.locator('.course-g04-l11-vb005-axis-practice');
 const x=a.getByRole('button',{name:'x-axis',exact:true}),y=a.getByRole('button',{name:'y-axis',exact:true});
 const horizontal=a.getByRole('button',{name:'Horizontal axis target',exact:true}),vertical=a.getByRole('button',{name:'Vertical axis target',exact:true});
 await x.dragTo(vertical);await expect(a.getByRole('status')).toContainText('Try again');
 await expect(a.locator('[data-placed-axis]')).toHaveCount(0);
 await a.getByRole('status').getByRole('button',{name:'Close',exact:true}).click();
 await x.dragTo(horizontal);await expect(a.locator('[data-placed-axis="x-axis"]')).toHaveCount(1);
 await y.press('Enter');await vertical.press('Enter');await expect(a.locator('[data-placed-axis]')).toHaveCount(2);
 await expect(a.locator('.course-g04-l11-vb005-instruction')).toContainText('Both axes');
 await a.getByRole('button',{name:'Replay',exact:true}).click();await expect(a.locator('[data-placed-axis]')).toHaveCount(0);
});
test('VB005 synthetic foreign, cancelled and paused drops cannot place labels',async({page,standaloneOrigin})=>{
 await page.goto(standaloneOrigin);const a=page.locator('.course-g04-l11-vb005-axis-practice');
 const x=a.getByRole('button',{name:'x-axis',exact:true}),target=a.getByRole('button',{name:'Horizontal axis target',exact:true});
 const transfer=await page.evaluateHandle(()=>{const d=new DataTransfer();d.setData('text/axis','x-axis');return d;});
 await target.dispatchEvent('drop',{dataTransfer:transfer});await expect(a.locator('[data-placed-axis]')).toHaveCount(0);
 await x.dispatchEvent('dragstart',{dataTransfer:transfer});await x.dispatchEvent('dragend',{dataTransfer:transfer});
 await target.dispatchEvent('drop',{dataTransfer:transfer});await expect(a.locator('[data-placed-axis]')).toHaveCount(0);
 await x.dispatchEvent('dragstart',{dataTransfer:transfer});await page.getByRole('button',{name:'Pause fixture',exact:true}).click();
 await target.dispatchEvent('drop',{dataTransfer:transfer});await expect(a.locator('[data-placed-axis]')).toHaveCount(0);
 await page.getByRole('button',{name:'Play fixture',exact:true}).click();await target.dispatchEvent('drop',{dataTransfer:transfer});
 await expect(a.locator('[data-placed-axis]')).toHaveCount(0);await transfer.dispose();
});
test('IN009 reduced motion preserves AS2 input, two attempts, Draw Line completion and Replay',async({page})=>{
 const a=await activity(page,'in-009','.course-g04-l11-in009-controls');const rows=a.locator('tbody tr');
 const complete=page.locator('[data-runtime-playback-complete]');await expect(complete).toHaveAttribute('data-runtime-playback-complete','false');
 const input=rows.first().getByRole('textbox'),plot=rows.first().getByRole('button');
 await input.fill('junk');await plot.click();await expect(a.getByRole('alert')).toContainText('Try again');
 await page.getByRole('button',{name:'Pause animation',exact:true}).click();
 await expect(a.getByRole('alert').getByRole('button',{name:'Close',exact:true})).toBeDisabled();
 await page.getByRole('button',{name:'Play animation',exact:true}).click();
 await a.getByRole('alert').getByRole('button',{name:'Close',exact:true}).click();
 await input.fill('junk');await plot.click();await expect(a.getByRole('alert')).toContainText('y = 3');
 await a.getByRole('alert').getByRole('button',{name:'Close',exact:true}).click();
 for(let i=1;i<5;i++){await rows.nth(i).getByRole('textbox').fill(` 0${i+3} `);await rows.nth(i).getByRole('button').click();}
 await expect(a.locator('.course-g04-l11-in009-progress')).toContainText('5 / 5');
 await expect(complete).toHaveAttribute('data-runtime-playback-complete','false');
 await a.getByRole('button',{name:'Draw Line',exact:true}).click();await expect(a.locator('.answer-line')).toHaveCount(1);
 await expect(complete).toHaveAttribute('data-runtime-playback-complete','true');
 await a.getByRole('button',{name:'Replay practice',exact:true}).click();await expect(input).toBeEnabled();
 await expect(input).toHaveValue('');await expect(a.locator('.answer-line')).toHaveCount(0);
 await expect(complete).toHaveAttribute('data-runtime-playback-complete','false');
});
test('VB006 Close retains its local stop until explicit Resume, including Pause and Replay',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 const a=await activity(page,'vb-006','.course-g04-l11-vb006-controls');await a.getByRole('button',{name:'Point',exact:true}).click();
 const frame=await a.getAttribute('data-local-visual-frame');await expect(a).toHaveAttribute('data-local-visual-playing','false');
 await a.getByRole('button',{name:'Close',exact:true}).click();await expect(a).toHaveAttribute('data-local-visual-frame',frame!);
 await page.getByRole('button',{name:'Pause animation',exact:true}).click();await expect(a.getByRole('button',{name:'Resume animation',exact:true})).toBeDisabled();
 await page.getByRole('button',{name:'Play animation',exact:true}).click();await a.getByRole('button',{name:'Resume animation',exact:true}).click();
 await expect(a).toHaveAttribute('data-local-visual-playing','true');
 await expect.poll(()=>a.getAttribute('data-local-visual-frame')).not.toBe(frame);
 await a.getByRole('button',{name:'Replay',exact:true}).click();await expect(a.locator('.course-g04-l11-vb006-panel')).toHaveCount(0);
 await expect(a).toHaveAttribute('data-local-visual-playing','true');
});

test('VB005 stale transfer cannot steal a later drag of the same label',async({page,standaloneOrigin})=>{
 await page.goto(standaloneOrigin);const a=page.locator('.course-g04-l11-vb005-axis-practice');
 const x=a.getByRole('button',{name:'x-axis',exact:true}),target=a.getByRole('button',{name:'Horizontal axis target',exact:true});
 const old=await page.evaluateHandle(()=>new DataTransfer()),current=await page.evaluateHandle(()=>new DataTransfer());
 await x.dispatchEvent('dragstart',{dataTransfer:old});await page.getByRole('button',{name:'Replay fixture',exact:true}).click();
 await x.dispatchEvent('dragstart',{dataTransfer:current});await target.dispatchEvent('drop',{dataTransfer:old});
 await expect(a.locator('[data-placed-axis]')).toHaveCount(0);
 await target.dispatchEvent('drop',{dataTransfer:current});await expect(a.locator('[data-placed-axis]')).toHaveCount(1);
 await old.dispose();await current.dispose();
});

test('IN009 early glossary Close retains an explicit Resume escape',async({page,standaloneOrigin})=>{
 await page.goto(`${standaloneOrigin}/in009-instruction`);const a=page.locator('.course-g04-l11-in009-controls');
 await a.getByRole('button',{name:'column',exact:true}).click();
 await a.getByRole('button',{name:'Close',exact:true}).click();
 await page.getByRole('button',{name:'Advance host fixture',exact:true}).click();
 await expect(a).toHaveAttribute('data-local-visual-frame','100');
 await a.getByRole('button',{name:'Resume animation',exact:true}).click();
 await expect(a).toHaveAttribute('data-local-visual-frame','200');
});

for(const [id,selector] of [['ti-003','.course-g04-l11-ti003-plot'],['ti-005','.course-g04-l11-ti005-plot']] as const){
 test(`${id} narrow help Close remains reachable and keyboard owned`,async({page})=>{
 await page.setViewportSize({width:390,height:844});const a=await activity(page,id,selector);
 const opener=a.getByRole('button',{name:'Need More Help',exact:true});await opener.click();
 const d=a.getByRole('dialog'),close=d.getByRole('button',{name:'Close help',exact:true});
 await expect(close).toBeFocused();await page.keyboard.press('Shift+Tab');await expect(close).toBeFocused();
 await close.click();await expect(d).toHaveCount(0);await expect(opener).toBeFocused();
 });
}
