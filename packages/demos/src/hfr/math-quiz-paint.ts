import {apply, MovieClip, type DisplayObject} from './display';
import {algebraFigure, algebraPlots} from './math-quiz-algebra-figures';
import {geometryFigure, geometryChoices} from './math-quiz-geometry-figures';
import {dataFigure, studyPlots} from './math-quiz-data-figures';
import {extendedItems, quizCopy, type QuizCopy} from './math-quiz-copy';
import type {MathContent} from './math-corrections';

type Ctx = CanvasRenderingContext2D;
type DrawSource = (obj: DisplayObject, parent?: MovieClip) => void;
const title: Record<string,string> = {
  A1: 'Interpretación de gráficas', A2: 'Variables', A6: 'Funciones', A7: 'Funciones lineales y no lineales',
  A8: 'Gráficas de funciones lineales', A10: 'Expresiones algebraicas con potencias',
  G1: 'Rectas y ángulos', G2: 'Polígonos', G3: 'Triángulos', G6: 'Círculos',
  G8: 'Simetría', G11: 'Transformaciones',
  D2: 'Representación de datos', D3: 'Tendencia central', D6: 'Estimación de probabilidades',
  D8: 'Probabilidad experimental y teórica',
  D7: 'Predicciones y conclusiones', D1: 'Recopilación y organización de datos',
  D4: 'Interpretación de datos', D5: 'Probabilidad', G4: 'Cuerpos geométricos',
  G5: 'Perímetro y área', G7: 'Volumen y área de superficie', G9: 'Figuras semejantes y congruentes',
  G10: 'Geometría de coordenadas', A3: 'Patrones y ecuaciones', A4: 'Relaciones',
  N9: 'Propiedades de las operaciones', N11: 'Números racionales',
  N1: 'Números positivos y negativos', N2: 'Fracciones, decimales y porcentajes',
  N8: 'Exponentes y notación científica', N10: 'Estimación y redondeo', N12: 'Números irracionales',
};

function text(c: Ctx, value: string, x: number, y: number, w: number, size = 19,
  center = false, color = '#10243b', bold = false) {
  c.font = (bold ? 'bold ' : '') + size + 'px Arial, Helvetica, sans-serif';
  c.textAlign = center ? 'center' : 'left';
  c.textBaseline = 'alphabetic';
  c.fillStyle = color;
  c.fillText(value, x, y, w);
}

function label(c: Ctx, str: string, x: number, y: number, width: number, size = 19) {
  c.font = size + 'px Arial, Helvetica, sans-serif';
  if (c.measureText(str).width <= width || str.length < 25) {
    text(c, str, x, y + size * .34, width, size);
    return {width: Math.min(width, c.measureText(str).width), half: 15};
  }
  const phrases = str.split(' ');
  let split = 1;
  for (let i=2; i<phrases.length; i++) {
    if (Math.abs(phrases.slice(0,i).join(' ').length-str.length/2) <
        Math.abs(phrases.slice(0,split).join(' ').length-str.length/2)) split=i;
  }
  text(c,phrases.slice(0,split).join(' '),x,y-4,width,size);
  text(c,phrases.slice(split).join(' '),x,y+size-2,width,size);
  return {width: Math.min(width, Math.max(c.measureText(phrases.slice(0,split).join(' ')).width,
    c.measureText(phrases.slice(split).join(' ')).width)), half: 20};
}

// The Spanish and revised English labels can be longer than the old Flash text.
// Keep the hit region on the actual answer actor and out of the speaker column.
type AnswerBox = {left: number; right: number; y: number; half: number};
const answers = new WeakMap<DisplayObject, AnswerBox>();
const revisedTargets = new WeakMap<DisplayObject, readonly AnswerBox[]>();
export function hitsReviewedLabel(o: DisplayObject, x: number, y: number) {
  const boxes = revisedTargets.get(o);
  if (boxes) return boxes.some(box=>x>=box.left && x<=box.right && Math.abs(y-box.y)<=box.half);
  const b = answers.get(o);
  if (!b) return;
  return x >= b.left && x <= b.right && Math.abs(y - b.y) <= b.half ? true : undefined;
}

