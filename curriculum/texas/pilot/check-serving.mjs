// Verify the actual loopback server, optionally with a second copy started
// without the pilot flag. No external URLs, accounts, cookies or learner data.
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {parseArgs} from 'node:util';

const {values: {origin,off}}=parseArgs({options:{origin:{type:'string'},off:{type:'string'}}});
const valid=url=>url && /^http:\/\/127\.0\.0\.1:\d+$/.test(url) && new URL(url).origin===url;
assert(valid(origin) && (!off || (off!==origin&&valid(off))));
const pilot=JSON.parse(readFileSync(new URL('runtime.json',import.meta.url)));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const get=(base,path,opts={})=>fetch(base+path,{redirect:'error',...opts});
const audio='/api/texas-pilot/audio/';
const proof={origin,off,revision:pilot.revision,started:new Date().toISOString(),
  verified:[],ranges:[],disabled:[]};
for(const [clip,track] of Object.entries(pilot.tracks)) {
  const path=audio+track.name;
  const response=await get(origin,path);
  assert.equal(response.status,200,clip);
  for(const [key,value]of Object.entries({'accept-ranges':'bytes','content-type':'audio/mpeg',
    'content-length':String(track.bytes),'x-content-type-options':'nosniff'})){
    assert.equal(response.headers.get(key),value,clip+' '+key);
  }
  assert.match(response.headers.get('cache-control'),/no-store/);
  assert.match(response.headers.get('x-robots-tag'),/noindex/);
  const body=Buffer.from(await response.arrayBuffer());
  assert.equal(sha(body),track.sha256,clip);
  proof.verified.push({clip,sha256:track.sha256,bytes:body.length});
  if(!clip.endsWith('/lab'))continue;
  const head=await get(origin,path,{method:'HEAD'});
  assert.equal(head.status,200);
  assert.equal(head.headers.get('content-length'),String(body.length));
  assert.equal((await head.arrayBuffer()).byteLength,0);
  const size=body.length;
  for(const [range,start,end] of [['0-1',0,1],['-40',size-40,size-1],['17-',17,size-1],
    ['100-'+size,100,size-1],['80-5'],[size+'-'],['0-1,3-9']]){
    const res=await get(origin,path,{headers:{range:'bytes='+range}});
    if(start===undefined) {
      assert.equal(res.status,416);
      assert.equal(res.headers.get('content-range'),'bytes */'+size);
      assert.equal((await res.arrayBuffer()).byteLength,0);
    }else{
      assert.equal(res.status,206);
      assert.equal(res.headers.get('content-range'),'bytes '+start+'-'+end+'/'+size);
      assert.deepEqual(Buffer.from(await res.arrayBuffer()),body.subarray(start,end+1));
    }
    proof.ranges.push({clip,range,status:res.status});
  }
  if(off){
    const denied=await get(off,path);
    assert.equal(denied.status,404);
    assert.equal((await denied.arrayBuffer()).byteLength,0);
    proof.disabled.push({clip,status:denied.status});
  }
}
assert.equal(proof.verified.length,3236);
assert.equal(proof.ranges.length,3780);
for(const name of ['en-000000000000000000000000.mp3','unused.mp3']){
  const denied=await get(origin,audio+name);
  assert.equal(denied.status,404);
  assert.equal((await denied.arrayBuffer()).byteLength,0);
}
if(off)for(const locale of ['/','/es']){
  const expansion=pilot.topics.filter(t=>t.lab==='investigation');
  assert.equal(expansion.length,40);
  for(const query of [...expansion.flatMap(t=>['?role=teacher&screen=texas&pilot='+t.id,
      '?screen=galaxy&pilot='+t.id,'?screen=texas-lesson&pilot='+t.id]),'?role=teacher&screen=texas','?screen=galaxy&pilot=finance','?screen=texas-lesson&pilot=geometry','?screen=galaxy&pilot=place3',
      '?screen=texas-lesson&pilot=place4&step=4.2A&review=3.2B','?screen=galaxy&pilot=sums3',
      '?screen=texas-lesson&pilot=groups3&step=3.4D&review=3.4A','?screen=galaxy&pilot=divide3',
      '?screen=texas-lesson&pilot=measure3&step=3.7B&review=3.4A','?screen=galaxy&pilot=products4',
      '?screen=galaxy&pilot=decimals4','?role=teacher&screen=texas&pilot=decimals4',
      '?screen=texas-lesson&pilot=decimals4&step=4.2E','?screen=texas-lesson&pilot=decimals4&step=4.3G&review=3.7A',
      '?screen=galaxy&pilot=patterns4','?role=teacher&screen=texas&pilot=patterns4',
      '?screen=texas-lesson&pilot=patterns4&step=4.5A','?screen=texas-lesson&pilot=patterns4&step=4.5B&review=3.5E',
      '?screen=galaxy&pilot=time3','?role=teacher&screen=texas&pilot=charts3',
      '?screen=texas-lesson&pilot=time3&step=3.7C','?screen=texas-lesson&pilot=charts3&step=3.8A&review=3.4D',
      '?screen=galaxy&pilot=fractions3','?role=teacher&screen=texas&pilot=fractions3',
      '?screen=texas-lesson&pilot=fractions3&step=3.7A','?screen=texas-lesson&pilot=fractions3&step=3.3C&review=3.4H',
      '?screen=texas-lesson&pilot=angles4&step=4.7C','?screen=texas-lesson&pilot=geometry&step=4.5C&review=4.6D']){
    const path=locale+query;
    const r=await get(off,path);
    assert.equal(r.status,200,path);
    const html=await r.text();
    assert(!html.includes(pilot.revision)&&!html.includes('data-texas-nav')&&!html.includes(Object.values(pilot.tracks)[0].name));
    assert(html.includes('id="main-content"'));
    proof.disabled.push({path,status:r.status,defaultWorkspace:true});
  }
}
if(off)assert.equal(proof.disabled.length,836);
proof.ended=new Date().toISOString();
console.log(JSON.stringify(proof,null,2));
