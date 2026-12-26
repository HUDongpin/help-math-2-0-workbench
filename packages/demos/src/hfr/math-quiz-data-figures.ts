import type {QuizCopy} from './math-quiz-copy';

type Ctx = CanvasRenderingContext2D;
function write(c: Ctx, s: string, x: number, y: number, w = 320, size = 16) {
  c.fillStyle = '#143653';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = size + 'px Arial, Helvetica, sans-serif';
  c.fillText(s, x, y, w);
}
function line(c: Ctx, x: number, y: number, u: number, v: number, color = '#416785') {
  c.strokeStyle = color;
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(x,y);
  c.lineTo(u,v);
  c.stroke();
}
function dot(c: Ctx, x: number, y: number, radius: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, radius, 0, 2 * Math.PI);
  c.fill();
}

const studyHours: Record<string, readonly number[]> = {
  'D2-7': [2,1,1,3,2,1.5,1.5,3,2,2],
  'D2-8': [0.5,1.5,1,3,2.5,1.5,1.5,3,2,3.5],
  'D2-9': [0.5,1.5,1,1,1.5,1.5,1.5,2,2,2.5],
};

// The four pictures represent the same data. Only the dot plot groups equal
// study times. The other three use student number on the horizontal axis.
export function studyPlots(c: Ctx, item: string, es: boolean, choices: QuizCopy) {
  if (/^D2-(19|20|21)$/.test(item)) return scorePlots(c,es,choices);
  const values = studyHours[item];
  if (!values) return;
  const hours = es ? 'Horas' : 'Hours';
  const students = es ? 'Estudiantes' : 'Students';
  c.fillStyle = '#edf8fb';
  c.fillRect(12,192,157,266);
  write(c, es ? 'Estudiante' : 'Student', 54, 210, 75, 14);
  write(c, hours, 131, 210, 68, 14);
  values.forEach((v,i)=>{
    write(c, String(i+1), 54, 236+22*i, 66);
    write(c, String(v), 131, 236+22*i, 66);
  });
  return choices.slice(1).map((name,i)=>{
    const x=220+264*(i%2), y=172+154*Math.floor(i/2);
    const frequency=name===(es?'Diagrama de puntos':'Dot plot');
    const bars=name===(es?'Gráfica de barras':'Bar graph');
    const lines=name===(es?'Gráfica de líneas':'Line graph');
    c.fillStyle = '#fff';
    c.fillRect(x,y,212,141);
    write(c, frequency?students:hours, x+110,y+11,200,13);
    write(c, frequency?hours:(es?'N.º de estudiante':'Student number'), x+110,y+131,200,13);
    const ticks=frequency?8:10, unit=174/ticks;
    for(let j=0;j<=4;j++){
      write(c,String(j),x+11,y+102-20*j,16,11);
      line(c,x+24,y+102-20*j,x+200,y+102-20*j,j?'#d3e0ea':'#416785');
    }
    line(c,x+24,y+21,x+24,y+102);
    for(let j=frequency?0:1;j<=ticks;j++)write(c,String(frequency?j/2:j),x+24+j*unit,y+113,22,11);
    const counts = new Map<number,number>();
    values.forEach((v,j)=>{
      const px=x+24+(frequency?v*2:j+1)*unit;
      counts.set(v, (counts.get(v)??0)+1);
      const h=20*(frequency?counts.get(v)!:v);
      if(bars) {
        c.fillStyle='#235f97';
        c.fillRect(px-6,y+102-h,12,h);
      } else {
        if(lines && j>0)line(c,px-unit,y+102-20*values[j-1],px,y+102-h,'#5849b0');
        dot(c,px,y+102-h,frequency?4:3,'#45369d');
      }
    });
    return {left:x, right:x+212, y:y+70, half:71};
  });
}

