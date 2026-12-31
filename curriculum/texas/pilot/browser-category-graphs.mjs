import assert from 'node:assert/strict';

// Start after ordinary narration. The physical counts, bar geometry and
// original vote order must all agree with independently specified answers.
export async function exploreCategoryGraphs(page,code,lang) {
  const lab=page.locator('[data-category-graphs-lab="'+code+'"]');
  const next=page.locator('button[data-lesson-nav="action-next"]:visible');
  const get=selector=>lab.locator(selector);
  const action=id=>get('[data-c2-action="'+id+'"]');
  const input=id=>get('[data-c2-input="'+id+'"]');
  const handle=id=>get('[data-category-handle="'+id+'"]');
  const chart=get('[data-category-board]');
  const used=[];
  const pets=code==='3.8A';
  assert(pets||code==='3.8B');
  const ids=pets?['cat','dog','fish']:['fiction','science','art'];
  const counts=pets?[2,4,2]:[8,6,4];
  const locked=async(wrong=false)=>{
    assert.equal(await lab.getAttribute('data-lab-complete'),'false',code+' completed early');
    assert(await next.isDisabled(),code+' Next enabled early');
    if(wrong){
      const hint=get('[data-c2-feedback=hint]');
      assert(await hint.isVisible() && (await hint.innerText()).trim(),code+' missing hint for '+used.at(-1));
    }
  };
  const press=async(id,key)=>{
    const button=action(id);
    assert(await button.isVisible() && await button.isEnabled(),code+' unavailable '+id);
    if(key)await button.press(key);else await button.click();
    used.push(key?id+':'+key:id);
  };
  const step=async(id,key)=>{await press(id,key);await locked();};
  const wrong=async id=>{await press(id);await locked(true);};
  const fill=async(id,value)=>{
    await input(id).fill(String(value));used.push(id+'='+value);await locked();
  };
  const text=async(en,es)=>{
    const needle=lang==='es'?es:en;
    assert((await lab.innerText()).replace(/\s+/g,' ').includes(needle),code+' missing '+needle);
  };
  const checkBars=async expected=>{
    const ticks=await chart.locator('[data-bar-tick]').evaluateAll(els=>els.map(el=>
      ['data-bar-tick','x1','x2'].map(name=>Number(el.getAttribute(name)))));
    assert.deepEqual(ticks,[[0,152,152],[2,252,252],[4,352,352],[6,452,452],[8,552,552]]);
    const bars=await chart.locator('[data-category-bar]').evaluateAll(els=>els.map(el=>[
      el.dataset.categoryBar,...['x','width','y','height'].map(name=>Number(el.getAttribute(name))),
    ]));
    assert.deepEqual(bars,expected.map((n,i)=>[ids[i],152,n*50,74+i*88,48]));
    if(await chart.getAttribute('role')==='group'){
      assert.equal(await chart.evaluate(el=>getComputedStyle(el).touchAction),'pinch-zoom');
      for(const [i,id]of ids.entries()){
        assert.equal(await handle(id).getAttribute('aria-valuenow'),String(expected[i]));
        assert.equal(await handle(id).getAttribute('transform'),'translate('+(152+50*expected[i])+' '+(98+88*i)+')');
        assert.equal(await get('[data-bar-value="'+id+'"]').innerText(),String(expected[i]));
      }
    }
  };
  const checkSymbols=async()=>{
    assert.equal(await get('[data-category-key]').getAttribute('data-category-key'),'2');
    for(const [i,id]of ids.entries()){
      assert.equal(await get('[data-picture-row="'+id+'"] [data-category-symbol]').count(),counts[i]/2);
      if(pets)assert.equal(await get('[data-vote-dot="'+id+'"]').count(),counts[i]);
    }
  };
  const verifyTable=async()=>{
    for(const [i,id]of ids.entries()){
      assert.equal(await get('[data-category-count="'+id+'"]').innerText(),String(counts[i]));
    }
    assert.equal(await get('[data-category-total]').innerText(),pets?'8':'18');
  };
  assert.equal(await lab.getAttribute('data-lab-beat'),'2');
  await locked();
  if(pets){
    await text('Choose a vote','Elige un voto');
    const votes=['cat','dog','fish','cat','dog','dog','fish','dog'];
    assert.equal(await get('[data-c2-action^="vote-"]').count(),votes.length);
    assert(await action('pet-cat').isDisabled());
    for(const [i,id] of votes.entries()){
      const vote='vote-'+(i+1);
      await step(vote,i===0?'Space':undefined);
      assert.equal(await action(vote).getAttribute('aria-pressed'),'true');
      if(!i){
        await wrong('pet-fish');
        assert.equal(await get('[data-tally-mark]').count(),0);
      }
      await step('pet-'+id);
      assert.equal(await get('[data-tally-mark]').count(),i+1);
      if(i<7)assert(await action(vote).isDisabled());
    }
    for(const [i,id]of ids.entries()){
      assert.equal(await get('[data-category-row="'+id+'"] [data-tally-mark]').count(),counts[i]);
    }
  }else{
    await text('one symbol stands for two books','un símbolo representa dos libros');
    await wrong('key-1');await wrong('key-4');
    assert.equal(await get('[data-c2-input]').count(),0);
    await step('key-2','Enter');await checkSymbols();
  }
  for(const [i,id]of ids.entries()){
    assert(await action('check-table').isDisabled());
    assert.equal(await input(id).inputValue(),'');
    await fill(id,i===1?counts[i]/2:counts[i]);
  }
  await wrong('check-table');
  assert.equal(await input(ids[1]).getAttribute('aria-invalid'),'true');
  await fill(ids[1],counts[1]);await step('check-table');
  await verifyTable();
  if(pets){
    const key=async(id,name)=>{
      await handle(id).press(name);used.push(id+':'+name);await locked();
    };
    await checkBars([0,0,0]);await wrong('check-bars');
    assert(await action('minus-cat').isDisabled());
    await key('cat','ArrowRight');await checkBars([2,0,0]);
    await key('dog','End');await checkBars([2,8,0]);await wrong('check-bars');
    assert(await action('plus-dog').isDisabled());
    await key('dog','ArrowLeft');await checkBars([2,6,0]);
    await step('minus-dog');await checkBars([2,4,0]);await wrong('check-bars');
    await step('plus-fish','Space');await checkBars([2,4,2]);
    await step('check-bars');await checkSymbols();
    assert.equal(await get('[data-category-handle]').count(),0);
    await text('How do the displays agree','¿Cómo coinciden las gráficas');
  }else{
    await checkBars(counts);
    assert.equal(await input('difference').count(),0);
    await fill('together',7);await wrong('check-together');
    await fill('together',14);await step('check-together');
    assert.equal(await get('[data-book-sum]').innerText(),'8 + 6 = 14');
    assert.equal(await input('difference').inputValue(),'');
    await fill('difference',18);await wrong('check-difference');
    await fill('difference','10.0');await wrong('check-difference');
    await fill('difference',10);await step('check-difference','Enter');
    assert.equal(await get('[data-book-difference]').innerText(),'14 − 4 = 10');
  }
  await wrong('reason-0');await wrong('reason-2');await press('reason-1','Enter');
  await get('[data-c2-feedback=success]').waitFor({state:'visible'});
  assert.equal(await lab.getAttribute('data-lab-complete'),'true');
  const figure=get('[data-construction-sketch="'+code+'"]');
  const expected=pets?[1,2,3,4,5,6,7,8,2,4,2,2,4,2,0,1]:[2,8,6,4,14,10,0,1];
  assert.equal(await figure.getAttribute('data-drawing'),expected.join(','));
  assert.equal(await figure.locator('input,button,[role=slider]').count(),0);
  assert.equal(await chart.getAttribute('role'),'img');
  await verifyTable();await checkBars(counts);await checkSymbols();
  for(const selector of ['[data-first-explanation="0"]','[data-final-explanation="1"]']){
    const explanation=figure.locator(selector);
    assert(await explanation.isVisible() && await explanation.getAttribute('aria-label'));
  }
  if(pets){
    assert.equal(await get('[data-vote-order]').getAttribute('data-vote-order'),'1,2,3,4,5,6,7,8');
    await text('Two paws and two bar intervals','Dos huellas y dos intervalos');
  }else{
    assert.deepEqual(await get('[data-category-result] span').allInnerTexts(),['8 + 6 = 14','14 − 4 = 10']);
    await text('Add fiction and science','Suma ficción y ciencias');
  }
  return used;
}
