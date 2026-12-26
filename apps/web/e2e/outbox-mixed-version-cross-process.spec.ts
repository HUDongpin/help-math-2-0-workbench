import {expect,test} from '@playwright/test';
import {runOutboxCrossProcessSchedule} from './fixtures/outbox-cross-process.mjs';
for(const schedule of ['concurrent','stale'] as const) {
 test(`distinct-process legacy ${schedule} writer preserves pending UUIDs and acknowledgements`,async({browser},testInfo)=>{
  const {receipt,trace}=await runOutboxCrossProcessSchedule(browser,schedule);
  await testInfo.attach('cross-process-receipt',{body:JSON.stringify(receipt,null,2),contentType:'application/json'});
  await testInfo.attach('renderer-process-trace',{body:JSON.stringify(trace),contentType:'application/json'});
  expect(receipt.distinctRendererProcesses).toBe(true);
  expect(receipt.rendererPids.current).not.toBe(receipt.rendererPids.older);
  const row=receipt.rows[0];expect(row.newUUIDSurvives).toBe(true);
  if(schedule==='stale')expect(row.acknowledgedUUIDRevived).toBe(false);
  else expect(row.afterDrain.unrelated).toBe('keep');
 });
}
