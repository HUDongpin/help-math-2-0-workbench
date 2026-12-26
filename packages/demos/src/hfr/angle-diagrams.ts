import type {PageData} from './types';

type Tag = {op: string; depth: number; name?: string; m?: number[]; move?: boolean; charId?: number};
type Point = [number,number];
const radians = (angle: number) => angle * Math.PI / 180;
const degrees = (angle: number) => angle * 180 / Math.PI;
const xy = ([x,y]: Point) => x + ' ' + y;
const line = (p: Point, q: Point) => 'M' + xy(p) + 'L' + xy(q);
function head([x,y]: Point, [a,b]: Point, size: number) {
  const length = Math.hypot(a-x,b-y), u = (a-x)*size/length, v = (b-y)*size/length;
  return line([x+u-v*.6,y+v+u*.6],[x,y]) + 'L' + xy([x+u+v*.6,y+v-u*.6]);
}
function arrows(a: Point, b: Point, size: number) {
  return line(a,b) + head(a,b,size) + head(b,a,size);
}

export function correctAngleDiagrams(data: PageData): PageData {
  const dictionary = {...data.dictionary};
  function path(shape: number, index: number, value: string) {
    const item = dictionary[shape], draw = item?.draws?.[index];
    if (!draw?.path || /NaN|Infinity/.test(value)) throw Error('MATH_ANGLE_PATH_MISMATCH');
    const draws = item.draws.slice();
    draws[index] = {...draw,path:value};
    dictionary[shape] = {...item,draws};
  }
  function adjust(id: number, change: (tag: Tag, frame: number) => Tag) {
    const clip = dictionary[id];
    const frames = clip.frames.map((row: Tag[], i: number) => row.map(t => change(t,i+1)));
    dictionary[id] = {...clip,frames};
  }
  switch (data.placement.animationId) {
    case 'shared-geo001-l01-p019': {
      // Measure the moving ray around the same endpoint throughout the
      // demonstration. When the tween ends, restore the complete 90° example.
      path(152,0,'M0 -1983L0 1989');
      const pose = (angle: number) => {
        const c = Math.cos(radians(90-angle)), s = Math.sin(radians(90-angle));
        return [c,s,-s,c,-3377+1989*s,1575-1989*c];
      };
      adjust(153,(t,n)=>{
        if (t.depth !== 4 || n < 231) return t;
        if (n === 308 && t.op === 'remove') return {op:'place',depth:4,move:true,m:pose(4)};
        if (!t.m || t.op !== 'place') throw Error('MATH_RAY_TWEEN_MISMATCH');
        const angle = Math.max(0,Math.min(180,Math.round(90-degrees(Math.atan2(t.m[1],t.m[0])))));
        return {...t,m:pose(angle)};
      });
      const main = dictionary[153];
      const frames = main.frames.slice();
      for (let n=309;n<=330;n++) {
        const step = (n-307)/23;
        frames[n-1] = [...frames[n-1],{op:'place',depth:4,move:true,m:pose(Math.round(90*step))}];
      }
      dictionary[153] = {...main,frames};
      break;
    }
    case 'shared-geo001-l01-p022': {
      const a: Point = [844,396], b: Point = [2264,396-1420*Math.tan(radians(30))];
      const c: Point = [1340,267], d: Point = [493,-580];
      path(92,0,line(b,a)+'L2512 396');
      path(94,0,head(b,a,93));
      path(95,0,line(d,c)+'L2501 267');
      path(97,1,head(d,c,93));
      break;
    }
    case 'shared-geo001-l01-p027': {
      // Equal inclinations of +19° and −19° give the displayed vertical
      // angles of 38°. Retain the original arrows and highlight timing.
      const sy = Math.tan(radians(19))*3719/1359;
      adjust(117,t=>{
        if (!t.m || !t.charId || ![100,101,102,103,104,105,106,112,114,115,116].includes(t.charId)) return t;
        const [a,b,c,d,x,y] = t.m;
        return {...t,m:[a,sy*b,c,sy*d,x,810+sy*(y-810)]};
      });
      break;
    }
    case 'shared-geo001-l01-p040': {
      // Horizontal lines are 1,274 twips apart. Increase the run of
      // the transversal to make an exact 60° angle with each of them.
      const k = 1/Math.tan(radians(60)) - 459/1274;
      const x = (y: number) => 27 + (y+356)*459/1274;
      path(9,0,arrows([-1647,-356],[1922,-356],160)+arrows([-1500,918],[2025,918],160));
      path(9,1,arrows([x(-1440),-1440],[x(1920),1920],170));
      let origin = 0;
      const chars = new Map<number,number>();
      adjust(44,t=>{
        if (t.charId) chars.set(t.depth,t.charId);
        const id = chars.get(t.depth);
        if (!id || id < 9 || !t.m) return t;
        const [a,b,c,d,tx,ty] = t.m;
        if (id === 9) origin = ty;
        const center = origin + 1.50002 * (918-356) / 2;
        // Apply the same horizontal displacement to all flashes and arcs.
        if (dictionary[id].kind === 'shape') return {...t,m:[a+k*b,b,c+k*d,d,tx+k*(ty-center),ty]};
        // Type stays upright next to its crossing.
        if (id === 10 || id === 11) return {...t,m:[a,b,c,d,tx+(id === 10 ? -320 : 40),ty]};
        const y = id === 12 ? -1440 : ty < center ? -356 : 918;
        const extra = (id === 23 || id === 24) && (t.depth === 20 || t.depth === 21) ? 235 :
          id === 13 || id === 17 ? -42 : id === 16 || id === 20 ? 35 : 0;
        return {...t,m:[a,b,c,d,tx+k*1.50002*(y-281)+extra,ty]};
      });
      break;
    }
    case 'shared-geo001-l01-p041': {
      // The source diagram is enlarged 1.5 times. White flashes in
      // the worked solution use the parent coordinate system.
      const top = -1875, bottom = 1460, level = -386;
      const point = (x: number,y: number): Point => [x+(level-y)/Math.tan(radians(55)),y];
      const local = ([x,y]: Point): Point => [x*1.5-1391,y*1.5+157];
      const a = -805, b = 1023;
      path(15,0,arrows(point(b,top),point(b,bottom),150));
      path(15,2,arrows(point(a,top),point(a,bottom),150));
      const left = local(point(a,level)), right = local(point(b,level));
      path(16,0,line(left,left));
      path(16,1,line(local(point(a,top)),local(point(a,bottom))));
      path(16,2,head(local(point(a,top)),left,225)+head(local(point(a,bottom)),left,225));
      path(17,0,line(local(point(b,top)),local(point(b,bottom))));
      path(17,1,head(local(point(b,top)),right,225)+head(local(point(b,bottom)),right,225));
      path(18,0,line(local(point(b,top)),right)+'L'+xy(left));
      path(197,0,line(local(point(b,top)),right)+'L2250 '+right[1]);
      path(211,0,line(local(point(a,top)),left)+'L'+xy(right));
      path(214,0,line(local(point(a,bottom)),left)+'L-4920 '+left[1]);
      break;
    }
    case 'shared-geo001-l01-p045': {
      // The glossary link for "relationship" already owns AnsBtn4.
      // Give the fourth choice its own name without changing its script.
      adjust(476,(t,n)=>{
        if (n !== 80 || t.depth !== 112 || t.op !== 'place') return t;
        if (t.name !== 'AnsBtn4' || t.charId !== 300) throw Error('MATH_PARALLEL_OPTION_MISMATCH');
        return {...t,name:'AnsBtn5'};
      });
      break;
    }
    case 'shared-geo001-l01-p047': {
      // Express all three rays and both solution highlights in the
      // same coordinates. Keep one vertex and a 30° / 60° split.
      const origin: Point = [-5933,1571];
      const vertical: Point = [-5933,-2765];
      const diagonal: Point = [-5933+2275,1571-2275*Math.sqrt(3)];
      const base: Point = [-2227,1571];
      const tip = (p: Point) => head(p,origin,215)+'Z';
      adjust(450,t=>t.m && t.charId && [139,140,141].includes(t.charId)
        ? {...t,m:[1,0,0,1,0,0]} : t);
      for (const [i,point] of [vertical,diagonal,base].entries()) {
        path(139+i,0,line(origin,point));
        path(139+i,1,tip(point));
      }
      path(314,0,tip(vertical)+tip(diagonal));
      path(314,1,line(vertical,origin)+'L'+xy(diagonal));
      path(318,0,tip(diagonal)+tip(base));
      path(318,1,line(diagonal,origin)+'L'+xy(base));
      break;
    }
    case 'shared-geo001-l01-p049': {
      // Align each point with its actual turn. DE and CB are parallel,
      // and D lies on EK. The last leg of the route runs from J to K.
      const b: Point = [-493,2858], c: Point = [-493,-757];
      const x = -493 + (1949+757)*Math.tan(radians(30));
      const d: Point = [x,1949], e: Point = [x,-2078], f: Point = [2456,-2078];
      const g: Point = [2456,2685], h: Point = [1542,2685], j: Point = [1277,2234], k: Point = [x,2759];
      path(150,0,'M-3137 2858L'+[b,c,d,e,f,g,h,j,k].map(xy).join('L'));
      const dot = ([u,v]: Point) => 'M'+(u-91)+' '+v+'a91 91 0 1 0 182 0a91 91 0 1 0 -182 0Z';
      for (const [i,point] of [b,d,j,k,g,c,e,f].entries()) {
        path(160,i*2,dot(point));
        path(160,i*2+1,dot(point));
      }
      break;
    }
    default: return data;
  }
  return {...data,dictionary};
}
