import {apply, type MovieClip} from './display';
import {circles} from './math-quiz-geometry';

type Ctx = CanvasRenderingContext2D;
type Point = readonly [number, number];

function segment(c: Ctx, x: number, y: number, u: number, v: number) {
  c.beginPath();
  c.moveTo(x,y);
  c.lineTo(u,v);
  c.stroke();
}
function mark(c: Ctx, x: number, y: number, radius=3) {
  c.fillStyle = '#0d3357';
  c.beginPath();
  c.arc(x,y,radius,0,2*Math.PI);
  c.fill();
}
function caption(c: Ctx, s: string, x: number, y: number, size=18) {
  c.font=size+'px Arial, Helvetica, sans-serif';
  c.textAlign='center';
  c.textBaseline='middle';
  c.fillStyle='#0d3357';
  c.fillText(s,x,y);
}
function fillAndOutline(c: Ctx, color: string) {
  c.fillStyle=color;
  c.fill();
  c.stroke();
}
function shape(c: Ctx, vertices: readonly Point[], color: string) {
  c.beginPath();
  for (const [i,[x,y]] of vertices.entries()) {
    if (!i) c.moveTo(x,y);
    else c.lineTo(x,y);
  }
  c.closePath();
  fillAndOutline(c,color);
}

// Vertex order is left, apex, right. Use the two base angles to place the
// apex, including the overhang at the 100° angle in PQR.
const triangles: Record<string, [string, number, number, number]> = {
  'G3-21': ['TRS',90,45,-1], 'G3-24': ['PQR',50,100,2],
  'G3-25': ['LMN',40,70,2], 'G3-26': ['STU',20,70,1],
};
function triangle(c: Ctx, item: string) {
  const [names,a,b,missing]=triangles[item];
  const rad=Math.PI/180, angles=[a,180-a-b,b];
  const height=1/(1/Math.tan(a*rad)+1/Math.tan(b*rad));
  const scale=Math.min(305,185/height);
  const start=330, base=408;
  const v: Point[]=[[start,base],[start+scale*height/Math.tan(a*rad),base-scale*height],[start+scale,base]];
  shape(c,v,'#aae8e0');
  for (const [i,[x,y]] of v.entries()) {
    const direction=(j: number)=>Math.atan2(v[j][1]-y,v[j][0]-x);
    const bisector=direction((i+1)%3)+rad*angles[i]/2;
    const at=(distance:number): Point=>[x+Math.cos(bisector)*distance,y+Math.sin(bisector)*distance];
    caption(c,names[i], ...at(-23));
    const radius=angles[i]<35?67:angles[i]<55?49:34;
    caption(c,i===missing?'?':angles[i]+'°', ...at(radius),17);
    if (angles[i]===90 && i!==missing) {
      segment(c,x+13,y,x+13,y-13);
      segment(c,x,y-13,x+13,y-13);
    }
  }
}

function net(c: Ctx, cone: boolean) {
  // For the cone a 120° sector of radius 105 has arc length 70π.
  // For the cylinder the rectangle width is the circumference of either base.
  const r=35;
  if (cone) {
    c.beginPath();
    c.moveTo(500,220);
    c.arc(500,220,3*r,Math.PI/6,5*Math.PI/6);
    c.closePath();
    fillAndOutline(c,'#ffc469');
  } else {
    const x=500-Math.PI*r;
    c.fillStyle='#ffc469';
    c.fillRect(x,282,2*Math.PI*r,73); c.strokeRect(x,282,2*Math.PI*r,73);
    c.beginPath();c.arc(450,282-r,r,0,Math.PI*2);fillAndOutline(c,'#ffdc9e');
  }
  c.beginPath();c.arc(cone?500:550,(cone?325:355)+r,r,0,Math.PI*2);
  fillAndOutline(c,'#ffdc9e');
}

