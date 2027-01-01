// Passive same-element monitor for the Texas lesson media. Browser state is
// read only. Every playback and every answer is driven by a visible control.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {appendFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {chromium} from 'playwright';

export const digest = bytes => createHash('sha256').update(bytes).digest('hex');
export const pilot=JSON.parse(readFileSync(join(import.meta.dirname,'runtime.json')));
export const key=JSON.parse(readFileSync(join(import.meta.dirname,'expected-answers.json')));
export async function openRun({origin,out,lang,width=1440,height=960}) {
  const host=new URL(origin);
  assert(host.hostname==='127.0.0.1'&&host.protocol==='http:'&&host.origin===origin);
  assert(['en','es'].includes(lang));
  mkdirSync(out,{recursive:true});
  const log=join(out,'observations.jsonl');
  writeFileSync(log,'',{flag:'wx'});
  const note=(kind,details={})=>appendFileSync(log,JSON.stringify({...details,time:new Date().toISOString(),kind})+'\n');
  const browser=await chromium.launch({headless:true,ignoreDefaultArgs:['--mute-audio']});
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,
    locale:lang==='es'?'es-MX':'en-US',reducedMotion:'no-preference'});
  const page=await context.newPage();
  page.setDefaultTimeout(30000);
  const issues=[];
  const fault=(type,message)=>{issues.push({type,message});note('issue',{type,message});};
  page.on('pageerror',e=>fault('uncaught',String(e)));
  page.on('crash',()=>fault('browser-crash',page.url()));
  page.on('console',m=>{
    if(m.type()==='error')fault('console',m.text().slice(0,350));
    if(m.type()==='warning')note('warning',{message:m.text().slice(0,350)});
  });
  const requests=[];
  const components=new WeakMap();
  page.on('requestfailed',r=>{
    const failure=r.failure()?.errorText;
    const info=components.get(r);
    const headers=r.headers();
    const url=new URL(r.url());
    // Next may cancel speculative requests or close an RSC stream after a
    // successful component response. Record it separately; each demanded
    // destination must also render its exact state in the walk.
    if(failure==='net::ERR_ABORTED' && r.method()==='GET' && headers.rsc==='1' &&
        url.origin===origin && url.searchParams.has('_rsc') &&
        (headers['next-router-prefetch']==='1'||info?.status===200)){
      note('component-cancel',{url:r.url(),failure,prefetch:headers['next-router-prefetch']==='1',response:info??null});
      return;
    }
    fault('network',r.url()+' '+failure);
  });
  page.on('response',r=>{
    const u=new URL(r.url());
    if(r.headers()['content-type']?.startsWith('text/x-component'))
      components.set(r.request(),{status:r.status(),contentType:r.headers()['content-type']});
    if(u.origin!==origin || r.status()>=400)fault('response',r.status()+' '+u.href);
    if(!u.pathname.startsWith('/api/texas-pilot/audio/'))return;
    const headers=r.headers();
    const info={url:r.url(),status:r.status(),bytes:Number(headers['content-length']),range:headers['content-range']};
    requests.push(info);note('media-response',info);
  });
  await page.addInitScript(()=>{
    const media=new WeakMap();
    const monitor={ctx:null,get(el){return media.get(el)?.data??null;}};
    Object.defineProperty(window,'__pilotObservation',{value:monitor});
    const activate=()=>{
      monitor.ctx??=new AudioContext();
      if(monitor.ctx.state==='suspended')void monitor.ctx.resume();
    };
    document.addEventListener('pointerdown',activate,true);
    document.addEventListener('keydown',activate,true);
    // Capture an independent copy of the media stream. The element continues
    // playing through its normal output. No clock, gain or destination writes.
    const attach=el=>{
      if (!el?.matches?.('audio[data-texas-audio]')||media.has(el))return;
      const state={timeOrigin:performance.timeOrigin,url:el.currentSrc,events:[],samples:0,
        audible:0,peak:0,beats:[],rate:el.playbackRate,volume:el.volume,muted:el.muted};
      const entry={data:state};
      media.set(el,entry);
      try {
        const ctx=monitor.ctx;
        const stream=el.captureStream();
        const src=ctx.createMediaStreamSource(stream);
        const analyser=ctx.createAnalyser();
        analyser.fftSize=2048;
        src.connect(analyser);
        const buf=new Float32Array(analyser.fftSize);
        entry.release=()=>{
          clearInterval(entry.interval);
          src.disconnect();
          for(const track of stream.getTracks())track.stop();
        };
        const poll=()=>{
          if(!el.isConnected){entry.release();return;}
          if(el.paused||el.ended||el.muted||el.volume===0||ctx.state!=='running')return;
          analyser.getFloatTimeDomainData(buf);
          let power=0;
          for(const sample of buf)power+=sample*sample;
          const rms=Math.sqrt(power/buf.length);
          state.samples++;
          state.peak=Math.max(state.peak,rms);
          const stage=el.closest('[data-texas-stage]');
          const beat=Number(stage.dataset.beat);
          const part=state.beats[beat]??={index:beat,from:el.currentTime,to:0,peak:0,samples:0,
            transcript:stage.querySelector('[data-texas-cue]')?.textContent??null};
          part.to=el.currentTime;
          part.peak=Math.max(part.peak,rms);
          part.samples++;
          if(rms>.002)state.audible++;
        };
        entry.interval=setInterval(poll,45);
      } catch(e) { state.error=String(e); }
    };
    for(const name of ['play','playing','pause','ended','error','seeking','seeked','ratechange']) {
      document.addEventListener(name,event=>{
        const el=event.target;
        if(!el?.matches?.('audio[data-texas-audio]'))return;
        if(name==='playing')attach(el);
        const entry=media.get(el);
        if(!entry)return;
        entry.data.events.push({name,at:el.currentTime,wall:performance.now()});
        if(name==='ended'||name==='error')entry.release?.();
        if(name==='playing'&&entry.data.events.some(e=>e.name==='ended')) {
          media.delete(el);
          attach(el);
        }
      },true);
    }
  });
  const studio=origin+(lang==='es'?'/es':'/')+'?role=teacher&screen=texas';
  const get=selector=>page.locator(selector);
  const click=async selector=>{
    const stamp=Date.now();
    const el=get(selector);
    await el.waitFor({state:'visible'});
    assert.equal(await el.count(),1,selector);
    await el.click();
    if(Date.now()-stamp>1500)note('slow-control',{selector,elapsedMs:Date.now()-stamp});
  };
  const visible=async selector=>get(selector).waitFor({state:'visible'});
  const snap=async (file,selector)=>{
    const path=join(out,file+'.png');
    const bytes=selector ? await get(selector).screenshot({path}) : await page.screenshot({path,fullPage:true});
    assert(bytes.length>1800,'Unexpected empty image '+file);
    note('image',{file,sha256:digest(bytes),bytes:bytes.length});
    return digest(bytes);
  };
  const view=async name=>{
    const state=await page.evaluate(()=>{
      const el=document.querySelector('[data-texas-stage]')||document.querySelector('#main-content');
      return {width:innerWidth,height:innerHeight,dpr:devicePixelRatio,scrollWidth:document.documentElement.scrollWidth,
        lang:document.documentElement.lang,motion:matchMedia('(prefers-reduced-motion: reduce)').matches,
        href:location.href,timeOrigin:performance.timeOrigin,visible:document.visibilityState,
        stage:el?.dataset,box:el?.getBoundingClientRect().toJSON(),font:el&&getComputedStyle(el).fontFamily};
    });
    note('view',{name,...state});
    assert.equal(state.lang,lang);
    assert(state.scrollWidth<=state.width+1,'Page overflows horizontally on '+name+': '+JSON.stringify(state));
    assert.equal(state.visible,'visible');
  };
  const button=k=>'[data-responsive-focus-key="'+k+'"]:visible';
  const pause=button('pause'),replay=button('replay');
  const next='button[data-lesson-nav="action-next"]:visible';
  const sound=async (activity,{exercise=false,inspect=false,slug=''}={})=>{
    const track=pilot.tracks[activity.clip[lang==='es'?1:0]];
    const url=origin+'/api/texas-pilot/audio/'+track.name;
    const audio=get('audio[data-texas-audio]');
    const initial=await audio.evaluate(a=>({url:a.src,hash:a.dataset.texasAudio,origin:performance.timeOrigin,
      paused:a.paused,muted:a.muted,volume:a.volume,rate:a.playbackRate}));
    assert.equal(initial.url,url);
    assert.equal(initial.hash,track.sha256);
    assert(initial.paused&&!initial.muted&&initial.volume>0&&initial.rate===1);
    const started=Date.now();
    if(exercise){
      await click(pause);
      await page.waitForFunction(()=>{const el=document.querySelector('audio[data-texas-audio]');return el&&!el.paused&&el.currentTime>.43;});
      await click(pause);
      const time=await audio.evaluate(el=>el.currentTime);
      await page.waitForTimeout(300);
      const held=await audio.evaluate(el=>({time:el.currentTime,paused:el.paused}));
      assert(held.paused&&Math.abs(held.time-time)<.075,'Pause did not hold');
      await click(pause);
      await page.waitForFunction(prev=>document.querySelector('audio[data-texas-audio]')?.currentTime>prev+.25,time);
      const before=await audio.evaluate(el=>el.currentTime);
      await click(replay);
      await page.waitForFunction(()=>{const a=document.querySelector('audio[data-texas-audio]');return a&&!a.paused&&a.currentTime<.59;});
      const after=await audio.evaluate(el=>el.currentTime);
      assert(after<before,'Replay did not restart');
      note('transport',{slug,pauseTime:time,held,before,after});
    } else {
      await click(activity.cues?pause:'[data-texas-listen]');
    }
    if(inspect){
      await page.waitForFunction(()=>document.querySelector('[data-texas-stage]')?.dataset.beat==='1',null,{timeout:Math.ceil(track.starts[1]*1000)+8500});
      await page.waitForTimeout(500);
      await snap(slug+'-model','[data-texas-stage]');
    }
    await page.waitForFunction(()=>document.querySelector('[data-texas-stage]')?.dataset.audioEnded==='true',
      null,{timeout:Math.ceil(1000*track.duration+13500)});
    const observation=await audio.evaluate(el=>({
      signal:window.__pilotObservation.get(el),timeOrigin:performance.timeOrigin,
      time:el.currentTime,duration:el.duration,volume:el.volume,muted:el.muted,rate:el.playbackRate,
      ended:el.ended,src:el.currentSrc,
    }));
    const responses=requests.filter(r=>r.url===url);
    const elapsed=(Date.now()-started)/1000;
    note('audio',{slug,lang,expected:track,initial,observation,responses,elapsed});
    const {signal}=observation;
    assert(responses.some(r=>r.bytes===track.bytes && (r.status===200||r.range==='bytes 0-'+(track.bytes-1)+'/'+track.bytes)),
      'Incomplete media response '+slug);
    assert(observation.ended&&!observation.muted&&observation.volume>0&&observation.rate===1);
    assert(Math.abs(observation.duration-track.duration)<.15 && elapsed>=track.duration-.35,slug+' duration');
    assert.equal(observation.src,url);
    assert.equal(observation.timeOrigin,initial.origin);
    assert(signal&&!signal.error,signal?.error??'No captured signal '+slug);
    assert.equal(signal.timeOrigin,observation.timeOrigin);
    assert.equal(signal.url,url);
    assert(signal.peak>.005 && signal.audible>8 && signal.samples>=track.duration*6,
      'Audio signal insufficient '+JSON.stringify(signal));
    if(activity.cues) {
      assert.equal(signal.beats.length,3);
      for(const [k,part] of signal.beats.entries()){
        assert(part.peak>.002 && part.samples>3,'Silent or skipped cue '+slug);
        assert.equal(part.transcript,activity.cues[k][lang==='en'?0:1]);
      }
    }
    return elapsed;
  };
  note('opened',{browser:browser.version(),origin,lang,width,height,revision:pilot.revision});
  return {browser,context,page,lang,studio,get,click,visible,view,snap,note,button,next,sound,issues};
}