function line(c: Ctx, x1: number,y1: number,x2: number,y2: number) {
  c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke();
}
function dot(c: Ctx, x:number,y:number,rad:number,fill:string) {
  c.beginPath(); c.arc(x,y,rad,0,Math.PI*2); c.fillStyle=fill; c.fill();
}

// Draw just the mathematical figures whose measurements or data changed.
function drawTriangle(c: Ctx, es: boolean) {
  const unit = es ? ' pulg.' : ' in.';
  const height = 20 * Math.sqrt(8 ** 2 - 7 ** 2);
  c.fillStyle='#ffcb3f'; c.strokeStyle='#714514'; c.lineWidth=1.6;
  c.beginPath(); c.moveTo(348,367); c.lineTo(488,367-height); c.lineTo(628,367);
  c.closePath(); c.fill(); c.stroke();
  for(const x of [396,580]) text(c,'8'+unit,x,309,90,18,true);
  text(c,'14'+unit,488,392,110,18,true);
}

function drawGrid(c: Ctx) {
  // Equal scales on both axes. From (1,3) the two sides are (4,2) and (1,-2).
  const cx=504,cy=314,s=18;
  c.fillStyle='white';c.fillRect(cx-122,cy-122,244,244);
  c.lineWidth=1;c.strokeStyle='#bccad7';
  for(let i=-6;i<=6;i++){
    line(c,cx+i*s,cy-122,cx+i*s,cy+122);line(c,cx-122,cy+i*s,cx+122,cy+i*s);
    if(i){text(c,String(i),cx+i*s,cy+13,18,11,true);text(c,String(i),cx-10,cy-i*s+4,17,11,true);}
  }
  c.strokeStyle='#17324b';c.lineWidth=1.5;
  line(c,cx-126,cy,cx+126,cy);line(c,cx,cy-126,cx,cy+126);
  text(c,'0',cx+4,cy+11,10,10);text(c,'x',cx+130,cy-3,16,16);
  text(c,'y',cx+4,cy-126,16,16);
  for(const [x,y] of [[1,3],[5,5],[2,1]])dot(c,cx+x*s,cy-y*s,4.4,'#c81523');
}

function drawWeights(c:Ctx,es:boolean){
  const rows=[[es?'Peso en la Tierra (lb), w':'Weight on Earth (lb), w','80','100','120','140'],
    [es?'Peso en Saturno (lb), s':'Weight on Saturn (lb), s','85.1','106.4','127.7','149.0']];
  const widths=[222,78,78,78,78];
  c.lineWidth=1;c.strokeStyle='#9b733b';
  rows.forEach((row,i)=>{
    let x=133;
    row.forEach((value,j)=>{
      const y=182+33*i;
      c.fillStyle=j?'#ffefcf':'#ffd6a0';
      c.fillRect(x,y,widths[j],33);c.strokeRect(x,y,widths[j],33);
      text(c,value,x+widths[j]/2,y+22,widths[j]-9,17,true);x+=widths[j];
    });
  });
}