// Solid dimensions are the source values. A dashed segment connects the
// center of the base to the apex. The third cone label is the slant height.
const cylinderDimensions: Record<string,[number,number,string]> = {
  'G7-6':[8,8,'cm'], 'G7-7':[2,1,'ft'], 'G7-8':[6,3,'cm'],
  'G7-20':[2,1,'ft'], 'G7-21':[8,8,'cm'],
};
const coneDimensions: Record<string,[number,number,string,number?]> = {
  'G7-12':[9,27,'cm'], 'G7-13':[6,6,'ft'], 'G7-22':[3,4,'cm',5], 'G7-23':[8,15,'ft',17],
};
const sphereDimensions: Record<string,string> = {
  'G7-14':'2.5 in','G7-15':'11 cm','G7-24':'2.5 in','G7-25':'11 cm',
};
function roundSolid(c: Ctx,item: string) {
  const isCone=!!coneDimensions[item];
  const [r,h,unit,slant]=coneDimensions[item]??cylinderDimensions[item];
  const s=Math.min(116/r,171/h);
  const x=499, top=308-h*s/2, base=top+h*s, w=r*s, depth=w*.22;
  c.beginPath();
  c.moveTo(isCone?x:x-w,top);
  if (!isCone)c.lineTo(x+w,top);
  c.lineTo(x+w,base);
  c.ellipse(x,base,w,depth,0,0,Math.PI);
  c.closePath();
  fillAndOutline(c,isCone?'#fbb87d':'#7dd0d3');
  if (isCone) {
    c.setLineDash([5,4]);
    c.beginPath(); c.ellipse(x,base,w,depth,0,Math.PI,2*Math.PI); c.stroke();
    segment(c,x,base,x,top); c.setLineDash([]);
    caption(c,'h = '+h+' '+unit,x-w-52,308);
    if(slant)caption(c,'ℓ = '+slant+' '+unit,x+w+36,290);
  } else {
    c.beginPath(); c.ellipse(x,top,w,depth,0,0,2*Math.PI);
    fillAndOutline(c,'#bbf0ec');
    caption(c,'h = '+h+' '+unit,x+w+57,308);
  }
  const cy=isCone?base:top;
  mark(c,x,cy);
  segment(c,x-w,cy,x,cy);
  caption(c,'r = '+r+' '+unit,x-w*.5,isCone?cy+depth+23:cy-depth-18);
}

function pentagons(c: Ctx) {
  for(const [x,r,side] of [[460,106,5],[670,26.5,1.25]]) {
    const points=Array.from({length:5},(_,j):Point=>[x+r*Math.sin(2*Math.PI*j/5),312-r*Math.cos(2*Math.PI*j/5)]);
    shape(c,points,'#ffcf7a');
    caption(c,side+' cm',x,points[2][1]+20);
  }
}

// Classification questions depend on exact lengths and angles. The source
// sketches include a 1722 by 1683 "square" and unequal legs in an intended
// isosceles right triangle. Draw accurate figures and mark the equal sides.
function regular(n: number, r: number): Point[] {
  return Array.from({length:n},(_,i)=>[r*Math.sin(i*2*Math.PI/n),-r*Math.cos(i*2*Math.PI/n)]);
}

function markedTriangle(c: Ctx, pts: Point[], color: string) {
  shape(c,pts,color);
  const lengths=pts.map(([x,y],i)=>Math.hypot(pts[(i+1)%3][0]-x,pts[(i+1)%3][1]-y));
  for(const [i,[x,y]] of pts.entries()){
    const [u,v]=pts[(i+1)%3], [s,t]=pts[(i+2)%3], a=lengths[i], b=lengths[(i+2)%3];
    const dx=(u-x)/a,dy=(v-y)/a;
    if(lengths.some((d,j)=>i!==j && Math.abs(a-d)<1e-8)) {
      const mx=(u+x)/2,my=(v+y)/2;
      segment(c,mx-5*dy,my+5*dx,mx+5*dy,my-5*dx);
    }
    if(Math.abs((u-x)*(s-x)+(v-y)*(t-y))<1e-8) {
      const p=x+10*dx, q=y+10*dy, ex=10*(s-x)/b,ey=10*(t-y)/b;
      segment(c,p,q,p+ex,q+ey); segment(c,p+ex,q+ey,x+ex,y+ey);
    }
  }
}

