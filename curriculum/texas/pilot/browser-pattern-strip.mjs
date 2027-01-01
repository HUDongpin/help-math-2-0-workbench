import assert from 'node:assert/strict';

// Use after the third narrated cue. Main exercises mistakes followed by
// corrections. Direct and alternate can use a caller's real pointer gesture.
export async function explorePatternStrip(page,code,lang,{mode='main',onDrag}={}){
  assert.equal(code,'4.5A');
  assert(['main','direct','alternate'].includes(mode));
  const main=mode==='main',alternate=mode==='alternate';
  const lab=page.locator('[data-patterns-lab="4.5A"]');
  const next=page.locator('button[data-lesson-nav="action-next"]:visible');
  const get=selector=>lab.locator(selector);
  const action=id=>get('[data-c4-action="'+id+'"]');
  const input=id=>get('[data-c4-input="'+id+'"]');
  const track=get('[data-strip-track]');
  const used=[];
  const locked=async(wrong=false)=>{
    assert.equal(await lab.getAttribute('data-lab-complete'),'false',code+' completed early');
    assert(await next.isDisabled(),code+' Next enabled early');
    if(wrong){
      const hint=get('[data-c4-feedback=hint]');
      assert(await hint.isVisible()&&(await hint.innerText()).trim().length>12,'No feedback after '+used.at(-1));
    }
  };
  const press=async(id,key)=>{
    const el=action(id);
    assert(await el.isVisible()&&await el.isEnabled(),'Unavailable strip action '+id);
    if(key)await el.press(key);
    else await el.click();
    used.push(key?id+':'+key:id);
  };
  const part=async(id,key)=>{await press(id,key);await locked();};
  const wrong=async id=>{await press(id);await locked(true);};
  async function groups(n){
    await get('[data-strip-model][data-group-count="'+n+'"]').waitFor({state:'visible'});
    assert.equal(await get('[data-strip-group]').count(),n);
    assert.equal(await get('[data-strip-card]').count(),8*n);
    const left=get('[data-strip-remainder]');
    assert.equal(await left.getAttribute('width'),String(600-40*n));
    const packets=await get('[data-strip-group]').evaluateAll(list=>list.map(group=>[
      group.getAttribute('transform'),Number(group.querySelector('rect').getAttribute('width')),
      group.querySelectorAll('[data-strip-card]').length,
    ]));
    const offset=await left.getAttribute('x')==='0'&&n>0?600-40*n:0;
    for(const [index,packet]of packets.entries()){
      assert.deepEqual(packet,['translate('+(offset+40*index)+' 0)',40,8]);
    }
  }
  async function drag(){
    await track.scrollIntoViewIfNeeded();
    const box=await track.boundingBox();
    assert(box&&box.width>=150&&box.height>=40);
    const y=box.y+box.height/2;
    await page.mouse.move(box.x+1,y);await page.mouse.down();
    try{
      await page.mouse.move(box.x+box.width*9/15,y,{steps:22});
      await get('[data-strip-track][aria-valuenow="9"]').waitFor({state:'visible'});
    }finally{await page.mouse.up();}
  }
  const enter=async(id,value,wrongAnswer=false)=>{
    const field=input(id),check=action('check-'+id);
    assert(await field.isVisible());
    await field.fill(String(value));used.push(id+'='+value);
    await locked();
    await press('check-'+id);
    await locked(wrongAnswer);
    if(wrongAnswer){
      assert.equal(await field.getAttribute('aria-invalid'),'true');
      await field.fill('');assert(await check.isDisabled());
    }
  };
  assert.equal(await lab.getAttribute('lang'),lang);
  assert.equal(await lab.getAttribute('data-lab-beat'),'2');
  await locked();
  await groups(0);
  if(main){
    await wrong('size-9');await wrong('size-120');
    assert.equal(await track.count(),0);
  }
  await part('size-8',main?'Space':undefined);
  assert.equal(await track.getAttribute('aria-valuenow'),'0');
  assert.equal(await track.getAttribute('aria-valuemax'),'15');
  assert.equal(await track.evaluate(el=>getComputedStyle(el).touchAction),'pinch-zoom');
  assert(await action('group-minus').isDisabled() && await action('check-groups').isDisabled());
  const ticks=await get('[data-strip-tick]').evaluateAll(nodes=>nodes.map(n=>{
    const r=n.getBoundingClientRect(),box=n.parentElement.getBoundingClientRect();
    return (r.x+r.width/2-box.x)*15/box.width;
  }));
  assert(ticks.length===16&&ticks.every((x,i)=>Math.abs(x-i)<.02),'Misaligned slider ticks');
  if(main){
    await track.press('PageUp');used.push('slider:PageUp');await groups(5);
    await track.press('ArrowRight');used.push('slider:ArrowRight');await groups(6);
    await wrong('check-groups');
    await track.press('End');used.push('slider:End');await groups(15);
    assert(await action('group-plus').isDisabled());await wrong('check-groups');
    await part('group-minus');await groups(14);
    await track.press('Home');used.push('slider:Home');await groups(0);
  }
  if(onDrag||main){
    if(onDrag)await onDrag({selector:'[data-strip-track]',from:0,to:9,max:15});
    else await drag();
    used.push('drag:0-9');await locked();
  }else{
    for(let i=1;i<=9;i++)await part('group-plus');
  }
  await groups(9);
  assert.equal(await track.getAttribute('aria-valuenow'),'9');
  await part('check-groups');
  if(main)await wrong('label-groups');
  await part('place-r');
  if(alternate)await part('flip');
  assert.equal(await get('[data-strip-model]').getAttribute('data-letter-side'),alternate?'left':'right');
  if(main){
    await wrong('token-plus');await part('token-9');await wrong('token-plus');
    await part('token-undo');
    assert(await action('token-undo').isDisabled());
    assert.equal(await input('shared').count(),0);
  }
  const expression=alternate?['120','minus','9','times','8','equals','r']:['9','times','8','plus','r','equals','120'];
  for(const id of expression)await part('token-'+id);
  const equation=alternate?'120 − 9 × 8 = r':'9 × 8 + r = 120';
  assert.equal(await get('[data-strip-equation] strong').innerText(),equation);
  assert.equal(await input('shared').inputValue(),'');
  assert(await action('check-shared').isDisabled());
  if(main){await enter('shared','7x8',true);await enter('shared',17,true);}
  await enter('shared',72);
  assert.equal(await get('[data-strip-shared]').innerText(),'72');
  assert.equal(await input('left').inputValue(),'');
  if(main){await enter('left','4.8',true);await enter('left',72,true);}
  await enter('left',48);
  assert.equal(await get('[data-strip-left]').innerText(),'r = 48');
  if(main){await wrong('reason-0');await wrong('reason-2');}
  await press('reason-1',main?'Enter':undefined);
  await get('[data-c4-feedback=success]').waitFor({state:'visible'});
  assert.equal(await lab.getAttribute('data-lab-complete'),'true');
  const sketch=get('[data-construction-sketch="'+code+'"]');
  const expected=[8,9,Number(alternate),Number(alternate),72,48,main?0:1,1];
  assert.equal(await sketch.getAttribute('data-drawing'),expected.join(','));
  assert.equal(await sketch.locator('button,input,select,[tabindex],[role=slider]').count(),0);
  assert(await sketch.locator('[data-c4-sketch="4.5A"]').isVisible());
  await groups(9);
  assert.equal(await get('[data-strip-remainder]').getAttribute('x'),alternate?'0':'360');
  assert.equal(await get('[data-strip-equation]').getAttribute('data-strip-equation'),alternate?'1':'0');
  assert.equal(await get('[data-strip-equation] strong').innerText(),equation);
  assert(await get('[data-strip-shared="72"]').isVisible()&&await get('[data-strip-left="48"]').isVisible());
  const initial=await sketch.locator('[data-first-explanation="'+(main?0:1)+'"]').innerText();
  const final=await sketch.locator('[data-final-explanation="1"]').innerText();
  assert(initial.includes(lang==='es'?'Primera explicación':'First explanation'));
  assert(final.includes(lang==='es'?'las 72 repartidas':'the 72 given out'));
  return used;
}
