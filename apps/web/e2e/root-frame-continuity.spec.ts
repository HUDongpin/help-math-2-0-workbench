import {expect,test,type Page} from '@playwright/test';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const require=createRequire(import.meta.url);
const {buildSync}=createRequire(require.resolve('tsx/package.json'))('esbuild');
const project=fileURLToPath(new URL('../../../',import.meta.url));
const entry=fileURLToPath(new URL('./fixtures/root-frame-renderer.tsx',import.meta.url));
const bundle:string=buildSync({entryPoints:[entry],bundle:true,write:false,platform:'browser',format:'iife',define:{'process.env.NODE_ENV':'"production"'}}).outputFiles[0].text;
async function fixture(page:Page){
 let release:(()=>void)|undefined;let held:Promise<void>|undefined;let firstRequested=false;
 const images=await Promise.all([1,7].map(n=>readFile(`${project}public/flash-assets/courses/course-g04-l01-ir-001/root-standalone/frame-000${n}.png`)));
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());if(!['127.0.0.1','localhost'].includes(u.hostname))return route.abort();
  if(u.pathname==='/review-root-frame')return route.fulfill({contentType:'text/html',body:'<!doctype html><main id="review-renderer"></main>'});
  const n=u.pathname.match(/\/root-standalone\/frame-000([17])\.png$/)?.[1];
  if(n){if(n==='1'){firstRequested=true;if(held)await held;}return route.fulfill({contentType:'image/png',body:images[n==='1'?0:1]});}
  return route.abort();
 });
 await page.goto('/review-root-frame');
 await page.evaluate(()=>{Object.assign(window,{reviewRootPaints:[]});const native=CanvasRenderingContext2D.prototype.drawImage;Object.assign(CanvasRenderingContext2D.prototype,{drawImage(this:CanvasRenderingContext2D,...args:unknown[]){(window as unknown as {reviewRootPaints:boolean[]}).reviewRootPaints.push(this.canvas.isConnected);return Reflect.apply(native,this,args);}});});
 await page.addScriptTag({content:bundle});
 return {hold(){held=new Promise<void>(resolve=>{release=resolve;});},release(){release?.();held=undefined;},requested:()=>firstRequested,hashes:images.map(x=>createHash('sha256').update(x).digest('hex'))};
}
async function render(page:Page,frame:number){await page.evaluate(frame=>(window as unknown as {reviewRootFrame:{render:(frame:number)=>void}}).reviewRootFrame.render(frame),frame);}
async function settleImages(page:Page){await page.evaluate(()=>new Promise<void>(resolve=>{const old=new Image();old.onload=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()));old.src='/flash-assets/courses/course-g04-l01-ir-001/root-standalone/frame-0001.png';}));}
const canvas=(page:Page)=>page.locator('canvas').first();
test('G4L1IR late previous root image never overwrites a newer ready frame',async({page},info)=>{
 const f=await fixture(page);f.hold();
 try {
  await render(page,1);await expect.poll(f.requested).toBe(true);await render(page,7);await expect(canvas(page)).toHaveAttribute('data-flash-frame','7');await expect(page.locator('.faithful-stage-wrap')).toHaveAttribute('data-canvas-status','ready');await expect.poll(()=>page.evaluate(()=>(window as unknown as {reviewRootPaints:boolean[]}).reviewRootPaints.length)).toBe(1);
  const pixels=await canvas(page).evaluate(c=>Array.from((c as HTMLCanvasElement).getContext('2d')!.getImageData(0,0,800,600).data).reduce((sum,x)=>((sum*31+x)>>>0),0));
  f.release();await settleImages(page);
  await expect(canvas(page)).toHaveAttribute('data-flash-frame','7');
  expect(await canvas(page).evaluate(c=>Array.from((c as HTMLCanvasElement).getContext('2d')!.getImageData(0,0,800,600).data).reduce((sum,x)=>((sum*31+x)>>>0),0))).toBe(pixels);
  await info.attach('root-frame-inputs',{body:JSON.stringify({moduleSha256:createHash('sha256').update(await readFile(`${project}packages/demos/src/modules/course-g04-l01-ir-001.tsx`)).digest('hex'),imageSha256:f.hashes,bundleSha256:createHash('sha256').update(bundle).digest('hex'),scope:'Actual maintained renderer and unchanged local source PNG bytes; controlled request timing/realChrome decoding+Canvas. This checks continuity, not original-runtime pixel fidelity or production availability.'}),contentType:'application/json'});
 } finally {f.release();}
});
test('G4L1IR cancelled root image does not paint a detached canvas',async({page})=>{
 const f=await fixture(page);f.hold();
 try {
  await render(page,1);await expect.poll(f.requested).toBe(true);const old=await canvas(page).elementHandle();
  await page.evaluate(()=>(window as unknown as {reviewRootFrame:{unmount:()=>void}}).reviewRootFrame.unmount());await expect(canvas(page)).toHaveCount(0);f.release();await settleImages(page);
  expect(await page.evaluate(()=>(window as unknown as {reviewRootPaints:boolean[]}).reviewRootPaints)).toEqual([]);
  expect(await old!.evaluate(c=>Array.from((c as HTMLCanvasElement).getContext('2d')!.getImageData(0,0,800,600).data).every(x=>x===0))).toBe(true);
 } finally {f.release();}
});
test('G4L1IR ordinary root frames and cached return retain their requested identities',async({page})=>{
 const f=await fixture(page);
 for(const [i,n] of [1,7,1].entries()){await render(page,n);await expect.poll(()=>page.evaluate(()=>(window as unknown as {reviewRootPaints:boolean[]}).reviewRootPaints.length)).toBe(i+1);await expect(canvas(page)).toHaveAttribute('data-flash-frame',String(n));await expect(page.locator('.faithful-stage-wrap')).toHaveAttribute('data-canvas-status','ready');}
 f.release();
});