// The two (2,75) observations share an exact point. The count annotates
// this overlap without moving one observation to a different study time.
function scorePlots(c: Ctx, es: boolean, choices: QuizCopy) {
  const rows = [[4,90],[1,62],[2,75],[3,88],[2,75],[3,80],[4,99],[1,68],[1,65],[2,79],[3,82],[4,95]];
  const labels = es ? ['Estudiante','Horas','Nota'] : ['Student','Hours','Score'];
  c.fillStyle='#edf8fb';
  c.fillRect(13,172,190,284);
  labels.forEach((s,j)=>write(c,s,51+j*62,187,66,14));
  rows.forEach(([hours,score],i)=>{
    [i+1,hours,score].forEach((v,j)=>write(c,String(v),51+j*62,211+i*21,53,15));
  });
  return choices.slice(1).map((name,i)=>{
    const scatter=name===(es?'Notas por horas de estudio':'Scores by study time');
    const hours=name===(es?'Horas por estudiante':'Hours by student');
    const lines=name===(es?'Notas por estudiante (línea)':'Scores by student (line)');
    const x=255+246*(i%2), y=162+158*Math.floor(i/2);
    c.fillStyle='#fff';
    c.fillRect(x,y,202,144);
    write(c,hours?labels[1]:labels[2],x+101,y+11,170,14);
    write(c,scatter?labels[1]:labels[0],x+105,y+134,180,13);
    const base=y+108, left=x+32;
    const px=(v:number)=>left+(scatter?36:13)*v;
    const py=(v:number)=>base-80*(hours?v/4:scatter?(v-60)/40:v/100);
    for(let j=0;j<=4;j++) {
      const value=hours?j:scatter?60+j*10:j*25;
      const h=py(value);
      write(c,String(value),x+16,h,26,11);
      line(c,left,h,x+196,h,j?'#c8d7e1':'#416785');
    }
    line(c,left,base,left,y+24);
    for(let n=1;n<=(scatter?4:12);n++)write(c,String(n),px(n),base+10,scatter?24:12,11);
    rows.forEach(([time,score],j)=>{
      const u=px(scatter?time:j+1),v=py(hours?time:score);
      if (scatter) {
        const same=rows.filter(([h,s])=>h===time && s===score);
        if(same[0]!==rows[j])return;
        // Scores of 80 and 82 at three hours are only four pixels apart.
        dot(c,u,v,1.75,'#271571');
        if(same.length>1)write(c,'×'+same.length,u+16,v,21,12);
      } else if (lines) {
        if(j>0)line(c,px(j),py(rows[j-1][1]),u,v,'#45369d');
        dot(c,u,v,2.5,'#45369d');
      } else {
        c.fillStyle='#235f97';
        c.fillRect(u-4,v,8,base-v);
      }
    });
    return {left:x,right:x+202,y:y+72,half:72};
  });
}

function stemPlot(c: Ctx, item: string, es: boolean) {
  const first=item==='D2-13', last=item==='D2-15';
  const rows=[first?'0':'',last?'0 2 4 6 6':'4 6 6','6 7 8 8 9 9','2 5 5 5 7 8 9 9',first?'0 5':'0 5 6 6 6 8'];
  if(!first)rows.push('0 0');
  c.fillStyle='#fef5d5';
  c.fillRect(370,206,348,36+32*rows.length);
  write(c,es?'Tallo':'Stem',407,224,65);
  write(c,es?'Hojas':'Leaves',581,224);
  line(c,444,206,444,242+32*rows.length);
  rows.forEach((row,i)=>{
    const y=242+32*i;
    line(c,370,y,718,y,'#b69e60');
    write(c,String(5+i),407,y+16,66,18);
    [...row.split(' ')].forEach((v,j)=>write(c,v,464+29*j,y+16,26,18));
  });
}

