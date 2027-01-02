import assert from 'node:assert/strict';

// An independent UI oracle. No storage or playback changes. The outer
// walk calls this once the three cues have played at their normal speed.
export async function explorePatternTable(page,code,lang,{mode='main',onDrag}={}){
  assert.equal(code,'4.5B');
  assert(['main','direct','alternate'].includes(mode));
  assert(['en','es'].includes(lang));
  const main=mode==='main',alternate=mode==='alternate';
  const root='[data-patterns-lab="4.5B"]';
  const lab=page.locator(root);
  const next=page.locator('button[data-lesson-nav="action-next"]:visible');
  const get=selector=>lab.locator(selector);
  const action=id=>get('[data-pattern-action="'+id+'"]');
  const field=n=>get('[data-pattern-input="value-'+n+'"]');
  const slider=get('[data-pattern-handle]');
  const trackSelector=root+' [data-pattern-track]';
  const positions=[1,2,3,4,10],values=[5,8,11,14,32];
  const order=alternate?[10,4,3,2,1]:positions;
  const rule=alternate?'n × 3 + 2':'3 × n + 2';
  const expressions=alternate?['1 × 3 + 2','2 × 3 + 2','3 × 3 + 2','4 × 3 + 2','10 × 3 + 2']
    :['3 × 1 + 2','3 × 2 + 2','3 × 3 + 2','3 × 4 + 2','3 × 10 + 2'];
  const drawing=[...(alternate?[0,3,2]:[3,0,2]),...order,...values,main?0:1,1];
  const touch=await page.evaluate(()=>navigator.maxTouchPoints>0);
  const used=[];
  const locked=async(wrong=false)=>{
    assert.equal(await lab.getAttribute('data-lab-complete'),'false','4.5B completed prematurely');
    assert(await next.isDisabled(),'Next enabled before a complete table and explanation');
    if(wrong){
      const message=get('[data-c4-feedback=hint]');
      assert(await message.isVisible() && (await message.innerText()).trim(),'Missing feedback after '+used.at(-1));
    }
  };
  const press=async(id,key)=>{
    const button=action(id);
    assert(await button.isVisible() && await button.isEnabled(),code+' unavailable '+id);
    assert.equal(await button.getAttribute('type'),'button');
    if(key)await button.press(key);
    else if(touch)await button.tap();
    else await button.click();
    used.push(key?id+':'+key:id);
  };
  const part=async(id,key)=>{await press(id,key);await locked();};
  const wrong=async id=>{await press(id);await locked(true);};
  const fill=async(n,value)=>{
    if(touch)await field(n).tap();
    await field(n).fill(String(value));
    used.push('value-'+n+'='+value);
    await locked();
  };
  const tiles=async n=>{
    const tile=get('[data-pattern-position="'+n+'"]');
    assert(await tile.isVisible(),'Current position '+n+' missing');
    const groups=await tile.locator('[data-tile-group]').evaluateAll(nodes=>nodes.map(node=>[
      Number(node.dataset.tileGroup),node.querySelectorAll('[data-teal-tile]').length,
    ]));
    assert.deepEqual(groups,Array.from({length:n},(_,i)=>[i+1,3]));
    assert.equal(await tile.locator('[data-gold-tile]').count(),2);
  };
  const at=async n=>{
    await locked();await tiles(n);
    assert.equal(await slider.getAttribute('aria-valuenow'),String(n));
    assert.equal(await slider.getAttribute('transform'),'translate('+(50+60*(n-1))+' 62)');
    assert.equal(await get('[data-position-readout]').getAttribute('data-position-readout'),String(n));
    assert.equal(await action('previous').isDisabled(),n===1);
    assert.equal(await action('next').isDisabled(),n===10);
  };
  const keyStep=async(key,n)=>{
    await slider.press(key);used.push('slider:'+key);await at(n);
  };
  const drag=async(from,to)=>{
    await at(from);
    const selector=trackSelector;
    if(!main && onDrag)await onDrag({selector,from,to,min:1,max:10});
    else{
      const track=page.locator(selector);
      await track.scrollIntoViewIfNeeded();
      const box=await track.boundingBox();
      assert(box && box.width>0 && box.height>0);
      const x=n=>box.x+box.width*(n-1)/9;
      const y=box.y+box.height/2;
      await page.mouse.move(x(from),y);await page.mouse.down();
      try{
        await page.mouse.move(x(to),y,{steps:24});
        await get('[data-pattern-handle][aria-valuenow="'+to+'"]').waitFor({state:'visible'});
      }finally{await page.mouse.up();}
    }
    used.push('drag:'+from+'-'+to);
    await at(to);
  };
  assert.equal(await lab.getAttribute('lang'),lang);
  assert.equal(await lab.getAttribute('data-lab-beat'),'2');
  await locked();
  assert.equal(await get('[data-pattern-table]').count(),0);
  assert(await action('undo').isDisabled());
  if(main){
    await wrong('token-2');
    await part('token-n','Enter');await wrong('token-n');await part('undo');
    assert(await action('undo').isDisabled());
  }
  await part(alternate?'token-n':'token-3',main?'Space':undefined);
  if(main)await wrong('token-3');
  await part(alternate?'token-3':'token-n');
  if(main)await wrong('token-n');
  await part('token-2');
  assert.equal(await get('[data-pattern-rule]').innerText(),rule);
  assert.equal(await get('[data-pattern-table] caption').innerText(),
    lang==='es'?'Tabla de entradas y salidas':'Input-output table');
  assert.deepEqual(await get('[data-pattern-row]').evaluateAll(rows=>rows.map(r=>Number(r.dataset.patternRow))),positions);
  assert.deepEqual(await get('[data-pattern-expression]').allInnerTexts(),expressions);
  assert.deepEqual(await get('[data-pattern-input]').evaluateAll(fields=>fields.map(f=>f.value)),positions.map(()=>''));
  assert.equal(await get('[data-pattern-board]').evaluate(el=>getComputedStyle(el).touchAction),'pinch-zoom');
  assert.equal(await get('[data-pattern-tick]').count(),10);
  await at(1);
  if(main){
    await drag(1,5);
    assert.equal(await get('[data-pattern-input]:enabled').count(),0);
    assert.equal(await get('[data-pattern-value]').count(),0);
    await keyStep('End',10);await keyStep('ArrowLeft',9);await keyStep('Home',1);
  }
  for(const [i,n]of order.entries()){
    const prior=i===0?1:order[i-1];
    if(n===10 && (main||onDrag))await drag(prior,n);
    else if(n!==prior){
      if(main && n===2){await part('next');await at(2);}
      else if(main && n===3)await keyStep('ArrowRight',3);
      else await part('position-'+n);
    }
    await at(n);
    assert.equal(await get('[data-pattern-input]:enabled').count(),1);
    assert(await field(n).isEnabled());
    assert.equal(await field(n).inputValue(),'');
    assert(await action('check-'+n).isDisabled());
    assert.equal(await get('[data-pattern-substitution]').innerText(),expressions[positions.indexOf(n)]+' = ?');
    if(main){
      if(n===1){
        await fill(n,'5.0');await wrong('check-1');
        assert.equal(await field(n).getAttribute('aria-invalid'),'true');
      }
      await fill(n,n===10?30:n);
      await wrong('check-'+n);
      assert.equal(await field(n).getAttribute('aria-invalid'),'true');
      assert.equal(await get('[data-pattern-value]').count(),i);
    }
    const answer=values[positions.indexOf(n)];
    await fill(n,answer);
    if(main && n===3){await field(n).press('Enter');used.push('check-3:Enter');}
    else await press('check-'+n);
    await locked();
    assert.equal(await get('[data-pattern-value="'+n+'"]').innerText(),String(answer));
    assert.equal(await get('[data-pattern-value]').count(),i+1);
    if(i<4)assert.equal(await action('reason-1').count(),0);
  }
  assert.equal(await get('[data-pattern-input],[data-pattern-handle]').count(),0);
  await tiles(10);
  if(main){await wrong('reason-0');await wrong('reason-2');}
  await press('reason-1',main?'Enter':undefined);
  await get('[data-c4-feedback=success]').waitFor({state:'visible'});
  assert.equal(await lab.getAttribute('data-lab-complete'),'true');
  const figure=get('[data-construction-sketch="4.5B"]');
  assert.equal(await figure.getAttribute('data-drawing'),drawing.join(','));
  assert.equal(await figure.locator('input,button,select,[role=slider]').count(),0);
  assert.equal(await figure.locator('[data-pattern-order]').getAttribute('data-pattern-order'),order.join(','));
  assert.equal(await figure.locator('[data-pattern-rule]').innerText(),rule);
  assert.deepEqual(await figure.locator('[data-pattern-value]').allInnerTexts(),values.map(String));
  assert.deepEqual(await figure.locator('[data-pattern-expression]').allInnerTexts(),expressions);
  assert.equal(await figure.locator('[data-c4-result]').innerText(),expressions[4]+' = 32');
  assert(await figure.locator('[data-first-explanation="'+drawing[13]+'"]').isVisible());
  assert(await figure.locator('[data-final-explanation="1"]').isVisible());
  await tiles(10);
  return used;
}
