import type {PageData} from './types';

// ALG L12 P003–004. The source table advances 10 feet per row. The
// graphs skipped the tick at 110 and compressed the plotted distances
// above 100. Preserve the table, the zoom and the point-by-point reveal.
const distances = [0, 12, 25, 38, 52, 67, 82, 98, 115, 132, 150];
const step = 320.5;  // One 10-foot interval in the original grid, in twips.
type Place = {op: string; depth: number; charId?: number; m?: number[]};
type Point = (length: number, distance: number) => string;

function trace(at: Point, limit = 100) {
  let path = 'M' + at(0,0);
  for (let i = 1; i < distances.length; i++) {
    const x = Math.min(limit, 10*i);
    const from = distances[i-1];
    const y = from + (distances[i]-from) * (x-10*(i-1))/10;
    path += 'L' + at(x,y);
    if (x === limit) break;
  }
  return path;
}

export function correctDistanceGraphs(data: PageData): PageData {
  const dict = {...data.dictionary};
  const first = data.placement.animationId === 'shared-alg001-l12-p003';
  const root = first ? 164 : 90;
  const main = dict[root];
  const top = first ? 50 : 21;
  const label120 = first ? 43 : 14;
  const old = dict[top];
  const up = step / 0.88728;
  if (old.runs[0].str !== '150' || dict[top+1].runs[0].str !== '140' ||
      dict[top+2].runs[0].str !== '130' || dict[label120 + 1].runs[0].str !== '110')
    throw Error('MATH_DISTANCE_LABEL_MISMATCH');
  // Reuse the original glyphs. The top actor now shows 150 and 140.
  // The previous 140 and 130 positions show 130 and 120 respectively.
  dict[top] = {...old, bounds: {...old.bounds, ymin:old.bounds.ymin-up},
    runs:[{...old.runs[0],y:old.runs[0].y-up},dict[top+1].runs[0]]};
  dict[top+1] = dict[top+2];
  dict[top+2] = dict[label120];

  const zoom = first ? 1.14519 : 1;
  const unit = step*zoom / 10;
  const x0 = first ? 5928 - zoom*1283 : 6312-1500;
  const y0 = first ? -514 + zoom*1913 : -581+1866;
  const local = (tx: number, ty: number): Point =>
    (x,y) => (x0 + unit*x - tx) + ' ' + (y0 - unit*y - ty);
  function marker(tag: Place, row: number) {
    const m = tag.m!.slice();
    const b = dict[tag.charId!].bounds;
    m[4] = x0 + unit*10*row - (b.xmin+b.xmax)/2;
    m[5] = y0 - unit*distances[row] - (b.ymin+b.ymax)/2;
    return {...tag,m};
  }

  const frames = main.frames.map((row: Place[], frame: number) => row.map(tag => {
    if (tag.op !== 'place') return tag;
    const d = tag.depth;
    if (tag.charId === label120 && (first ? d===35 || d===36 : d===34))
      return {...tag,charId:label120+1};
    if (!tag.m) return tag;
    if (first && frame >= 715 && d >= 73 && d <= 142) {
      const item = Math.floor((d-73)/7)+1;
      if (d === 70+7*item) return marker(tag,item);
      if (item >= 8) {
        const m = tag.m.slice();
        m[5] -= step*zoom;
        return {...tag,m};
      }
    }
    if (!first) {
      if (tag.charId === 52 && [71,82,88].includes(d)) return marker(tag,d===71?2:d===82?4:5);
      if (d >= 85 && d <= 90) {
        // Leave the (50,67) label between the two horizontal reference lines.
        const m = tag.m.slice();
        m[4] -= 140;
        m[5] += 75;
        return {...tag,m};
      }
      if (d >= 103 && d <= 117) {
        const m = tag.m.slice();
        m[5] -= step;
        return {...tag,m};
      }
    }
    return tag;
  }));
  dict[root] = {...main,frames};
  function stroke(id: number, path: string) {
    const shape = dict[id];
    if (!shape.draws[0]?.line) throw Error('MATH_DISTANCE_CURVE_MISMATCH');
    dict[id] = {...shape,draws:[{...shape.draws[0],path}]};
  }

  if (first) {
    // The original flashes contained traced English letters immediately
    // behind the live labels. Keep both flashes without doubling the text
    // when a translated label appears on top.
    const blue = {t:'s',c:[0,0,204,255]}, white = {t:'s',c:[255,255,255,255]};
    dict[102] = {...dict[102],draws:[
      {fill:white,path:'M-2540 -2943H-516V-2252H-2540Z'},
      {fill:blue,path:'M8262 844H10269V1532H8262Z'},
    ]};
    dict[105] = {...dict[105],draws:[{fill:white,path:'M-260 -2943H1850V-2252H-260Z'}]};
    dict[107] = {...dict[107],draws:[{fill:blue,path:'M4662 -3664H6477V-2976H4662Z'}]};
    // Reveal the top grid line and its tick after the authored zoom.
    const mask = dict[95];
    dict[95] = {...mask, bounds:{...mask.bounds,ymin:-4010},
      draws:[{...mask.draws[0],path:'M3426 2113V-4010H9202V2113Z'}]};
    const plot = local(-374,-777);
    for (let id = 119; id <= 145; id++) {
      if (id === 143) continue; // The explanation box, outside the stroke sequence.
      const progress = (dict[id].bounds.xmax-4967) / (8538-4967);
      const x = id === 145 ? 100 : 3 + 97*progress;
      stroke(id,trace(plot,x));
    }
  } else {
    // The first three subpaths outline the labels for 115, 132 and 150.
    // Raise those boxes one grid row along with their text.
    const boxes = dict[48];
    dict[48] = {...boxes, bounds:{...boxes.bounds,ymin:boxes.bounds.ymin-step},
      draws:boxes.draws.map((v: {path:string}) => {
        if (!v.path.startsWith('m848-2251') || !v.path.includes('m-1892 1111'))
          throw Error('MATH_DISTANCE_CALLOUT_MISMATCH');
        const path = v.path.replace('m848-2251','m848-2571.5').replace('m-1892 1111','m-1892 1431.5')
          .replace('m-278 717','m-418 792').replace('m1474-1175','m1614-1250')
          .replace('m-278 407','m-418 482').replace('m1474-865','m1614-940');
        return {...v,path};
      })};
    const graph = local(6992,-904), overlay = local(-374,-577), area = local(6906,-1117);
    function dot(at: Point, row: number) {
      return {fill:{t:'s',c:[0,0,0,255]},
        path:'M' + at(10*row,distances[row]) + 'm-70 0a70 70 0 1 0 140 0a70 70 0 1 0 -140 0z'};
    }
    // The three other markers (20, 40 and 50 feet) are separate actors.
    const curve = dict[57];
    dict[57] = {...curve,draws:[{...curve.draws[0],path:trace(graph)}, ...[0,1,3,6,7,8,9,10].map(i=>dot(graph,i))]};
    stroke(77,trace(overlay));
    // Shading illustrates smaller y-values, only over the plotted inputs.
    dict[78] = {...dict[78],draws:[{...dict[78].draws[0],path:trace(area)+'L'+area(100,0)+'Z'}]};
    let grid = '';
    for (let i=1;i<=10;i++)
      grid += 'M' + overlay(10*i,0) + 'L' + overlay(10*i,distances[i]);
    for (let y=10;y<150;y+=10) {
      const i = distances.findIndex(d=>d>=y);
      const x = 10*(i-1)+10*(y-distances[i-1])/(distances[i]-distances[i-1]);
      grid += 'M' + overlay(x,y) + 'L' + overlay(100,y);
    }
    dict[79] = {...dict[79],draws:[{...dict[79].draws[0],path:grid},
      dict[77].draws[0],...distances.map((_,i)=>dot(overlay,i))]};
    // Keep the highlighted reference lines on the scale used for the points.
    stroke(83,'M'+overlay(50,0)+'L'+overlay(50,67));
    // The value label covers the middle of the red guide.
    stroke(85,'M'+overlay(0,67)+'L'+overlay(12,67)+'M'+overlay(44,67)+'L'+overlay(50,67));
    stroke(87,'M'+overlay(0,73)+'L'+overlay(50,73));
    stroke(89,'M'+overlay(50,67)+'L'+overlay(50,73));
  }
  return {...data,dictionary:dict};
}
