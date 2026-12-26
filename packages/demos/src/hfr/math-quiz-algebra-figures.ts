import type {QuizCopy} from './math-quiz-copy';

type Ctx = CanvasRenderingContext2D;
type Point = readonly [number,number];
type Line = readonly [slope:number, intercept:number];
const ink='#183b56', teal='#007467', violet='#6945ae';

function caption(c: Ctx, s: string|number, x: number, y: number, size=16, width=230) {
  c.font=size+'px Arial, Helvetica, sans-serif';
  c.fillStyle=ink; c.textAlign='center'; c.textBaseline='middle';
  c.fillText(String(s),x,y,width);
}
function stroke(c: Ctx, p: Point, q: Point, color=ink, width=1) {
  c.strokeStyle=color; c.lineWidth=width;
  c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke();
}
function dot(c: Ctx, [x,y]: Point, color=teal, r=4) {
  c.beginPath(); c.arc(x,y,r,0,2*Math.PI); c.fillStyle=color; c.fill();
}

function table(c: Ctx, x: number, y: number, widths: readonly number[], rows: readonly (string|number)[][], height=34) {
  for (const [i, row] of rows.entries()) {
    let left=x;
    for (const [col, text] of row.entries()) {
      const w=widths[col];
      c.fillStyle=i?'#f9fcff':'#c8eae1';
      c.fillRect(left,y,w,height);
      caption(c,text,left+w/2,y+height/2,16,w-8);
      c.lineWidth=1; c.strokeStyle='#779cab'; c.strokeRect(left,y,w,height);
      left+=w;
    }
    y+=height;
  }
}

const pieColors=['#1b69b4','#bd4344','#05735d','#7946b3','#a46107','#49a6c1'];
function drawPie(c: Ctx, es: boolean, choices: QuizCopy) {
  const names=es?['Canto','Dibujo','Lectura','Baile','Ajedrez','Deportes']:
    ['Singing','Drawing','Reading','Dance','Chess','Sports'];
  table(c,12,210,[123,53],[[es?'Actividad':'Activity','%'],...names.map((s,i)=>[s,[2,11,12,17,16,42][i]])],33);
  names.forEach((_,i)=>dot(c,[25,259+i*33],pieColors[i],6));
  return choices.slice(1).map((row,i)=>{
    const x=248+280*(i%2),y=161+156*Math.floor(i/2);
    c.fillStyle='#fff'; c.fillRect(x,y,222,142);
    let theta=-Math.PI/2;
    row.split(', ').map(Number).forEach((percent,j)=>{
      const a=theta+2*Math.PI*percent/100;
      c.fillStyle=pieColors[j];
      c.beginPath(); c.moveTo(x+70,y+71); c.arc(x+70,y+71,60,theta,a);
      c.closePath(); c.fill(); c.lineWidth=1; c.strokeStyle='#fff'; c.stroke();
      dot(c,[x+152,y+17+j*22],pieColors[j],6);
      caption(c,percent+'%',x+185,y+17+j*22,15);
      theta=a;
    });
    return {left:x,right:x+222,y:y+71,half:71};
  });
}
function drawBars(c: Ctx, item:string, es:boolean, choices:QuizCopy) {
  const counts=item==='A1-20'?[15,11,20,5,9]:[30,2,25,10,5];
  const labels=['0–5','6–10','11–15','16–20','21–25'];
  table(c,14,211,[98,82],[[es?'Peso (lb)':'Weight (lb)',es?'Paquetes':'Packages'],
    ...labels.map((s,i)=>[s,counts[i]])]);
  caption(c,es?'Pesos en libras enteras':'Whole-pound weights',104,436,14,184);
  return choices.slice(1).map((row,i)=>{
    const x=i%2?536:i===0?302:290,y=166+153*Math.floor(i/2);
    c.fillStyle='#fff';c.fillRect(x,y,188,142);
    caption(c,es?'Paquetes por grupo':'Packages by weight',x+94,y+13,14);
    stroke(c,[x+45,y+24],[x+45,y+133]);
    row.split(', ').map(Number).forEach((n,j)=>{
      const cy=y+33+j*22;
      c.fillStyle=violet; c.fillRect(x+46,cy-6,n*3.7,12);
      caption(c,labels[j],x+21,cy,13);
      caption(c,n,x+59+n*3.7,cy,13);
    });
    return {left:x,right:x+188,y:y+71,half:71};
  });
}

function studyScores(c: Ctx, es: boolean) {
  const scores=[[62,65,68],[75,75,79],[80,82,88],[90,99]];
  table(c,209,236,[77,133],[[es?'Horas':'Hours',es?'Puntuaciones':'Test scores'],...scores.map((s,i)=>[i+1,s.join(', ')])]);
  c.fillStyle='#fff'; c.fillRect(437,200,333,246);
  caption(c,es?'Puntuación':'Score',603,217,15);
  for(let n=60;n<=100;n+=5) {
    const y=392-(n-60)*4;
    caption(c,n,463,y,13); stroke(c,[481,y],[751,y],n===60?ink:'#c7dbe7');
  }
  stroke(c,[481,232],[481,392]);
  scores.forEach((row,i)=>{
    const x=520+65*i;
    caption(c,i+1,x,407,14);
    for (const [j,v] of row.entries()) {
      const y=392-(v-60)*4;
      if(j && v===row[j-1])caption(c,'×2',x+17,y,12);
      else dot(c,[x,y],violet);
    }
  });
  caption(c,es?'Horas de estudio':'Hours studied',614,430,15);
}

