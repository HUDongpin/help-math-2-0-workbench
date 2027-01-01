import {expect,test} from '@playwright/test';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../../',import.meta.url));
const audio='/flash-assets/courses/course-g05-l04-fq-audio/audio/EA/Q1.mp3';
const digest='053d62e5c473ec8102ba1ba56f9e5a396820345ca742ee46e3bfde72a3e3e0f3';
const admitted=`${audio}?sha256=${digest}`;
for(const query of ['',`?sha256=${'0'.repeat(64)}`,`?sha256=${digest}&sha256=${digest}`,`?sha256=${digest}&review=1`]){
 test(`controlled audio denies inadmissible query ${query||'(missing)'}`,async({request})=>{
  const good=await request.get(admitted);expect(good.status()).toBe(200);expect(good.headers()['cache-control']).toContain('no-store');
  const bad=await request.get(audio+query);expect(bad.status()).toBe(404);expect((await bad.body()).equals(await good.body())).toBe(false);
  const returned=await request.get(admitted);expect(returned.status()).toBe(200);expect(createHash('sha256').update(await returned.body()).digest('hex')).toBe(digest);
 });
}
test('controlled source audio HTTP ranges return exact bytes and invalid ranges do not poison later reads',async({request})=>{
 const bytes=await readFile(`${root}apps/web/server-assets/flash-assets/courses/course-g05-l04-fq-audio/audio/EA/Q1.mp3`);expect(createHash('sha256').update(bytes).digest('hex')).toBe(digest);
 for(const [range,start,end] of [['bytes=0-30',0,30],['bytes=-31',bytes.length-31,bytes.length-1],['bytes=99460-',99460,bytes.length-1]] as const){
  const response=await request.get(admitted,{headers:{Range:range}});expect(response.status()).toBe(206);expect(response.headers()['content-range']).toBe(`bytes ${start}-${end}/${bytes.length}`);expect(await response.body()).toEqual(bytes.subarray(start,end+1));expect(response.headers()['cache-control']).toContain('no-store');
 }
 const invalid=await request.get(admitted,{headers:{Range:'bytes=99473-'}});expect(invalid.status()).toBe(416);expect(invalid.headers()['content-range']).toBe('bytes */99473');
 const response=await request.get(admitted);expect(response.status()).toBe(200);expect(await response.body()).toEqual(bytes);
});
test('engineering review sprite stays unavailable in production despite local candidate flag and synthetic credentials',async({request})=>{
 const response=await request.get('/flash-assets/courses/course-g03-l06-fq-002-review/canvas-renderer.js',{headers:{Cookie:'__session=synthetic-review-invalid',Authorization:'Bearer synthetic-review-invalid'}});
 expect(response.status()).toBe(404);expect(await response.text()).not.toContain('HELP_MATH_CANVAS_ASSETS');
});