// Q22–24 in the original bank share one "histogram" prompt. These
// graphs compare labelled categories. Keep separate bars and a zero baseline.
function drawTimeGroups(c:Ctx,pop:boolean,es:boolean,review:boolean,items:QuizCopy) {
  const periods=pop?['1993–94','1992–93','1991–92','1990–91','1989–90']:['1971–1980','1981–1990','1991–2000'];
  const totals=pop?['260,327,021','257,782,608','255,029,699','252,153,092','249,464,396']:['12','15','14'];
  const heading=pop?(es?'Población de EE. UU.':'U.S. population'):(es?'Huracanes en EE. UU.':'U.S. hurricanes');
  const unit=pop?(es?'Millones de personas':'Population in millions'):(es?'Huracanes':'Hurricanes');
  c.fillStyle='#f1fbf6';c.fillRect(12,209,212,39+periods.length*29);
  text(c,heading,118,234,202,16,true,'#0b5646',true);
  periods.forEach((period,i)=>{
    const y=260+i*29;
    text(c,period,62,y,94,15,true);
    text(c,totals[i],165,y,109,16,true,'#122d4b',true);
  });
  const limit=pop?300:20;
  items.slice(1).forEach((data,i)=>{
    const x=269+241*(i%2), y=(review?180:187)+(review?145:164)*Math.floor(i/2);
    if(review)text(c,'ABCD'[i],x-17,y+18,24,19,true,'#103a60',true);
    c.fillStyle='#fff';c.fillRect(x,y,213,133);
    text(c,unit,x+106,y+15,200,13,true,'#153e63',true);
    c.lineWidth=1;
    for(let j=0;j<=4;j++) {
      const pos=x+69+j*30;
      c.strokeStyle=j?'#d5e1ec':'#526b80';
      line(c,pos,y+21,pos,y+116);
      text(c,String(limit*j/4),pos,y+128,25,11,true);
    }
    data.split(', ').map(Number).forEach((v,j)=>{
      const cy=y+21+96*(j+.5)/periods.length;
      text(c,periods[j],x+35,cy+4,61,12,true);
      c.fillStyle='#5744a4';c.fillRect(x+69,cy-6,120*v/limit,12);
      text(c,String(v),x+72+120*v/limit,cy+4,27,12,false,'#232f47',true);
    });
  });
}

function drawSurvey(c:Ctx,es:boolean,review:boolean){
  const origin=review?195:238,dx=review?247:240,dy=review?148:171;
  const words=es?['Perro','Gato']:['Dog','Cat'];
  c.fillStyle='#effbf7'; c.fillRect(23,219,166,83);
  text(c,es?'Mascota favorita':'Favorite pet',106,242,155,17,true,'#0b5646',true);
  for(const i of [0,1]){
    text(c,words[i],62+86*i,269,66,16,true);
    text(c,i?'6':'16',62+86*i,292,60,17,true);
  }
  [[8,16],[4,14],[16,6],[14,4]].forEach(([dogs,cats],i)=>{
    const x=origin+dx*(i%2),y=(review?165:172)+dy*Math.floor(i/2);
    if(review)text(c,'ABCD'[i],x+14,y+19,24,19,true,'#103a60',true);
    c.fillStyle='#fff';c.fillRect(x+30,y,196,138);
    c.strokeStyle='#dae5e8';c.lineWidth=1;
    for(let j=0;j<=18;j+=2){
      const baseline=y+114-j*5.5;
      text(c,String(j),x+50,baseline+3,20,10,true);
      line(c,x+62,baseline,x+218,baseline);
    }
    [dogs,cats].forEach((h,k)=>{
      const a=x+100+k*80;
      c.fillStyle='#6243bc';c.fillRect(a-18,y+114-h*5.5,36,h*5.5);
      text(c,words[k],a,y+132,66,13,true);
    });
  });
}

function drawTeacherSurvey(c:Ctx,es:boolean) {
  // Counts from the P018 survey, not percentages or a count of distinct respondents.
  const categories=es?['Correo escolar','Planes de clase','Calificaciones','Materiales','Dar clases']:
    ['School email','Lesson plans','Record grades','Materials','Present lessons'];
  c.fillStyle='#f3f9ec';c.fillRect(386,190,382,233);
  text(c,es?'Número de menciones':'Number of mentions',577,219,350,17,true,'#10243b',true);
  [20,15,4,8,3].forEach((v,i)=>{
    const y=243+i*35;
    text(c,categories[i],398,y+13,127,15);
    c.fillStyle='#6b38ad';c.fillRect(538,y,v*9,17);
    text(c,String(v),545+v*9,y+14,27,15);
  });
}

const chartLabels: Record<number,string> = {
  550:'Lectura',551:'Matemáticas',552:'Est. sociales',553:'Ciencias',554:'Escritura',
  555:'Materia',556:'Estudiantes',565:'Materia favorita',156:'Chicas',157:'Chicos',
  617:'Lunes',618:'Martes',619:'Miércoles',620:'Jueves',621:'Viernes',622:'Día',
  633:'Ganancia',634:'Ganancias de la venta de pasteles',682:'Precio del galón en seis estados',
  683:'Estado',686:'Nueva York',690:'Precio del galón',697:'Fuente: Energy Information Administration',

};