function dieEvents(c: Ctx, item: string) {
  // S includes all die outcomes, including those outside both events.
  const first=item==='D7-16', second=item==='D7-17';
  const onlyA=first?[4,6]:second?[1]:[6];
  const both=second?[3,5]:first?[2]:[3];
  const onlyB=first?[3,5]:second?[2]:[2,5];
  const outside=first?[1]:second?[4,6]:[1,4];
  c.fillStyle='#f9fbff';
  c.fillRect(255,212,455,225);
  write(c,'S',278,231,22,20);
  dot(c,411,314,91,'#a7d3ff');
  dot(c,544,314,91,'#ffe79b');
  c.save();
  c.beginPath();
  c.arc(411,314,91,0,2*Math.PI);
  c.clip();
  dot(c,544,314,91,'#9ee4bb');
  c.restore();
  write(c,'A',389,253,50,21);
  write(c,'B',566,253,50,21);
  [onlyA,both,onlyB].forEach((region,i)=>region.forEach((v,j)=>{
    write(c,String(v),371+106.5*i,314+(j-(region.length-1)/2)*37,38,22);
  }));
  outside.forEach((v,i)=>write(c,String(v),657+30*i,410,24,20));
}

function sports(c: Ctx, es: boolean) {
  // Estimate the two bars between 150 and 200 at 175. The question asks for
  // an estimate, not an exact student count from unlabeled bar heights.
  const values=[[175,350],[300,200],[200,300],[175,400],[400,100],[250,150]];
  const names=es?['Fút. amer.','Fútbol','Baloncesto','Béisbol','Natación','Voleibol']:
    ['Football','Soccer','Basketball','Baseball','Swimming','Volleyball'];
  c.fillStyle='white'; c.fillRect(374,177,404,242);
  write(c,es?'Deporte favorito · estudiantes':'Favorite sport · students',576,195,365,16);
  for(let n=0;n<=400;n+=50) {
    const y=369-n*.39;
    line(c,411,y,770,y,n?'#cbd6db':'#283a41');
    write(c,String(n),392,y,30,12);
  }
  values.forEach(([girls,boys],i)=>{
    const x=441+59*i;
    for(const [j,value] of [girls,boys].entries()) {
      c.fillStyle=j?'#a32728':'#7642ac';
      c.fillRect(x-15+j*15,369-.39*value,14,.39*value);
    }
    write(c,names[i],x,380,56,12);
  });
  for(const [i,s] of (es?['Chicas','Chicos']:['Girls','Boys']).entries()) {
    c.fillStyle=i?'#a32728':'#7642ac'; c.fillRect(466+i*127,395,14,14);
    write(c,s,520+i*127,403,72,15);
  }
}

function tv(c: Ctx, es: boolean) {
  // Match the axis scales of the original GPA vs. viewing time plot.
  c.fillStyle='#fff'; c.fillRect(175,165,487,145);
  write(c,es?'Horas de televisión por semana':'Hours of TV per week',417,178,440,14);
  for(let j=0;j<=30;j+=5){
    const y=272-2.6*j;
    line(c,215,y,640,y,j?'#c4d2dc':'#153f5a');
    write(c,String(j),200,y,25,12);
  }
  for(let j=0;j<=4;j++)write(c,String(j),215+106*j,282,23,12);
  write(c,es?'Promedio de notas':'Grade point average',425,298,380,13);
  for(const [x,y] of [[2,20],[2.2,25],[2.4,15],[2.9,15],[3.1,14],[3.25,13],[3.4,8],[3.55,11],[3.7,4],[3.8,7]])
    dot(c,215+106*x,272-2.6*y,3.7,'#45369d');
}

