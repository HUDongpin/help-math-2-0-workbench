import assert from 'node:assert/strict';

// Require both the difference and its independent, right-to-left addition check.
export async function exploreDecimalColumns(page,code,lang){
  assert.equal(code,'4.4A');
  const lab=page.locator('[data-decimals-lab="4.4A"]');
  const get=sel=>lab.locator(sel);
  const next=page.locator('button[data-lesson-nav="action-next"]:visible');
  const used=[];
  const action=id=>get('[data-c3-action="'+id+'"]');
  const locked=async(wrong=false)=>{
    assert.equal(await lab.getAttribute('data-lab-complete'),'false');
    assert(await next.isDisabled());
    if(wrong)assert((await get('[data-c3-feedback=hint]').innerText()).length>16);
  };
  const press=async(id,wrong=false)=>{
    await action(id).click();used.push(id);await locked(wrong);
  };
  const digits=async(kind,values)=>{
    const a=await get('[data-column-row="'+kind+'"] [data-column]').evaluateAll(xs=>xs.map(el=>el.dataset.digit));
    assert.deepEqual(a,values.map(String));
  };
  assert.equal(await lab.getAttribute('lang'),lang);
  assert.equal(await lab.getAttribute('data-lab-beat'),'2');
  await locked();await press('align-0',true);await press('align-2',true);await press('align-1');
  await digits('top',[3,2,0,0]);
  await press('trade-2',true);await press('trade-0');await digits('exchange',[2,12,0,0]);
  await press('undo');await digits('top',[3,2,0,0]);await press('trade-1');
  await digits('exchange',[3,1,10,0]);assert(await action('trade-1').isDisabled());
  await press('trade-2');await digits('exchange',[3,1,9,10]);await press('trade-0');
  await digits('exchange',[2,11,9,10]);
  async function type(name,n,wrong=false,final=false){
    const field=get('[data-c3-input="'+name+'"]');
    assert.equal(await field.inputValue(),'');assert(await action('check-column').isDisabled());
    await field.fill(String(n));used.push(name+'='+n);await locked();await field.press('Enter');
    if(final)return;
    await locked(wrong);
    if(wrong){
      assert.equal(await field.getAttribute('aria-invalid'),'true');await field.fill('');
    }
  }
  await type('difference','2a',true);await type('difference',8,true);
  for(const n of [2,3,4,2])await type('difference',n);
  await digits('top',[2,4,3,2]);
  await type('sum',0,true);await type('sum',10);
  await digits('carry',['','',1,'']);await type('sum',9,true);await type('sum',10);
  await digits('carry',['',1,1,'']);await type('sum',12);
  await digits('carry',[1,1,1,'']);await type('sum',3,false,true);
  await get('[data-c3-feedback=success]').waitFor({state:'visible'});
  const saved=get('[data-construction-sketch="4.4A"]');
  assert.equal(await saved.getAttribute('data-drawing'),'3200,1,2,0,2432,10,10,12,3,3200,0,1');
  assert.equal(await get('[data-trade-order]').getAttribute('data-trade-order'),'1,2,0');
  assert.equal(await saved.locator('button,input,[role=slider]').count(),0);
  for(const [phase,d] of [['difference',[2,4,3,2]],['sum',[3,2,0,0]]]){
    const row='[data-column-board="'+phase+'"] [data-column-row=result] [data-column]';
    assert.deepEqual(await get(row).evaluateAll(els=>els.map(el=>Number(el.dataset.digit))),d);
  }
  assert(await saved.locator('[data-first-explanation="0"]').isVisible());
  assert(await saved.locator('[data-final-explanation="1"]').isVisible());
  return used;
}
