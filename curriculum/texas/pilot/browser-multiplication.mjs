import assert from 'node:assert/strict';

// Called after narration. Only touch the same visible controls a learner uses.
export async function exploreMultiplication(page, code, locale) {
  const lab = page.locator('[data-multiplication-lab="'+code+'"]');
  const next = page.locator('button[data-lesson-nav="action-next"]:visible');
  const action = id => lab.locator('[data-mult-action="'+id+'"]');
  const feedback = kind => lab.locator('[data-mult-feedback="'+kind+'"]');
  const used = [];
  const locked = async (wrong=false) => {
    assert.equal(await lab.getAttribute('data-lab-complete'),'false',code+' unlocked early');
    assert(await next.isDisabled(),code+' Next enabled before the model was solved');
    if(wrong){
      assert(await feedback('hint').isVisible(),code+' missing feedback for '+used.at(-1));
      assert((await feedback('hint').innerText()).trim().length>0);
    }
  };
  const press = async (id,keyboard=false) => {
    const control=action(id);
    assert(await control.isVisible() && await control.isEnabled(),code+' missing action '+id);
    if(keyboard)await control.press('Enter');
    else await control.click();
    used.push(id);
  };
  const wrong = async id => {await press(id);await locked(true);};
  const part = async (id,keyboard=false) => {await press(id,keyboard);await locked();};
  assert.equal(await lab.getAttribute('lang'),locale);
  assert.equal(await lab.getAttribute('data-lab-beat'),'2');
  await locked();
  let expected;
  if(code==='3.4D'){
    const dots=lab.locator('[data-mult-dot]');
    assert.equal(await dots.count(),56);
    assert.equal(await lab.locator('[data-mult-dot=true]').count(),0);
    await wrong('row-7');
    await wrong('row-9');
    for(let n=1;n<=7;n++){
      await part('row-8',n===1);
      assert.equal(await lab.locator('[data-mult-rows]').getAttribute('data-mult-rows'),String(n));
      assert.equal(await lab.locator('[data-mult-dot=true]').count(),8*n);
      assert.equal(await lab.locator('[data-painted=true]').count(),n);
    }
    await wrong('total-48');
    await wrong('total-64');
    await press('total-56');
    expected='7 × 8 = 56';
  }else if(code==='3.4E'){
    assert(await action('land-0').isDisabled());
    assert.equal(await lab.locator('[data-mult-jump]').count(),4);
    await wrong('land-12');
    for(const n of [6,12,18,24]){
      await part('land-'+n,n===6);
      assert.equal(await lab.locator('[data-mult-jump=true]').count(),n/6);
      if(n<24)assert(await action('land-'+n).isDisabled());
      if(n===12)await wrong('land-24');
    }
    await wrong('sum-fours');
    await press('sum-sixes');
    expected='4 × 6 = 6 + 6 + 6 + 6 = 24';
  }else if(code==='3.5C'){
    const large=lab.locator('[data-mult-copies]');
    assert.equal(await lab.locator('[data-mult-pencil=true]').count(),8);
    for(let n=1;n<=3;n++){
      await part('copy',n===1);
      assert.equal(await large.getAttribute('data-mult-copies'),String(n));
      assert.equal(await large.locator('[data-mult-pack=true]').count(),n);
      assert.equal(await large.locator('[data-mult-pencil=true]').count(),n*8);
    }
    await wrong('count-11');
    await wrong('count-32');
    await part('count-24');
    await wrong('more');
    await press('times');
    assert((await feedback('success').innerText()).includes(locale==='es'?'3 veces':'3 times as many'));
    expected='3 × 8 = 24';
  }else if(code==='3.4I'){
    for(const [value,pairs,extra] of [[0,0,0],[47,23,1],[68,34,0]]){
      const set=lab.locator('[data-mult-set="'+value+'"]');
      assert.equal(await set.getAttribute('data-current'),'true');
      assert.equal(await set.locator('[data-mult-pair]').count(),pairs);
      assert.equal(await set.locator('[data-mult-single]').count(),extra);
      assert.equal(await set.locator('i').count(),value);
      await wrong('remainder-'+(1-extra));
      await part('remainder-'+extra,value===0);
      assert.equal(await set.locator('[data-mult-remainder]').innerText(),String(extra));
    }
    await wrong('only-68');
    await wrong('both');
    await press('even');
    expected='0 = 2 × 0 + 0 47 = 2 × 23 + 1 68 = 2 × 34 + 0';
  }else if(code==='3.5E'){
    const field=n=>lab.locator('[data-mult-wheels="'+n+'"]');
    const fill=async(n,value)=>{
      await field(n).fill(value);
      used.push('wheels-'+n+'='+value);
      await locked();
    };
    const rows=lab.locator('tbody tr');
    assert.equal(await rows.count(),4);
    for(const [i,n] of [1,2,3,5].entries()){
      assert.equal(await rows.nth(i).locator('[data-mult-bike]').count(),n);
      assert.equal(await rows.nth(i).locator('[data-mult-wheel]').count(),2*n);
      assert(await action('check-wheels').isDisabled());
      await fill(n,['2','4.0','6','8'][i]);
    }
    await wrong('check-wheels');
    assert.equal(await field(2).getAttribute('aria-invalid'),'true');
    await fill(2,'4');
    await wrong('check-wheels');
    assert.equal(await field(5).getAttribute('aria-invalid'),'true');
    await fill(5,'10');
    await part('check-wheels',true);
    assert.equal(await lab.locator('[data-mult-wheels][readonly]').count(),4);
    await wrong('add-two');
    await press('double');
    expected='(1, 2) (2, 4) (3, 6) (5, 10)';
  }else if(code==='3.4G'){
    const product=async()=> (await lab.locator('[data-mult-product]').innerText()).replace(/\s+/g,'');
    assert.equal(await lab.locator('[data-mult-ten]').count(),8);
    assert.equal(await lab.locator('[data-mult-one]').count(),28);
    assert.equal(await product(),'?');
    await wrong('ones-21');
    await wrong('ones-32');
    await part('ones-28',true);
    await wrong('carry-8');
    await part('carry-2');
    assert.equal(await lab.locator('[data-mult-carry]').innerText(),'2');
    assert.equal(await product(),'8');
    await wrong('tens-8');
    await wrong('tens-12');
    await part('tens-10');
    assert.equal(await product(),'108');
    await wrong('units');
    await wrong('ones-only');
    await press('partial-products');
    expected='27 × 4 = 80 + 28 = 108';
  }else{
    assert.fail('Unsupported multiplication lab '+code);
  }
  await feedback('success').waitFor({state:'visible'});
  assert.equal(await lab.getAttribute('data-lab-complete'),'true');
  const expression=lab.locator('[data-mult-expression]');
  const pieces=await expression.locator('span').allInnerTexts();
  const result=pieces.length ? pieces.join(' ') : await expression.innerText();
  assert.equal(result.replace(/\s+/g,' ').trim(),expected,code+' final expression');
  return used;
}
