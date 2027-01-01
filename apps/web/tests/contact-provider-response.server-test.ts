import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {test} from 'node:test';
import {verifyTurnstile} from '../lib/contact-route-support.server';

const endpoint='https://challenges.cloudflare.com/turnstile/v0/siteverify';
async function isolatedEnvironment(run: () => Promise<void>) {
  const priorFetch=globalThis.fetch, priorSecret=process.env.TURNSTILE_SECRET_KEY;
  process.env.TURNSTILE_SECRET_KEY='isolated-contact-test-secret';
  try {await run();} finally {
    globalThis.fetch=priorFetch;
    if(priorSecret===undefined) delete process.env.TURNSTILE_SECRET_KEY;
    else process.env.TURNSTILE_SECRET_KEY=priorSecret;
  }
}

test('rejected provider headers close a real unfinished loopback response promptly', async () => {
  await isolatedEnvironment(async () => {
    let closed=false;
    const server=createServer((request,response) => {
      request.resume();
      response.on('close',()=>{closed=true;});
      response.writeHead(503,{'Content-Type':'application/json'});
      response.write('{"error":"isolated unfinished fixture');
    });
    await new Promise<void>((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
    const address=server.address();assert.ok(address && typeof address!=='string');
    const actualFetch=globalThis.fetch;
    let calls=0;
    globalThis.fetch=async(input,init)=>{
      assert.equal(String(input),endpoint,'all provider requests are intercepted before network');calls+=1;
      return actualFetch(`http://127.0.0.1:${address.port}/synthetic-verify`,init);
    };
    try {
      assert.equal(await verifyTurnstile('isolated-token',undefined),'failed');
      const limit=Date.now()+500;
      while(!closed && Date.now()<limit) await new Promise(resolve=>setTimeout(resolve,10));
      assert.equal(closed,true,'status-only rejection must release transport without waiting for its 8-second deadline');
      assert.equal(calls,1);
    } finally {
      server.closeAllConnections();
      await new Promise<void>((resolve,reject)=>server.close(error=>error?reject(error):resolve()));
    }
  });
});

test('discard cancellation rejection preserves a classified provider failure',async () => {
  await isolatedEnvironment(async () => {
    let cancelled=0;
    const body=new ReadableStream({cancel(){cancelled+=1;throw new Error('isolated disposal failure');}});
    globalThis.fetch=async()=>new Response(body,{status:403});
    assert.equal(await verifyTurnstile('isolated-token',undefined),'failed');
    await Promise.resolve();assert.equal(cancelled,1);
  });
});

test('bodyless failures and fully parsed success/action rejection retain token policy',async () => {
  await isolatedEnvironment(async () => {
    for(const [response,expected] of [
      [new Response(null,{status:503}),'failed'],
      [Response.json({success:true,action:'contact'}),'verified'],
      [Response.json({success:true,action:'login'}),'failed'],
      [Response.json({success:false,action:'contact'}),'failed'],
    ] as const) {
      globalThis.fetch=async()=>response;
      assert.equal(await verifyTurnstile('isolated-token',undefined),expected);
    }
  });
});