export function dataFigure(c: Ctx, item: string, es: boolean, review: boolean, original: (ids:number[])=>void) {
  switch (item) {
    case 'D2-13': case 'D2-14': case 'D2-15': stemPlot(c,item,es); break;
    case 'D2-22': {
      // Bitmap 693 has the actual January electricity prices. Its Flash text
      // overlay mistakenly called it a study-time chart. Retain the points.
      const x=review?349:380, y=review?177:180;
      original([review?1258:694]);
      write(c,es?'Electricidad en enero, 1979–1996':'January electricity prices, 1979–1996',x,y+19,190,11);
      write(c,es?'Año':'Year',x-3,y+148,63,11);
      c.save(); c.translate(x-91,y+78); c.rotate(-Math.PI/2);
      write(c,es?'Precio por 500 kWh':'Price per 500 kWh',0,0,89,10); c.restore();
      break;
    }
    case 'D2-24': {
      const x=review?254:274, y=review?176:180;
      original([review?1296:740]);
      c.fillStyle='white'; c.fillRect(x+15,y,158,20);
      write(c,es?'Gasolina en 2003':'Gasoline prices in 2003',x+100,y+12,153,12);
      c.fillStyle='white'; c.fillRect(x+56,y+133,112,14);
      write(c,es?'Mes':'Month',x+105,y+140,70,10);
      c.save(); c.translate(x+12,y+75); c.rotate(-Math.PI/2);
      write(c,es?'Precio por galón':'Price per gallon',0,0,94,11); c.restore();
      break;
    }
    case 'D4-13': {
      // Preserve all source data points and tick labels. Use the same unit
      // as the price series in DAT001 L2 and on the horizontal axis.
      original([review?969:374,378,379,380,381,382,383,384,385,386,387,388,
        389,390,391,392,393,394,395,396]);
      const center=review?550:572;
      write(c,es?'Precio de la electricidad, 1979–1996':'Electricity price, 1979–1996',center,review?246:211,240,12);
      write(c,es?'Precio por 500 kWh':'Price per 500 kWh',center,review?387:367,182,11);
      write(c,es?'Fuente: Bureau of Labor Statistics':'Source: Bureau of Labor Statistics',center,review?403:384,235,11);
      c.save(); c.translate(review?411:417,review?313:289); c.rotate(-Math.PI/2);
      write(c,es?'Año':'Year',0,0,31,10);
      c.restore();
      break;
    }
    case 'D4-14': sports(c,es); break;
    case 'D4-17': tv(c,es); break;
    case 'D5-10': {
      const colors=['#d32635','#117440','#376dca','#ffcb00'];
      [5,3,6,4].forEach((count,row)=>{
        for(let j=0;j<count;j++)dot(c,463+36*j,244+43*row,14,colors[row]);
      });
      break;
    }
    case 'D5-11': original([review?773:213]); break;
    case 'D5-12': original([229]); break;
    case 'D6-1': case 'D6-2': case 'D6-3': {
      const x=review?369:379, y=review?351:361;
      c.fillStyle='#f1f7fc'; c.fillRect(x-42,y-138,360,193);
      original([28]);
      write(c,es?'Media mensual de manchas solares':'Monthly average sunspots',x+143,y-121,326,16);
      for(let n=0;n<=200;n+=40)write(c,String(n),x-18,y-n/2,30,12);
      for(let j=0;j<=4;j++)write(c,String(1950+10*j),x+26+j*50.3,y+12,38,12);
      write(c,'2005',x+302,y+12,27,11);
      write(c,es?'Año':'Year',x+146,y+27,100,12);
      write(c,es?'Fuente: NOAA':'Source: NOAA',x+146,y+43,280,12);
      break;
    }
    case 'D6-7': case 'D6-8': case 'D6-9': {
      line(c,130,review?227:301,663,review?227:301);
      ['0%','25%','50%','75%','100%'].forEach((v,j)=>{
        const y=review?227:301;
        dot(c,130+j*133,y,4,'#245788');
        write(c,v,130+j*133,y+20,92,15);
      });
      break;
    }
    case 'D7-16': case 'D7-17': case 'D7-18': dieEvents(c,item); break;
    case 'D8-19': case 'D8-20': {
      const labels=es?['Número','Frecuencia']:['Number','Count'];
      [labels.slice(0,1).concat(['1','2','3','4','5','6','7','8']),[labels[1],'7','9','6','6','6','5','3','8']].forEach((row,i)=>{
        c.fillStyle=i?'#e2f1ed':'#fff';c.fillRect(105,193+34*i,572,34);
        row.forEach((value,j)=>write(c,value,j?180+58*j:161,210+34*i,j?54:110,17));
      });
    }
  }
}
