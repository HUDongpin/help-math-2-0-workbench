import assert from 'node:assert/strict';

// Run after narration. The independent expectations below read the real
// hundred-grid geometry, selected cells, coin counters and saved explanation.
export async function exploreDecimalGrids(page,code,lang){
  const lab=page.locator('[data-decimals-lab="'+code+'"]');
  const get=selector=>lab.locator(selector);
  const action=id=>get('[data-c3-action="'+id+'"]');
  const input=id=>get('[data-c3-input="'+id+'"]');
  const next=page.locator('button[data-lesson-nav="action-next"]:visible');
  const used=[];
  const locked=async(wrong=false)=>{
    assert.equal(await lab.getAttribute('data-lab-complete'),'false',code+' unlocked early');
    assert(await next.isDisabled(),code+' Next enabled before completion');
    if(wrong){
      const hint=get('[data-c3-feedback=hint]');
      assert(await hint.isVisible() && (await hint.innerText()).trim(),code+' missing hint after '+used.at(-1));
    }
  };
  const press=async(id,key)=>{
    const el=action(id);
    assert(await el.isVisible()&&await el.isEnabled(),code+' missing action '+id);
    if(key)await el.press(key);else await el.click();
    used.push(key?id+':'+key:id);
  };
  const part=async(id,key)=>{await press(id,key);await locked();};
  const wrong=async id=>{await press(id);await locked(true);};
  const fill=async(id,value)=>{
    await input(id).fill(String(value));
    used.push(id+'='+value);
    await locked();
  };
  const t=(en,es)=>lang==='es'?es:en;
  const amount=async n=>assert.equal(await get('[data-coin-value]').getAttribute('data-coin-value'),String(n));
  const current=async n=>assert.equal(await get('[data-c3-count]').getAttribute('data-c3-count'),String(n));
  const models=()=>get('[data-hundred-grid]');
  const squares=async(grid,numbers)=>{
    const actual=await grid.locator('[data-grid-square]').evaluateAll(nodes=>nodes.map(node=>({
      id:Number(node.dataset.gridSquare),x:node.x.baseVal.value,y:node.y.baseVal.value,
      width:node.width.baseVal.value,height:node.height.baseVal.value,shaded:node.dataset.filled==='true',
      fill:getComputedStyle(node).fill,
    })));
    assert.equal(actual.length,100);
    for(const [index,item]of actual.entries()){
      assert.deepEqual([item.id,item.x,item.y,item.width,item.height],[index+1,index%10*30,Math.floor(index/10)*30,30,30]);
    }
    assert.deepEqual(actual.filter(x=>x.shaded).map(x=>x.id),numbers);
    assert.equal(new Set(actual.map(x=>x.fill)).size,numbers.length&&numbers.length!==100?2:1);
  };
  const first=n=>Array.from({length:n},(_,k)=>k+1);
  const reason=async()=>{
    await wrong('reason-0');
    await press('reason-1','Enter');
  };
  const high=1073741823;
  let expected;
  assert.equal(await lab.getAttribute('lang'),lang);
  assert.equal(await lab.getAttribute('data-lab-beat'),'2');
  await locked();
  if(code==='4.2E'){
    await amount(0);
    assert(await action('check-coins').isDisabled());
    assert(await action('penny-minus').isDisabled());
    assert(await action('trade-dime').isDisabled());
    await part('pennies-10');await amount(10);await wrong('check-coins');
    await part('penny-minus');await amount(9);
    await part('reset-coins');
    await part('dime-plus','Space');
    for(let n=1;n<=3;n++)await part('dime-plus');
    await amount(40);await wrong('check-coins');
    const hint=await get('[data-c3-feedback=hint]').innerText();
    assert(hint.includes(t('The trade keeps the total the same.', 'El cambio conserva el total.')));
    assert(hint.includes(t('Remove the extra cents.', 'Quita los centavos que sobran.')));
    await part('trade-dime','Enter');await amount(40);
    assert.deepEqual(await get('[data-coin-count]').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.coinCount))),[3,10]);
    await wrong('check-coins');
    for(let n=1;n<=4;n++){await part('penny-minus');await amount(40-n);}
    await amount(36);await part('check-coins','Enter');
    assert(await action('check-grid').isDisabled());
    // Paint and erase an actual drag stroke before making the final design.
    const drag=async(a,b)=>{
      const start=action('cell-'+a),stop=action('cell-'+b);
      await start.scrollIntoViewIfNeeded();
      const from=await start.boundingBox(),to=await stop.boundingBox();
      assert(from&&to);
      await page.mouse.move(from.x+from.width/2,from.y+from.height/2);
      await page.mouse.down();
      try{await page.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:20});}
      finally{await page.mouse.up();}
      used.push('drag-'+a+'-'+b);await locked();
    };
    await drag(1,6);await current(6);await squares(models(),first(6));
    await drag(6,1);await current(0);await squares(models(),[]);
    await part('row-1');await part('row-2');await part('row-3');
    await current(30);await wrong('check-grid');
    await part('cell-31','Space');
    await action('cell-31').press('ArrowRight');used.push('cell-31:ArrowRight');
    assert(await action('cell-32').evaluate(el=>el===document.activeElement));
    for(let i=32;i<=36;i++)await part('cell-'+i);
    await current(36);await squares(models(),first(36));
    await part('check-grid');await reason();
    expected=[3,6,high,63,0,0,0,1];
    await amount(36);
    assert.deepEqual(await get('[data-coin-count]').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.coinCount))),[3,6]);
    await squares(models(),first(36));
  }else if(code==='4.2G'){
    assert.equal(await get('[data-hundred-grid=rows] [data-grid-row]').count(),10);
    assert.equal(await get('[data-grid-square]').count(),0);
    await part('row-9','Enter');await current(1);await wrong('check-rows');
    await part('row-9');
    for(let i=1;i<=7;i++)await part('row-'+i);
    await current(7);await part('check-rows');
    assert(await action('split').isDisabled());
    await fill('tenths',70);await wrong('split');
    await fill('tenths','0.7');await wrong('split');
    await fill('tenths',7);await part('split');
    assert.equal(await models().count(),2);
    assert.equal(await get('[data-hundred-grid=rows] [data-filled=true]').count(),7);
    await squares(get('[data-hundred-grid=squares]'),first(70));
    assert.equal(await input('hundredths').inputValue(),'');
    await fill('hundredths',7);await wrong('check-hundredths');
    await fill('hundredths',70);await input('hundredths').press('Enter');used.push('check-hundredths:Enter');
    await locked();await reason();
    expected=[127,7,70,0,1];
    assert.equal(await get('[data-c3-result]').innerText(),'0.7 = 7/10 = 70/100');
    await squares(get('[data-hundred-grid=squares]'),first(70));
  }else if(code==='4.2F'){
    for(const n of [40,37,43]){
      await current(0);
      await part('cell-1','Space');await wrong('check-grid');await part('cell-1');
      for(let i=1;i<=Math.floor(n/10);i++)await part('row-'+i);
      for(let i=n-n%10+1;i<=n;i++)await part('cell-'+i);
      await current(n);
      await squares(models(),first(n));await part('check-grid');
    }
    const grids=await models().all();assert.equal(grids.length,3);
    const sizes=await models().evaluateAll(nodes=>nodes.map(n=>[n.getBoundingClientRect().width,n.getBoundingClientRect().height]));
    assert(sizes.every(([width,height])=>width>0&&Math.abs(width-height)<1&&Math.abs(width-sizes[0][0])<1));
    await wrong('order-40');await wrong('order-43');await part('order-37');
    assert(await action('order-37').isDisabled());
    await wrong('order-43');await part('order-40');await part('order-43');
    assert.equal(await get('[data-c3-order]').getAttribute('data-c3-order'),'37,40,43');
    await reason();
    expected=[high,1023,0,0,high,127,0,0,high,8191,0,0,0,1];
    assert.equal(await get('[data-c3-result]').innerText(),'0.37 < 0.4 < 0.43');
    for(const [i,n]of [40,37,43].entries())await squares(models().nth(i),first(n));
  }else assert.fail('Unexpected decimal grid '+code);
  await get('[data-c3-feedback=success]').waitFor({state:'visible'});
  assert.equal(await lab.getAttribute('data-lab-complete'),'true');
  const drawing=get('[data-construction-sketch="'+code+'"]');
  assert.equal(await drawing.getAttribute('data-drawing'),expected.join(','));
  assert.equal(await drawing.getAttribute('lang'),lang);
  assert(await drawing.locator('[data-c3-sketch="'+code+'"]').isVisible());
  assert.equal(await drawing.locator('button,input,select,[tabindex],[role=slider]').count(),0);
  const initial=await drawing.locator('[data-first-explanation="0"]').innerText();
  const final=await drawing.locator('[data-final-explanation="1"]').innerText();
  assert(initial.includes(t('First explanation','Primera explicación')));
  assert(final.includes(t('Final explanation','Explicación final')));
  assert.notEqual(initial,final);
  return used;
}