function polygonChoices(c: Ctx, item: string) {
  const equilateral=regular(3,48);
  const right: Point[]=[[-58,-38],[-58,38],[58,38]];
  const equalLegs: Point[]=[[-39,-39],[-39,39],[39,39]];
  const isosceles: Point[]=[[-58,35],[0,-35],[58,35]];
  const flat: Point[]=[[-66,28],[14,-28],[66,28]];
  const acute: Point[]=[[-56,34],[-15,-34],[56,34]];
  const narrow: Point[]=[[-64,0],[64,31],[64,-31]];
  const polygons: Record<string, Point[][]>={
    'G2-4': [[[-55,-33],[22,-33],[55,0],[22,33],[-55,33]],
      [[-64,-24],[64,-24],[64,24],[-64,24]],[[-37,-37],[37,-37],[37,37],[-37,37]],
      [[-58,-35],[58,-35],[34,35],[-34,35]]],
    'G2-5': [equilateral,
      [[-68,0],[-40,-28],[-40,-11],[40,-11],[40,-28],[68,0],[40,28],[40,11],[-40,11],[-40,28]],
      [[-33,-29],[33,-29],[64,29],[-64,29]],narrow],
    'G3-1': [equilateral,narrow,right,flat],
    'G3-2': [flat,equilateral,right,narrow],
    'G3-3': [equilateral,flat,isosceles,equalLegs],
    'G3-4': [flat,acute,isosceles,right],
    'G3-5': [equalLegs,[[-67,18],[0,-18],[67,18]],right,narrow],
  };
  c.strokeStyle='#173e5c'; c.lineWidth=1.8;
  return polygons[item].map((poly,i)=>{
    const x=i<2?193:571, y=i%2?389:248;
    const pts=poly.map(([u,v]):Point=>[x+u,y+v]);
    const fill=['#aad958','#ffce6a','#f79ed3','#74d6db'][i];
    if(pts.length===3)markedTriangle(c,pts,fill);
    else shape(c,pts,fill);
    return {left:x-74,right:x+74,y,half:54};
  });
}

// A correct similarity uses one scale factor in both directions. In the
// original rectangle problem, even the intended answer had a different ratio.
function similarFigures(c: Ctx, item: string) {
  const pentagon=item==='G9-4', rectangle=item==='G9-5';
  const original: Point[]=pentagon
    ? regular(5,50)
    : rectangle ? [[-126,-27],[126,-27],[126,27],[-126,27]]
      : [[10,-40],[120,-4],[-120,40]];
  const factors=pentagon ? [[.66,.66],[1.85,.32],[.9,.54],[1.4,.46]]
    : rectangle ? [[.72,.42],[.23,.8],[2/3,2/3],[.43,1.2]]
      : [[.6,.6],[.8,.48],[.76,.3],[.46,.8]];
  c.strokeStyle='#173e5c'; c.lineWidth=1.6;
  shape(c,original.map(([x,y])=>[392+x,218+y]),'#ffce6a');
  return factors.map(([sx,sy],i)=>{
    const x=i<2?218:538, y=i%2 ? (pentagon?394:rectangle?418:430) : (pentagon?309:318);
    shape(c,original.map(([u,v])=>[x+sx*u,y+sy*v]),'#74d6db');
    return {left:x-101,right:x+101,y,half:36};
  });
}

export function geometryChoices(c: Ctx, item: string) {
  if (/^(?:G2-[45]|G3-[1-5])$/.test(item)) return polygonChoices(c,item);
  if (/^G9-[456]$/.test(item)) return similarFigures(c,item);
  if (item!=='G8-10') return;
  c.strokeStyle='#103b61';c.lineWidth=2;
  return [0,1,2,3].map(i=>{
    const x=i<2?163:462, y=260+146*(i%2);
    c.fillStyle='#ffde7c'; c.fillRect(x-36,y-36,72,72); c.strokeRect(x-36,y-36,72,72);
    if (i===0||i===1) {
      segment(c,x-45,y-45,x+45,y+45); segment(c,x-45,y+45,x+45,y-45);
    }
    if (i!==1) {
      const d=i===3?18:0;
      segment(c,x-d,y-52,x-d,y+52); segment(c,x-52,y+d,x+52,y+d);
    }
    return {left:x-53,right:x+53,y,half:53};
  });
}

