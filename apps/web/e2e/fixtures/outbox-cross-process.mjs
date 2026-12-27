import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

export async function runOutboxCrossProcessSchedule(browser, schedule) {
const require=createRequire(import.meta.url);
const {buildSync}=createRequire(require.resolve('tsx/package.json'))('esbuild');
const source=fileURLToPath(new URL('../../lib/learning-event-outbox.ts',import.meta.url));
const schema=fileURLToPath(new URL('../../lib/learning-event-schema.ts',import.meta.url));
const result=buildSync({stdin:{contents:`import * as outbox from ${JSON.stringify(source)};import {learningEventSchema} from ${JSON.stringify(schema)};window.review={...outbox,learningEventSchema};`,resolveDir:fileURLToPath(new URL('../..',import.meta.url))},bundle:true,write:false,platform:'browser',format:'iife',define:{'process.env.NODE_ENV':'"production"'}});
const bundle=result.outputFiles[0].contents;
let barrierResponse;let enteredResolve;
const entered=new Promise(resolve=>enteredResolve=resolve);
const server=createServer((req,res)=>{
 if(req.url==='/bundle.js'){res.writeHead(200,{'Content-Type':'application/javascript'});res.end(bundle);}
 else if(req.url==='/pause-drain'){barrierResponse=res;enteredResolve();}
 else {res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});res.end('<!doctype html><title>Isolated outbox generation</title><script src="/bundle.js"></script>');}
});
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
const port=server.address().port;const origin=`http://127.0.0.1:${port}`;
const context=await browser.newContext();
const trace=[];const cdp=await browser.newBrowserCDPSession();cdp.on('Tracing.dataCollected',p=>trace.push(...p.value));
const traceComplete=new Promise(resolve=>cdp.once('Tracing.tracingComplete',resolve));
await cdp.send('Tracing.start',{categories:'blink.user_timing,__metadata',transferMode:'ReportEvents'});
const rows=[];
try {
 const current=await context.newPage(),older=await context.newPage();
 await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
 await current.goto(origin+'/current');await older.goto(origin+'/older');
 for(const [page,mark] of [[current,'review-current-process'],[older,'review-older-process']])await page.evaluate(mark=>performance.mark(mark),mark);
 const setup={now:Date.parse('2026-08-14T01:02:03Z'),A:'11111111-1111-4111-8111-111111111111',B:'33333333-3333-4333-8333-333333333333'};
 for(const page of [current,older])await page.evaluate(setup=>{
  const api=window.review;Object.assign(window,{reviewSetup:setup});
  window.reviewEvent=id=>api.learningEventSchema.parse({schemaVersion:1,eventId:id,sessionId:'22222222-2222-4222-8222-222222222222',sequence:1,occurredAt:'2026-08-14T01:02:03Z',type:'lesson.initialized',releaseId:'lesson-g04-l03-negative-numbers',locale:'en',presentation:'modern-wide',mode:'study'});
 },setup);
 if(schedule==='concurrent') {
 await current.evaluate(()=>{
  const {now,A}=window.reviewSetup;const api=window.review;localStorage.clear();localStorage.setItem('unrelated','keep');
  const initial=api.enqueueLearningEvent([],window.reviewEvent(A),now);localStorage.setItem(api.LEARNING_EVENT_OUTBOX_STORAGE_KEY,api.serializeLearningEventOutbox(initial));localStorage.setItem(api.LEARNING_EVENT_OUTBOX_STORAGE_KEY+':legacy-ack:'+A,'1');
 });
 await older.evaluate(()=>{window.oldSnapshot=JSON.parse(localStorage.getItem(window.review.LEARNING_EVENT_OUTBOX_STORAGE_KEY)).records;});
 const drain=current.evaluate(()=>{
  let held=false;const native=localStorage;const wrapped={get length(){return native.length;},key:i=>native.key(i),setItem:(k,v)=>native.setItem(k,v),removeItem:k=>native.removeItem(k),getItem:k=>{
   const value=native.getItem(k);if(k.includes(':legacy-ack:')&&!held){held=true;performance.mark('review-current-drain-barrier');const xhr=new XMLHttpRequest();xhr.open('GET','/pause-drain',false);xhr.send();}return value;
  }};
  return window.review.loadLearningEventOutbox(wrapped,window.reviewSetup.now).map(r=>r.event.eventId);
 });
 await Promise.race([entered,new Promise((_,reject)=>setTimeout(()=>reject(new Error('Current process did not reach barrier')),15000))]);
 const afterOldCommit=await older.evaluate(()=>{
  const {now,B}=window.reviewSetup;const api=window.review;const next=api.enqueueLearningEvent(window.oldSnapshot,window.reviewEvent(B),now);
  performance.mark('review-older-array-commit');localStorage.setItem(api.LEARNING_EVENT_OUTBOX_STORAGE_KEY,api.serializeLearningEventOutbox(next));return JSON.parse(localStorage.getItem(api.LEARNING_EVENT_OUTBOX_STORAGE_KEY)).records.map(r=>r.event.eventId);
 });
 barrierResponse.writeHead(204);barrierResponse.end();await drain;
 const afterDrain=await older.evaluate(()=>({raw:localStorage.getItem(window.review.LEARNING_EVENT_OUTBOX_STORAGE_KEY),pending:window.review.loadLearningEventOutbox(localStorage,window.reviewSetup.now).map(r=>r.event.eventId),unrelated:localStorage.getItem('unrelated')}));
 rows.push({case:'legacy B commit while current drain is paused',afterOldCommit,afterDrain,newUUIDSurvives:afterDrain.pending.includes(setup.B)});
 } else {
 await current.evaluate(()=>{
  const {now,A}=window.reviewSetup;const api=window.review;localStorage.clear();localStorage.setItem(api.LEARNING_EVENT_OUTBOX_STORAGE_KEY,api.serializeLearningEventOutbox(api.enqueueLearningEvent([],window.reviewEvent(A),now)));
 });
 await older.evaluate(()=>{window.oldSnapshot=JSON.parse(localStorage.getItem(window.review.LEARNING_EVENT_OUTBOX_STORAGE_KEY)).records;});
 await current.evaluate(()=>{const {now,A}=window.reviewSetup;window.review.settleLearningEventOutbox(localStorage,[{eventId:A,status:'stored'}],now);performance.mark('review-current-ack-commit');});
 await older.evaluate(()=>{const {now,B}=window.reviewSetup;const api=window.review;localStorage.setItem(api.LEARNING_EVENT_OUTBOX_STORAGE_KEY,api.serializeLearningEventOutbox(api.enqueueLearningEvent(window.oldSnapshot,window.reviewEvent(B),now)));performance.mark('review-older-stale-rewrite');});
 const afterRewrite=await current.evaluate(()=>window.review.loadLearningEventOutbox(localStorage,window.reviewSetup.now).map(r=>r.event.eventId));
 rows.push({case:'stale old array rewrite after current acknowledgement',pending:afterRewrite,acknowledgedUUIDRevived:afterRewrite.includes(setup.A),newUUIDSurvives:afterRewrite.includes(setup.B)});
 }
 await cdp.send('Tracing.end');await traceComplete;
 const marks=trace.filter(x=>x.name.startsWith('review-')).map(({name,pid,tid,ts})=>({name,pid,tid,ts}));
 const currentPid=marks.find(x=>x.name==='review-current-process')?.pid,olderPid=marks.find(x=>x.name==='review-older-process')?.pid;
 if(!currentPid||!olderPid||currentPid===olderPid)throw new Error('Distinct page renderer processes not established: '+JSON.stringify(marks));
 const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
 const receipt={schedule,checkedAt:new Date().toISOString(),browserVersion:browser.version(),origin,rendererPids:{current:currentPid,older:olderPid},distinctRendererProcesses:true,sourceSha256:hash(await readFile(source)),bundleSha256:hash(bundle),marks,rows,controlledTiming:'Current source forwards real localStorage operations through a synchronous loopback XHR barrier after a captured ACK read. The older renderer commits a real legacy array; data and outcomes are actual shared Chrome storage. Synthetic events only; no services or production storage.'};
 return {receipt,trace};
} finally {
 if(barrierResponse&&!barrierResponse.writableEnded)barrierResponse.end();
 await context.close();await cdp.detach();await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});
}
}