function translateLabel(c:Ctx, child:DisplayObject, value:string) {
  const b=child.localBounds(), m=child.worldMatrix();
  if (!b) return;
  c.save();
  c.transform(m.a,m.b,m.c,m.d,m.tx/20,m.ty/20);
  const size=Math.max(10,Math.min(15,(child.def.runs?.[0]?.h??240)/20));
  const width=value==='Matemáticas'?79:value==='Nueva York'?45:Math.max(25,(b.xmax-b.xmin)/20);
  text(c,value,(b.xmin+b.xmax)/40-(value==='Nueva York'?3:0),(b.ymin+b.ymax)/40+size*.34,width+4,size,true);
  c.restore();
}

function numberFigure(c: Ctx, item: string, es: boolean) {
  const point: Record<string, number> = {'N1-1':-3,'N1-2':-6,'N1-3':-1,'N11-18':-2};
  if (item in point) {
    c.strokeStyle='#123b65'; c.lineWidth=1.5;
    line(c,70,212,728,212);
    for (let i=-9; i<=9; i++) {
      const x=399+34*i;
      line(c,x,212,x,224);
      text(c,String(i),x,244,31,16,true);
    }
    for (const side of [-1,1]) {
      const x=399+329*side;
      for (const dy of [-5,5]) line(c,x,212,x-10*side,212+dy);
    }
    const x=399+34*point[item];
    dot(c,x,212,5,'#ac2a31');
    text(c,'P',x,197,23,20,true,'#8b1523',true);
  } else if (item==='N10-10' || item==='N10-11') {
    c.fillStyle='#f6fcff'; c.fillRect(356,200,326,224);
    text(c,es?'Lagos de ejemplo':'Example lakes',519,224,310,18,true,'#144d63',true);
    text(c,es?'Lago':'Lake',422,255,93,17,true);
    text(c,es?'Área en millas cuadradas':'Area in square miles',570,255,194,16,true);
    for(const [i,value] of ['30,000','70,000','70,000','30,000','80,000'].entries()){
      text(c,'ABCDE'[i],422,285+30*i,90,17,true);
      text(c,value,570,285+30*i,164,17,true);
    }
  }
}

