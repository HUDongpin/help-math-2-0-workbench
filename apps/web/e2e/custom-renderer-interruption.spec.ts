import {expect,test,type Page} from '@playwright/test';

test.beforeEach(async ({context,page})=>{
 await context.route('**/*',route=>{
  const u=new URL(route.request().url());
  if(!['127.0.0.1','localhost','[::1]'].includes(u.hostname))return route.abort();
  if(u.pathname.startsWith('/_vercel/insights/'))return route.fulfill({status:204});
  if(u.pathname==='/api/learning-events')return route.fulfill({status:429,headers:{'Retry-After':'60'},body:'{"ok":false}'});
  return route.continue();
 });
 await page.addInitScript(()=>{
  const src=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src')!;
  const queue:Array<{image:HTMLImageElement;apply:()=>void}>=[];
  const state={hold:false,queued:0,release(){this.hold=false;for(const f of queue.splice(0))f.apply();},failOne(){const first=queue.shift();if(!first)throw new Error("No queued image");first.image.dispatchEvent(new Event("error"));first.apply();this.release();}};
  Object.assign(window,{__reviewImageDelay:state});
  const create=document.createElement;
  document.createElement=function(name:string,options?:ElementCreationOptions){
   const node=create.call(document,name,options);
   if(name.toLowerCase()==='img'){
    const image=node as HTMLImageElement;
    let declaredSource:string|undefined;
    Object.defineProperty(image,'src',{configurable:true,get(){return declaredSource??src.get!.call(image);},set(value:string){
     declaredSource=String(value);
     if(state.hold&&declaredSource.startsWith('data:image/')){state.queued+=1;queue.push({image,apply:()=>src.set!.call(image,value)});}
     else src.set!.call(image,value);
    }});
   }
   return node;
  } as typeof document.createElement;
 });
});
async function select(page:Page,id:string){
 const player=page.locator('[data-lesson-player][data-hydrated="true"]');await expect(player).toBeVisible();
 const b=player.locator(`button[data-animation-id="${id}"]`).first();
 if(!await b.isVisible())await page.getByRole('button',{name:'All pages',exact:true}).first().click();
 await b.click();
}
async function hold(page:Page,path:string,id:string){
 await page.goto(path);
 await expect(page.locator('[data-canvas-status="ready"]').first()).toBeAttached();
 const initialId=await page.locator('[data-lesson-player]').getAttribute('data-current-animation-id');
 await page.evaluate(()=>{(window as unknown as {__reviewImageDelay:{hold:boolean}}).__reviewImageDelay.hold=true;});
 await select(page,id);
 const status=page.locator(`.runtime-stage[data-animation-id="${id}"] [data-canvas-status]`).first();
 const canvas=page.locator(`canvas[data-course-canvas="${id}"]`);
 await expect.poll(()=>page.evaluate(()=>(window as unknown as {__reviewImageDelay:{queued:number}}).__reviewImageDelay.queued)).toBeGreaterThan(0);
 await expect(status).toHaveAttribute('data-canvas-status','loading');
 return {status,canvas,initialId:initialId!};
}
async function release(page:Page){await page.evaluate(()=>(window as unknown as {__reviewImageDelay:{release:()=>void}}).__reviewImageDelay.release());}

test('G5 L3 IN002 delayed embedded decode paints the held current frame after host Pause',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 const id='course-g05-l03-in-002';
 const {status,canvas}=await hold(page,'/courses/5/3',id);
 const runtime=page.locator(`.runtime-stage[data-animation-id="${id}"]`);
 await expect.poll(async()=>Number(await runtime.getAttribute('data-flash-frame'))).toBeGreaterThan(2);
 await page.getByRole('button',{name:'Pause animation',exact:true}).click();
 await expect(page.getByRole('button',{name:'Play animation',exact:true})).toBeVisible();
 const settled=await runtime.evaluate(async node=>{
  await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
  const frame=node.getAttribute('data-flash-frame');const start=performance.now();let stable=true;
  while(performance.now()-start<250){await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));stable=stable&&node.getAttribute('data-flash-frame')===frame;}
  return {frame,stable};
 });
 expect(settled.stable).toBe(true);const held=settled.frame;
 await release(page);
 await expect(status).toHaveAttribute('data-canvas-status','ready');
 await expect(canvas).toHaveAttribute('data-flash-frame',held!);
 await expect(page.getByRole('button',{name:'Play animation',exact:true})).toBeVisible();
});

test('G5 L4 TS008 Replay while embedded decode is pending retires the old canvas and loads the current attempt',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const id='course-g05-l04-ts-008';
 const {status,canvas}=await hold(page,'/courses/5/4',id);
 const old=await canvas.elementHandle();
 await page.getByRole('button',{name:'Replay',exact:true}).click();
 expect(await old!.evaluate(node=>node.isConnected)).toBe(false);
 await release(page);
 await expect(status).toHaveAttribute('data-canvas-status','ready');
 await expect(canvas).toHaveCount(1);
 await expect(page.locator(`script[data-help-math-canvas-asset="${id}"]`)).toHaveCount(1);
 expect(errors).toEqual([]);
});