// All coordinates use a uniform scale and an exact grid intersection at (0,0).
function grid(c:Ctx, cx:number, cy:number, size:number, limit:number) {
  const half=size/2, step=half/limit, small=size<180;
  const at=(x:number,y:number):Point=>[cx+x*step,cy-y*step];
  c.fillStyle='#fff';c.fillRect(cx-half-3,cy-half-3,size+6,size+6);
  for(let j=-limit;j<=limit;j++){
    const color=j?'#ccdae6':ink;
    stroke(c,at(j,limit),at(j,-limit),color,j?1:1.4);
    stroke(c,at(-limit,j),at(limit,j),color,j?1:1.4);
    if(!j || j%2!==0 || Math.abs(j)===limit)continue;
    caption(c,j,cx+step*j,cy+(small?7:10),small?9:12);
    caption(c,j,cx-(small?7:11),cy-step*j,small?9:12);
  }
  caption(c,'x',cx+half-6,cy-9,small?11:14);
  caption(c,'y',cx+8,cy-half+8,small?11:14);
  function connect([m,b]:Line) {
    c.save();c.beginPath();c.rect(cx-half,cy-half,size,size);c.clip();
    stroke(c,at(-limit,-limit*m+b),at(limit,limit*m+b),violet,small?2:2.5);c.restore();
  }
  return {at,connect};
}
const functions: Record<string, [number,Point[]]> = {
  'A6-17':[3,[[-6,-3],[1,4],[2,1],[3,0],[6,-1]]],
  'A6-18':[2,[[-6,6],[-4,-2],[-1,-4],[2,-2],[3,0]]],
  'A6-19':[2,[[-5,-2],[-3,0],[1,0],[3,2],[4,6]]],
  'A6-20':[4,[[-5,1],[-2,4],[0,2],[3,3],[4,2]]],
};
function functionTable(c:Ctx, [missing,points]:[number,Point[]]) {
  table(c,228,209,[74,74],[['x','y'],...points.map(([x,y],i)=>[x,i===missing?'?':y])],37);
  const {at}=grid(c,570,316,264,7);
  points.forEach((p,i)=>{
    if (i)stroke(c,at(...points[i-1]),at(...p),violet,2);
    dot(c,at(...p),'#bd3641');
  });
}

const slopes: Record<string,[Point,Point]> = {
  'A7-8':[[0,0],[1,5]], 'A7-9':[[0,0],[4,3]], 'A7-10':[[0,0],[7,-4]], 'A7-11':[[0,0],[3,-8]],
  'A8-1':[[0,-2],[5,1]], 'A8-2':[[0,-1],[2,4]], 'A8-3':[[-1,-3],[4,-5]], 'A8-4':[[-2,3],[1,-2]],
};
const pairs: Record<string,[Point,Point]> = {
  'A7-4':[[-3,5],[1,-2]], 'A7-5':[[-3,1],[5,-2]], 'A7-6':[[5,-3],[-2,1]], 'A7-7':[[1,-3],[-2,5]],
};
function through([[x,y],[u,v]]:[Point,Point]):Line {
  const m=(v-y)/(u-x);
  return [m,y-x*m];
}
const lines: Record<string,readonly Line[]> = {
  'A8-17':[[-1,2],[-1/2,-1],[2,-1],[1/2,-1]],
  'A8-18':[[1,-2],[2,1],[-1/2,1],[-2,1]],
  'A8-19':[[3,-2],[2,-3],[-3,2],[-2,-3]],
  'A8-20':[[3,-2],[2,-3],[-2,3],[1/2,-3]],
};

// The review frames reflected individual curves, including a line whose
// slope changed sign. Use the same option drawings for selection and review.
function nonlinearGraphs(c: Ctx, first: boolean) {
  const graphs=first ? ['loop','line','fold','wave'] : ['fold','wave','loop','line'];
  return graphs.map((kind,i)=>{
    const cx=186+404*(i%2), cy=242+160*Math.floor(i/2);
    const {at,connect}=grid(c,cx,cy,136,7);
    if(kind==='line')connect(first?[-3/7,4]:[1,-6]);
    else {
      const points: Point[]=kind==='fold'
        ? (first ? [[-7,1],[-5,3],[1,3],[-1,1],[5,1],[7,3]] : [[-7,1],[-5,-1],[1,-1],[-1,-3],[5,-3],[7,-5]])
        : Array.from({length:101},(_,j):Point=>{
          const t=2*Math.PI*j/100, x=14*j/100-7;
          if (kind==='loop') return [6*Math.cos(t),5.5*Math.sin(t)+.2*Math.cos(t)];
          return [x,first ? 2-2*Math.cos(Math.PI*x/5) : 4-2*Math.cos(Math.PI*(x-2)/5)];
        });
      c.beginPath();
      for (const [j,p] of points.entries()) {
        if (!j)c.moveTo(...at(...p));
        else c.lineTo(...at(...p));
      }
      c.strokeStyle=violet; c.lineWidth=2; c.stroke();
    }
    return {left:cx-71,right:cx+71,y:cy,half:71};
  });
}