function figure(c:Ctx, clip:MovieClip, item:string, es:boolean, review:boolean, draw:DrawSource) {
  const original=(ids:number[])=>{for(const o of clip.sortedChildren())if(ids.includes(o.charId))draw(o);};
  switch(item){
    case 'G5-6':drawTriangle(c,es);return;
    case 'G10-15':drawGrid(c);return;
    case 'A3-13':drawWeights(c,es);return;
    case 'D1-22':case 'D1-24':
      drawTimeGroups(c,item==='D1-22',es,review,quizCopy('D1',Number(item.slice(3)))[es?'es':'en']);return;
    case 'D1-23':drawSurvey(c,es,review);return;
    case 'D4-19':drawTeacherSurvey(c,es);return;
    case 'G4-27':original(review?[1011]:[429]);return;
    case 'G7-27': {
      original(review?[1134,1135]:[495,509]);
      const x=review?591:604, y=review?284:292;
      const unit=es?' pies':' ft';
      text(c,es?'8 pulg.':'8 in.',review?455:438,338,98,17,true);
      text(c,'ℓ ≈ 7.07'+unit,review?539:535,review?199:208,84,15,true);
      text(c,'h = 5'+unit,x+77,y-37,80,16,true);
      text(c,'r = 5'+unit,x-23,y+43,92,16,true);
      return;
    }
    case 'G7-28':
      original(review?[1153,1154]:[524,526]);
      text(c,es?'10 pulg.':'10 in.',review?452:438,338,102,17,true);
      text(c,'r = 10 cm',review?587:567,review?205:210,85,16,true);
      text(c,'h = 10 cm',review?717:713,review?263:270,82,16,true);
      return;
    case 'D7-26': case 'D7-27': {
      // Preserve every source point, grid line and curve. The 1945 tick is
      // outside the data series, whose first observation is in 1950.
      c.fillStyle='#f1f7fc'; c.fillRect(209,179,489,148);
      original([443]);
      text(c,es?'Media mensual de manchas solares, 1950–2005':'Average monthly sunspots, 1950–2005',459,193,410,14,true,'#163e73',true);
      for(let i=0;i<=5;i++)text(c,String(40*i),294,285-i*16.96,22,12,true);
      for(let i=0;i<=10;i+=2)text(c,String(1950+5*i),333+i*25.22,297,30,11,true);
      text(c,'2005',613,297,29,11,true);
      text(c,es?'Año':'Year',459,310,85,12,true,'#163e73',true);
      text(c,es?'Fuente: National Oceanic and Atmospheric Administration':
        'Source: National Oceanic and Atmospheric Administration',459,323,452,12,true);
      return;
    }
    case 'G9-8':
      original([review?675:173,174,175,176,177,178,179,180,181,182,183,184,185]);
      return;
    case 'N10-23':original([429]);return;
    case 'N2-10':original([199,783]);return;
  }
  if (extendedItems[item]) {
    if (item.startsWith('A')) algebraFigure(c,item,es);
    else if (item.startsWith('N')) numberFigure(c,item,es);
    else if (item.startsWith('G')) geometryFigure(c,clip,item,es,review,original);
    else dataFigure(c,item,es,review,original);
    return;
  }
  const [lo,hi,additional]:[number,number,number[]] = item==='D4-18'?[549,566,[156,157,1060,1061]]:
    item==='D4-20'?[616,634,[1104]]:
    item==='D4-22'?[681,697,[1145]]:[1,0,[]];
  for(const child of clip.sortedChildren()){
    const id=child.charId;
    if((id<lo||id>hi)&&!additional.includes(id))continue;
    if(es&&chartLabels[id]&&child.def.kind==='text') translateLabel(c,child,chartLabels[id]);
    else draw(child);
  }
}

function optionPositions(item:string,review:boolean):number[] {
  if(item==='D7-27')return [342,381,417,451];
  if(item.startsWith('D4-'))return review?[261,317,372,427]:[280,337,393,449];
  if(item.startsWith('N')||item==='A3-13')return [291,337,383,428];
  if(item==='G5-6'||item.startsWith('G7-')||item==='G4-27'||item==='G10-15'||item==='G9-8')return [261,308,353,394];
  return [261,307,353,398];
}

function options(c:Ctx,clip:MovieClip,item:string,choices:QuizCopy,review:boolean,draw:DrawSource) {
  // Keep the actual answer actors and their authored gold buttons. Only the
  // copy and revised figures change. In review the source buttons are static.
  const ys=optionPositions(item,review);
  const picture=item==='N2-10';
  const survey=item.startsWith('D1-');
  for(const node of clip.sortedChildren()){
    if(!(node instanceof MovieClip))continue;
    const key=/^([AR])\d+Opt([1-4])$/.exec(node.name);
    if(!key)continue;
    if(picture) {
      draw(node);
      if(review) {
        const i=Number(key[2])-1, x=82+283*(i%2), y=292+123*Math.floor(i/2);
        dot(c,x,y,13,'#ffe18a');
        text(c,'ABCD'[i],x,y+6,23,17,true,'#432706',true);
      }
      continue;
    }
    if(review)continue;
    if(survey) {
      const i=Number(key[2])-1, pets=item==='D1-23';
      const left=(pets?268:269)+(pets?240:241)*(i%2);
      const top=(pets?172:187)+(pets?171:164)*Math.floor(i/2);
      answers.set(node,{left, right:left+(pets?196:213),y:top+67,half:67});
    }
    for(const child of node.sortedChildren()){
      const d=child.def;
      if(item==='D5-9' && child.charId===179) {
        // The old fractional option shared a shape with the gold button.
        c.save(); c.beginPath(); c.rect(75,334,35,37); c.clip();
        draw(child,node); c.restore();
      } else if((d.kind==='shape'&&d.bounds.xmax-d.bounds.xmin===546)||
          (d.kind==='text'&&d.runs?.[0]?.str==='ABCD'[Number(key[2])-1]))draw(child,node);
    }
  }
  if(picture||survey)return;
  for(let i=0;i<4;i++){
    const x=item==='D7-27'?102:92;
    const y=ys[i];
    if(review){
      dot(c,x,y,13,'#ffe18a');
      text(c,'ABCD'[i],x,y+6,23,17,true,'#432706',true);
    }
    const chart=item.startsWith('D4-');
    const width=chart?(item==='D4-18'?253:item==='D4-20'?180:234):
      (item.startsWith('G7-')&&i<2?215:item==='G4-27'?335:item==='N10-23'?174:576);
    const box=label(c,choices[i+1],x+23,y,width,chart?17:19);
    if(!review) {
      const actor=clip.childByName('A'+(clip.frame-clip.def.labels.Q1+1)+'Opt'+(i+1));
      if(actor)answers.set(actor,{left:x+15, right:x+27+box.width, y, half:box.half});
    }
  }
}

