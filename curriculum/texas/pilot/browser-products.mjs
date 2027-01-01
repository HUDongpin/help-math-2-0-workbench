import assert from 'node:assert/strict';

// Run only after narration. Inspect visible calculations, actual grid cells
// and seat counts independently of the answers used by the learner UI.
export async function exploreProducts(page,code,lang) {
  const lab=page.locator('[data-products-lab="'+code+'"]');
  const next=page.locator('button[data-lesson-nav="action-next"]:visible');
  const control=id=>lab.locator('[data-product-action="'+id+'"]');
  const field=id=>lab.locator('[data-product-field="'+id+'"]');
  const used=[];
  const t=(en,es)=>lang==='es'?es:en;
  const visibleText=async(en,es)=>{
    const expected=t(en,es);
    assert((await lab.innerText()).replace(/\s+/g,' ').includes(expected),code+' missing '+expected);
  };
  const locked=async(wrong=false)=>{
    assert.equal(await lab.getAttribute('data-lab-complete'),'false',code+' completed too soon');
    assert(await next.isDisabled(),code+' Next opened too soon');
    if(wrong){
      const message=lab.locator('[data-product-feedback=hint]');
      assert(await message.isVisible() && (await message.innerText()).trim(),code+' missing hint');
    }
  };
  const press=async(id,key)=>{
    const button=control(id);
    assert(await button.isVisible() && await button.isEnabled(),code+' missing '+id);
    if(key)await button.press(key);else await button.click();
    used.push(key?id+':'+key:id);
  };
  const wrong=async id=>{await press(id);await locked(true);};
  const part=async(id,key)=>{await press(id,key);await locked();};
  const fill=async(id,value)=>{
    await field(id).fill(String(value));used.push(id+'='+value);
    await locked();
  };
  const enter=async(id,value,keyboard=false)=>{
    await fill(id,value);
    if(keyboard){
      await field(id).press('Enter');used.push('check-'+id+':Enter');
    }else await press('check-'+id);
  };
  const reject=async(id,n)=>{
    await enter(id,n);await locked(true);
    assert.equal(await field(id).getAttribute('aria-invalid'),'true');
  };
  const number=async(id,incorrect,correct,last=false)=>{
    assert.equal(await field(id).inputValue(),'');
    assert(await control('check-'+id).isDisabled());
    await reject(id,incorrect);
    await enter(id,correct,true);
    if(!last)await locked();
  };
  const row=async(id,expected)=>{
    const digits=await lab.locator('[data-product-row="'+id+'"] b').allTextContents();
    assert.equal(digits.join(''),expected,code+' '+id+' digit alignment');
  };
  assert.equal(await lab.getAttribute('lang'),lang);
  assert.equal(await lab.getAttribute('data-lab-beat'),'2');
  await locked();
  let result;
  if(code==='4.4B'){
    const digits=async n=>(await lab.locator('[data-product-shift="'+n+'"] b').allTextContents()).join('');
    await visibleText('How many places left','¿Cuántas posiciones a la izquierda');
    assert.equal(await digits(0),'  306');
    await wrong('shift-2');
    assert.equal(await digits(1),'');
    await part('shift-1','Space');
    assert.equal(await digits(1),' 3060');
    await reject('times10','30,60');
    await enter('times10','3,060',true);await locked();
    await wrong('value-300');await wrong('value-30000');await part('value-3000');
    await wrong('shift-1');await part('shift-2');
    assert.equal(await digits(2),'30600');
    await number('times100',3060,30600);
    await wrong('value-3000');await press('value-30000','Enter');
    await visibleText('then 30,000','después 30,000');
    result='306 × 10 = 3,060 306 × 100 = 30,600';
  }else if(code==='4.4C'){
    const cells=lab.locator('[data-product-cell]');
    assert.equal(await cells.count(),225);
    await visibleText('How many columns','¿Cuántas columnas');
    await wrong('columns-9');await wrong('columns-11');
    await part('columns-10','Enter');
    assert.equal(await lab.locator('[data-product-cut=columns]').getAttribute('d'),'M180 0V270');
    assert.equal(await lab.locator('[data-product-cut=rows]').count(),0);
    await wrong('rows-11');await part('rows-10');
    assert.equal(await lab.locator('[data-product-cut=rows]').getAttribute('d'),'M0 180H270');
    const regions=await cells.evaluateAll(tiles=>tiles.map(tile=>[
      ...['x','y','width','height'].map(k=>Number(tile.getAttribute(k))),tile.getAttribute('data-product-cell'),
    ]));
    assert.equal(regions.length,225);
    for(const [i,region]of regions.entries()){
      const x=i%15,y=Math.floor(i/15);
      assert.deepEqual(region,[18*x,18*y,18,18,y<10?(x<10?'A':'B'):(x<10?'C':'D')]);
    }
    for(const [name,n] of [['A',100],['B',50],['C',50],['D',20]]){
      assert(await control('check-areas').isDisabled());
      await fill(name,n);
    }
    await wrong('check-areas');
    assert.equal(await field('D').getAttribute('aria-invalid'),'true');
    await fill('D',25);await part('check-areas');
    assert.deepEqual(await lab.locator('[data-product-area]').allTextContents(),['100','50','50','25']);
    await number('area',175,225,true);
    await visibleText('225 square units','225 unidades cuadradas');
    result='15 × 15 = 225';
  }else if(code==='4.4D'){
    await visibleText('Multiply the ones','Multiplica las unidades');
    await row('top4','2306');await row('bottom4','   4');
    await number('ones',4,24);await row('carry4','  2 ');await row('product4','???4');
    await number('tens',0,2);await row('product4','??24');
    await number('hundreds',2,12);await row('carry4','1 2 ');await row('product4','?224');
    await number('thousands',8,9);await row('product4','9224');
    for(const [name,n] of [['p2000',8000],['p300',120],['p6',24]]){
      assert(await control('check-partials').isDisabled());await fill(name,n);
    }
    await wrong('check-partials');
    assert.equal(await field('p300').getAttribute('aria-invalid'),'true');
    await fill('p300','1,200');await part('check-partials');
    await row('top14','  23');await row('bottom14','  14');
    await number('four-ones',2,12);await row('carry14','  1 ');await row('times4','  ?2');
    await number('four-tens',8,9);await row('times4','  92');
    await number('ten-row',23,230);await row('times10',' 230');
    await number('product',115,322,true);await row('product14',' 322');
    await visibleText('partial products agree','productos parciales');
    result='8,000 + 1,200 + 24 = 9,224 92 + 230 = 322';
  }else if(code==='4.4E'){
    await visibleText('Height 4 units','Altura de 4 unidades');
    const sections=await lab.locator('[data-product-section]').evaluateAll(rectangles=>
      rectangles.map(rect=>['data-product-section','x','y','width','height'].map(k=>Number(rect.getAttribute(k)))));
    assert.deepEqual(sections,[[1200,0,0,300,4],[40,300,0,10,4],[8,310,0,2,4]]);
    for(const n of [40,8])assert.equal(await lab.locator('[data-product-unit="'+n+'"]').count(),n);
    for(const [n,wrongWidth,width] of [[1200,30,300],[40,1,10],[8,4,2]]){
      const label=lab.locator('[data-product-width="'+n+'"]');
      assert.equal(await label.innerText(),'?');
      await number('width'+n,wrongWidth,width);assert.equal(await label.innerText(),String(width));
    }
    await number('width',310,312,true);
    result='1,248 ÷ 4 = 300 + 10 + 2 = 312';
  }else if(code==='4.4F'){
    await visibleText('Hundreds digit','Cifra de las centenas');
    await row('dividend','4218');await row('quotient',' ???');
    await number('hundreds',6,7);await row('quotient',' 7??');
    await row('subtract42','42  ');await row('bring1','  1 ');
    await number('tens',1,0);await row('quotient',' 70?');
    await row('subtract0','  0 ');await row('bring8','  18');
    await number('ones',2,3);await row('quotient',' 703');
    await row('subtract18','  18');await row('remainder','   0');
    await wrong('drop-ten');await press('zero-tens','Space');
    await visibleText('703 × 6 = 4,218','703 × 6 = 4,218');
    result='4,218 ÷ 6 = 703';
  }else if(code==='4.4H'){
    const players=()=>lab.locator('[data-product-player]').count();
    await visibleText('7 teams','7 equipos');
    assert.equal(await lab.locator('[data-product-team]').count(),7);assert.equal(await players(),63);
    await number('players',16,63);await number('full',8,7);
    const occupied=()=>lab.locator('[data-product-van]').evaluateAll(
      vans=>vans.map(van=>van.querySelectorAll('[data-product-player]').length));
    assert.deepEqual(await occupied(),Array(7).fill(8));
    assert.equal(await lab.locator('[data-waiting=true] [data-product-player]').count(),7);
    assert.equal(await players(),63);
    await number('remainder',1,7);await number('vans',7,8);
    assert.deepEqual(await occupied(),[8,8,8,8,8,8,8,7]);
    assert.equal(await lab.locator('[data-seat-empty=true]').count(),1);
    assert.equal(await players(),63);
    await wrong('reason-0');await wrong('reason-2');await press('reason-1','Enter');
    assert(await lab.locator('[data-product-first-reason="0"]').isVisible());
    assert(await lab.locator('[data-product-correct-reason="1"]').isVisible());
    await visibleText('Seven players still need seats','Siete jugadores aún necesitan asiento');
    await visibleText('64 seats','64 asientos');
    result=t('7 × 9 = 63 7 × 8 = 56 63 ÷ 8 = 7 R 7 7 + 1 = 8 vans',
      '7 × 9 = 63 7 × 8 = 56 63 ÷ 8 = 7, residuo 7 7 + 1 = 8 camionetas');
  }else assert.fail('Unsupported products lab '+code);
  await lab.locator('[data-product-feedback=success]').waitFor({state:'visible'});
  assert.equal(await lab.getAttribute('data-lab-complete'),'true');
  const output=lab.locator('[data-product-result]');
  const parts=await output.locator('span').allInnerTexts();
  assert.equal(parts.length ? parts.join(' ') : await output.innerText(),result,code+' final expression');
  return used;
}
