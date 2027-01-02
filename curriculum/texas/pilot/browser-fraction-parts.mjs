import assert from 'node:assert/strict';

// Start at the end of the real narration. All state changes go through
// visible controls. Verify the drawn shares as well as the response record.
export async function exploreFractionParts(page,code,lang) {
  const lab=page.locator('[data-fractions-lab="'+code+'"]');
  const next=page.locator('button[data-lesson-nav="action-next"]:visible');
  const get=selector=>lab.locator(selector);
  const action=id=>get('[data-fraction-action="'+id+'"]');
  const used=[];
  const locked=async(wrong=false)=>{
    assert.equal(await lab.getAttribute('data-lab-complete'),'false',code+' completed early');
    assert(await next.isDisabled(),code+' Next enabled before the full response');
    if(wrong){
      const hint=get('[data-fraction-feedback=hint]');
      assert(await hint.isVisible()&&(await hint.innerText()).trim(),code+' missing hint after '+used.at(-1));
    }
  };
  const press=async(id,key)=>{
    const control=action(id);
    assert(await control.isVisible()&&await control.isEnabled(),code+' missing action '+id);
    if(key)await control.press(key);else await control.click();
    used.push(key?id+':'+key:id);
  };
  const part=async(id,key)=>{await press(id,key);await locked();};
  const wrong=async id=>{await press(id);await locked(true);};
  const localized=async(en,es)=>assert((await lab.innerText()).includes(lang==='es'?es:en),code+' unexpected instruction');
  const number=async(selector,attr)=>Number(await get(selector).getAttribute(attr));
  const fractions=()=>get('[data-parts-result] [data-part-fraction]').evaluateAll(els=>els.map(el=>el.dataset.partFraction));
  const bar=(id)=>get('[data-fraction-bar="'+id+'"]');
  const renderedWidths=async()=>get('[data-fraction-bar]').evaluateAll(bars=>bars.map(row=>{
    const cells=Array.from(row.querySelectorAll('[data-fill]'));
    const width=cell=>cell.getBoundingClientRect().width;
    return {total:cells.reduce((n,c)=>n+width(c),0),
      shaded:cells.reduce((n,c)=>n+(c.dataset.fill==='open'?0:width(c)),0),
      variation:Math.max(...cells.map(width))-Math.min(...cells.map(width))};
  }));
  assert.equal(await lab.getAttribute('lang'),lang);
  assert.equal(await lab.getAttribute('data-lab-beat'),'2');
  await locked();
  let expected;
  if(code==='3.3C'){
    await localized('Choose five marks','Elige cinco marcas');
    assert(await action('check-cuts').isDisabled());
    for(const n of [1,4,6,8,10])await part('cut-'+n);
    await wrong('check-cuts');
    assert(await action('cut-2').isDisabled());
    for(const n of [1,4,6,8,10])await part('cut-'+n);
    assert.equal(await get('[data-cut]').count(),0);
    for(const n of [2,4,6,8,10]){
      assert(await action('check-cuts').isDisabled());
      await part('cut-'+n,n===2?'Space':undefined);
    }
    await part('check-cuts');
    assert.equal(await get('[data-fraction-action^="piece-"]').count(),6);
    await part('piece-3');
    await wrong('one-3');await localized('Three pieces reach only mark 6','Tres partes solo llegan a la marca 6');
    await wrong('one-4');await localized('Four pieces reach mark 8','Cuatro partes llegan a la marca 8');
    await part('sixth');
    await wrong('any-cuts');await press('equal-length','Enter');
    expected=[2,4,6,8,10,3];
    assert.equal(await number('[data-ribbon-whole]','width'),6*await number('[data-ribbon-shade]','width'));
    assert.equal(await number('[data-ribbon-shade]','x'),24+2*92);
    assert.deepEqual(await get('[data-cut]').evaluateAll(els=>els.map(e=>Number(e.dataset.cut))),expected.slice(0,5));
    assert.deepEqual(await fractions(),['1/6']);
  }else if(code==='3.3E'){
    assert.equal(await get('[data-sandwich]').count(),3);
    assert.equal(await get('[data-sandwich-part]').count(),0);
    await wrong('cut-into-2');await wrong('cut-into-3');await part('fourths','Enter');
    assert.equal(await get('[data-sandwich-part]').count(),12);
    await part('share-4');await part('reset-share');
    assert.equal(await get('[data-owner]').count(),0);
    expected=[1,2,3,4,1,2,3,4,1,2,3,4];
    for(const [i,n] of expected.slice(0,-1).entries()){
      assert(await action('check-shares').isDisabled());
      assert.equal(await get('[data-next-piece]').count(),1);
      await part('share-'+n,i===0?'Space':undefined);
      assert.equal(await get('[data-owner]').count(),i+1);
    }
    await part('share-1');
    assert.deepEqual(await get('[data-friend-count]').evaluateAll(els=>els.map(e=>Number(e.dataset.friendCount))),[4,3,3,2]);
    await wrong('check-shares');
    await part('undo-share');
    await part('share-4');
    assert.deepEqual(await get('[data-friend-count]').evaluateAll(els=>els.map(e=>Number(e.dataset.friendCount))),[3,3,3,3]);
    await part('check-shares');await wrong('one-fourth');await wrong('three-eighths');
    await localized('Eight pieces would make two sandwiches','Ocho partes formarían dos sándwiches');
    await press('three-fourths');
    assert.deepEqual(await get('[data-owner]').evaluateAll(els=>els.map(e=>Number(e.dataset.owner))),expected);
    assert.equal(await get('[data-friend] [data-part-fraction="3/4"]').count(),4);
    assert.deepEqual(await fractions(),['1/4','1/4','1/4','3/4']);
  }else if(code==='3.3D'){
    const input=get('[data-fraction-input=more]');
    assert(await action('check-five').isDisabled());
    await part('eighth-8');await wrong('check-five');await part('eighth-8');
    for(let n=1;n<=5;n++)await part('eighth-'+n,n===1?'Enter':undefined);
    await part('check-five');
    assert.equal(await get('[data-eighth=first]').count(),5);
    await wrong('sum-four');await part('sum-five');
    assert(await action('check-more').isDisabled());
    for(const value of ['5','3.0','3']){
      await input.fill(value);used.push('more='+value);await locked();
      if(value!=='3'){
        await wrong('check-more');
        assert.equal(await input.getAttribute('aria-invalid'),'true');
      }
    }
    await input.press('Enter');used.push('check-more:Enter');await locked();
    assert(await action('eighth-1').isDisabled());
    await part('eighth-6');await part('eighth-7');
    assert.equal(await get('[data-eighth=last]').count(),2);
    await press('eighth-8');
    expected=[1,2,3,4,5,6,7,8];
    assert.equal(await get('[data-eighth=first]').count(),5);
    assert.equal(await get('[data-eighth=last]').count(),3);
    assert.equal(await get('[data-unit-count="5"] [data-part-fraction="1/8"]').count(),5);
    assert.equal(await get('[data-eighth-order]').getAttribute('data-eighth-order'),expected.join(','));
  }else if(code==='3.6E'){
    await wrong('off-center');await part('center','Space');await wrong('diag-edge');
    await part('diag-down');await part('rect-left');await part('tri-top');
    await wrong('quarter');await part('half');await wrong('same-shape');await press('same-area');
    expected=[1,1,1];
    const sizes=await get('[data-part-square]').evaluateAll(els=>els.map(e=>[e.width.baseVal.value,e.height.baseVal.value]));
    assert.deepEqual(sizes,[[176,176],[176,176]]);
    const half=176*176/2;
    assert.equal(await number('[data-rectangle-half]','width')*await number('[data-rectangle-half]','height'),half);
    const area=await get('[data-triangle-half]').evaluate(el=>{
      const [a,b,c]=Array.from(el.points);
      return Math.abs((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x))/2;
    });
    assert.equal(area,half);
    assert.equal(await get('[data-square-line=down]').getAttribute('d'),'M12 12L188 188');
    await localized('Same area, different shapes','Misma área, formas diferentes');
  }else if(code==='3.3H'){
    assert(await action('check-bars').isDisabled());
    await part('fourth-4');await part('small-1','Space');await wrong('check-bars');
    await part('fourth-4');
    for(const n of [1,2,3])await part('fourth-'+n);
    await part('small-2');await part('small-3');
    await part('check-bars');
    const [a,b]=await renderedWidths();
    assert(Math.abs(a.total-b.total)<1 && a.variation<1 && b.variation<1);
    assert(Math.abs(a.shaded-2*b.shaded)<1,'Three fourths must be twice as long as three eighths');
    await wrong('equal');await wrong('less');await part('greater','Enter');
    await wrong('more-fourths');await part('larger-piece');
    assert(await action('extra-1').isDisabled());
    await part('extra-4');await part('extra-5');
    assert.equal(await bar('extra').locator('[data-fill=added]').count(),2);
    await wrong('greater');await part('less');await wrong('bigger-eighth');await press('more-pieces');
    expected=[1,2,3,1,2,3,4,5];
    const widths=await renderedWidths();
    assert.equal(widths.length,3);
    for(const [k,w] of widths.entries()){
      assert(Math.abs(w.total-widths[0].total)<1);
      assert(Math.abs(w.shaded-w.total*[.75,.375,.625][k])<1);
    }
    assert.deepEqual(await fractions(),['3/4','3/8','3/8','5/8']);
  }else assert.fail('Unsupported fraction model '+code);
  await get('[data-fraction-feedback=success]').waitFor({state:'visible'});
  assert.equal(await lab.getAttribute('data-lab-complete'),'true');
  const figure=get('[data-construction-sketch="'+code+'"]');
  assert.equal(await figure.getAttribute('data-drawing'),expected.join(','));
  assert.equal(await figure.getAttribute('lang'),lang);
  assert(await figure.locator('[data-parts-sketch="'+code+'"]').isVisible());
  assert.equal(await figure.locator('button,input,select,[role=slider]').count(),0);
  assert(await get('[data-parts-result]').isVisible());
  return used;
}
