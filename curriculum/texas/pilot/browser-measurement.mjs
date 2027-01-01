import assert from 'node:assert/strict';

// Drive real buttons and inputs after the three narration cues. Check the
// geometry drawn in the page as well as the answer and the Next control.
export async function exploreMeasurement(page,code,lang) {
  const lab=page.locator('[data-measurement-lab="'+code+'"]');
  const next=page.locator('button[data-lesson-nav="action-next"]:visible');
  const action=id=>lab.locator('[data-measure-action="'+id+'"]');
  const input=id=>lab.locator('[data-measure-input="'+id+'"]');
  const used=[];
  const localized=async(en,es)=>{
    const expected=lang==='es'?es:en;
    assert((await lab.innerText()).includes(expected),code+' missing '+expected);
  };
  const locked=async(wrong=false)=>{
    assert.equal(await lab.getAttribute('data-lab-complete'),'false',code+' unlocked early');
    assert(await next.isDisabled(),code+' Next enabled before completion');
    if(wrong){
      const hint=lab.locator('[data-measure-feedback=hint]');
      assert(await hint.isVisible() && (await hint.innerText()).trim(),code+' missing feedback after '+used.at(-1));
    }
  };
  const press=async(id,key)=>{
    const button=action(id);
    assert(await button.isVisible() && await button.isEnabled(),code+' action unavailable '+id);
    if(key)await button.press(key);
    else await button.click();
    used.push(key?id+':'+key:id);
  };
  const part=async(id,key)=>{await press(id,key);await locked();};
  const wrong=async id=>{await press(id);await locked(true);};
  const fill=async(id,n)=>{
    await input(id).fill(String(n));
    used.push(id+'='+n);
    await locked();
  };
  const enter=async(id,n,keyboard=false)=>{
    await fill(id,n);
    if(keyboard){
      await input(id).press('Enter');
      used.push('check-'+id+':Enter');
    }else await press('check-'+id);
  };
  const reject=async(id,n)=>{await enter(id,n);await locked(true);};
  const rectangle=async(selector,w,h)=>{
    const rect=lab.locator(selector).first();
    assert.equal(Number(await rect.getAttribute('width')),w);
    assert.equal(Number(await rect.getAttribute('height')),h);
  };
  assert.equal(await lab.getAttribute('lang'),lang);
  assert.equal(await lab.getAttribute('data-lab-beat'),'2');
  await locked();
  let expected;
  if(code==='3.6A'){
    await localized('Only flat faces','Solo caras planas');
    const flat=['cube','triangle','box'],curved=['sphere','cylinder','cone'];
    const names=['cube','sphere','cylinder','cone','triangle','box'];
    for(const [k,name] of names.entries()){
      const choice=flat.includes(name)?'flat':'curved';
      assert.equal(await lab.locator('[data-solid][data-current=true]').getAttribute('data-solid'),name);
      await wrong(choice==='flat'?'curved':'flat');
      assert.equal(await lab.locator('[data-sorted]').count(),k);
      await press(choice,k===0?'Space':undefined);
      if(k<5){
        await locked();
        assert.equal(await lab.locator('[data-solid="'+name+'"] [data-sorted]').getAttribute('data-sorted'),choice);
      }
    }
    for(const [kind,ids] of [['flat',flat],['curved',curved]]){
      const group=lab.locator('[data-solid-group="'+kind+'"] [data-solid]');
      assert.deepEqual(await group.evaluateAll(nodes=>nodes.map(el=>el.dataset.solid)),ids);
      assert.equal(await group.locator('svg').count(),3);
    }
    await localized('Every solid in the other group has a curved surface.','Cada cuerpo del otro grupo tiene alguna superficie curva.');
  }else if(code==='3.6B'){
    const families=lab.locator('[data-family]');
    assert.deepEqual(await families.evaluateAll(nodes=>nodes.map(n=>n.dataset.family)),
      ['Rectangle','Rhombus','Square','Parallelogram','Trapezoid']);
    for(const shape of await families.locator('polygon').all()){
      assert.equal((await shape.getAttribute('points')).split(' ').length,4);
    }
    await wrong('sides-3');await wrong('sides-5');await part('sides-4','Enter');
    const draw=async ids=>{
      for(const [index,id] of ids.entries()){
        assert(await action('check-shape').isDisabled());
        await part('peg-'+id,index===0?'Space':undefined);
        assert(await action('peg-'+id).isDisabled());
      }
      assert(await action('check-shape').isEnabled());
    };
    assert(await action('undo').isDisabled() && await action('clear').isDisabled());
    await draw(['A1','D1','D3','A3']); // two pairs of parallel sides
    await wrong('check-shape');await part('undo');assert(await action('check-shape').isDisabled());
    assert(await action('peg-A3').isEnabled());
    await part('clear');
    await draw(['A1','B1','C1','D3']); // three consecutive collinear points
    await wrong('check-shape');await part('clear');
    await draw(['A1','E3','D1','B4']); // crossing despite four distinct directions
    await wrong('check-shape');await part('clear');
    await draw(['A1','D1','E3','B4']);
    const points='50,50 350,50 450,250 150,350';
    assert.equal(await lab.locator('[data-measure-polygon]').getAttribute('points'),points);
    await press('check-shape','Enter');
    const sketch=lab.locator('[data-measure-sketch="A1,D1,E3,B4"]');
    assert(await sketch.isVisible());
    assert.equal(await sketch.locator('[data-measure-polygon]').getAttribute('points'),points);
    assert.equal(await sketch.locator('button,input').count(),0);
    await localized('no parallel sides','ni hay lados paralelos');
  }else if(code==='3.7B'){
    const lines=await lab.locator('[data-measure-edge]').evaluateAll(elements=>elements.map(el=>
      ['x1','y1','x2','y2'].map(attr=>Number(el.getAttribute(attr)))));
    assert.equal(lines.length,5);
    let perimeter=0;
    for(const [i,[x,y,x2,y2]]of lines.entries()){
      assert.deepEqual([x2,y2],lines[(i+1)%5].slice(0,2));
      const length=Math.hypot(x2-x,y2-y)/26;
      assert(Math.abs(length-[6,7,5,4,6][i])<1e-6,'Side drawn out of scale');
      perimeter+=length;
    }
    assert(Math.abs(perimeter-28)<1e-6);
    await localized('Select the four known lengths.','Selecciona las cuatro longitudes conocidas.');
    await wrong('unknown');
    for(const [i,n] of [6,7,5,4].entries()){
      assert.equal(await input('subtotal').count(),0);
      await part('side-'+n,i===0?'Space':undefined);
      assert.equal(await lab.locator('[data-measure-edge][data-selected=true]').count(),i+1);
      if(i<3)assert(await action('side-'+n).isDisabled());
    }
    assert(await action('check-subtotal').isDisabled());
    await reject('subtotal','22cm');await reject('subtotal',28);
    await enter('subtotal',22,true);await locked();
    assert.equal(await input('missing').inputValue(),'');
    await reject('missing',22);await enter('missing',6);
    expected='28 cm − 22 cm = 6 cm';
  }else if(code==='3.6C'){
    const rows=lab.locator('[data-measure-row]');
    assert.equal(await rows.count(),5);
    for(const row of await rows.all())assert.equal(await row.locator('[data-measure-filled]').count(),7);
    await rectangle('[data-measure-filled]',36,36);
    assert.equal(await lab.locator('[data-measure-filled=true]').count(),0);
    for(let k=1;k<=5;k++){
      await part('fill-row',k===1?'Enter':undefined);
      assert.equal(await lab.locator('[data-measure-filled=true]').count(),7*k);
    }
    await wrong('add');await part('multiply');
    await reject('area',12);await enter('area',35,true);await locked();
    await wrong('units');await press('square-units');
    expected=lang==='es'?'5 × 7 = 35 unidades cuadradas':'5 × 7 = 35 square units';
  }else if(code==='3.6D'){
    assert.equal(await lab.locator('[data-measure-cell]').count(),35);
    assert.equal(await lab.locator('[data-corner=true]').count(),6);
    await rectangle('[data-measure-cell]',36,36);
    await rectangle('[data-measure-corner]',108,72);
    await part('cut','Space');
    assert.equal(await lab.locator('[data-measure-cell]').count(),29);
    assert.equal(await lab.locator('[data-corner=true]').count(),0);
    await wrong('split-d');
    for(const [split,a,b,path] of [['h',8,21,'M60 111H204'],['v',20,9,'M204 111V219']]){
      await part('split-'+split);
      assert.equal(await lab.locator('[data-measure-cell=A]').count(),a);
      assert.equal(await lab.locator('[data-measure-cell=B]').count(),b);
      assert.equal(await lab.locator('[data-split-line]').getAttribute('d'),path);
      assert.equal(await input('part-a').inputValue(),'');
      assert.equal(await input('part-b').inputValue(),'');
      await fill('part-a',a);
      assert(await action('check-parts').isDisabled());
      await fill('part-b',b+6);await wrong('check-parts');
      await fill('part-b',b);await part('check-parts');
      await reject('total',35);await enter('total',29,true);await locked();
      await wrong('cm');
    }
    await press('cm2');
    expected='20 cm² + 9 cm² = 29 cm²';
  }else{
    assert.fail('Unsupported measurement lab '+code);
  }
  await lab.locator('[data-measure-feedback=success]').waitFor({state:'visible'});
  assert.equal(await lab.getAttribute('data-lab-complete'),'true');
  const output=lab.locator('[data-measure-result]');
  assert(await output.isVisible());
  if(expected)assert.equal(await output.innerText(),expected,code+' final result');
  return used;
}
