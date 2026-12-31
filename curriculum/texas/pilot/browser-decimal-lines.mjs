import assert from 'node:assert/strict';

// The two 4.2H markers are counting tools. Neither the screen nor the
// accessibility tree should give away the decimals students must enter.
export async function placeDecimalStepMarkers(page,lang){
  const tool=page.locator('[data-independent-decimal-lines="4.2H"]');
  const fields=page.locator('[data-retest-field]');
  const noAnswers=async()=>{
    const readouts=await tool.getByRole('slider').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-valuetext')));
    assert.doesNotMatch([await tool.innerText(),await tool.ariaSnapshot(),...readouts].join('\n'),
      /0[.,]01|hundredth|centésimo|2[.,]5[1-9]/i);
    assert.deepEqual(await fields.evaluateAll(nodes=>nodes.map(n=>n.value)),['','','']);
    assert(await page.locator('[data-submit-retest]').isDisabled());
  };
  await noAnswers();
  const placed=[];
  for(const [marker,steps] of [['P',4],['Q',8]]){
    const line=tool.locator('[data-decimal-retest-point="'+marker+'"]');
    const slider=line.getByRole('slider');
    assert.equal(await slider.getAttribute('aria-valuemin'),'0');
    assert.equal(await slider.getAttribute('aria-valuemax'),'10');
    const buttons=line.getByRole('button');
    assert.deepEqual(await buttons.allTextContents(),lang==='es'?
      ['Un paso a la izquierda','Un paso a la derecha']:['One step left','One step right']);
    const fromLeft=marker==='P',start=fromLeft?'2.50':'2.60';
    assert.equal(await slider.getAttribute('transform'),fromLeft?'translate(60 90)':'translate(580 90)');
    assert.equal(await slider.getAttribute('aria-valuetext'),(lang==='es'?'Empieza en ':'Start at ')+start);
    assert(await buttons.nth(fromLeft?0:1).isDisabled());
    if(marker==='P'){
      await buttons.nth(1).click();
      await noAnswers();
      for(let j=0;j<3;j++)await slider.press('ArrowRight');
    }else{
      await buttons.nth(0).click();
      await noAnswers();
      assert.equal(await slider.getAttribute('aria-valuenow'),'9');
      await slider.press('ArrowLeft');
    }
    await noAnswers();
    assert.equal(await slider.getAttribute('aria-valuenow'),String(steps));
    assert.equal(await slider.getAttribute('aria-valuetext'),(fromLeft?4:2)+(lang==='es'?' pasos desde ':' steps from ')+start);
    assert.equal(await line.locator('[data-decimal-distance]').getAttribute('d'),fromLeft?'M60 90H268':'M580 90H476');
    assert.equal(await slider.getAttribute('transform'),'translate('+(60+52*steps)+' 90)');
    assert.equal(await line.getAttribute('data-marker'),String(250+steps));
    placed.push({marker,value:250+steps});
  }
  return placed;
}

