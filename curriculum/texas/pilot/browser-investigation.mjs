import assert from 'node:assert/strict';

// Type a wrong table, correct it, give a wrong reason, then justify the result.
// The teacher view must still show the first table and explanation.
export async function exploreInvestigation(run,step,answers,lang) {
  const {get,click,visible,next,note}=run;
  const code=step.codes[0], L=lang==='es'?1:0, board=step.board;
  const first=answers.build.slice(), final=answers.build;
  // A deliberate wrong value must still be valid input. For example,
  // adding one to −0.8 must type 0.2, not a binary rounding artifact.
  first[0]=Number((first[0]+1).toFixed(6));
  const reason=answers.reason, initial=(reason+1)%3;
  const input=j=>get('[data-build-field="'+j+'"]');
  const button='[data-check-board]';
  const locked=async()=>{
    assert(await get(next).isDisabled());
    assert.equal(await get('[data-lab-complete]').getAttribute('data-lab-complete'),'false');
  };
  await visible('[data-investigation="'+code+'"]');
  await locked();
  await tryFigure(run,code);
  assert.equal(await get('[data-build-field]').count(),final.length);
  assert(await get(button).isDisabled());
  assert.equal(await get('[data-explain]').count(),0);
  for (const text of ['abc','1/0','Infinity','1e2']) {
    await input(0).fill(text);
    assert.equal(await input(0).getAttribute('aria-invalid'),'true');
    assert(await get(button).isDisabled());
  }
  const type=n=>String(n).replace('.',L?',':'.');
  for(const [j,n]of first.entries()) {
    assert.equal(await input(j).getAttribute('aria-label'),board.fields[j].label[L]);
    await input(j).fill(type(n));
    assert.equal(await input(j).inputValue(),type(n));
  }
  assert(await get(button).isEnabled(),code+' wrong answer must be submit-ready');
  await click(button);
  await locked();
  await visible('[data-build-retry="0"]');
  assert.equal(await get('[data-explain]').count(),0);
  await input(0).fill(type(final[0]));
  await input(0).press('Enter');
  await visible('[data-explain="0"]');
  await locked();
  const values=await get('[data-investigation-table] td[data-cell]').evaluateAll(cells=>
    cells.sort((a,b)=>Number(a.dataset.cell)-Number(b.dataset.cell)).map(c=>c.querySelector('strong').textContent));
  assert.deepEqual(values.map(x=>Number(x.replace('−','-').replace(',','.'))),final);
  if(code==='5.9A'){
    const tables=get('[data-investigation-table] table');
    assert.equal(await tables.count(),2);
    assert.deepEqual(await tables.locator('tfoot td').allTextContents(),['6','6']);
    assert.deepEqual(await tables.nth(0).locator('tbody strong').allTextContents(),['3','2','1']);
    assert.deepEqual(await tables.nth(1).locator('tbody strong').allTextContents(),['2','3','1']);
  }
  const description=await get('[data-investigation] fieldset').innerText();
  for(const texts of [board.reason.prompt,...board.reason.choices])assert(description.includes(texts[L]),texts[L]);
  await click('[data-explain="'+initial+'"]');
  await locked();
  assert.equal(await get('[data-explanation-result="hint"]').innerText(),board.reason.hint[L]);
  await click('[data-explain="'+reason+'"]');
  await visible('[data-lab-complete=true]');
  assert.equal(await get('[data-explanation-result="correct"]').innerText(),board.reason.why[L]);
  note('investigation',{code,first,final,initial,reason});
  return [first,final,initial,reason];
}