// Anchor every answer to its own source actor. The old option artwork and
// its invisible bounds must not intercept a neighboring revised choice.
function revisedOptions(c: Ctx, clip: MovieClip, item: string, choices: QuizCopy, review: boolean, es: boolean) {
  const plots = studyPlots(c,item,es,choices) ?? geometryChoices(c,item) ?? algebraPlots(c,item,es,choices);
  for (let i=0; i<choices.length-1; i++) {
    const letter = 'ABCD'[i];
    const actor = clip.childByName('A'+(clip.frame-clip.def.labels.Q1+1)+'Opt'+(i+1));
    let x=92, y=item==='D7-26'?342+38*i:283+48*i;
    if (!review) {
      if (!(actor instanceof MovieClip)) throw Error('MATH_QUIZ_OPTION_MISSING');
      const marker = actor.sortedChildren().find(o=>o.def.kind==='text' && o.def.runs?.[0]?.str?.trim()===letter);
      const b = marker?.localBounds();
      if (!marker || !b) throw Error('MATH_QUIZ_MARKER_MISSING');
      const [u,v] = apply(marker.worldMatrix(), (b.xmin+b.xmax)/2, (b.ymin+b.ymax)/2);
      x = Math.round(u/20)-5;
      y = Math.round(v/20)-1;
    } else if (plots) {
      x=plots[i].left-20;
      y=plots[i].y-18;
    } else if (item==='D4-17') {
      y=331+39*i;
    }
    dot(c,x,y,14,'#bd790d');
    dot(c,x,y,13,'#ffe18a');
    text(c,letter,x,y+6,21,17,true,'#432706',true);
    const boxes: AnswerBox[] = [{left:x-15,right:x+15,y,half:16}];
    if (plots) {
      boxes.push(plots[i]);
    } else {
      const width=(item==='G8-25'?320:item==='D4-13'||item==='D4-14'||item==='G2-24'?245:item==='D2-22'||item==='D2-24'?125:
        item==='D2-13'||item==='D2-14'||item==='D2-15'?230:
        ['D6-1','D6-2','D6-3'].includes(item)?200:
        ['D5-10','D5-11','D5-12'].includes(item)?295:600);
      const box=label(c,choices[i+1],x+23,y,width,width<300 || item==='D7-22' || item==='D7-23' ? 17:19);
      boxes.push({left:x+15,right:x+27+box.width,y,half:box.half});
    }
    if (actor && !review) revisedTargets.set(actor,boxes);
  }
}

export function reviewedQuestion(clip:MovieClip, content:MathContent) {
  const {page,language}=content;
  if(!page.quiz || clip.charId!==page.sprite || clip.parentClip!==clip.rtx.page_)return;
  const {labels}=clip.def;
  const review=clip.frame>=labels.R1;
  const q=clip.frame-(review?labels.R1:labels.Q1)+1;
  if(labels[(review?'R':'Q')+q]!==clip.frame)return;
  const item=quizCopy(page.quiz,q);
  if(item)return {q,review,choices:item[language()]};
}

