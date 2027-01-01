import {expect,test,type Page} from '@playwright/test';

declare global {
 interface Window {reviewDeferredFocus:{hold:boolean;held:Map<number,FrameRequestCallback>;sources:string[];release:()=>void};}
}

test.beforeEach(async({context})=>{
 await context.route('**/*',route=>{
  const url=new URL(route.request().url());
  if(!['127.0.0.1','localhost','[::1]'].includes(url.hostname))return route.abort();
  if(url.pathname.startsWith('/_vercel/insights/'))return route.fulfill({status:204});
  if(url.pathname==='/api/learning-events')return route.fulfill({status:429,headers:{'Retry-After':'60'},body:'{"ok":false}'});
  return route.continue();
 });
 await context.addInitScript(()=>{
  const request=window.requestAnimationFrame.bind(window),cancel=window.cancelAnimationFrame.bind(window);
  let id=-1;
  const held=new Map<number,FrameRequestCallback>();
  const review={hold:false,held,sources:[] as string[],release:()=>{
   const queued=[...held.values()];held.clear();review.hold=false;
   for(const callback of queued)callback(performance.now());
  }};
  window.reviewDeferredFocus=review;
  window.requestAnimationFrame=callback=>{
   if(review.hold&&/\.focus\(/.test(String(callback))) {
    const key=id--;held.set(key,callback);review.sources.push(String(callback));return key;
   }
   return request(callback);
  };
  window.cancelAnimationFrame=key=>{if(held.delete(key))return;cancel(key);};
 });
});

async function arm(page:Page) {
 await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
 await page.evaluate(()=>{window.reviewDeferredFocus.hold=true;});
}
async function held(page:Page) {await expect.poll(()=>page.evaluate(()=>window.reviewDeferredFocus.held.size)).toBeGreaterThan(0);}
async function release(page:Page) {await page.evaluate(()=>window.reviewDeferredFocus.release());}

for(const locale of ['en','es']) {
 test(`workspace ${locale} deferred navigation focus respects a newer keyboard role choice`,async({page},info)=>{
  await page.goto(locale==='es'?'/es':'/');
  await arm(page);
  await page.getByRole('button',{name:locale==='es'?/Mis palabras/:/My words/}).first().press('Enter');
  await expect(page.locator('[data-workspace-screen="words"]')).toBeVisible();await held(page);
  const roles=page.getByRole('group',{name:locale==='es'?'Rol del espacio de aprendizaje':'Learning workspace role'});
  const teacher=roles.getByRole('button',{name:locale==='es'?'Docente':'Teacher',exact:true});
  await teacher.focus();await expect(teacher).toBeFocused();
  await info.attach('held-focus-source',{body:await page.evaluate(()=>JSON.stringify(window.reviewDeferredFocus.sources)),contentType:'application/json'});
  await release(page);
  await expect(teacher).toBeFocused();await page.keyboard.press('Enter');
  await expect(page.locator('[data-workspace-screen="studio"]')).toBeVisible();
 });
}

async function sorting(page:Page,mobile:boolean) {
 await page.setViewportSize(mobile?{width:390,height:844}:{width:1280,height:900});
 await page.goto('/courses/5/4');
 const player=page.locator('[data-lesson-player][data-hydrated="true"]');await expect(player).toBeVisible();
 const target=player.locator('button[data-animation-id="course-g05-l04-vb-004"]').first();
 if(!await target.isVisible())await page.getByRole('button',{name:'All pages',exact:true}).first().click();
 await target.click();
 const surface=page.locator(mobile?'.course-g05-l04-vb004-mobile-surface':'.course-g05-l04-vb004-stage-surface');
 await expect(surface).toHaveAttribute('data-current-js-controls-ready','true');
 return {surface,card:surface.locator(`[${mobile?'data-mobile-source-card':'data-source-card'}="Src_3"]`),
  fraction:surface.locator(`[${mobile?'data-mobile-source-target':'data-source-target'}="Mc_Tar_2"]`)};
}
for(const mobile of [false,true]) {
 test(`G5 L4 ${mobile?'mobile':'stage'} deferred card focus respects the learner's fraction target`,async({page},info)=>{
  const {surface,card,fraction}=await sorting(page,mobile);await arm(page);await card.press('Enter');await held(page);
  await expect(card).toHaveAttribute('aria-pressed','true');await fraction.focus();await expect(fraction).toBeFocused();
  await info.attach('held-focus-source',{body:await page.evaluate(()=>JSON.stringify(window.reviewDeferredFocus.sources)),contentType:'application/json'});
  await release(page);await expect(fraction).toBeFocused();await page.keyboard.press('Enter');
  await expect(surface.locator('[data-feedback-sequence]')).toHaveAttribute('data-feedback-sequence','1');
  if(mobile)await expect(card).toBeDisabled();
  else await expect(surface.locator('[data-card-placed="Src_3"]')).toBeVisible();
  await expect(surface.locator('[data-interaction-status]')).toContainText('(1/8)');
 });
 test(`G5 L4 ${mobile?'mobile':'stage'} deferred selection focus stays cancelled through Pause and Replay`,async({page})=>{
  const {surface,card,fraction}=await sorting(page,mobile);await arm(page);await card.press('Enter');await held(page);
  const pause=page.getByRole('button',{name:'Pause animation',exact:true});await pause.click();
  const play=page.getByRole('button',{name:'Play animation',exact:true});await expect(play).toBeFocused();await release(page);
  await expect(play).toBeFocused();await expect(fraction).toBeDisabled();
  await play.click();await page.getByRole('button',{name:'Replay',exact:true}).click();
  await expect(card).toBeEnabled();await arm(page);await card.press('Enter');await held(page);
  const replay=page.getByRole('button',{name:'Replay',exact:true});await replay.click();await release(page);
  await expect(replay).toBeFocused();await expect(fraction).toBeDisabled();
  await expect(surface.locator('[data-feedback-sequence]')).toHaveAttribute('data-feedback-sequence','0');
 });
}
