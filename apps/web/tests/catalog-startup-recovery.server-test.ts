import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtemp,mkdir,writeFile,readFile,rename,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {getCatalog} from '../lib/catalog';

const serialize=(value:unknown)=>JSON.stringify(value,null,2)+'\n';
const hash=(value:string)=>createHash('sha256').update(value).digest('hex');
const animations=(title='Isolated first title')=>({schemaVersion:1,animations:[{animationId:'isolated-page',assetId:'swf-'+ 'a'.repeat(64),source:{path:'isolated.swf'},classification:{collection:'course',grade:3,lesson:1,titleDisplay:title},flags:{referenced:true}}]});
const completion=()=>({schemaVersion:1,generatedMarker:'sha256:'+'0'.repeat(64),entries:[],diagnostics:[],summary:{strictComplete:0}});
async function fixture(run:(root:string,file:(name:string)=>string)=>Promise<void>){
 const root=await mkdtemp(path.join(tmpdir(),'helpmath-catalog-startup-'));const cwd=process.cwd();const file=(name:string)=>path.join(root,'catalog',name);
 try{await mkdir(path.join(root,'catalog'),{recursive:true});await writeFile(file('animations.json'),serialize(animations()));await writeFile(file('completion-ledger.json'),serialize(completion()));await writeFile(file('missing-references.json'),serialize({course:[],keyterm:[]}));process.chdir(root);await run(root,file);}
 finally{process.chdir(cwd);await rm(root,{recursive:true,force:true});}
}
const unpublished=()=>{const catalog=getCatalog();assert.equal(catalog.origin,'generated');assert.ok(catalog.publication.releases.length>0);assert.ok(catalog.publication.releases.every(release=>!release.published));return catalog;};
test('catalog startup caches a valid complete parse and reloads changed animation input',async()=>fixture(async(_root,file)=>{
 const first=unpublished();assert.equal(getCatalog(),first);await writeFile(file('animations.json'),serialize(animations('Isolated changed title')));const second=unpublished();assert.notEqual(second,first);assert.equal(second.animations[0]?.classification.titleDisplay,'Isolated changed title');assert.equal(getCatalog(),second);
}));
test('malformed required animations never expose the prior cached value and recover after repair',async()=>fixture(async(_root,file)=>{
 const first=unpublished();for(const value of ['{',serialize({schemaVersion:2,animations:[]}),serialize({schemaVersion:1,animations:[{animationId:'same'},{animationId:'same'}]})]){await writeFile(file('animations.json'),value);assert.throws(getCatalog);assert.throws(getCatalog);}
 await writeFile(file('animations.json'),serialize(animations('Recovered animation')));const recovered=unpublished();assert.notEqual(recovered,first);assert.equal(recovered.animations[0]?.classification.titleDisplay,'Recovered animation');
}));
test('malformed completion JSON, summary and marker fail closed and recover without stale cache',async()=>fixture(async(_root,file)=>{
 const first=unpublished();for(const value of ['{',serialize({...completion(),summary:{strictComplete:1}}),serialize({...completion(),generatedMarker:'invalid'})]){await writeFile(file('completion-ledger.json'),value);assert.throws(getCatalog);assert.throws(getCatalog);}
 await writeFile(file('completion-ledger.json'),serialize(completion()));const recovered=unpublished();assert.notEqual(recovered,first);assert.equal(recovered.completionLedger.entries.length,0);
}));
test('missing required completion and missing-reference inputs throw until restored',async()=>fixture(async(_root,file)=>{
 unpublished();for(const name of ['completion-ledger.json','missing-references.json']){const before=await readFile(file(name));await rm(file(name));assert.throws(getCatalog);assert.throws(getCatalog);await writeFile(file(name),before);unpublished();}
}));
test('malformed missing-reference JSON does not persist a prior successful catalog',async()=>fixture(async(_root,file)=>{
 const first=unpublished();await writeFile(file('missing-references.json'),'{');assert.throws(getCatalog);await writeFile(file('missing-references.json'),serialize({course:[],keyterm:[{expectedPath:'missing.swf',occurrences:[{titleEnglish:'Recovered missing item'}]}]}));const recovered=unpublished();assert.notEqual(recovered,first);assert.equal(recovered.missingReferences.length,1);
}));
test('optional release files report absence or malformed bytes and recover without publication',async()=>fixture(async(_root,file)=>{
 let catalog=unpublished();assert.match(catalog.publication.diagnostics.join('\n'),/manifest unavailable/);
 for(const name of ['lesson-releases.json','lesson-release-ledger.json'])await writeFile(file(name),'{');catalog=unpublished();assert.match(catalog.publication.diagnostics.join('\n'),/manifest unavailable/);assert.match(catalog.publication.diagnostics.join('\n'),/ledger unavailable/);
 const manifest=serialize({schemaVersion:1,releases:[]});await writeFile(file('lesson-releases.json'),manifest);const completionBytes=await readFile(file('completion-ledger.json'),'utf8');const base={schemaVersion:1,sources:{lessonReleases:{path:'catalog/lesson-releases.json',bytes:Buffer.byteLength(manifest),sha256:hash(manifest)},completionLedger:{path:'catalog/completion-ledger.json',bytes:Buffer.byteLength(completionBytes),sha256:hash(completionBytes),generatedMarker:completion().generatedMarker}},releases:[]};const ledger={...base,generatedMarker:'sha256:'+hash(serialize(base))};await writeFile(file('lesson-release-ledger.json'),serialize(ledger));catalog=unpublished();assert.doesNotMatch(catalog.publication.diagnostics.join('\n'),/unavailable|stale or malformed/);assert.equal(catalog.publication.artifactSha256.releaseManifest,hash(manifest));assert.equal(catalog.publication.artifactSha256.releaseLedger,hash(serialize(ledger)));
 await rm(file('lesson-releases.json'));catalog=unpublished();assert.match(catalog.publication.diagnostics.join('\n'),/manifest unavailable/);assert.equal(catalog.publication.artifactSha256.releaseManifest,null);
}));
test('an interrupted owned staged write cannot replace the cached canonical catalog before rename',async()=>fixture(async(_root,file)=>{
 const first=unpublished();await writeFile(file('animations.json.next'),'{');assert.equal(getCatalog(),first);await rename(file('animations.json.next'),file('animations.json'));assert.throws(getCatalog);await writeFile(file('animations.json.next'),serialize(animations('Atomic recovery')));await rename(file('animations.json.next'),file('animations.json'));const recovered=unpublished();assert.equal(recovered.animations[0]?.classification.titleDisplay,'Atomic recovery');assert.notEqual(recovered,first);
}));
test('catalog cache never crosses isolated workspace roots with identical input filenames',async()=>{
 let first:ReturnType<typeof getCatalog>|undefined;
 await fixture(async()=>{first=unpublished();});await fixture(async(_root,file)=>{await writeFile(file('animations.json'),serialize(animations('Second workspace')));const second=unpublished();assert.notEqual(second,first);assert.equal(second.animations[0]?.classification.titleDisplay,'Second workspace');});
});