// Optional tools are independent of the scored board. Exercise the visual,
// confirm a real rendered change, then check that it did not unlock Next.
async function tryFigure({page,get,click,note,next},code) {
  const selector='[data-visual="'+code+'"]',figure=get(selector);
  if(!await figure.count())return;
  const current=()=>figure.evaluate(node=>({text:node.innerText,svg:node.querySelector('svg')?.outerHTML,
    values:[...node.querySelectorAll('input')].map(n=>n.value),
    states:[...node.querySelectorAll('button')].map(n=>n.getAttribute('aria-pressed'))}));
  const before=await current();
  let action='observed';
  if(['7.6B','8.11C'].includes(code)){
    await click('[data-trial-one]');await click('[data-trial-all]');
    const coins=code==='7.6B';
    const tally=async(count,width)=>{
      const trials=await get('[data-trial-result]').evaluateAll(nodes=>nodes.map(n=>n.dataset.trialResult));
      assert.equal(trials.length,count);
      assert(trials.every(s=>s.length===width));
      const totals=await get('[data-trial-count]').innerText();
      if(coins)assert.equal(Number(totals.trim().split(' ').at(-1)),trials.filter(s=>/^(?:H+|C+)$/.test(s)).length);
      note('random-sample',{code,count,width,trials,totals});
    };
    await tally(coins?12:4,coins?2:8);
    if(coins){
      await figure.locator('select').selectOption('3');
      assert.equal(await get('[data-trial-result]').count(),0);
      await click('[data-trial-all]');await tally(8,3);
    }
    await click('[data-trial-clear]');assert.equal(await get('[data-trial-result]').count(),0);
    action='simulate and reset';
  }else if(await figure.locator('input[type=range]').count()){
    const slider=figure.locator('input[type=range]').first();
    const start=await slider.inputValue(), up=Number(start)<Number(await slider.getAttribute('max'));
    await slider.press(up?'ArrowRight':'ArrowLeft');
    const changed=await current();
    assert.notDeepEqual(changed,before,code+' slider');
    assert.notEqual(await slider.inputValue(),start);
    if(code==='5.6A'){
      assert.equal(await figure.locator('[data-unit-cube="gap"]').count(),1);
      await click('[data-fill-gap]');assert.equal(await get('[data-unit-cube=filled]').count(),12);
      await click('[data-fill-gap]');
    }
    if(code==='7.10B'){
      const buttons=figure.locator('button');
      await buttons.nth(1).click();await buttons.nth(2).click();
      assert.equal(await buttons.nth(2).getAttribute('aria-pressed'),'true');
    }
    await slider.press(up?'ArrowLeft':'ArrowRight');assert.equal(await slider.inputValue(),start);
    action='arrow keys';
  }else if(['7.8A','8.6B'].includes(code)){
    for(const level of [1,2,3,0]){
      await click('[data-pours]');
      assert.equal(await get('[data-pours]').getAttribute('data-pours'),String(level));
    }
    action='three pours and reset';
  }else if(['5.10C','6.14B'].includes(code)){
    const buttons=figure.locator('button');
    for(const j of [0,1,2,3])await buttons.nth(j).press('Enter');
    assert.deepEqual(await current(),before);
    action='debit, credit, payment, reset';
  }else if(await figure.locator('button:not([disabled])').count()){
    const buttons=figure.locator('button:not([disabled])');
    const button=await buttons.count()>1 ? buttons.nth(1) : buttons.first();
    await button.press('Enter');
    const changed=await current();
    const touched=JSON.stringify(before)!==JSON.stringify(changed);
    if(touched)action='activate';
    if(await figure.locator('[aria-pressed=true]').count()&&await get('[data-build-field]').count()){
      // Clear a strip selection in the ordinary numeric field.
      for(const input of await get('[data-build-field]').all())if(await input.inputValue())await input.clear();
    }
  }
  assert(await get(next).isDisabled());
  const layout=await page.locator(selector).evaluate(el=>({width:el.clientWidth,content:el.scrollWidth,
    cells:el.querySelectorAll('button,input,svg').length}));
  assert(layout.width>0&&layout.content<=layout.width+2,code+' '+JSON.stringify(layout));
  note('figure',{code,action,layout});
}
