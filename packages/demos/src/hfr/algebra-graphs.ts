import type {PageData} from './types';
import {correctDistanceGraphs} from './distance-graphs';

// Grid origins and scales below are in local SWF twips. A graph's axes
// and artwork move together, including when a card is selected or enlarged.
type Point = (x: number, y: number) => string;
function grid(left: number, top: number, dx: number, dy = dx): Point {
  return (x,y) => (left + x * dx) + ' ' + (top - y * dy);
}

// Clip both ends to the visible square of the coordinate plane.
function line(at: Point, slope: number, intercept: number, extent = 10) {
  let x1 = -extent, x2 = extent;
  if (slope !== 0) {
    const a = (extent - intercept) / slope;
    const b = (-extent - intercept) / slope;
    x1 = Math.max(x1, Math.min(a,b));
    x2 = Math.min(x2, Math.max(a,b));
  }
  return 'M' + at(x1,slope*x1+intercept) + 'L' + at(x2,slope*x2+intercept);
}

// y = a(x − h)² + k. The control point is the intersection of the two
// endpoint tangents. This gives the actual parabola between the endpoints.
function parabola(at: Point, a: number, h: number, k: number, edge: number) {
  const span = Math.sqrt((edge-k)/a);
  return 'M' + at(h-span,edge) + 'Q' + at(h,2*k-edge) + ' ' + at(h+span,edge);
}

function cube(at: Point, extent: number) {
  const x = Math.cbrt(extent);
  return 'M' + at(-x,-extent) + 'C' + at(-x/3,extent) + ' ' + at(x/3,-extent) + ' ' + at(x,extent);
}