// A typeface can adjust the height of a crossbar or the width of a curve.
// These planar figures use exact reflection and half-turn symmetries.
function symmetryLetter(c: Ctx, item: string) {
  c.save();
  c.translate(575,315);
  c.lineCap='round';
  c.lineJoin='round';
  c.lineWidth=14;
  c.strokeStyle='#123e83';
  c.beginPath();
  switch (item) {
    case 'G8-11':
      c.moveTo(-57,-70);c.lineTo(57,-70);c.lineTo(-57,70);c.lineTo(57,70);
      break;
    case 'G8-12':
      c.moveTo(-56,70);c.lineTo(-56,-70);c.lineTo(0,14);c.lineTo(56,-70);c.lineTo(56,70);
      break;
    case 'G8-13':
      c.moveTo(-46,-70);c.lineTo(-46,70);c.moveTo(46,-70);c.lineTo(46,70);
      c.moveTo(-46,0);c.lineTo(46,0);
      break;
    case 'G8-14':
      c.moveTo(52,-40);
      c.bezierCurveTo(52,-98,-56,-92,-56,-42);
      c.bezierCurveTo(-56,-13,-32,-6,0,0);
      c.bezierCurveTo(32,6,56,13,56,42);
      c.bezierCurveTo(56,92,-52,98,-52,40);
      break;
  }
  c.stroke();
  c.restore();
}