export function algebraPlots(c: Ctx, item: string, es: boolean, choices: QuizCopy) {
  if (item==='A1-19') return drawPie(c,es,choices);
  if (item==='A1-20'||item==='A1-21') return drawBars(c,item,es,choices);
  if (item==='A7-25'||item==='A7-27')return nonlinearGraphs(c,item==='A7-25');
  const pair=pairs[item];
  const plots=pair ? Object.values(pairs).map(through) : lines[item];
  if(!plots)return;
  if (pair)table(c,295,203,[69,69],[['x','y'],...pair.map(([x,y])=>[x,y])]);
  return plots.map((values,i)=>{
    const cx=(pair?186:212)+404*(i%2),cy=242+160*Math.floor(i/2);
    grid(c,cx,cy,136,7).connect(values);
    return {left:cx-71,right:cx+71,y:cy,half:71};
  });
}

export function algebraFigure(c: Ctx, item: string, es: boolean) {
  if (functions[item]) return functionTable(c,functions[item]);
  const points=slopes[item];
  if (points) {
    const {at,connect}=grid(c,503,314,274,item.startsWith('A7-')?10:7);
    const slope=through(points);
    connect(slope);
    for (const p of points) {
      const [x,y]=at(...p);
      dot(c,[x,y],'#b4253f',4.8);
      // Put each label opposite the line. Near the horizontal axis leave
      // room for its tick labels and put the origin above the x-axis.
      const side=p[1]===0 ? -Math.sign(slope[0]) : p[0]<0 || p[0]>4 ? -1 : 1;
      const dy=item==='A8-4' && p[0]===1 ? 2 : side*Math.sign(slope[0])*21;
      const cx=Math.min(x+side*(p[1]===0 ? 49 : 39),611), cy=y+dy;
      c.fillStyle='#fff';
      c.fillRect(cx-28,cy-9,56,18);
      caption(c,'('+p[0]+', '+p[1]+')',cx,cy,15);
    }
    return;
  }
  switch(item) {
    case 'A1-22': case 'A1-23': case 'A1-24': studyScores(c,es);return;
    case 'A3-14':
      table(c,100,164,[215,96,96,96,96],[
        [es?'Peso en la Tierra (lb), w':'Earth weight (lb), w',80,100,120,140],
        [es?'Peso en Marte (lb), m':'Mars weight (lb), m',30.2,37.7,45.2,52.8]]);
      return;
    case 'A4-9':
      table(c,348,207,[174,174],[[es?'Minutos (m)':'Minutes (m)',es?'Millas (s)':'Miles (s)'],[1,9],[3,27],[5,45],[10,90]]);
      return;
    case 'A4-10':
      table(c,342,220,[183,183],[[es?'Longitud (i)':'Circumference (i)',es?'Siguiente (o)':'Next larger (o)'],[5,15],[15,45],[45,135]]);
      return;
    case 'A8-23': {
      c.fillStyle='#fff'; c.fillRect(308,191,414,250);
      caption(c,es?'Distancia (millas)':'Distance (miles)',488,207);
      for (let h=0;h<=6;h++) {
        stroke(c,[375+52*h,226],[375+52*h,393],h?'#c7dbe7':ink);
        caption(c,h,375+52*h,406,13);
        caption(c,h*50,348,393-27.8*h,13);
        stroke(c,[375,393-27.8*h],[687,393-27.8*h],h?'#c7dbe7':ink);
      }
      stroke(c,[375,393],[635,226.2],violet,2.5);
      dot(c,[635,226.2]);
      caption(c,es?'Tiempo (horas)':'Time (hours)',528,425);
      return;
    }
    case 'A4-14': {
      const x0=493,y0=417;
      const at=(x:number,y:number):Point=>[x0+35*x,y0-13*y];
      c.fillStyle='#fff'; c.fillRect(298,173,394,278);
      for(let x=-5;x<=5;x++) {
        stroke(c,at(x,0),at(x,17),x?'#ccdae6':ink);
        caption(c,x,x0+35*x,y0+12,13);
      }
      for(let y=0;y<=16;y+=2) {
        stroke(c,at(-5,y),at(5,y),y?'#ccdae6':ink);
        if(y)caption(c,y,x0-13,y0-13*y,13);
      }
      caption(c,'x',680,417,15); caption(c,'y',493,184,15);
      c.strokeStyle=violet; c.lineWidth=2.3;
      c.beginPath();c.moveTo(...at(-4,16));
      c.quadraticCurveTo(...at(0,-16),...at(4,16));c.stroke();
      for(const n of [1,2,3,4]){
        const p=at(n,n*n);
        dot(c,p,'#b4253f');
        caption(c,'('+n+', '+n*n+')',p[0]+26,p[1],13);
      }
    }
  }
}