export function correctAlgebraGraphs(data: PageData): PageData {
  const id = data.placement.animationId;
  const dictionary = {...data.dictionary};
  function redraw(shape: number, index: number, path: string) {
    const original = dictionary[shape];
    const draw = original?.draws?.[index];
    if (!draw?.line || !path || /NaN|Infinity/.test(path)) throw Error('MATH_PLOT_PATH_MISMATCH');
    const draws = original.draws.slice();
    draws[index] = {...draw,path};
    dictionary[shape] = {...original,draws};
  }
  switch (id) {
    case 'shared-alg001-l06-p050': {
      const large = grid(2946,-396,175);
      redraw(269,4,line(grid(4902,1880,120),5,-4));
      redraw(381,5,line(grid(1442,-880,120),-5,0));
      redraw(392,4,line(grid(1442,1880,120),-1/2,5));
      redraw(406,4,line(grid(4902,1880,120),1,-2));
      redraw(414,4,line(grid(4902,-880,120),-3,6));
      redraw(437,4,line(large,1,0));
      redraw(449,4,line(large,-1/2,5));
      redraw(462,4,line(large,2,1));
      redraw(480,4,line(large,-4,-3));
      redraw(485,4,line(large,0,5));
      break;
    }
    case 'shared-alg001-l07-p008':
      redraw(30,0,line(grid(1657,466,425),3/4,-2,6));
      break;
    case 'shared-alg001-l07-p012':
      // The default slider reads 2. The requested new slope is 0.5.
      redraw(44,0,line(grid(0,0,255.8),2,0));
      break;
    case 'shared-alg001-l07-p014': {
      // The next exercise begins with the preceding half-unit slope.
      redraw(39,0,line(grid(-968,-233,255.8),1/2,0));
      const value = dictionary[66];
      if (value.kind !== 'edittext' || !value.readOnly || value.initialText !== '\u00e2\u0080\u00931')
        throw Error('MATH_SLOPE_FIELD_MISMATCH');
      dictionary[66] = {...value,initialText:'-1'};
      break;
    }
    case 'shared-alg001-l07-p052': {
      // Level 1. The graphs pass through both ordered pairs on each card.
      redraw(128,6,line(grid(-40,83,118),-7/4,-1/4,6));
      redraw(130,6,line(grid(23,83,118),-3/8,-1/8,6));
      // The third graph and its horizontal axis share one source stroke.
      redraw(143,5,'M-789 84L795 84' + line(grid(-15,84,118),-4/7,-1/7,6));
      redraw(139,6,line(grid(-15,84,118),-8/3,-1/3,6));
      redraw(141,6,parabola(grid(-40,84,118),1,0,0,6));
      redraw(114,6,line(grid(23,83,118),1,0,6));
      // Level 2. The 8-unit grids and 6-unit grids have different scales.
      redraw(280,6,line(grid(-55,79,89.5),1,0,8));
      redraw(270,2,parabola(grid(-61,71,89.5),1,0,0,8));
      redraw(266,2,cube(grid(-55,71,89.5),8));
      redraw(287,6,line(grid(-57,74,118),1,1,6));
      redraw(277,0,line(grid(-66,69,118),3/4,-2,6));
      redraw(285,6,line(grid(-65,75,118),-8/3,0,6));
      break;
    }
    case 'shared-alg001-l07-p060': {
      // The account starts at $20 and increases by $6 per week.
      const at = grid(-2309,2089,2809/24,2782/240);
      redraw(206,0,'M' + at(0,20) + 'L' + at(24,20+6*24));
      break;
    }
    case 'shared-alg001-l08-p007': {
      // Each option includes four red points and two blue line fragments.
      // Keep the grid and draw one continuous curve through its sample points.
      function option(shape: number, at: Point, trace: string, points: number[][]) {
        const original = dictionary[shape];
        const draws = original.draws.slice();
        if (draws.length !== 15 || !draws[6]?.line || !draws[7]?.fill)
          throw Error('MATH_CURVE_POINTS_MISMATCH');
        const dots = points.map(([x,y]) => ({...draws[7],
          path:'M' + at(x-0.25,y) + 'a36 36 0 1 0 72 0a36 36 0 1 0 -72 0z'}));
        draws.splice(5,6,{...draws[6],path:trace},...dots);
        dictionary[shape] = {...original, draws};
      }
      const a=grid(-155,19,144), b=grid(-156,19,144), c=grid(-61,4,144), d=grid(-153,19,144);
      option(38,a,line(a,2,1,8),[[0,1],[1,3],[2,5],[3,7]]);
      // Parametrize x = t², y = t − 2, from t = 0 to √8.
      option(49,b,'M' + b(0,-2) + 'Q' + b(0,Math.sqrt(8)/2-2) + ' ' + b(8,Math.sqrt(8)-2),
        [[0,-2],[1,-1],[2.25,-0.5],[4,0]]);
      option(43,c,parabola(c,1,0,1,8),[[-2,5],[-1,2],[0,1],[1,2],[2,5]]);
      option(52,d,cube(d,8),[[-2,-8],[-1,-1],[0,0],[1,1],[2,8]]);
      break;
    }
    case 'shared-alg001-l08-p030': {
      // Four independent coordinate planes. The two original fragments of
      // y = x(x−3) become a single parabola with vertex (1.5, −2.25).
      redraw(173,0,parabola(grid(769,-4063,191,189),-1,0,1,-7));
      redraw(177,0,parabola(grid(770,-1663,191,189),1,1.5,-2.25,7));
      const b = dictionary[177];
      if (b.draws.length !== 2) throw Error('MATH_PARABOLA_FRAGMENT_MISMATCH');
      dictionary[177] = {...b, draws:[b.draws[0]]};
      redraw(180,0,parabola(grid(568,-4163,191,189),2,0,-5,7));
      redraw(185,0,line(grid(5229,-1523,191,189),-1,3,7));
      break;
    }
    case 'shared-alg001-l08-p047':
      redraw(192,0,line(grid(-1461,635,218,215),-4/5,2,7));
      break;
    case 'shared-alg001-l11-p008': {
      // The two source circles are centered at x = -1188 and 1252 with
      // radius 51. Join their inner edges without filling either circle.
      const graph = dictionary[24];
      if (graph.draws[8]?.line?.w !== 20) throw Error('MATH_OPEN_INTERVAL_MISMATCH');
      dictionary[24] = {...graph, draws: [...graph.draws,
        {line: {w: 34, c: [0,0,0,255]}, path: 'M-1137 -407L1201 -407'}]};
      break;
    }
    case 'shared-alg001-l11-p015': {
      // Keep the number-line stroke out of the hollow endpoint. The
      // separate filled center still covers this backing at zero.
      const circle = dictionary[28];
      const interior = dictionary[29].draws[0];
      if (circle.draws.length !== 1 || interior.fill?.t !== 's') throw Error('MATH_OPEN_DOT_MISMATCH');
      dictionary[28] = {...circle, draws: [
        {...interior, fill: {t:'s', c:[255,255,255,255]}}, ...circle.draws,
      ]};
      break;
    }
    case 'shared-alg001-l12-p003':
    case 'shared-alg001-l12-p004':
      return correctDistanceGraphs(data);
    case 'shared-alg001-l12-p029': {
      // y = 5x³ + k. The two shifted graphs are progressively traced
      // from bottom to top on the same graph as the red reference curve.
      function shifted(at: Point, k: number, top = 10) {
        const a = Math.cbrt((-10-k)/5), b = Math.cbrt((top-k)/5);
        const dx = (b-a)/3;
        return 'M' + at(a,-10) + 'C' + at(a+dx,-10+15*a*a*dx) + ' ' +
          at(b-dx,top-15*b*b*dx) + ' ' + at(b,top);
      }
      redraw(38,0,shifted(grid(-16,27,248),0));
      const at = grid(2310,2226,285.2);
      for (const [start,end,k] of [[50,63,3],[74,89,-5]]) {
        for (let i=start; i<=end; i++) {
          const top = (2226-dictionary[i].bounds.ymin-35)/285.2;
          redraw(i,0,shifted(at,k,i===end ? 10 : top));
        }
      }
      break;
    }
    case 'shared-alg001-l12-p035': {
      const graph = dictionary[42];
      if (graph.draws.length !== 13 || !graph.draws.every((d: {fill?: {t: string}}) => d.fill?.t === 's'))
        throw Error('MATH_COORDINATE_MARKERS_MISMATCH');
      // The eleven draggable cards, in source order. The old shape also
      // painted (1,2) and (0,−1), for which there were no cards or targets.
      const points = [[-5,1],[-8,0],[9,-5],[7,3],[-6,-6],[5,2],[0,-9],[-3,-7],[7,5],[-1,6],[3,-8]];
      const at = grid(-85,85,284.65);
      dictionary[42] = {...graph,draws:points.map(([x,y]) => ({...graph.draws[0],
        path:'M'+at(x,y)+'m-64 0a64 64 0 1 0 128 0a64 64 0 1 0 -128 0z'}))};
      break;
    }
    case 'shared-alg001-l12-p038':
      redraw(45,0,parabola(grid(-1,14,284.65),2,0,3,11));
      break;
    case 'shared-alg001-l12-p042': {
      // Ten questions are drawn from twelve. The first three share their
      // grid measurements with the earlier function game.
      const a=grid(1442,-880,120), b=grid(1442,1880,120);
      const c=grid(4902,-880,120), d=grid(4902,1880,120);
      const large=grid(2946,-396,175);
      redraw(262,4,line(d,5,-4));
      redraw(415,2,line(a,-5,0));
      redraw(426,7,line(b,-1/2,5));
      function background(at: Point, extent: number) {
        const box = 'M'+at(-extent,-extent)+'L'+at(extent,-extent)+'L'+at(extent,extent)+'L'+at(-extent,extent)+'Z';
        let lines = '';
        for (let i=-extent;i<=extent;i+=2) {
          lines += 'M'+at(i,-extent)+'L'+at(i,extent);
          lines += 'M'+at(-extent,i)+'L'+at(extent,i);
        }
        return {box,lines};
      }
      // The lower half of each 8-unit grid used a different unit length
      // from the upper half. Align the grid, labels and curves.
      const g1=grid(1442,-880,150), g2=grid(1422,1884,150);
      const g3=grid(4897,-877,150), g4=grid(4897,1884,150);
      function adjustGrid(shape: number, index: number, at: Point) {
        const {box,lines} = background(at,8);
        const original = dictionary[shape];
        const draws = original.draws.slice();
        draws[index] = {...draws[index],path:box};
        draws[index+1] = {...draws[index+1],path:lines};
        dictionary[shape] = {...original,draws};
      }
      adjustGrid(441,1,g1);
      adjustGrid(457,0,g4);
      adjustGrid(458,3,g2);
      adjustGrid(465,3,g2);
      adjustGrid(459,3,g3);
      for (const [shape,at] of [[453,g1],[461,g1],[459,g2],[460,g3],[458,g4],[465,g4]] as const) {
        redraw(shape,1,'M'+at(-8.4,0)+'L'+at(8.57,0)+'M'+at(0,8.55)+'L'+at(0,-8));
      }
      for (const shape of [453,461]) redraw(shape,2,cube(g1,8));
      for (const shape of [458,465]) redraw(shape,2,parabola(g4,1,0,0,8));
      redraw(460,2,line(g3,1,0,8));
      redraw(482,4,'M'+large(-10,5)+'L'+large(-5,0)+'L'+large(5,10));
      redraw(496,4,parabola(large,1,0,0,10));

      // The boundary is included in each shaded inequality. Keep the
      // original axes, arrowheads, response buttons and any title gradient.
      function shade(shape: number, at: Point, boundary: string, edge: string) {
        const original = dictionary[shape];
        const rows = original.draws;
        const start = shape===502 || shape===511 ? 1 : 0;
        const {box,lines}=background(at,10);
        if (!rows[start].fill || !rows[start+1].fill || !rows[start+2].line ||
            !rows[rows.length-1].line) throw Error('MATH_INEQUALITY_GRAPH_MISMATCH');
        dictionary[shape] = {...original,draws:[
          ...rows.slice(0,start),
          {...rows[start],path:box},
          {...rows[start+1],path:boundary+edge+'Z'},
          {...rows[start+2],path:lines},
          rows[rows.length-3], rows[rows.length-2],
          {...rows[rows.length-1],path:boundary},
        ]};
      }
      const right = (at: Point) => 'L'+at(10,10)+'L'+at(10,-10);
      const left = (at: Point) => 'L'+at(-10,10)+'L'+at(-10,-10);
      shade(502,a,line(a,1,0),'L'+a(10,-10));
      shade(504,b,line(b,1,0),'L'+b(-10,10));
      shade(503,c,'M'+c(0,-10)+'L'+c(0,10),right(c));
      shade(505,d,line(d,0,0),'L'+d(10,10)+'L'+d(-10,10));
      shade(511,a,cube(a,10),right(a));
      shade(513,b,cube(b,10),left(b));
      shade(512,c,parabola(c,1,0,0,10),'');
      shade(514,d,parabola(d,1,0,0,10),right(d)+'L'+d(-10,-10)+'L'+d(-10,10));
      shade(537,large,cube(large,10),right(large));
      redraw(548,4,line(large,0,5));
      redraw(557,2,parabola(large,-1,0,3,-10));
      const main = dictionary[563];
      const frames = main.frames.slice();
      const offsets: Record<number,number> = {449:34,448:68,450:102,447:136};
      const starts = [143,201,223,245];
      frames[679] = frames[679].map((tag: {op: string; depth: number; charId: number; m: number[]}) => {
        if (tag.op !== 'place' || !starts.some(s=>tag.depth>=s && tag.depth<s+4)) return tag;
        const dy = offsets[tag.charId];
        if (!dy || !tag.m) throw Error('MATH_GAME_TICK_MISMATCH');
        const m = tag.m.slice();
        m[5] += dy;
        return {...tag,m};
      });
      // On y ≥ x² the lower-left answer shared its name with A. Keep the
      // same wrong-answer handler, making all four controls addressable.
      const choices = frames[684].slice();
      const index = choices.findIndex((tag: {op:string;depth:number}) => tag.op==='place' && tag.depth===281);
      if (choices[index]?.name !== 'AnsBtn1' || choices[index]?.charId !== 516)
        throw Error('MATH_GAME_OPTION_MISMATCH');
      choices[index] = {...choices[index],name:'AnsBtn2'};
      frames[684] = choices;
      // The final distractor extends past the card with "+ 3 + 3".
      // Its first 3 now reads 6. Retire the second pair of glyphs.
      frames[687] = frames[687].map((tag: {op:string; depth:number}) =>
        tag.op==='place' && (tag.depth===180 || tag.depth===181) ? {op:'remove',depth:tag.depth} : tag);
      dictionary[563] = {...main,frames};
      break;
    }
    case 'shared-alg001-l12-p049':
      redraw(71,0,line(grid(-1302,625,226,226.5),2,1,8));
      break;
    default: return data;
  }
  return {...data,dictionary};
}