export function geometryFigure(c: Ctx, clip: MovieClip, item: string, es: boolean, review: boolean, original:(ids:number[])=>void) {
  c.strokeStyle='#173e5c'; c.lineWidth=1.7;
  if (triangles[item]) return triangle(c,item);
  if (circles[item]) {
    const [dimension,value,unit] = circles[item];
    c.beginPath();c.arc(504,315,97,0,2*Math.PI);fillAndOutline(c,'#ffdc87');
    segment(c,407,315,dimension==='r'?504:601,315);
    mark(c,504,315);
    caption(c, dimension+' = '+value+' '+unit,504,288);
    return;
  }
  if (sphereDimensions[item]) {
    const light=c.createRadialGradient(544,274,5,501,315,110);
    light.addColorStop(0,'#ffffff');light.addColorStop(.6,'#7abde5');light.addColorStop(1,'#1773ac');
    c.beginPath();c.arc(501,315,95,0,2*Math.PI);c.fillStyle=light;c.fill();c.stroke();
    mark(c,501,315);c.setLineDash([4,3]);segment(c,406,315,501,315);c.setLineDash([]);
    caption(c,'r = '+sphereDimensions[item],496,285);
    return;
  }
  if (cylinderDimensions[item]||coneDimensions[item]) return roundSolid(c,item);
  switch(item) {
    case 'G1-13': {
      const rays=clip.sortedChildren().find(o=>o.charId===287), b=rays?.localBounds();
      if (!rays || !b) throw Error('MATH_QUIZ_RAYS_MISSING');
      original([287]);
      const [x,y]=apply(rays.worldMatrix(),(b.xmin+b.xmax)/2,(b.ymin+b.ymax)/2);
      mark(c,x/20,y/20,4);
      original([192,145]); // keep the source protractor
      return;
    }
    case 'G1-22': case 'G1-23': case 'G1-24':
      original([425,441,457]);
      caption(c, es?'Dibujo no a escala':'Diagram not to scale',518,442,15);
      return;
    case 'G2-24': {
      [7,9,12].forEach((n,i)=>shape(c,regular(n,54).map(([x,y])=>[425+i*130+x,312+y]),'#ffdf90'));
      return;
    }
    case 'G3-7': markedTriangle(c,[[396,309],[632,247],[632,371]],'#74d6db'); return;
    case 'G3-9': markedTriangle(c,[[394,353],[530,306],[666,353]],'#74d6db'); return;
    case 'G4-23': case 'G4-24': net(c,item==='G4-23'); return;
    case 'G6-22': original([439,440,441,442,990,376]); return;
    case 'G8-11': case 'G8-12': case 'G8-13': case 'G8-14':
      symmetryLetter(c,item);
      return;
    case 'G8-25': {
      // Retain the original offset diagonal stripes in design 2. Match the
      // upper and lower bands of design 1 exactly, even at higher zoom.
      if (review) original([937]);
      else {
        c.save();c.beginPath();c.rect(625,203,152,118);c.clip();
        original([375]);
        c.restore();
      }
      const left=review?538:489;
      c.fillStyle='#ed300d'; c.fillRect(left,222,130,88);
      c.fillStyle='#fff'; c.fillRect(left,237,130,58);
      c.fillStyle='#412fae'; c.fillRect(left,251,130,30);
      caption(c,es?'Diseño 1':'Design 1',review?603:554,335,16);
      caption(c,es?'Diseño 2':'Design 2',review?603:699,review?454:335,16);
      return;
    }
    case 'G9-21': {
      // Draw corresponding lengths at the same scale, including the short bases.
      for (const [x,s,labels] of [[356,6,'LMN'],[593,18,'DEF']] as const) {
        const w=4.5*s/2, top=407-s*Math.sqrt(12**2-2.25**2);
        shape(c,[[x-w,407],[x,top],[x+w,407]],'#b1eaef');
        caption(c,labels[1],x,top-14);
        for(const direction of [-1,1]) {
          caption(c,direction<0?labels[0]:labels[2],x+direction*(w+14),409);
          caption(c,s===6?'4 ft':'12 ft',x+direction*(w/2+31),(top+407)/2,16);
        }
        caption(c,s===6?'1.5 ft':'4.5 ft',x,431,16);
      }
      return;
    }
    case 'G11-11': {
      // Without the marked vertex a half-turn could also take one rectangle
      // onto the other. Mark the same corner before and after translation.
      for (const [x,y] of [[423,213],[476,338]]) {
        c.fillStyle='#2760be'; c.fillRect(x,y,144,66); c.strokeRect(x,y,144,66);
        c.beginPath(); c.arc(x,y,7,0,2*Math.PI); fillAndOutline(c,'#ffe266');
      }
      segment(c,512,286,530,329);
      shape(c,[[532,332],[521,322],[532,317]],'#173e5c');
      return;
    }
    case 'G11-14': {
      for(const [x,s] of [[444,1],[632,4/3]]) {
        shape(c,[[x,320-48*s],[x+42*s,320+48*s],[x-42*s,320+48*s]],'#ad2775');
      }
      segment(c,504,320,554,320);
      shape(c,[[564,320],[550,313],[550,327]],'#173e5c');
      return;
    }
    case 'G10-7': case 'G11-9': {
      const reflection=item==='G11-9';
      const x=555,y=320,unit=reflection?16:19, nx=reflection?11:6,ny=reflection?5:6;
      c.fillStyle='#fcfdff'; c.fillRect(x-nx*unit,y-ny*unit,nx*unit*2,ny*unit*2);
      for(let i=-nx;i<=nx;i++){
        c.strokeStyle=i?'#c8d7e1':'#123f66';
        c.lineWidth=i?1:2;segment(c,x+i*unit,y-ny*unit,x+i*unit,y+ny*unit);
        if(!reflection&&i)caption(c,String(i),x+i*unit,y+10,11);
      }
      for(let i=-ny;i<=ny;i++){
        c.strokeStyle=i?'#c8d7e1':'#123f66';
        c.lineWidth=i?1:2;segment(c,x-nx*unit,y+i*unit,x+nx*unit,y+i*unit);
        if(!reflection&&i)caption(c,String(-i),x-10,y+i*unit,11);
      }
      caption(c,'x',x+nx*unit+12,y);
      caption(c,'y',x,y-ny*unit-15);
      if(reflection)for(const sign of [-1,1]){
        const suffix=sign<0?'':'′';
        c.strokeStyle='#723541'; c.lineWidth=2;
        shape(c,[[x+10*unit*sign,y],[x+2*unit*sign,y-3*unit],[x+3*unit*sign,y+2*unit]],'#ffaca8');
        caption(c,'A'+suffix,x+10*unit*sign,y-17);
        caption(c,'B'+suffix,x+2*unit*sign,y-3*unit-13);
        caption(c,'C'+suffix,x+3*unit*sign,y+2*unit+15);
      }
      return;
    }
    case 'G9-22': pentagons(c); return;
    case 'G11-20': case 'G11-21': {
      const first=item==='G11-20';
      const ids=clip.sortedChildren().filter(o=>first
        ? (o.charId>=283 && o.charId<=302) || (o.charId>=359 && o.charId<=366) || (o.charId>=933 && o.charId<=936)
        : (o.charId>=385 && o.charId<=416) || (o.charId>=959 && o.charId<=961));
      original(ids.map(o=>o.charId));
      return;
    }
  }
}
