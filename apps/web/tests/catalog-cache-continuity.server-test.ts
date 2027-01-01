import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {getCatalog,publishedAnimations,type AnimationCatalog} from '../lib/catalog';

async function fixture(manifest:string|undefined,run:()=>void) {
 const root=await mkdtemp(path.join(tmpdir(),'helpmath-cache-continuity-'));
 const cwd=process.cwd();const file=(name:string)=>path.join(root,'catalog',name);
 const marker='sha256:'+'0'.repeat(64);const assetId='swf-'+'a'.repeat(64);
 try {
  await mkdir(path.join(root,'catalog'));
  await writeFile(file('animations.json'),JSON.stringify({schemaVersion:1,animations:[{animationId:'isolated-page',assetId,source:{path:'isolated.swf'},classification:{collection:'course',grade:3,lesson:7},flags:{referenced:true}}]}));
  await writeFile(file('missing-references.json'),JSON.stringify({course:[],keyterm:[]}));
  await writeFile(file('completion-ledger.json'),JSON.stringify({schemaVersion:1,generatedMarker:marker,entries:[{animationId:'isolated-page',assetId,workspace:'isolated',manifestSha256:'1'.repeat(64),route:'/isolated',registryModule:'isolated',validation:{mode:'strict',generatedMarker:marker}}],diagnostics:[],summary:{strictComplete:1}}));
  if(manifest!==undefined)await writeFile(file('lesson-releases.json'),manifest);
  process.chdir(root);run();
 } finally {process.chdir(cwd);await rm(root,{recursive:true,force:true});}
}
function seedEarlierCacheShape() {
 const cache=(globalThis as typeof globalThis & {__helpMathCatalogCache:{value:AnimationCatalog;inputIdentity:string;version?:number}}).__helpMathCatalogCache;
 const earlier={...cache.value,publication:{...cache.value.publication}};
 delete earlier.publication.releaseManifestValid;
 cache.value=earlier;delete cache.version;
 return earlier;
}
for(const [label,manifest] of [['missing',undefined],['malformed','{']] as const) {
 test(`persistent earlier cache with ${label} definitions cannot bypass the current publication guard`,async()=>fixture(manifest,()=>{
  getCatalog();const earlier=seedEarlierCacheShape();
  const current=getCatalog();assert.equal(publishedAnimations(current).length,0);
  assert.equal(current.publication.releaseManifestValid,false);assert.notEqual(current,earlier);
  assert.equal(getCatalog(),current);
 }));
}
test('earlier cache refresh preserves valid unrelated publication and current cache reuse',async()=>fixture(JSON.stringify({schemaVersion:1,releases:[]}),()=>{
 getCatalog();const earlier=seedEarlierCacheShape();const current=getCatalog();
 assert.notEqual(current,earlier);assert.equal(current.publication.releaseManifestValid,true);
 assert.equal(publishedAnimations(current).length,1);assert.equal(getCatalog(),current);
}));
