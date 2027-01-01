import {test,expect,type Page} from '@playwright/test';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../../../',import.meta.url));
const require=createRequire(import.meta.url);const {buildSync}=createRequire(require.resolve('tsx/package.json'))('esbuild');
const bundle=buildSync({entryPoints:[fileURLToPath(new URL('./fixtures/less-reviewed-glossary.tsx',import.meta.url))],bundle:true,write:false,format:'iife',platform:'browser',define:{'process.env.NODE_ENV':'"production"'}}).outputFiles[0].text;
const inputs=['packages/demos/src/modules/course-g03-l02-rw-002.tsx','packages/demos/src/timelines/course-g03-l02-rw-002.ts','packages/demos/src/modules/course-g04-l03-source-glossary-candidate.tsx','packages/demos/src/timelines/course-g04-l03-source-glossary-interaction.ts','packages/demos/src/source-static-canvas-candidate.tsx'];
const served=new Map<string,string>();
const hash=(bytes:Uint8Array|string)=>createHash('sha256').update(bytes).digest('hex');
async function fixture(page:Page){
 served.clear();await page.route('**/*',async route=>{
  const u=new URL(route.request().url());if(u.hostname!=='127.0.0.1')return route.abort();
  if(u.pathname==='/__review-glossary')return route.fulfill({contentType:'text/html',body:'<!doctype html><html><body><main id="review-glossary"></main></body></html>'});
  if(u.pathname.startsWith('/flash-assets/courses/course-g03-l02-rw-002/')&&/\.(js|png|svg)$/.test(u.pathname)){
   const bytes=await readFile(root+'apps/web/public'+u.pathname);served.set(u.pathname,hash(bytes));
   return route.fulfill({contentType:u.pathname.endsWith('.js')?'application/javascript':u.pathname.endsWith('.png')?'image/png':'image/svg+xml',body:bytes});
  }
  return route.abort();
 });await page.goto('/__review-glossary');await page.addScriptTag({content:bundle});
 await page.evaluate(()=>(window as unknown as {reviewGlossary:{mount:()=>void}}).reviewGlossary.mount());
 await expect(page.locator('[data-canvas-status]')).toHaveAttribute('data-canvas-status','ready');
}
type ConfigurationChange=Partial<{frame:number;lang:'en'|'es';host:boolean;capture:boolean;frameDomain:string}>;
async function configure(page:Page,value:ConfigurationChange){await page.evaluate(value=>(window as unknown as {reviewGlossary:{configure:(value:ConfigurationChange)=>void}}).reviewGlossary.configure(value),value);}
test('G3 L2 RW002 native drawing binds the exact English Number window and its modern host request',async({page})=>{
 await fixture(page);const term=page.getByRole('button',{name:'Number',exact:true});await expect(term).toBeEnabled();
 await term.focus();await page.keyboard.press('a');expect(await page.evaluate(()=>(window as unknown as {reviewGlossary:{requests:unknown[]}}).reviewGlossary.requests.length)).toBe(0);
 await page.keyboard.press('Enter');expect(await page.evaluate(()=>(window as unknown as {reviewGlossary:{requests:unknown[]}}).reviewGlossary.requests)).toEqual([{request:{type:'open-keyterm',entryId:'en-0423-3bcf1a5c2467',sourceAnimationId:'course-g03-l02-rw-002',playbackDisposition:'source-stop-timeline-and-audio-until-explicit-resume'},triggerOwnsButton:true}]);
 await configure(page,{frame:1056});await expect(term).toBeEnabled();await term.click();
 expect(await page.evaluate(()=>(window as unknown as {reviewGlossary:{requests:unknown[]}}).reviewGlossary.requests.length)).toBe(2);
 for(const frame of [1057,731]){await configure(page,{frame});await expect(term).toHaveCount(0);}
 await configure(page,{frame:732});await expect(term).toBeEnabled();await expect(page.locator('audio')).toHaveCount(0);
});
test('G3 L2 RW002 narrow companion and unsupported host, language and capture states keep their boundaries',async({page})=>{
 await page.setViewportSize({width:390,height:844});await fixture(page);
 const term=page.getByRole('button',{name:'Number',exact:true});await expect(page.locator('#review-companion button')).toHaveCount(1);
 await configure(page,{host:false});await expect(term).toBeDisabled();await term.dispatchEvent('click');
 expect(await page.evaluate(()=>(window as unknown as {reviewGlossary:{requests:unknown[]}}).reviewGlossary.requests.length)).toBe(0);
 for(const change of [{host:true,lang:'es'},{lang:'en',capture:true},{capture:false,frameDomain:'root'}] as const){
  await configure(page,change);await expect(term).toHaveCount(0);
 }
 await configure(page,{frameDomain:'sprite-284'});await expect(term).toBeEnabled();
 await page.evaluate(()=>(window as unknown as {reviewGlossary:{unmount:()=>void}}).reviewGlossary.unmount());await expect(term).toHaveCount(0);
});
test.afterEach(async({},info)=>{
 const sha256=Object.fromEntries(await Promise.all(inputs.map(async n=>[n,hash(await readFile(root+n))])));
 await info.attach('less-reviewed-glossary-inputs',{body:JSON.stringify({sha256,servedAssetSha256:Object.fromEntries(served),bundleSha256:hash(bundle),scope:'Maintained G3L2RW002 drawing adapter and exact native Canvas script/asset bytes, keyboard/click and narrow desktop emulation. Controlled host callback records typed intent only; unresolved lesson-vs-grade-wide/source behavior, Spanish, audio/listening, physical device, source fidelity, release and Owner acceptance stay unverified.'}),contentType:'application/json'});
});
