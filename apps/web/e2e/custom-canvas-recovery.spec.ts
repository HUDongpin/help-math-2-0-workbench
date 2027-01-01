import {expect,test,type Page} from '@playwright/test';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {buildSync}=createRequire(require.resolve('tsx/package.json'))('esbuild');
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const ids=['course-g04-l01-ir-001','course-g04-l09-gs-002','course-g05-l13-rw-002'] as const;
const sources:Record<string,string>={'course-g04-l01-ir-001':'/flash-assets/courses/course-g04-l01-ir-001/canvas-renderer.js?revision=2f8e103fd39bfbe9','course-g04-l09-gs-002':'/flash-assets/courses/course-g04-l09-gs-002/canvas-renderer.js','course-g05-l13-rw-002':'/flash-assets/courses/course-g05-l13-rw-002/canvas-renderer.js'};
const root=fileURLToPath(new URL('../../../',import.meta.url));
const entry=fileURLToPath(new URL('./fixtures/custom-canvas-renderers.tsx',import.meta.url));
const bundlePromise:Promise<string>=Promise.resolve(buildSync({entryPoints:[entry],bundle:true,write:false,platform:'browser',format:'iife',define:{'process.env.NODE_ENV':'"production"'}}).outputFiles[0].text);
const adapter=(id:string)=>`window.HELP_MATH_CANVAS_ASSETS??={};window.HELP_MATH_CANVAS_ASSETS[${JSON.stringify(id)}]={ready:()=>{if(window.reviewRejectReadyOnce){window.reviewRejectReadyOnce=false;return Promise.reject(new Error('fixture asset not ready'));}return window.reviewHoldReady?new Promise(resolve=>window.reviewReadyQueue.push(resolve)):Promise.resolve();},render(canvas,r){const c=window.reviewCanvasContext;Object.assign(canvas.dataset,{flashFrame:String(window.reviewWrongFrame?r.frame+1:r.frame),flashFrameDomain:c.frameDomain,flashRootFrame:String(c.rootFrame),runtimeLanguage:r.lang,runtimeScenario:r.scenario,runtimeSeed:String(r.seed)});window.reviewDraws.push({id:${JSON.stringify(id)},connected:canvas.isConnected,frame:r.frame});return {...r,localFrame:r.frame,frameDomain:c.frameDomain,rootFrame:c.rootFrame};}};`;
async function fixture(page:Page,id:string,first:'error'|'missing'|'normal'='normal'){
 let requests=0;let held:Promise<void>|undefined;let release:(()=>void)|undefined;
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());
  if(!['127.0.0.1','localhost'].includes(u.hostname))return route.abort();
  if(u.pathname==='/review-custom-renderer')return route.fulfill({contentType:'text/html',body:'<!doctype html><html><head></head><body><main id="review-renderer"></main></body></html>'});
  if(u.pathname===`/flash-assets/courses/${id}/canvas-renderer.js`){
   requests+=1;
   if(held)await held;
   if(requests===1&&first==='error')return route.fulfill({status:503,body:'fixture unavailable'});
   return route.fulfill({contentType:'application/javascript',body:requests===1&&first==='missing'?'/* fixture missing namespace */':adapter(id)});
  }
  return route.abort();
 });
 await page.goto('/review-custom-renderer');
 await page.evaluate(()=>Object.assign(window,{reviewHoldReady:false,reviewReadyQueue:[],reviewDraws:[]}));
 await page.addScriptTag({content:await bundlePromise});
 return {hold(){held=new Promise<void>(resolve=>{release=resolve;});},release(){release?.();held=undefined;},requests:()=>requests,script:page.locator(`script[data-help-math-canvas-asset="${id}"]`),status:page.locator('section[data-canvas-status]')};
}
async function mount(page:Page,id:string,count=1){await page.evaluate(({id,count})=>(window as unknown as {reviewCustomRenderer:{mount:(id:string,count:number)=>void}}).reviewCustomRenderer.mount(id,count),{id,count});}
async function unmount(page:Page){await page.evaluate(()=>(window as unknown as {reviewCustomRenderer:{unmount:()=>void}}).reviewCustomRenderer.unmount());await expect(page.locator('section[data-canvas-status]')).toHaveCount(0);}
for(const id of ids){
 for(const first of ['error','missing'] as const)test(`${id} remount recovers after ${first} asset without reusing a dead script`,async({page},info)=>{
  const f=await fixture(page,id,first);await mount(page,id);await expect(f.status).toHaveAttribute('data-canvas-status','error');await unmount(page);await mount(page,id);
  await expect.poll(f.requests).toBe(2);await expect(f.status).toHaveAttribute('data-canvas-status','ready');await expect(f.script).toHaveCount(1);
  const hashes={helper:createHash('sha256').update(await readFile(`${root}packages/demos/src/legacy-canvas-asset-loader.ts`)).digest('hex')};for(const name of ids)Object.assign(hashes,{[name]:createHash('sha256').update(await readFile(`${root}packages/demos/src/modules/${name}.tsx`)).digest('hex')});
  await info.attach('renderer-inputs',{body:JSON.stringify({hashes,bundleSha256:createHash('sha256').update(await bundlePromise).digest('hex'),scope:'Real maintained React renderer/Chrome DOM in route-intercepted fixture; synthetic metadata adapter, no source pixels/host/fidelity claim.'}),contentType:'application/json'});
 });
 test(`${id} simultaneous renderers share one pending asset request`,async({page})=>{
  const f=await fixture(page,id);await mount(page,id,2);await expect(f.status).toHaveCount(2);for(const s of await f.status.all())await expect(s).toHaveAttribute('data-canvas-status','ready');expect(f.requests()).toBe(1);await expect(f.script).toHaveCount(1);
 });
 test(`${id} ready continuation after unmount never paints the detached canvas`,async({page})=>{
  const f=await fixture(page,id);await page.evaluate(()=>Object.assign(window,{reviewHoldReady:true}));await mount(page,id);
  await expect.poll(()=>page.evaluate(()=>(window as unknown as {reviewReadyQueue:unknown[]}).reviewReadyQueue.length)).toBe(1);await expect(f.status).toHaveAttribute('data-canvas-status','loading');await unmount(page);
  await page.evaluate(()=>(window as unknown as {reviewReadyQueue:Array<()=>void>}).reviewReadyQueue.splice(0).forEach(resolve=>resolve()));
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  expect(await page.evaluate(()=>(window as unknown as {reviewDraws:unknown[]}).reviewDraws)).toEqual([]);
 });
 test(`${id} successful registration stays reusable across remount`,async({page})=>{
  const f=await fixture(page,id);await mount(page,id);await expect(f.status).toHaveAttribute('data-canvas-status','ready');await unmount(page);await mount(page,id);await expect(f.status).toHaveAttribute('data-canvas-status','ready');expect(f.requests()).toBe(1);
 });
 test(`${id} matching foreign pending script retains its handler and one request`,async({page})=>{
  const f=await fixture(page,id);f.hold();
  await page.evaluate(({id,source})=>{const s=document.createElement('script');s.async=true;s.dataset.helpMathCanvasAsset=id;s.src=source;s.onload=()=>Object.assign(window,{reviewForeignHandlerCalled:true});Object.assign(window,{reviewForeignScript:s,reviewForeignHandler:s.onload});document.head.appendChild(s);},{id,source:sources[id]});
  try {
   await expect.poll(f.requests).toBe(1);await mount(page,id);await expect(f.status).toHaveAttribute('data-canvas-status','loading');
   expect(await page.evaluate(()=>{const w=window as unknown as {reviewForeignScript:HTMLScriptElement;reviewForeignHandler:unknown};return w.reviewForeignScript.onload===w.reviewForeignHandler;})).toBe(true);
   f.release();await expect(f.status).toHaveAttribute('data-canvas-status','ready');expect(f.requests()).toBe(1);await expect(f.script).toHaveCount(1);
   expect(await page.evaluate(()=>(window as unknown as {reviewForeignHandlerCalled:boolean}).reviewForeignHandlerCalled)).toBe(true);
  } finally {f.release();}
 });
 test(`${id} mismatched foreign script is preserved and fails closed`,async({page})=>{
  const f=await fixture(page,id);await page.evaluate(id=>{const s=document.createElement('script');s.type='application/x-review-inert';s.dataset.helpMathCanvasAsset=id;s.src='/foreign-review.js';s.onload=()=>Object.assign(window,{reviewForeignHandlerCalled:true});Object.assign(window,{reviewForeignScript:s,reviewForeignHandler:s.onload});document.head.appendChild(s);},id);
  await mount(page,id);await expect(f.status).toHaveAttribute('data-canvas-status','error');expect(f.requests()).toBe(0);await expect(f.script).toHaveCount(1);
  expect(await page.evaluate(()=>{const w=window as unknown as {reviewForeignScript:HTMLScriptElement;reviewForeignHandler:unknown};return w.reviewForeignScript.isConnected&&w.reviewForeignScript.onload===w.reviewForeignHandler;})).toBe(true);
 });
 test(`${id} wrong reported frame fails closed without ready status`,async({page})=>{
  const f=await fixture(page,id);await page.evaluate(()=>Object.assign(window,{reviewWrongFrame:true}));await mount(page,id);await expect(f.status).toHaveAttribute('data-canvas-status','error');
 });
 test(`${id} failed ready continuation remains retryable on remount`,async({page})=>{
  const f=await fixture(page,id);await page.evaluate(()=>Object.assign(window,{reviewRejectReadyOnce:true}));await mount(page,id);await expect(f.status).toHaveAttribute('data-canvas-status','error');
  expect(await page.evaluate(()=>(window as unknown as {reviewDraws:unknown[]}).reviewDraws)).toEqual([]);
  await unmount(page);await mount(page,id);await expect(f.status).toHaveAttribute('data-canvas-status','ready');expect(f.requests()).toBe(1);
 });
 test(`${id} slow previous ready ignores an interrupted frame after a newer frame renders`,async({page})=>{
  const f=await fixture(page,id);await page.evaluate(()=>Object.assign(window,{reviewHoldReady:true}));await mount(page,id);
  await expect.poll(()=>page.evaluate(()=>(window as unknown as {reviewReadyQueue:unknown[]}).reviewReadyQueue.length)).toBe(1);
  await page.evaluate(id=>(window as unknown as {reviewCustomRenderer:{update:(id:string,frame:number)=>void}}).reviewCustomRenderer.update(id,2),id);
  await expect.poll(()=>page.evaluate(()=>(window as unknown as {reviewReadyQueue:unknown[]}).reviewReadyQueue.length)).toBe(2);
  await page.evaluate(()=>(window as unknown as {reviewReadyQueue:Array<()=>void>}).reviewReadyQueue[1]());await expect(f.status).toHaveAttribute('data-canvas-status','ready');await expect(page.locator('canvas')).toHaveAttribute('data-flash-frame','2');
  await page.evaluate(()=>(window as unknown as {reviewReadyQueue:Array<()=>void>}).reviewReadyQueue[0]());await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  expect(await page.evaluate(()=>(window as unknown as {reviewDraws:Array<{frame:number;connected:boolean}>}).reviewDraws.map(x=>({frame:x.frame,connected:x.connected})))).toEqual([{frame:2,connected:true}]);await expect(page.locator('canvas')).toHaveAttribute('data-flash-frame','2');
 });
 test(`${id} mismatched script cannot be admitted by an already registered namespace`,async({page})=>{
  const f=await fixture(page,id);await page.addScriptTag({content:adapter(id)});await page.evaluate(id=>{const s=document.createElement('script');s.type='application/x-review-inert';s.dataset.helpMathCanvasAsset=id;s.src='/foreign-review.js';document.head.appendChild(s);},id);
  await mount(page,id);await expect(f.status).toHaveAttribute('data-canvas-status','error');expect(f.requests()).toBe(0);await expect(f.script).toHaveCount(1);
 });

}
