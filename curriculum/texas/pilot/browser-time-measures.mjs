import assert from 'node:assert/strict';

// Begin after the three spoken cues. Read the live geometry and exercise
// the same controls as a learner, including a drag through 12 o'clock.
export async function exploreTimeMeasures(page,code,lang){
  const lab=page.locator('[data-time-measures-lab="'+code+'"]');
  const get=selector=>lab.locator(selector);
  const next=page.locator('button[data-lesson-nav="action-next"]:visible');
  const action=id=>get('[data-c2-action="'+id+'"]');
  const input=id=>get('[data-c2-input="'+id+'"]');
  const used=[];
  const locked=async(wrong=false)=>{
    assert.equal(await lab.getAttribute('data-lab-complete'),'false',code+' completed early');
    assert(await next.isDisabled(),code+' Next enabled early');
    if(wrong){
      const hint=get('[data-c2-feedback=hint]');
      assert(await hint.isVisible()&&(await hint.innerText()).trim(),code+' no help for '+used.at(-1));
    }
  };
  const press=async(id,key)=>{
    const control=action(id);
    assert(await control.isVisible()&&await control.isEnabled(),code+' unavailable action '+id);
    if(key)await control.press(key);
    else await control.click();
    used.push(key?id+':'+key:id);
  };
  const part=async(id,key)=>{await press(id,key);await locked();};
  const wrong=async id=>{await press(id);await locked(true);};
  const enter=async(name,n,key=false)=>{
    const field=input(name);
    await field.fill(String(n));used.push(name+'='+n);await locked();
    if(key){await field.press('Enter');used.push('check-'+name+':Enter');}
    else await press('check-'+name);
  };
  const reject=async(name,n)=>{
    await enter(name,n);await locked(true);
    assert.equal(await input(name).getAttribute('aria-invalid'),'true');
  };
  const localized=async(en,es)=>{
    const value=await lab.innerText();
    assert(value.includes(lang==='es'?es:en),code+' classroom text');
  };
  const number=async(selector,name)=>Number(await get(selector).getAttribute(name));
  let expected,first,final;
  assert.equal(await lab.getAttribute('lang'),lang);
  assert.equal(await lab.getAttribute('data-lab-beat'),'2');
  await locked();
  if(code==='3.7C'){
    const handle=get('[data-minute-handle]');
    const clock=get('[data-time-clock]');
    const verifyClock=async(svg,minute)=>{
      assert.equal(await svg.getAttribute('data-clock-minutes'),String(minute));
      assert.equal(await svg.locator('[data-clock-tick]').count(),60);
      for(const [name,r,turn] of [['minute',109,60],['hour',68,720]]){
        const hand=svg.locator('[data-'+name+'-hand]');
        const x=Number(await hand.getAttribute('x2'))-160,y=Number(await hand.getAttribute('y2'))-160;
        assert(Math.abs(Math.hypot(x,y)-r)<1e-6);
        const measured=(Math.atan2(x,-y)/(2*Math.PI)+1)%1;
        assert(Math.abs(measured-minute%turn/turn)<1e-6,name+' hand at '+minute);
      }
    };
    const at=async minute=>{
      await get('[data-minute-handle][aria-valuenow="'+minute+'"]').waitFor({state:'visible'});
      await verifyClock(clock,minute);
      assert.equal(await handle.getAttribute('aria-valuenow'),String(minute));
      await locked();
    };
    const byKey=async(key,minute)=>{
      await handle.press(key);
      used.push('minute:'+key);
      await at(minute);
    };
    const drag=async(from,to)=>{
      await handle.scrollIntoViewIfNeeded();
      const arc=await handle.evaluate((knob,[from,to])=>{
        const svg=knob.ownerSVGElement;
        const matrix=svg.getScreenCTM();
        const point=minute=>{
          const angle=(minute%60)*2*Math.PI/60;
          const p=new DOMPoint(160+109*Math.sin(angle),160-109*Math.cos(angle)).matrixTransform(matrix);
          return [p.x,p.y];
        };
        const start=point(from);
        return {exposed:knob.contains(document.elementFromPoint(...start)),gesture:getComputedStyle(svg).touchAction,
          steps:Array.from({length:Math.abs(to-from)+1},(_,i)=>point(from+i*Math.sign(to-from)))};
      },[from,to]);
      assert(arc.exposed,'Minute hand is covered');
      assert.equal(arc.gesture,'pinch-zoom');
      await page.mouse.move(...arc.steps[0]);await page.mouse.down();
      try{
        for(const [k,point] of arc.steps.slice(1).entries()){
          await page.mouse.move(...point);
          const time=from+(k+1)*Math.sign(to-from);
          if(time===600)await at(time);
        }
      }finally{await page.mouse.up();}
      used.push('drag-minute:'+from+'-'+to);
      await at(to);
    };
    await at(585);
    await localized('9:45 a.m.','9:45 a. m.');
    await wrong('paint');
    await byKey('ArrowLeft',584);await byKey('ArrowRight',585);
    await drag(585,610);
    await part('paint','Space');
    assert.equal(await get('[data-time-jump="25"]').count(),1);
    await wrong('clean');
    await byKey('PageUp',615);await part('plus5');await part('plus5','Enter');
    await at(625);await part('clean');
    const pins=await get('[data-time-pin]').evaluateAll(nodes=>nodes.map(n=>[
      Number(n.dataset.timePin),Number(n.querySelector('circle').getAttribute('cx')),
    ]));
    assert.deepEqual(pins,[[585,45],[610,320],[625,485]]);
    assert.equal((pins[1][1]-pins[0][1])*15,(pins[2][1]-pins[1][1])*25);
    await part('reverse-all');await drag(625,585);
    await part('reverse-clean');await at(625);
    await wrong('reverse');await byKey('PageDown',620);
    await part('minus5');await part('minus5');await at(610);await part('reverse');
    assert.equal(await number('[data-time-reverse]','data-time-reverse'),15);
    await wrong('same-hour');await press('hour-turn');
    expected=[585,610,625,610,0,1];first='0';final='1';
    const clocks=await clock.all();
    assert.equal(clocks.length,3);
    for(const [i,minute] of [585,610,625].entries())await verifyClock(clocks[i],minute);
    assert.deepEqual(await get('[data-time-jump]').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.timeJump))),[25,15]);
    await localized('10:25 − 15 min = 10:10','10:25 − 15 min = 10:10');
  }else if(code==='3.7D'){
    const outline=await get('[data-jug-outline]').getAttribute('d');
    assert.equal(await get('[data-jug=empty]').count(),1);
    assert.equal(await get('[data-jug-water]').count(),0);
    await part('fill','Space');
    assert.equal(await get('[data-jug-water]').count(),1);
    await wrong('weight');await part('capacity');
    await part('weigh','Enter');
    assert.equal(await number('[data-jug-needle]','data-jug-needle'),30);
    await wrong('capacity');await part('weight');
    await part('empty');
    assert.equal(await get('[data-jug=empty] [data-jug-water]').count(),0);
    assert.deepEqual(await get('[data-jug-outline]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('d'))),[outline,outline]);
    assert.deepEqual(await get('[data-jug-needle]').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.jugNeedle))),[30,-30]);
    await wrong('stays-weight');await press('stays-capacity');
    expected=[2,1,1,2,2,1];first='2,1,2';final='1,2,1';
    await localized('The capacity stays the same.','La capacidad se mantiene igual.');
  }else if(code==='3.7E'){
    await wrong('scale');await part('cup','Enter');await wrong('lb');await part('ml');
    const marks=await get('[data-cup-mark]').evaluateAll(nodes=>nodes.map(n=>[
      Number(n.querySelector('text').textContent),Number(n.querySelector('line').getAttribute('y1')),
    ]));
    assert.deepEqual(marks,[[0,229],[100,194],[200,159],[300,124],[400,89],[500,54]]);
    assert(await action('remove').isDisabled());
    await part('pour');await reject('water',100);
    await part('pour');await part('pour');await part('pour');await reject('water',400);
    await part('remove');
    assert.equal(await number('[data-water-level]','data-water-level'),300);
    assert.equal(await number('[data-water-surface]','data-water-surface'),marks[3][1]);
    assert(await action('check-water').isDisabled());
    await reject('water','3mL');await reject('water',3);
    await enter('water',300,true);await locked();
    await wrong('cup');await part('scale');await wrong('ml');await part('lb','Space');
    assert.equal(await number('[data-scale-pointer]','data-scale-pointer'),0);
    assert.equal(await get('[data-c2-bag]').count(),0);
    assert.equal(await input('bag').count(),0);
    await part('weigh');
    assert.equal(await get('[data-c2-bag]').count(),1);
    const scale=await get('[data-scale-mark]').evaluateAll(marks=>marks.map(m=>Number(m.querySelector('text').textContent)));
    assert.deepEqual(scale,[0,1,2,3,4,5,6]);
    const x=await number('[data-scale-pointer]','x2')-160,y=245-await number('[data-scale-pointer]','y2');
    assert(Math.abs(Math.atan2(x,y)*180/Math.PI-30)<1e-6);
    await reject('bag',5);await reject('bag','4.0');await enter('bag',4,true);
    expected=[2,1,2,1,300,1,2,1,2,4];first='2,2,1,1';final='1,1,2,2';
    await localized('3 × 100 mL = 300 mL','3 × 100 mL = 300 mL');
    await localized('4 × 1 lb = 4 lb','4 × 1 lb = 4 lb');
  }else assert.fail('Unexpected time and measures code '+code);
  await get('[data-c2-feedback=success]').waitFor({state:'visible'});
  assert.equal(await lab.getAttribute('data-lab-complete'),'true');
  const drawing=get('[data-construction-sketch="'+code+'"]');
  assert.equal(await drawing.getAttribute('data-drawing'),expected.join(','));
  assert.equal(await drawing.getAttribute('lang'),lang);
  assert(await drawing.locator('[data-c2-sketch="'+code+'"]').isVisible());
  assert.equal(await drawing.locator('button,input,[tabindex],[role=slider]').count(),0);
  const firstNode=drawing.locator('[data-first-explanation="'+first+'"]');
  const finalNode=drawing.locator('[data-final-explanation="'+final+'"]');
  assert(await firstNode.isVisible() && await finalNode.isVisible());
  assert.notEqual(await firstNode.locator('span').innerText(),await finalNode.locator('span').innerText());
  return used;
}