export function paintReviewedQuiz(c:Ctx,clip:MovieClip,content:MathContent,draw:DrawSource):boolean {
  const active=reviewedQuestion(clip,content);
  if(!active)return false;
  const {q,review,choices}=active;
  const es=content.language()==='es',item=content.page.quiz+'-'+q;
  const [first,...other]=choices[0].split('\n');
  text(c,first,76,146,691,first.length>69?19:21);
  other.forEach((s,i)=>text(c,s,76,171+i*25,691,21));
  figure(c,clip,item,es,review,draw);
  if (extendedItems[item]) revisedOptions(c,clip,item,choices,review,es);
  else options(c,clip,item,choices,review,draw);
  for(const obj of clip.sortedChildren()) {
    if((obj.def.kind==='shape'&&obj.depth<=12&&obj.charId<=19) ||
       ['QuestNo','CQ','TQ','NextBtn'].includes(obj.name)||obj.name.startsWith('Mc_Quiz_Audio'))draw(obj);
  }
  if(review){
    const response=clip.childByName('txtResAns')?.get('text');
    const key=clip.childByName('txtCorAns')?.get('text');
    const ok=response===key;
    const y=item==='D7-27'||item==='D7-26'||item==='G8-25'||item.startsWith('G11-')||!!extendedItems[item] && item.startsWith('A')||/^(?:D2-[789]|D2-(?:19|20|21)|G9-[456])$/.test(item)?500:483;
    text(c,(es?'Tu respuesta: ':'Your answer: ')+response,74,y,206,19);
    text(c,(es?'Respuesta correcta: ':'Correct answer: ')+key,292,y,230,19);
    text(c,ok?(es?'Correcto':'Correct'):(es?'Incorrecto':'Incorrect'),553,y,150,18,false,ok?'#12613b':'#a12a20',true);
  }
  const finish=clip.childByName('Mc_Finish');
  if(!review&&finish)draw(finish);
  return true;
}

// Preserve the source Continue action and its hit area. During review the
// completed score card belongs to the preceding question, not to the response.
export function paintQuizResult(c:Ctx, o:DisplayObject, content:MathContent) {
  const clip=o.parentClip;
  if(!content.page.quiz || !(o instanceof MovieClip) || !clip || clip.charId!==content.page.sprite ||
      o.name!=='Mc_Finish' || clip.parentClip!==o.rtx.page_)return false;
  if(clip.frame>=clip.def.labels.Review)return true;
  const score=Number(o.rtx.Global.get('CorAns')), total=Number(o.rtx.Global.get('TotQuiz'));
  if(total!==10 || !Number.isInteger(score) || score<0 || score>total)return false;
  const btn=o.childByName('first_btn'), b=btn?.localBounds(), m=btn?.worldMatrix();
  if(!btn||!b||!m)return false;
  const x=(m.tx+m.a*(b.xmin+b.xmax)/2)/20, y=(m.ty+m.d*(b.ymin+b.ymax)/2)/20;
  const es=content.language()==='es';
  c.fillStyle='#122d4b66'; c.fillRect(0,78,800,468);
  const rect=(x:number,y:number,w:number,h:number,fill:string)=>{
    c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,8);c.fill();
  };
  rect(x-185,y-136,370,178,'#fff');
  text(c,es?'Terminaste el examen':'Quiz complete',x,y-95,320,22,true,'#163e73',true);
  text(c,(es?'Puntuación   ':'Your score   ')+score+' / '+total,x,y-50,320,23,true,'#10243b',true);
  rect(x-45,y-14,90,28,'#0f5a92');
  text(c,es?'Continuar':'Continue',x,y+6,82,16,true,'#fff',true);
  return true;
}

export function paintMathTitle(c:Ctx,o:DisplayObject,content:MathContent) {
  if(!content.page.quiz || content.language()!=='es' || o.parentClip!==o.rtx.page_ ||
      o.charId===content.page.sprite)return false;
  const main=o.rtx.page_.childByName('animation');
  if(!(main instanceof MovieClip) || !reviewedQuestion(main,content))return false;
  text(c,title[content.page.quiz]+'   /   Examen final',400,50,710,21,true,'#103f7a',true);
  return true;
}
