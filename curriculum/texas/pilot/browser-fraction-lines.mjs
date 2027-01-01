import assert from 'node:assert/strict';

// The caller plays all three cues. The checks below use the same marker,
// ticks, arrow keys, pieces and number fields as a learner.
export async function exploreFractionLines(page,code,lang) {
  const lab=page.locator('[data-fractions-lab="'+code+'"]');
  const next=page.locator('button[data-lesson-nav="action-next"]:visible');
  const get=selector=>lab.locator(selector);
  const action=id=>get('[data-fraction-action="'+id+'"]');
  const input=id=>get('[data-fraction-input="'+id+'"]');
  const handle=get('[data-fraction-handle=marker]');
  const line=get('[data-fraction-line]');
  const used=[];
  const parts=code==='3.3A'||code==='3.3F'?6:8;
  const t=(en,es)=>lang==='es'?es:en;
  const locked=async(wrong=false)=>{
    assert.equal(await lab.getAttribute('data-lab-complete'),'false',code+' completed early');
    assert(await next.isDisabled(),code+' Next enabled too soon');
    if(wrong){
      const hint=get('[data-fraction-feedback=hint]');
      assert(await hint.isVisible() && (await hint.innerText()).trim(),code+' no hint for '+used.at(-1));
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
    await input(id).fill(String(value));used.push(id+'='+value);
    await locked();
  };
  const local=async(en,es)=>{
    const needle=t(en,es);
    assert((await lab.innerText()).replace(/\s+/g,' ').includes(needle),code+' missing '+needle);
  };
  const axis=async()=>{
    assert.equal(await line.getAttribute('data-denominator'),String(parts));
    const ticks=await get('[data-fraction-tick]').evaluateAll(elements=>elements.map(el=>
      ['x1','x2','y1','y2'].map(name=>Number(el.getAttribute(name)))));
    assert.equal(ticks.length,parts+1);
    for(const [i,[x,x2,y1,y2]]of ticks.entries()){
      assert.equal(x,56+528*i/parts);assert.equal(x,x2);
      assert(y1<94 && y2>94);
    }
  };
  const at=async n=>{
    await locked();
    assert.equal(await line.getAttribute('role'),'group');
    assert.equal(await line.evaluate(el=>getComputedStyle(el).touchAction),'pinch-zoom');
    assert.equal(await handle.getAttribute('aria-valuenow'),String(n));
    assert.equal(await handle.getAttribute('aria-valuemax'),String(parts));
    assert.equal(await handle.getAttribute('transform'),'translate('+(56+528*n/parts)+' 94)');
    assert.equal(await get('[data-fraction-step][data-counted=true]').count(),n);
    assert.equal(await action('left').isDisabled(),n===0);
    assert.equal(await action('right').isDisabled(),n===parts);
  };
  const key=async(name,n)=>{
    await handle.press(name);used.push('marker:'+name);await at(n);
  };
  const tick=async n=>{
    // A vertical SVG line has zero CSS width. Tap its painted position on
    // the actual board using the current (potentially reflowed) transform.
    await line.scrollIntoViewIfNeeded();
    const p=await line.evaluate((svg,index)=>{
      const mark=svg.querySelector('[data-fraction-tick="'+index+'"]');
      const local=new DOMPoint(Number(mark.getAttribute('x1')),94);
      const screen=local.matrixTransform(svg.getScreenCTM());
      return {x:screen.x,y:screen.y,exposed:svg.contains(document.elementFromPoint(screen.x,screen.y))};
    },n);
    assert(p.exposed,'Line tick is covered');
    await page.mouse.click(p.x,p.y);used.push('tick-'+n);await at(n);
  };
  const anchor=async(label,x)=>{
    const dot=get('[data-fraction-anchor="'+label+'"]');
    assert.equal(await dot.getAttribute('cx'),String(x));
    assert.equal(await dot.getAttribute('cy'),'94');
  };
  const strip=async(id,n,mask)=>{
    const row=get('[data-fraction-strip="'+id+'"]');
    const shaded=await row.locator('[data-fraction-piece]').evaluateAll(tiles=>tiles.map(cell=>{
      const r=cell.getBoundingClientRect();
      return {filled:cell.dataset.shaded==='true',left:r.left,width:r.width};
    }));
    const expected=await line.evaluate(svg=>{
      const matrix=svg.getScreenCTM();
      return [56,584].map(x=>new DOMPoint(x,94).matrixTransform(matrix).x);
    });
    assert.equal(shaded.length,n);
    const width=(expected[1]-expected[0])/n;
    for(const [i,part] of shaded.entries()){
      assert.equal(part.filled,Boolean(mask&(1<<i)));
      assert(Math.abs(part.left-expected[0]-i*width)<1 && Math.abs(part.width-width)<1,code+' strip misaligned');
    }
  };
  assert.equal(await lab.getAttribute('data-lab-beat'),'2');
  await locked();await axis();
  let drawing;
  if(code==='3.3A'){
    await local('Shade 5 of the 6 parts.','Sombrea 5 de las 6 partes.');
    await strip('strip',6,0);assert.equal(await handle.count(),0);
    for(const i of [1,2,3,4])await step('strip-'+i,i===1?'Space':undefined);
    await wrong('check-strip');
    await step('strip-5');await step('strip-6');await strip('strip',6,63);
    await wrong('check-strip');
    await step('strip-6');await strip('strip',6,31);
    await step('check-strip','Enter');await at(0);
    await tick(4);await wrong('check-point');
    await step('right');await at(5);await step('left');await at(4);
    await key('ArrowRight',5);await press('check-point');
    drawing=[6,31,5];
  }else if(code==='3.7A'){
    const points=[['1/8',1,122],['1/4',2,188],['1/2',4,320]];
    for(const [i,[label,n,x]]of points.entries()){
      await at(0);await local('Mark '+label,'Marca '+label);
      assert.equal(await input('count').inputValue(),'');
      assert(await action('check-point').isDisabled());
      await tick(n+1);await fill('count',n);await wrong('check-point');
      await key('ArrowLeft',n);
      await fill('count',n+1);await wrong('check-point');
      await local('Your point is in the right place','El punto está bien ubicado');
      await fill('count',n);
      await press('check-point',i===2?'Enter':undefined);
      if(i<2){await locked();await anchor(label,x);}
    }
    drawing=[8,1,2,4,1,2,4];
  }else if(code==='3.3B'){
    await local('Mark P','Marca P');await at(0);await anchor('P',386);
    await key('End',8);await wrong('check-point');
    await key('Home',0);await tick(5);await step('check-point');
    assert.equal(await handle.count(),0);
    await fill('numerator',5);assert(await action('check-fraction').isDisabled());
    await fill('denominator',9);await wrong('check-fraction');
    await local('denominator','denominador');
    await fill('denominator',8);await fill('numerator',4);await wrong('check-fraction');
    await fill('numerator',5);await press('check-fraction');
    drawing=[8,5,5,8];
  }else if(code==='3.3F'||code==='3.3G'){
    const strips=code==='3.3F';
    if(strips){
      await local('Start on the left','Empieza a la izquierda');
      await strip('top',3,0);await strip('bottom',6,0);
      for(const id of ['top-2','top-3','bottom-1','bottom-2','bottom-3','bottom-4'])await step(id);
      await wrong('check-strips');
      await step('top-3');await step('top-1');await step('check-strips');
      await strip('top',3,3);await strip('bottom',6,15);
    }
    const names=strips?['2/3','4/6']:['1/2','4/8'];
    const x=strips?408:320;
    await at(0);await local('Mark '+names[0],'Marca '+names[0]);
    await tick(2);await wrong('check-point');await key('ArrowUp',3);await key('ArrowRight',4);
    await step('check-point');await anchor(names[0],x);
    await at(0);await local('Mark '+names[1],'Marca '+names[1]);
    await tick(5);await wrong('check-point');await key('ArrowDown',4);await step('check-point');
    assert.equal(await handle.count(),0);
    for(const name of names)await anchor(name,x);
    const prefix=strips?'compare-':'reason-';
    await wrong(prefix+'0');await wrong(prefix+'2');await press(prefix+'1','Space');
    drawing=strips?[3,3,6,15,4,4,0,1]:[8,4,4,0,1];
  }else assert.fail('Unknown fraction-line activity '+code);
  await get('[data-fraction-feedback=success]').waitFor({state:'visible'});
  assert.equal(await lab.getAttribute('data-lab-complete'),'true');
  const sketch=get('[data-construction-sketch="'+code+'"]');
  assert.equal(await sketch.getAttribute('data-drawing'),drawing.join(','));
  assert.equal(await sketch.locator('input,button,[role=slider]').count(),0);
  assert.equal(await line.getAttribute('role'),'img');
  await axis();
  if(code==='3.3A'){await strip('strip',6,31);await anchor('5/6',496);}
  if(code==='3.7A'){
    await anchor('1/8',122);await anchor('1/4',188);await anchor('1/2',320);
    assert.deepEqual(await get('[data-lines-result] span').allInnerTexts(),
      ['1/8 = 1 × 1/8','1/4 = 2 × 1/8','1/2 = 4 × 1/8']);
  }
  if(code==='3.3B'){await anchor('P',386);await local('P = 5/8','P = 5/8');}
  if(code==='3.3F'||code==='3.3G'){
    if(code==='3.3F'){
      await strip('top',3,3);await strip('bottom',6,15);
      await anchor('2/3',408);await anchor('4/6',408);
      await local('The shaded lengths are equal','Las longitudes sombreadas son iguales');
    }else{
      await anchor('1/2',320);await anchor('4/8',320);
      await local('Both points are halfway','Los dos puntos están a la mitad');
    }
    assert(await sketch.locator('[data-first-explanation="0"]').isVisible());
    assert(await sketch.locator('[data-final-explanation="1"]').isVisible());
  }
  return used;
}
