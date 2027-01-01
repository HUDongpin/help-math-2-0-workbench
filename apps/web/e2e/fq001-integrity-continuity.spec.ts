import {expect,test,type Page} from '@playwright/test';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {COURSE_G05_L04_FQ_001_ASSET} from '../../../packages/demos/src/timelines/course-g05-l04-fq-001';
const require=createRequire(import.meta.url);const {buildSync}=createRequire(require.resolve('tsx/package.json'))('esbuild');
const root=fileURLToPath(new URL('../../../',import.meta.url));const id='course-g05-l04-fq-001';const asset=COURSE_G05_L04_FQ_001_ASSET;
const source=`${asset.source}?sha256=${asset.sha256}`;const integrity=`sha256-${Buffer.from(asset.sha256,'hex').toString('base64')}`;
const original=await readFile(`${root}public${asset.source}`);expect(createHash('sha256').update(original).digest('hex')).toBe(asset.sha256);
const bundle=buildSync({entryPoints:[fileURLToPath(new URL('./fixtures/fq001-integrity-renderer.tsx',import.meta.url))],bundle:true,write:false,platform:'browser',format:'iife',define:{'process.env.NODE_ENV':'"production"'}}).outputFiles[0].text;
type Controls={mount:(frame?:number,count?:number,overrides?:Record<string,string|number|undefined>)=>void;update:(frame:number)=>void;unmount:()=>void};
async function mount(page:Page,frame=1,count=1,overrides:Record<string,string|number|undefined>={}){await page.evaluate(({frame,count,overrides})=>(window as unknown as {reviewFq:Controls}).reviewFq.mount(frame,count,overrides),{frame,count,overrides});}
async function unmount(page:Page){await page.evaluate(()=>(window as unknown as {reviewFq:Controls}).reviewFq.unmount());await expect(page.locator('section[data-canvas-status]')).toHaveCount(0);}
async function fixture(page:Page,first:'normal'|'network'|'sri'='normal'){
 let requests=0;let held:Promise<void>|undefined;let release:(()=>void)|undefined;
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());if(u.hostname!=='127.0.0.1')return route.abort();
  if(u.pathname==='/review-fq-integrity')return route.fulfill({contentType:'text/html',body:'<!doctype html><html><body><main id="review-renderer"></main></body></html>'});
  if(u.pathname===asset.source){requests++;if(held)await held;if(requests===1&&first==='network')return route.abort('failed');return route.fulfill({contentType:'application/javascript',body:requests===1&&first==='sri'?Buffer.concat([original,Buffer.from('\n/* isolated altered transport */')]):original});}
  return route.abort();
 });
 await page.goto('/review-fq-integrity');await page.addScriptTag({content:bundle});
 return {requests:()=>requests,hold(){held=new Promise<void>(resolve=>{release=resolve;});},release(){release?.();held=undefined;},status:page.locator('section[data-canvas-status]'),script:page.locator(`script[data-help-math-canvas-asset="${id}"]`)};
}
async function foreign(page:Page,inert=false,digest:string=asset.sha256){
 await page.evaluate(({id,source,integrity,inert,digest})=>{const s=document.createElement('script');if(inert)s.type='application/x-review-inert';s.async=true;s.src=source;s.integrity=integrity;s.crossOrigin='anonymous';s.dataset.helpMathCanvasAsset=id;s.dataset.helpMathCanvasSha256=digest;s.onload=()=>Object.assign(window,{reviewForeignLoad:true});s.onerror=()=>Object.assign(window,{reviewForeignError:true});Object.assign(window,{reviewForeignScript:s,reviewForeignLoadHandler:s.onload,reviewForeignErrorHandler:s.onerror});document.head.appendChild(s);},{id,source,integrity,inert,digest});
}
for(const field of ['src','integrity','crossOrigin','digest'] as const){
 test(`FQ001 cached asset rejects a later mismatched ${field} binding without removing its script`,async({page})=>{
  const f=await fixture(page);await mount(page);await expect(f.status).toHaveAttribute('data-canvas-status','ready');await unmount(page);
  await page.evaluate(({id,field})=>{const s=document.querySelector<HTMLScriptElement>(`script[data-help-math-canvas-asset="${id}"]`)!;if(field==='digest')s.dataset.helpMathCanvasSha256='0'.repeat(64);else s[field]=field==='src'?'/foreign.js':field==='integrity'?'sha256-invalid':'use-credentials';},{id,field});
  await mount(page);await expect(f.status).toHaveAttribute('data-canvas-status','error');await expect(f.script).toHaveCount(1);expect(f.requests()).toBe(1);
 });
}
test('FQ001 shares a matching foreign pending request and preserves its load handler',async({page})=>{
 const f=await fixture(page);f.hold();await foreign(page);
 try{await expect.poll(f.requests).toBe(1);await mount(page);await expect(f.status).toHaveAttribute('data-canvas-status','loading');expect(await page.evaluate(()=>{const w=window as unknown as {reviewForeignScript:HTMLScriptElement;reviewForeignLoadHandler:unknown};return w.reviewForeignScript.onload===w.reviewForeignLoadHandler;})).toBe(true);f.release();await expect(f.status).toHaveAttribute('data-canvas-status','ready');expect(await page.evaluate(()=>(window as unknown as {reviewForeignLoad:boolean}).reviewForeignLoad)).toBe(true);expect(f.requests()).toBe(1);}finally{f.release();}
});
for(const event of ['error','load'] as const){
 test(`FQ001 foreign ${event} failure retains owner node and handlers`,async({page})=>{
  const f=await fixture(page);await foreign(page,true);await mount(page);await expect(f.status).toHaveAttribute('data-canvas-status','loading');
  await page.evaluate(event=>(window as unknown as {reviewForeignScript:HTMLScriptElement}).reviewForeignScript.dispatchEvent(new Event(event)),event);
  await expect(f.status).toHaveAttribute('data-canvas-status','error');await expect(f.script).toHaveCount(1);
  expect(await page.evaluate(()=>{const w=window as unknown as {reviewForeignScript:HTMLScriptElement;reviewForeignLoadHandler:unknown;reviewForeignErrorHandler:unknown};return w.reviewForeignScript.onload===w.reviewForeignLoadHandler&&w.reviewForeignScript.onerror===w.reviewForeignErrorHandler&&w.reviewForeignScript.isConnected;})).toBe(true);
 });
}
test('FQ001 an existing wrong digest marker fails closed without inserting a duplicate script',async({page})=>{
 const f=await fixture(page);await foreign(page,true,'0'.repeat(64));await mount(page);await expect(f.status).toHaveAttribute('data-canvas-status','error');expect(f.requests()).toBe(0);await expect(f.script).toHaveCount(1);
});
for(const first of ['network','sri'] as const){
 test(`FQ001 owned ${first} failure is removed and retried with exact preserved bytes`,async({page})=>{
  const f=await fixture(page,first);await mount(page);await expect(f.status).toHaveAttribute('data-canvas-status','error');await expect(f.script).toHaveCount(0);await unmount(page);await mount(page);await expect(f.status).toHaveAttribute('data-canvas-status','ready');expect(f.requests()).toBe(2);await expect(f.script).toHaveAttribute('integrity',integrity);
 });
}
test('FQ001 simultaneous instances share one authenticated original asset',async({page})=>{
 const f=await fixture(page);await mount(page,1,2);await expect(f.status).toHaveCount(2);for(const s of await f.status.all())await expect(s).toHaveAttribute('data-canvas-status','ready');expect(f.requests()).toBe(1);await expect(f.script).toHaveCount(1);
});
test('FQ001 successful remount retains authenticated cache and acceptance-neutral state',async({page})=>{
 const f=await fixture(page);await mount(page);await expect(f.status).toHaveAttribute('data-canvas-status','ready');await unmount(page);await mount(page,52);await expect(f.status).toHaveAttribute('data-canvas-status','ready');expect(f.requests()).toBe(1);await expect(page.locator('canvas')).toHaveAttribute('data-flash-frame','52');await expect(f.status).toHaveAttribute('data-owner-accepted','false');await expect(f.status).toHaveAttribute('data-interactive-controls-enabled','false');
});
test('FQ001 verified cached asset remains usable after its owned script is detached',async({page})=>{
 const f=await fixture(page);await mount(page);await expect(f.status).toHaveAttribute('data-canvas-status','ready');await unmount(page);await f.script.evaluate(s=>s.remove());await mount(page);await expect(f.status).toHaveAttribute('data-canvas-status','ready');expect(f.requests()).toBe(1);
});
test('FQ001 delayed original script cannot complete an unmounted renderer',async({page})=>{
 const f=await fixture(page);f.hold();await mount(page);await expect.poll(f.requests).toBe(1);await expect(f.status).toHaveAttribute('data-canvas-status','loading');await unmount(page);f.release();await expect.poll(()=>page.evaluate(id=>Boolean((window as unknown as {HELP_MATH_CANVAS_ASSETS?:Record<string,unknown>}).HELP_MATH_CANVAS_ASSETS?.[id]),id)).toBe(true);await expect(f.status).toHaveCount(0);await mount(page);await expect(f.status).toHaveAttribute('data-canvas-status','ready');expect(f.requests()).toBe(1);
});
test('FQ001 an interrupted pending frame resolves only the current frame',async({page})=>{
 const f=await fixture(page);f.hold();await mount(page);await expect.poll(f.requests).toBe(1);await page.evaluate(()=>(window as unknown as {reviewFq:Controls}).reviewFq.update(2));f.release();await expect(f.status).toHaveAttribute('data-canvas-status','ready');await expect(page.locator('canvas')).toHaveAttribute('data-flash-frame','2');expect(f.requests()).toBe(1);
});
test('FQ001 unsupported source paths remain blocked without loading its asset',async({page})=>{
 const f=await fixture(page);for(const [frame,overrides] of [[1,{lang:'es'}],[1,{frameDomain:'root'}],[1,{frameDomain:'sprite-100'}],[1,{scenario:'unsupported'}],[0,{}],[53,{}]] as const){await mount(page,frame,1,overrides);await expect(f.status).toHaveAttribute('data-canvas-status','blocked');expect(f.requests()).toBe(0);await unmount(page);}
});
test.afterEach(async({},info)=>{const moduleSha256=createHash('sha256').update(await readFile(`${root}packages/demos/src/modules/${id}.tsx`)).digest('hex');await info.attach('fq001-inputs',{body:JSON.stringify({moduleSha256,timelineSha256:createHash('sha256').update(await readFile(`${root}packages/demos/src/timelines/${id}.ts`)).digest('hex'),assetSha256:asset.sha256,bundleSha256:createHash('sha256').update(bundle).digest('hex'),scope:'Maintained renderer and unchanged preserved CanvasJS under realChrome SRI, nativeCanvas and controlled local HTTP/DOM scheduling. Foreign failure events are explicitly synthetic; no Flash-runtime fidelity/production availability/device/Owner claim.'}),contentType:'application/json'});});