// Run after all three spoken cues. Convert distances only through visible
// controls. The positions below are independent of the component's math.
export async function exploreDecimalLines(page,code,lang){
  const lab=page.locator('[data-decimals-lab="'+code+'"]');
  const next=page.locator('button[data-lesson-nav="action-next"]:visible');
  const get=selector=>lab.locator(selector);
  const action=id=>get('[data-c3-action="'+id+'"]');
  const input=id=>get('[data-c3-input="'+id+'"]');
  const handle=get('[data-decimal-handle=marker]');
  const axis=scale=>get('[data-decimal-line][data-scale="'+scale+'"]');
  const used=[];
  const distance=code==='4.3G';
  assert(distance||code==='4.2H');
  const t=(en,es)=>lang==='es'?es:en;
  const text=async(en,es)=>{
    const needle=t(en,es);
    assert((await lab.innerText()).replace(/\s+/g,' ').includes(needle),code+' missing '+needle);
  };
  const locked=async(wrong=false)=>{
    assert.equal(await lab.getAttribute('data-lab-complete'),'false',code+' completed early');
    assert(await next.isDisabled(),code+' Next enabled too soon');
    if(wrong){
      const hint=get('[data-c3-feedback=hint]');
      assert(await hint.isVisible() && (await hint.innerText()).trim(),code+' missing hint after '+used.at(-1));
    }
  };
  const press=async(id,key)=>{
    const control=action(id);
    assert(await control.isVisible() && await control.isEnabled(),code+' unavailable '+id);
    if(key)await control.press(key);
    else await control.click();
    used.push(key?id+':'+key:id);
  };
  const wrong=async id=>{await press(id);await locked(true);};
  const part=async(id,key)=>{await press(id,key);await locked();};
  const fill=async(id,value)=>{
    await input(id).fill(String(value));used.push(id+'='+value);await locked();
  };
  const verifyAxis=async(scale,low,high)=>{
    const line=axis(scale);
    assert.equal(await line.getAttribute('data-start'),String(low));
    assert.equal(await line.getAttribute('data-end'),String(high));
    const marks=await line.locator('[data-decimal-tick]').evaluateAll(items=>items.map(el=>
      ['data-decimal-tick','x1','x2','y1','y2'].map(attr=>Number(el.getAttribute(attr)))));
    assert.equal(marks.length,high-low+1);
    for(const [k,[n,x,x2,y1,y2]]of marks.entries()){
      assert.equal(n,low+k);
      assert(Math.abs(x-(60+520*k/(high-low)))<1e-6 && x===x2 && y1<90 && y2>90,'Misplaced tick '+n);
    }
  };
  const at=async value=>{
    await handle.waitFor({state:'visible'});
    assert.equal(await handle.getAttribute('aria-valuenow'),String(value));
    assert.equal(await get('[data-decimal-position]').getAttribute('data-decimal-position'),String(value));
    await locked();
  };
  const key=async(name,value)=>{
    await handle.press(name);used.push('marker:'+name);await at(value);
  };
  async function drag(scale,from,to,finalX){
    await at(from);
    const line=axis(scale);
    assert.equal(await line.getAttribute('role'),'group');
    await line.scrollIntoViewIfNeeded();
    const {start,end,exposed,touch}=await handle.evaluate((node,x)=>{
      const svg=node.ownerSVGElement;
      const a=new DOMPoint(0,0).matrixTransform(node.getScreenCTM());
      const b=new DOMPoint(x,90).matrixTransform(svg.getScreenCTM());
      return {start:[a.x,a.y],end:[b.x,b.y],exposed:node.contains(document.elementFromPoint(a.x,a.y)) &&
        svg.contains(document.elementFromPoint(b.x,b.y)),touch:getComputedStyle(svg).touchAction};
    },finalX);
    assert(exposed && Math.abs(start[0]-end[0])>10,code+' handle unreachable');
    assert.equal(touch,'pinch-zoom');
    await page.mouse.move(...start);await page.mouse.down();
    try{
      await page.mouse.move(...end,{steps:20});
      // The marker must follow the pointer while it is still pressed.
      await get('[data-decimal-handle=marker][aria-valuenow="'+to+'"]').waitFor({state:'visible'});
    }finally{await page.mouse.up();}
    await at(to);
    assert.equal(await handle.getAttribute('transform'),'translate('+finalX+' 90)');
    used.push('drag-'+scale+':'+from+'-'+to);
  }
  assert.equal(await lab.getAttribute('data-lab-beat'),'2');
  assert.equal(await lab.getAttribute('lang'),lang);
  await locked();
  if(distance){
    await text('Mark 6/10','Marca 6/10');
    await verifyAxis('whole',0,100);
    assert.equal(await axis('zoom').count(),0);
    assert(await action('check-point').isDisabled());
    await key('PageUp',10);
    await fill('distance',6);await wrong('check-point');
    await key('Home',0);
    await drag('whole',0,60,372);
    await wrong('check-point');
    await fill('distance',60);await part('check-point','Enter');
    await text('Mark 0.65','Marca 0.65');
    assert.equal(await input('distance').inputValue(),'');
    await verifyAxis('zoom',60,70);
    const band=axis('whole').locator('[data-zoom-band]');
    assert.equal(await band.getAttribute('x'),'372');
    assert.equal(await band.getAttribute('width'),'52');
    await drag('zoom',60,65,320);
    await part('right');await at(66);
    await fill('distance',65);await wrong('check-point');
    await key('ArrowLeft',65);
    await fill('distance',5);await wrong('check-point');
    await fill('distance',65);await part('check-point');
    assert.equal(await handle.count(),0);
    await fill('gap',50);await wrong('check-gap');
    await fill('gap','0.05');await wrong('check-gap');
    await fill('gap',5);await part('check-gap');
  }else{
    await text('7 steps to the right','7 pasos a la derecha');
    await verifyAxis('whole',100,200);await verifyAxis('zoom',120,130);
    const band=axis('whole').locator('[data-zoom-band]');
    assert.equal(await band.getAttribute('x'),'164');
    assert.equal(await band.getAttribute('width'),'52');
    await key('End',130);await wrong('check-point');
    await key('Home',120);
    await drag('zoom',120,127,424);
    await part('left');await at(126);await wrong('check-point');
    await key('ArrowRight',127);
    assert.equal(await get('[data-decimal-jump]').count(),7);
    await part('check-point');
    assert.equal(await handle.count(),0);
    await fill('unit','0.1');
    assert(await action('check-value').isDisabled());
    await fill('decimal','1.90');await wrong('check-value');
    await fill('unit',t('0.01','0,01'));await wrong('check-value');
    await fill('decimal','1.271');await wrong('check-value');
    await fill('decimal',t('1.27','1,27'));await part('check-value','Enter');
  }
  await wrong('reason-0');await wrong('reason-2');await press('reason-1','Space');
  await get('[data-c3-feedback=success]').waitFor({state:'visible'});
  assert.equal(await lab.getAttribute('data-lab-complete'),'true');
  const sketch=get('[data-construction-sketch="'+code+'"]');
  const drawing=distance?[60,65,60,65,5,0,1]:[120,130,127,1,127,0,1];
  assert.equal(await sketch.getAttribute('data-drawing'),drawing.join(','));
  assert.equal(await sketch.locator('button,input,select,[role=slider]').count(),0);
  assert(await sketch.locator('[data-c3-sketch="'+code+'"]').isVisible());
  assert(await sketch.locator('[data-first-explanation="0"]').isVisible());
  assert(await sketch.locator('[data-final-explanation="1"]').isVisible());
  for(const [scale,low,high]of distance?[['whole',0,100],['zoom',60,70]]:[['whole',100,200],['zoom',120,130]]){
    await verifyAxis(scale,low,high);
    const anchors=await axis(scale).locator('[data-decimal-anchor]').evaluateAll(nodes=>nodes.map(el=>
      [Number(el.dataset.hundredths),Number(el.getAttribute('cx')),Number(el.getAttribute('cy'))]));
    const expected=distance?[60,65]:[127];
    assert.equal(anchors.length,expected.length);
    for(const [i,[n,x,y]]of anchors.entries()){
      assert.equal(n,expected[i]);assert.equal(y,90);assert(Math.abs(x-(60+(n-low)*520/(high-low)))<1e-6);
    }
  }
  const equations=await sketch.locator('[data-c3-result] span').allInnerTexts();
  assert.deepEqual(equations,distance?['6/10 = 60/100','0.65 = 65/100','65/100 − 60/100 = 5/100']:['1.20 + 7 × 0.01 = 1.27']);
  return used;
}
