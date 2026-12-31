import assert from 'node:assert/strict';

// The caller plays all three narration cues before starting. Every change
// below goes through a visible learner control, including incorrect work.
export async function exploreAngles(page,code,lang){
  const lab=page.locator('[data-angles-lab="'+code+'"]');
  const next=page.locator('button[data-lesson-nav="action-next"]:visible');
  const get=selector=>lab.locator(selector);
  const action=id=>get('[data-angle-action="'+id+'"]');
  const handle=id=>get('[data-angle-handle="'+id+'"]');
  const used=[];
  const locked=async(wrong=false)=>{
    assert.equal(await lab.getAttribute('data-lab-complete'),'false',code+' unlocked early');
    assert(await next.isDisabled(),code+' Next enabled before the construction was complete');
    if(wrong){
      const help=get('[data-angle-feedback=hint]');
      assert(await help.isVisible()&&(await help.innerText()).trim(),code+' no feedback for '+used.at(-1));
    }
  };
  const press=async(id,key)=>{
    const button=action(id);
    assert(await button.isVisible()&&await button.isEnabled(),code+' unavailable control '+id);
    if(key)await button.press(key);
    else await button.click();
    used.push(key?id+':'+key:id);
  };
  const part=async(id,key)=>{await press(id,key);await locked();};
  const wrong=async id=>{await press(id);await locked(true);};
  const adjust=async(id,key)=>{
    const gesture=await handle(id).evaluate(el=>getComputedStyle(el.ownerSVGElement).touchAction);
    assert.equal(gesture,'pinch-zoom',code+' must allow single-finger drawing and pinch zoom');
    await handle(id).press(key);
    used.push(id+':'+key);
    await locked();
  };
  const enter=async(id,value,keyboard=false)=>{
    const field=get('[data-angle-input="'+id+'"]');
    await field.fill(String(value));
    used.push(id+'='+value);
    await locked();
    if(keyboard){
      await field.press('Enter');used.push('check-'+id+':Enter');
    }else await press('check-'+id);
  };
  const reject=async(id,n)=>{await enter(id,n);await locked(true);};
  const localized=async(en,es)=>{
    const needle=lang==='es'?es:en;
    assert((await lab.innerText()).includes(needle),code+' missing '+needle);
  };
  const attr=(selector,name)=>get(selector).getAttribute(name);
  const checkScale=async()=>{
    const marks=await get('[data-angle-tick]').evaluateAll(items=>items.map(el=>[
      Number(el.dataset.angleTick),Number(el.getAttribute('x1')),Number(el.getAttribute('y1')),
    ]));
    assert.equal(marks.length,181);
    for(const [k,[value,x,y]] of marks.entries()){
      assert.equal(value,k);
      assert(Math.abs(Math.hypot(x,y)-208)<1e-6);
      assert(Math.abs(Math.atan2(-y,x)*180/Math.PI-k)<1e-6);
    }
    assert.deepEqual(await get('[data-angle-label]').allTextContents(),['0°','30°','60°','90°','120°','150°','180°']);
    assert.deepEqual(await get('[data-reverse-label]').allTextContents(),['180°','150°','120°','90°','60°','30°','0°']);
  };
  const checkRay=async degrees=>{
    const x=Number(await attr('[data-drawn-ray]','x2')),y=Number(await attr('[data-drawn-ray]','y2'));
    assert(Math.abs(Math.atan2(-y,x)*180/Math.PI-degrees)<1e-6,'Drawn ray angle '+code);
  };
  const align=async()=>{
    await checkScale();
    const plate='[data-protractor-center]';
    assert.equal(await attr(plate,'data-protractor-center'),'270,269');
    assert.equal(await attr(plate,'data-protractor-zero'),'10');
    await wrong('align');
    await adjust('center','ArrowUp');
    assert.equal(await attr(plate,'data-protractor-center'),'270,239');
    await part('center-down');
    await part('center-right','Enter');
    assert.equal(await attr(plate,'data-protractor-center'),'300,269');
    await wrong('align');
    await adjust('zero','ArrowDown');
    assert.equal(await attr(plate,'data-protractor-zero'),'5');
    await part('zero-cw');
    assert.equal(await attr(plate,'data-protractor-zero'),'0');
    await part('align');
    assert.equal(await handle('zero').count(),0);
  };
  assert.equal(await lab.getAttribute('lang'),lang);
  assert.equal(await lab.getAttribute('data-lab-beat'),'2');
  await locked();
  let drawing;
  if(code==='4.6A'){
    await localized('Choose two different rows','Elige dos filas distintas');
    await part('row-1','Space');
    await wrong('row-1');
    assert.equal(await get('[data-angle-row]').count(),1);
    await part('row-3');
    assert.equal(await get('[data-angle-row]').count(),2);
    await part('col-2');
    assert.equal(await get('[data-angle-segment]').count(),0);
    await wrong('whole');
    await part('mark-ab');
    assert.equal(await attr('[data-angle-segment]','x1'),'225');
    assert.equal(await attr('[data-angle-segment]','x2'),'225');
    assert.equal(await attr('[data-angle-segment]','y1'),'80');
    assert.equal(await attr('[data-angle-segment]','y2'),'240');
    await wrong('ray-b');await part('ray-right');await wrong('straight');
    await press('right-angle');
    assert.equal(await get('[data-right-angle]').count(),1);
    assert.equal(await attr('[data-angle-ray]','transform'),'translate(225 80) scale(1 1)');
    drawing=[2,1,2,3,5,1];
  }else if(code==='4.7A'){
    await part('circle','Enter');await part('base');
    await wrong('ray-45');await wrong('ray-180');
    await part('ray-90');
    assert.equal(await get('[data-ray-at]').count(),2);
    await wrong('arc-large');await press('arc-small');
    assert.equal(await attr('[data-angle-arc]','data-angle-arc'),'90');
    await localized('One quarter turn','Un cuarto de vuelta');
    drawing=[0,90];
  }else if(code==='4.7B'){
    assert.equal(await get('[data-slice]').count(),360);
    await wrong('slice-10');await wrong('slice-360');await part('slice-1','Space');
    await part('add1');await part('remove1');
    for(let k=0;k<4;k++)await part('add10');
    for(let k=0;k<6;k++)await part('add1');
    assert.equal(await attr('[data-angle-slices]','data-angle-slices'),'47');
    assert(await action('check-total').isDisabled());
    await reject('total',46);await reject('total','47.0');await enter('total',47,true);
    assert.equal(await get('[data-angle-result]').innerText(),'47 × 1° = 47°');
  }else if(code==='4.7C'){
    await wrong('base-left');await part('base','Enter');
    assert(await action('draw-op').isDisabled());
    await adjust('point','ArrowRight');
    for(let k=0;k<3;k++)await part('p-right');
    await wrong('draw-op');
    for(let k=0;k<3;k++)await part('p-up');
    assert.equal(await attr('[data-angle-board]','data-point'),'4,3');
    await part('draw-op');
    await checkRay(Math.atan2(3,4)*180/Math.PI);
    await align();
    await reject('measure',143);await reject('measure',36);await enter('measure',37,true);
    await checkRay(Math.atan2(3,4)*180/Math.PI);
    assert((await get('[data-angle-result]').innerText()).includes('≈ 37°'));
    drawing=[0,0,4,3,0,37];
  }else if(code==='4.7D'){
    await wrong('label-tip');await part('label-o','Enter');
    await align();
    await checkRay(90);
    await wrong('draw-angle');
    await adjust('ray','ArrowRight');await checkRay(91);
    await part('minus1');
    for(let i=0;i<3;i++)await part('plus10');
    await wrong('draw-angle');
    await part('plus5');await checkRay(125);await part('draw-angle');
    await wrong('scale-left');await press('scale-right');
    await checkRay(125);
    drawing=[0,0,0,125];
  }else if(code==='4.7E'){
    await wrong('open-49');await part('open-128','Enter');
    await wrong('split-147');await part('split-49');
    await reject('missing',177);await enter('missing',79,true);
    assert.equal(await get('[data-angle-result]').innerText(),'49° + 79° = 128°');
    drawing=[0,49,128];
  }else if(code==='4.6C'){
    const angles=await get('[data-angle-triangle]').evaluateAll(list=>list.map(el=>{
      const [a,b,c]=Array.from(el.points);
      const side=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
      const u=side(a,b),v=side(a,c);
      return Math.acos((u*u+v*v-side(b,c)**2)/(2*u*v))*180/Math.PI;
    }));
    assert.equal(angles.length,3);
    angles.forEach((n,k)=>assert(Math.abs(n-[75,90,112][k])<.001,'Triangle angle '+n));
    await wrong('right');await part('acute','Space');
    await wrong('obtuse');await part('right');
    await wrong('acute');await press('obtuse');
    assert.deepEqual(await get('[data-triangle-kind]').allTextContents(),lang==='es'
      ? ['Acutángulo','Rectángulo','Obtusángulo']:['Acute','Right','Obtuse']);
  }else if(code==='4.6D'){
    assert(await action('check-shapes').isDisabled());
    for(const id of ['square','rectangle','rhombus','triangle']){
      assert.equal(await action(id).locator('[data-square-corner]').count(),['square','rectangle'].includes(id)?4:0);
    }
    await part('square','Space');await wrong('check-shapes');
    await part('rhombus');await wrong('check-shapes');await part('rhombus');
    await part('triangle');await wrong('check-shapes');await part('triangle');
    await part('rectangle');await press('check-shapes');
    assert.equal(await get('button[aria-pressed=true]').count(),2);
    await localized('Square and rectangle','Cuadrado y rectángulo');
  }else if(code==='4.6B'){
    assert.equal(Number(await attr('[data-mirror-rect]','width'))/Number(await attr('[data-mirror-rect]','height')),1.5);
    await part('tl');await wrong('br');
    assert.equal(await get('[data-mirror-axis]').count(),0);
    await part('top','Enter');await part('bottom');
    assert.equal(await get('[data-mirror-axis=v]').count(),1);
    await part('bottom');await wrong('top');
    assert.equal(await get('[data-mirror-axis]').count(),1);
    await part('left');await part('right');
    assert.equal(await get('[data-mirror-axis=h]').count(),1);
    assert(Number(await attr('[data-reflected-corner]','cy'))>355);
    await wrong('diagonal-yes');await press('diagonal-no');
    drawing=[3,0,3,4,0,2,6,2];
  }else assert.fail('Unsupported angle activity '+code);
  await get('[data-angle-feedback=success]').waitFor({state:'visible'});
  assert.equal(await lab.getAttribute('data-lab-complete'),'true');
  assert(await get('[data-angle-result]').isVisible());
  const sketch=get('[data-construction-sketch]');
  if(drawing){
    assert.equal(await sketch.getAttribute('data-construction-sketch'),code);
    assert.equal(await sketch.getAttribute('data-drawing'),drawing.join(','));
    assert.equal(await sketch.locator('button,input,[tabindex]').count(),0);
    if(code==='4.7C'||code==='4.7D'){
      const gesture=await sketch.locator('[data-angle-board]').evaluate(el=>getComputedStyle(el).touchAction);
      assert.equal(gesture,'auto',code+' saved drawing must allow scrolling');
    }
  }else assert.equal(await sketch.count(),0);
  return used;
}