test('G3 L2 IN018 leaving pending embedded decode preserves its replacement page and allows a later return',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const id='course-g03-l02-in-018';
 const {status,initialId}=await hold(page,'/courses/3/2',id);
 await select(page,initialId);
 await release(page);
 await expect(status).toHaveCount(0);
 await expect(page.locator('[data-lesson-player]')).toHaveAttribute('data-current-animation-id',initialId);
 await expect(page.locator('[data-canvas-status="ready"]').first()).toBeAttached();
 await select(page,id);
 await expect(status).toHaveAttribute('data-canvas-status','ready');
 expect(errors).toEqual([]);
});

async function failOneImage(page:Page){await page.evaluate(()=>(window as unknown as {__reviewImageDelay:{failOne:()=>void}}).__reviewImageDelay.failOne());}

test('G5 L3 IN002 Replay reloads the exact original asset after a reported embedded-image decode failure',async({page})=>{
 const id='course-g05-l03-in-002';let requests=0;
 page.on('request',r=>{if(new URL(r.url()).pathname===`/flash-assets/courses/${id}/canvas-renderer.js`)requests+=1;});
 const {status,canvas}=await hold(page,'/courses/5/3',id);
 await failOneImage(page);await expect(status).toHaveAttribute('data-canvas-status','error');
 const prior=await canvas.elementHandle();
 await page.getByRole('button',{name:'Replay',exact:true}).click();
 await expect(status).toHaveAttribute('data-canvas-status','ready');
 expect(await prior!.evaluate(node=>node.isConnected)).toBe(false);
 expect(requests).toBe(2);
 await expect(page.locator(`script[data-help-math-canvas-asset="${id}"]`)).toHaveCount(1);
});

test('G3 L2 IN018 leaving a failed decode and returning obtains a fresh owned asset',async({page})=>{
 const id='course-g03-l02-in-018';const {status,initialId}=await hold(page,'/courses/3/2',id);
 await failOneImage(page);await expect(status).toHaveAttribute('data-canvas-status','error');
 await select(page,initialId);await expect(page.locator('[data-canvas-status="ready"]').first()).toBeAttached();
 await select(page,id);await expect(status).toHaveAttribute('data-canvas-status','ready');
 await expect(page.locator(`script[data-help-math-canvas-asset="${id}"]`)).toHaveCount(1);
});


test('a failed decode waits for deliberate online retry while normal frames continue',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 const id='course-g05-l03-in-002';let requests=0;
 page.on('request',r=>{if(new URL(r.url()).pathname===`/flash-assets/courses/${id}/canvas-renderer.js`)requests+=1;});
 const {status}=await hold(page,'/courses/5/3',id);
 await failOneImage(page);await expect(status).toHaveAttribute('data-canvas-status','error');
 const runtime=page.locator(`.runtime-stage[data-animation-id="${id}"]`);
 const firstFrame=Number(await runtime.getAttribute('data-flash-frame'));
 await expect.poll(async()=>Number(await runtime.getAttribute('data-flash-frame'))).toBeGreaterThan(firstFrame+3);
 expect(requests).toBe(1);await expect(status).toHaveAttribute('data-canvas-status','error');
 await page.evaluate(()=>window.dispatchEvent(new Event('online')));
 await expect(status).toHaveAttribute('data-canvas-status','ready');expect(requests).toBe(2);
});

test('decode failure does not remove a script tag that replaced the captured owner',async({page})=>{
 const id='course-g03-l02-in-018';const {status}=await hold(page,'/courses/3/2',id);
 await page.evaluate(id=>{
  const own=document.querySelector<HTMLScriptElement>(`script[data-help-math-canvas-asset="${id}"]`)!;
  const foreign=own.cloneNode() as HTMLScriptElement;foreign.type='text/plain';foreign.dataset.reviewForeign='true';
  own.remove();document.head.appendChild(foreign);
 },id);
 await failOneImage(page);await expect(status).toHaveAttribute('data-canvas-status','error');
 await page.getByRole('button',{name:'Replay',exact:true}).click();
 await expect(status).toHaveAttribute('data-canvas-status','error');
 await expect(page.locator('script[data-review-foreign="true"]')).toHaveCount(1);
});

test('a late decode failure preserves a replacement namespace asset',async({page})=>{
 const id='course-g03-l02-in-018';const {status}=await hold(page,'/courses/3/2',id);
 await page.evaluate(id=>{
  const assets=(window as unknown as {HELP_MATH_CANVAS_ASSETS:Record<string,{ready:()=>Promise<void>}>}).HELP_MATH_CANVAS_ASSETS;
  assets[id]={...assets[id],ready:async()=>undefined};
  Object.assign(window,{__reviewReplacementAsset:assets[id]});
 },id);
 await failOneImage(page);await expect(status).toHaveAttribute('data-canvas-status','error');
 expect(await page.evaluate(id=>(window as unknown as {HELP_MATH_CANVAS_ASSETS:Record<string,unknown>;__reviewReplacementAsset:unknown}).HELP_MATH_CANVAS_ASSETS[id]===(window as unknown as {__reviewReplacementAsset:unknown}).__reviewReplacementAsset,id)).toBe(true);
 await page.getByRole('button',{name:'Replay',exact:true}).click();await expect(status).toHaveAttribute('data-canvas-status','ready');
});
