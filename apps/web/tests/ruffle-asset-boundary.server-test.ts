import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,symlink,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import test,{mock} from 'node:test';
import {notFound} from 'next/dist/client/components/not-found';
// Next's standalone server tests need the installed server notFound export;
// full next/navigation otherwise imports client React contexts under react-server.
mock.module('next/navigation',{exports:{notFound}});
const {GET}=await import('../app/api/ruffle/[...asset]/route');
const is404=(error:unknown)=>Boolean(error&&typeof error==='object'&&'digest' in error&&(error as {digest:string}).digest==='NEXT_HTTP_ERROR_FALLBACK;404');
async function fixture(run:(root:string,vendor:string)=>Promise<void>){
 const root=await mkdtemp(path.join(tmpdir(),'helpmath-ruffle-boundary-'));const cwd=process.cwd();const env=process.env.NODE_ENV;const vendor=path.join(root,'node_modules/@ruffle-rs/ruffle');
 try{await mkdir(path.join(root,'catalog'),{recursive:true});await writeFile(path.join(root,'catalog/animations.json'),'{}');await mkdir(vendor,{recursive:true});Object.assign(process.env,{NODE_ENV:'development'});process.chdir(root);await run(root,vendor);}
 finally{process.chdir(cwd);if(env===undefined)Reflect.deleteProperty(process.env,'NODE_ENV');else Object.assign(process.env,{NODE_ENV:env});await rm(root,{recursive:true,force:true});}
}
const request=new Request('http://127.0.0.1/api/ruffle/fixture.js',{headers:{Host:'127.0.0.1'}});
const read=(name:string)=>GET(request,{params:Promise.resolve({asset:[name]})});
test('Ruffle route denies a file alias resolving outside its declared vendor directory',async()=>fixture(async(root,vendor)=>{
 const outside=path.join(root,'outside.js');await writeFile(outside,'isolated private fixture');await symlink(outside,path.join(vendor,'linked.js'));await assert.rejects(read('linked.js'),is404);
}));
test('Ruffle route rejects a sibling directory whose name shares the vendor prefix',async()=>fixture(async(root,vendor)=>{
 const sibling=path.join(root,'node_modules/@ruffle-rs/ruffle-other');await mkdir(sibling);await writeFile(path.join(sibling,'private.js'),'isolated sibling fixture');await symlink(path.join(sibling,'private.js'),path.join(vendor,'linked.js'));await assert.rejects(read('linked.js'),is404);
}));
test('Ruffle route serves an ordinary vendor file with forensic no-store headers',async()=>fixture(async(_root,vendor)=>{
 await writeFile(path.join(vendor,'fixture.js'),'isolated vendor fixture');const response=await read('fixture.js');assert.equal(response.status,200);assert.equal(await response.text(),'isolated vendor fixture');assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(response.headers.get('x-helpmath-local-reference-diagnostic'),'forensic-only');
}));
test('Ruffle route preserves a file alias bound inside the vendor directory',async()=>fixture(async(_root,vendor)=>{
 await writeFile(path.join(vendor,'fixture.js'),'isolated vendor fixture');await symlink('fixture.js',path.join(vendor,'linked.js'));assert.equal(await (await read('linked.js')).text(),'isolated vendor fixture');
}));
test('Ruffle route permits an installed vendor root alias while bounding its real files',async()=>fixture(async(root,vendor)=>{
 const actual=path.join(root,'vendor-install');await mkdir(actual);await writeFile(path.join(actual,'fixture.js'),'isolated aliased install');await rm(vendor,{recursive:true});await symlink(actual,vendor);assert.equal(await (await read('fixture.js')).text(),'isolated aliased install');
}));
test('Ruffle route rejects missing, directory and unsafe requests',async()=>fixture(async(_root,vendor)=>{
 await mkdir(path.join(vendor,'folder.js'));for(const n of ['absent.js','folder.js','../outside.js','a/b.js'])await assert.rejects(read(n),is404);
 await assert.rejects(GET(request,{params:Promise.resolve({asset:['a','b.js']})}),is404);
}));
test('Ruffle route still denies production before a file can be served',async()=>fixture(async(_root,vendor)=>{
 await writeFile(path.join(vendor,'fixture.js'),'isolated vendor fixture');Object.assign(process.env,{NODE_ENV:'production'});const flag=process.env.HELP_MATH_LOCAL_REFERENCE_DIAGNOSTIC;try{delete process.env.HELP_MATH_LOCAL_REFERENCE_DIAGNOSTIC;await assert.rejects(read('fixture.js'),is404);}finally{if(flag!==undefined)process.env.HELP_MATH_LOCAL_REFERENCE_DIAGNOSTIC=flag;}
}));
